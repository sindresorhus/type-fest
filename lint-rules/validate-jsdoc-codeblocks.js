import fs from 'node:fs';
import path from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import ts from 'typescript';
import {createFSBackedSystem, createVirtualTypeScriptEnvironment} from '@typescript/vfs';
import {getTypeScriptCodeblocks} from './codeblocks.js';
import {isInternalProjectFile} from './project-index-path.js';

const FILENAME = 'example-codeblock.ts';
const TWOSLASH_COMMENT = '//=>';
const typePrinter = ts.createPrinter();

const compilerOptions = {
	// Match the ECMAScript library used by the repository's TypeScript configuration.
	lib: ['lib.es2024.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
	target: ts.ScriptTarget.ESNext,
	module: ts.ModuleKind.Node20,
	moduleResolution: ts.ModuleResolutionKind.Node16,
	strict: true,
	noImplicitReturns: true,
	noImplicitOverride: true,
	noUnusedLocals: false, // This is intentionally disabled
	noUnusedParameters: true,
	noFallthroughCasesInSwitch: true,
	noUncheckedIndexedAccess: true,
	noPropertyAccessFromIndexSignature: true,
	noUncheckedSideEffectImports: true,
	useDefineForClassFields: true,
	exactOptionalPropertyTypes: true,
};

const rootDir = path.join(import.meta.dirname, '..');
let defaultEnvironment;
const defaultFileStats = new Map();

function getFileStats(filename) {
	try {
		return fs.statSync(filename, {throwIfNoEntry: false});
	} catch {
		return undefined;
	}
}

function createExampleEnvironment(code = '// Can\'t be empty', sourceFiles = [], options = compilerOptions, fileStats) {
	const files = new Map([[FILENAME, code], ...sourceFiles]);
	const system = createFSBackedSystem(files, rootDir, ts);
	if (fileStats) {
		const {readFile, fileExists, directoryExists} = system;
		system.readFile = filename => {
			if (!files.has(filename) && !fileStats.has(filename)) {
				const stats = getFileStats(filename);
				if (stats) {
					fileStats.set(filename, stats);
				}
			}

			return readFile(filename);
		};

		// TypeScript caches failed module lookups. A directory can gain a declaration between lint runs.
		const rememberDirectory = directory => {
			if (path.isAbsolute(directory) && !fileStats.has(directory)) {
				fileStats.set(directory, getFileStats(directory));
			}
		};

		system.fileExists = filename => {
			const exists = fileExists(filename);
			if (!exists) {
				rememberDirectory(path.dirname(filename));
			}

			return exists;
		};

		system.directoryExists = directory => {
			const exists = directoryExists(directory);
			if (!exists) {
				rememberDirectory(directory);
			}

			return exists;
		};
	}

	return createVirtualTypeScriptEnvironment(system, [FILENAME], ts, options);
}

function getDefaultExampleEnvironment() {
	// The VFS keeps imported declarations even when later examples do not use them.
	if (defaultEnvironment && defaultFileStats.entries().some(([filename, previous]) => {
		const current = getFileStats(filename);
		// A file can be edited or replaced with its original modification time.
		return current?.ctimeMs !== previous?.ctimeMs || current?.mtimeMs !== previous?.mtimeMs || current?.ino !== previous?.ino || current?.size !== previous?.size;
	})) {
		defaultEnvironment.languageService.dispose();
		defaultEnvironment = undefined;
		defaultFileStats.clear();
	}

	defaultEnvironment ??= createExampleEnvironment(undefined, [], compilerOptions, defaultFileStats);
	return defaultEnvironment;
}

function parseCompilerOptions(code) {
	const options = {};
	const lines = code.split(/\r?\n/v);

	for (const line of lines) {
		if (!line.trim()) {
			// Skip empty lines
			continue;
		}

		const match = line.match(/^\s*\/\/ @(?<key>\w+): (?<value>.*)$/v);
		if (!match) {
			// Stop parsing at the first non-matching line
			return options;
		}

		const {key, value} = match.groups;
		const trimmedValue = value.trim();

		try {
			options[key] = JSON.parse(trimmedValue);
		} catch {
			options[key] = trimmedValue;
		}
	}

	return options;
}

function getDeclarationMembers(node) {
	if (node.type === 'TSInterfaceDeclaration') {
		return node.body.body;
	}

	const type = node.type === 'TSTypeAliasDeclaration' ? node.typeAnnotation : node;

	// Only inspect members declared inline. A referenced options type owns its own examples.
	if (type.type === 'TSIntersectionType' || type.type === 'TSUnionType') {
		return type.types.flatMap(memberType => getDeclarationMembers(memberType));
	}

	return type.type === 'TSTypeLiteral' ? type.members : [];
}

// Finds the declaration carrying an exported type's documentation, using binding references so exports in another scope cannot match by name.
function getExportedDeclaration(sourceCode, node) {
	if (['ExportNamedDeclaration', 'ExportDefaultDeclaration'].includes(node.parent.type)) {
		return node.parent;
	}

	const exported = sourceCode.getDeclaredVariables(node).some(variable => variable.references.some(({identifier}) =>
		identifier.parent.type === 'ExportSpecifier' || identifier.parent.type === 'ExportDefaultDeclaration',
	));
	return exported ? node : undefined;
}

function getJSDocNode(sourceCode, node) {
	let previousToken = sourceCode.getTokenBefore(node, {includeComments: true});

	// Skip over any line comments immediately before the node
	while (previousToken && previousToken.type === 'Line') {
		previousToken = sourceCode.getTokenBefore(previousToken, {includeComments: true});
	}

	return previousToken && previousToken.type === 'Block' && previousToken.value.startsWith('*') ? previousToken : undefined;
}

export const validateJSDocCodeblocksRule = /** @type {const} */ ({
	meta: {
		type: 'suggestion',
		docs: {
			description: 'Ensures JSDoc example codeblocks don\'t have errors',
		},
		fixable: 'code',
		messages: {
			invalidCodeblock: '{{errorMessage}}',
			incorrectTwoslashType: 'Expected twoslash comment to be: {{expectedComment}}, but found: {{actualComment}}',
			incorrectTwoslashFormat: 'Expected twoslash comment to be: {{expectedComment}}, but found: {{actualComment}}',
		},
		schema: [{
			type: 'object',
			properties: {
				verbosityLevels: {
					type: 'array',
					uniqueItems: true,
					items: {
						minimum: 0,
						type: 'number',
					},
				},
			},
		}],
		/**
		@type {unknown[]}
		*/
		defaultOptions: [{
			verbosityLevels: [],
		}],
	},
	create(context) {
		const filename = context.filename.replaceAll('\\', '/');

		const examples = [];
		return {
			'TSTypeAliasDeclaration, TSInterfaceDeclaration'(node) {
				const declaration = getExportedDeclaration(context.sourceCode, node);

				// Skip if type is not exported or starts with an underscore (private/internal)
				if (!declaration || node.id.name.startsWith('_')) {
					return;
				}

				const previousNodes = [];
				const jsdocForExport = getJSDocNode(context.sourceCode, declaration);
				if (jsdocForExport) {
					previousNodes.push(jsdocForExport);
				}

				// Handle JSDoc blocks for options
				if (node.id.name.endsWith('Options')) {
					for (const member of getDeclarationMembers(node)) {
						const jsdocForMember = getJSDocNode(context.sourceCode, member);
						if (jsdocForMember) {
							previousNodes.push(jsdocForMember);
						}
					}
				}

				// All codeblocks in all JSDoc comments of the type
				// Fences occupy their own lines; inline backticks are part of the example.
				examples.push(...previousNodes.flatMap(previousNode => getTypeScriptCodeblocks(previousNode.value)
					.map(({code, codeStart}) => ({
						code,
						// Add `2` because `comment` doesn't include the starting `/*`
						startIndex: previousNode.range[0] + codeStart + 2,
					}))
					.toArray()));
			},
			'Program:exit'() {
				// An internal folder outside the package must not change which examples are validated.
				if (examples.length === 0 || isInternalProjectFile(filename)) {
					return;
				}

				const diskSource = ts.sys.readFile(filename);
				const source = context.sourceCode.getText();
				const hasUnsavedSource = source !== diskSource;
				const sourceFiles = hasUnsavedSource ? [[filename, source]] : [];
				// All examples resolve declarations through their imports. The unsaved source is available through the virtual file system.
				const environment = hasUnsavedSource
					? createExampleEnvironment(undefined, sourceFiles)
					: getDefaultExampleEnvironment();

				try {
					for (const example of examples) {
						validateExample(context, example, sourceFiles, environment);
					}
				} finally {
					// Unsaved source belongs to these examples. Later examples import the file from disk.
					if (hasUnsavedSource) {
						environment.languageService.dispose();
					}
				}
			},
		};
	},
});

function getExampleEnvironment(code, sourceFiles, environment) {
	const overrides = parseCompilerOptions(code);
	if (Object.keys(overrides).length > 0) {
		const {options, errors} = ts.convertCompilerOptionsFromJson(overrides, rootDir);
		const resolvedOptions = {...compilerOptions, ...options};

		if (errors.length === 0 && !isDeepStrictEqual(compilerOptions, resolvedOptions)) {
			try {
				// Only changed options need a new environment with its own file snapshot.
				return createExampleEnvironment(code, sourceFiles, resolvedOptions);
			} catch {
				// Invalid option combinations use the default environment, like invalid option values.
			}
		}
	}

	environment.updateFile(FILENAME, code);
	return environment;
}

function validateExample(context, {code, startIndex: codeStartIndex}, sourceFiles, environment) {
	const env = getExampleEnvironment(code, sourceFiles, environment);
	try {
		const syntacticDiagnostics = env.languageService.getSyntacticDiagnostics(FILENAME);
		const diagnostics = syntacticDiagnostics.length > 0 ? syntacticDiagnostics : env.languageService.getSemanticDiagnostics(FILENAME); // Show semantic errors only if there are no syntactic errors

		for (const diagnostic of diagnostics) {
			// If diagnostic location is not available, report on the entire code block
			const diagnosticStart = codeStartIndex + (diagnostic.start ?? 0);
			const diagnosticEnd = diagnosticStart + (diagnostic.length ?? code.length);

			context.report({
				loc: {
					start: context.sourceCode.getLocFromIndex(diagnosticStart),
					end: context.sourceCode.getLocFromIndex(diagnosticEnd),
				},
				messageId: 'invalidCodeblock',
				data: {
					errorMessage: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
				},
			});
		}

		if (diagnostics.length === 0) {
			validateTwoslashTypes(context, env, code, codeStartIndex);
		}
	} finally {
		if (env !== environment) {
			env.languageService.dispose();
		}
	}
}

function getLeftmostQuickInfos(env, line, lineOffset, verbosityLevels) {
	for (let i = line.length - line.trimStart().length; i < line.length; i++) {
		const position = lineOffset + i;
		const quickInfo = env.languageService.getQuickInfoAtPosition(FILENAME, position, undefined, verbosityLevels[0]);
		if (quickInfo?.displayParts) {
			return [quickInfo, ...verbosityLevels.slice(1).map(verbosity => env.languageService.getQuickInfoAtPosition(FILENAME, position, undefined, verbosity))]
				.filter(info => info?.displayParts);
		}
	}

	return [];
}

function isNamedDeclarationStatement(node) {
	return ts.isDeclarationStatement(node) || ts.isVariableStatement(node);
}

function getStatementEndingOnLine(sourceFile, lineStart, lineEnd) {
	const visit = node => {
		if (node.end <= lineStart || node.getStart(sourceFile) >= lineEnd) {
			return undefined;
		}

		// Comments can follow the statement before either placement of the assertion.
		const endsOnLine = ts.isStatement(node) && node.end <= lineEnd && ts.skipTrivia(sourceFile.text, node.end) >= lineEnd;
		return endsOnLine && (isNamedDeclarationStatement(node) || ts.isExpressionStatement(node))
			? node
			: ts.forEachChild(node, visit) ?? (endsOnLine ? node : undefined);
	};

	return ts.forEachChild(sourceFile, visit);
}

function getFirstBindingName(name) {
	if (ts.isIdentifier(name)) {
		return name;
	}

	return name.elements.values()
		.filter(element => ts.isBindingElement(element))
		.map(element => getFirstBindingName(element.name))
		.find(Boolean);
}

function getStatementQuickInfos(env, sourceFile, {text, offset, statement}, verbosityLevels) {
	// Prefer the declaration's name to earlier statements or references on its closing line.
	const preferStatementStart = statement && isNamedDeclarationStatement(statement);
	const quickInfos = preferStatementStart ? [] : getLeftmostQuickInfos(env, text, offset, verbosityLevels);
	if (!statement || quickInfos.length > 0) {
		return quickInfos;
	}

	// A closing brace or parenthesis can finish a statement without offering quick info on that line. The binding can also start on a later line.
	const name = ts.isVariableStatement(statement)
		? statement.declarationList.declarations.values().map(declaration => getFirstBindingName(declaration.name)).find(Boolean)
		: statement.name;
	const start = name?.getStart(sourceFile) ?? statement.getStart(sourceFile);
	const end = name?.end ?? Math.min(statement.end, sourceFile.getLineEndOfPosition(start));
	return getLeftmostQuickInfos(env, sourceFile.text.slice(start, end), start, verbosityLevels);
}

function extractTypeFromQuickInfo(quickInfo) {
	const {displayParts} = quickInfo;

	// For interfaces and enums, return everything after the keyword
	const keywordIndex = displayParts.findIndex(
		part => part.kind === 'keyword' && ['interface', 'enum'].includes(part.text),
	);

	if (keywordIndex !== -1) {
		return displayParts.slice(keywordIndex + 1).map(part => part.text).join('').trim();
	}

	let depth = 0;
	const separatorIndex = displayParts.findIndex(part => {
		if (part.kind === 'punctuation') {
			if (['(', '{', '<'].includes(part.text)) {
				depth++;
			} else if ([')', '}', '>'].includes(part.text)) {
				depth--;
			} else if (depth === 0 && part.text === ':') {
				return true;
			}
		} else if (depth === 0 && part.kind === 'operator' && part.text === '=') {
			return true;
		}

		return false;
	});

	// If `separatorIndex` is `-1` (not found), return the entire thing
	return displayParts.slice(separatorIndex + 1).map(part => part.text).join('').trim();
}

function normalizeType(type, shouldOnlySortNumbers = false) {
	const sourceFile = ts.createSourceFile(
		'twoslash-type.ts',
		`declare const test: ${type};`,
		ts.ScriptTarget.Latest,
	);

	if (sourceFile.parseDiagnostics.length > 0) {
		return type.trim();
	}

	const typeNode = sourceFile.statements[0].declarationList.declarations[0].type;

	const print = node => typePrinter.printNode(ts.EmitHint.Unspecified, node, sourceFile);

	const isNumeric = v => v.trim() !== '' && Number.isFinite(Number(v));

	const visit = node => {
		node = ts.visitEachChild(node, visit, undefined);

		if (ts.isUnionTypeNode(node)) {
			let types = node.types.map(t => [print(t), t]);

			if (shouldOnlySortNumbers) {
				// Sort only numeric members while keeping non-numeric members at their original positions
				const sortedNumericTypes = types.filter(([a]) => isNumeric(a)).toSorted(([a], [b]) => Number(a) - Number(b));
				let numericIndex = 0;
				types = types.map(t => isNumeric(t[0]) ? sortedNumericTypes[numericIndex++][1] : t[1]);
			} else {
				types = types
					.toSorted(([a], [b]) => a < b ? -1 : (a > b ? 1 : 0))
					.map(t => t[1]);
			}

			return ts.factory.updateUnionTypeNode(
				node,
				ts.factory.createNodeArray(types),
			);
		}

		// Prefer single-line formatting for tuple types
		if (ts.isTupleTypeNode(node)) {
			const updated = ts.factory.createTupleTypeNode(node.elements);
			ts.setEmitFlags(updated, ts.EmitFlags.SingleLine);
			return updated;
		}

		// Replace double-quoted string literals with single-quoted ones
		if (ts.isStringLiteral(node)) {
			const updated = ts.factory.createStringLiteral(node.text, true);
			// Preserve non-ASCII characters like emojis.
			ts.setEmitFlags(updated, ts.EmitFlags.NoAsciiEscaping);
			return updated;
		}

		return node;
	};

	return formatTypeText(print(visit(typeNode)), text => text.replaceAll(/(?<=\n) +/gv, indentation => {
		// Replace spaces used for indentation with tabs
		const spacesPerTab = 4;
		const tabCount = Math.floor(indentation.length / spacesPerTab);
		const remainingSpaces = indentation.length % spacesPerTab;
		return '\t'.repeat(tabCount) + ' '.repeat(remainingSpaces);
	}));
}

/**
Formats type syntax while preserving string and template literal contents.

@param {string} type - The printed type to format.
@param {(text: string) => string} format - Formats the text outside literals.
*/
function formatTypeText(type, format) {
	const prefix = 'type Expected = ';
	const sourceFile = ts.createSourceFile('twoslash-type.ts', prefix + type, ts.ScriptTarget.Latest);
	let position = prefix.length;
	let result = '';

	const visit = node => {
		if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralTypeNode(node)) {
			result += format(sourceFile.text.slice(position, node.getStart(sourceFile))) + node.getText(sourceFile);
			position = node.end;
			return;
		}

		ts.forEachChild(node, visit);
	};

	visit(sourceFile);
	return result + format(sourceFile.text.slice(position));
}

function getCommentForType(type) {
	let comment = type;

	if (type.length < 80) {
		comment = formatTypeText(type, text => text
			.replaceAll(/\r?\n\s*/gv, ' ') // Collapse into single line
			.replaceAll(/\{\s+/gv, '{') // Remove spaces after `{`
			.replaceAll(/(?<!\s)\s+\}/gv, '}') // Remove spaces before `}`
			.replaceAll(/;(?=\})/gv, '')); // Remove semicolons before `}`
	}

	return `${TWOSLASH_COMMENT} ${comment.replaceAll('\n', '\n// ')}`;
}

function reportTypeMismatch({context, messageId, start, end, data, fix}) {
	context.report({
		loc: {
			start: context.sourceCode.getLocFromIndex(start),
			end: context.sourceCode.getLocFromIndex(end),
		},
		messageId,
		data,
		// A replacement must stay inside the JSDoc containing the example.
		fix: fix === undefined || fix.includes('*/') ? undefined : fixer => fixer.replaceTextRange([start, end], fix),
	});
}

function isTwoslashContinuationLine(line) {
	const dedentedLine = line.trimStart();
	return dedentedLine.startsWith('//') && !dedentedLine.startsWith(TWOSLASH_COMMENT);
}

// Inspect trivia at parsed token boundaries so comment-like text inside literals is never treated as a comment.
function getTwoslashCommentColumns(sourceFile) {
	const columns = new Map();

	const visit = node => {
		const children = node.getChildren(sourceFile);
		if (children.length === 0) {
			const leading = ts.getLeadingCommentRanges(sourceFile.text, node.getFullStart()) ?? [];
			const trailing = ts.getTrailingCommentRanges(sourceFile.text, node.end) ?? [];
			for (const comment of [...leading, ...trailing]) {
				if (comment.kind !== ts.SyntaxKind.SingleLineCommentTrivia || !sourceFile.text.startsWith(TWOSLASH_COMMENT, comment.pos)) {
					continue;
				}

				const {line, character} = sourceFile.getLineAndCharacterOfPosition(comment.pos);
				columns.set(line, character);
			}
		}

		for (const child of children) {
			visit(child);
		}
	};

	visit(sourceFile);
	return columns;
}

// Reads the twoslash comment that starts at the line `index`, with the continuation lines that belong to its type.
function readTwoslashComment(lines, index, commentColumn, isInline) {
	let endLine = index;
	while (endLine + 1 < lines.length && isTwoslashContinuationLine(lines[endLine + 1])) {
		endLine++;
	}

	const commentLines = [lines[index].slice(commentColumn), ...lines.slice(index + 1, endLine + 1).map(commentLine => commentLine.trimStart())];
	const typeLines = [
		commentLines[0].slice(TWOSLASH_COMMENT.length),
		...commentLines.slice(1).map(commentLine => commentLine.slice(commentLine.startsWith('// ') ? 3 : 2)), // Remove the `//` prefix and its formatting space, preserving literal indentation.
	];
	const typeSource = ts.createSourceFile('twoslash-type.ts', `type Expected = ${typeLines.join('\n')}`, ts.ScriptTarget.Latest);
	const typeNode = typeSource.statements[0].type;
	// Validate whole lines because the replacement owns whole lines; parser recovery can stop inside prose after a dangling operator.
	const typeEnd = typeSource.getLineEndOfPosition(typeNode.end);
	const parsedType = ts.createSourceFile('twoslash-type.ts', typeSource.text.slice(0, typeEnd), ts.ScriptTarget.Latest);
	// Only complete syntax owns continuation lines; malformed multiline expectations are report-only.
	const isCompleteType = typeSource.getLineAndCharacterOfPosition(typeNode.getStart(typeSource)).line === 0
		&& parsedType.statements.length === 1
		&& parsedType.parseDiagnostics.length === 0
		// Inline expectations can have explanations after the type, including a second comment marker.
		&& (!isInline || !typeSource.text.slice(typeNode.end, typeEnd).trim());
	if (isInline && !isCompleteType) {
		return undefined;
	}

	if (isCompleteType) {
		endLine = index + typeSource.getLineAndCharacterOfPosition(typeNode.end).line;
	}

	const ownedLineCount = endLine - index + 1;
	return {
		endLine,
		canFix: isCompleteType || endLine === index,
		comment: commentLines.slice(0, ownedLineCount).join('\n'),
		type: typeLines.slice(0, ownedLineCount).join('\n'),
	};
}

function validateTwoslashTypes(context, env, code, codeStartIndex) {
	if (!code.includes(TWOSLASH_COMMENT)) {
		return;
	}

	const program = env.languageService.getProgram();
	const sourceFile = program.getSourceFile(FILENAME);
	const commentColumns = getTwoslashCommentColumns(sourceFile);
	const lines = code.split(/\r\n|[\n\r\u{2028}\u{2029}]/v);
	// Multiline fixes keep the line endings of the file.
	const lineBreak = code.includes('\r\n') ? '\r\n' : '\n';

	const specifiedVerbosityLevels = context.options[0].verbosityLevels;
	const verbosityLevels = [0, ...specifiedVerbosityLevels, Infinity]; // Keep `Infinity` last since suggestion logic relies on the order

	for (const [index, actualCommentIndex] of commentColumns) {
		const line = lines[index];
		const actualCommentStartOffset = sourceFile.getPositionOfLineAndCharacter(index, actualCommentIndex);
		const beforeComment = line.slice(0, actualCommentIndex);
		const isInline = Boolean(beforeComment.trim());
		const previousLineIndex = isInline ? index : index - 1;
		if (previousLineIndex < 0) {
			continue;
		}

		const expectation = readTwoslashComment(lines, index, actualCommentIndex, isInline);
		if (!expectation) {
			continue;
		}

		const {endLine: actualCommentEndLine, canFix, comment: actualComment, type: rawActualType} = expectation;
		const previousLine = isInline ? beforeComment : lines[previousLineIndex];
		const previousLineOffset = sourceFile.getPositionOfLineAndCharacter(previousLineIndex, 0);

		const actualCommentEndOffset = sourceFile.getPositionOfLineAndCharacter(actualCommentEndLine, lines[actualCommentEndLine].length);

		const start = codeStartIndex + actualCommentStartOffset;
		const end = codeStartIndex + actualCommentEndOffset;

		const indent = line.slice(0, line.length - line.trimStart().length);

		const statement = getStatementEndingOnLine(sourceFile, previousLineOffset, previousLineOffset + previousLine.trimEnd().length);
		let expectedTypeTexts;
		if (statement && ts.isExpressionStatement(statement)) {
			const {expression} = statement;
			const checker = program.getTypeChecker();
			const type = checker.getTypeAtLocation(expression);
			const flags = ts.TypeFormatFlags.NoTruncation;
			expectedTypeTexts = [
				checker.typeToString(type, expression, flags + ts.TypeFormatFlags.InTypeAlias),
				// Use QuickInfo's type renderer on the full expression type without its hover length limit.
				...verbosityLevels.map(level => ts.displayPartsToString(ts.typeToDisplayParts(checker, type, expression, flags, Infinity, level))),
			];
		} else {
			expectedTypeTexts = getStatementQuickInfos(env, sourceFile, {text: previousLine, offset: previousLineOffset, statement}, verbosityLevels)
				.map(info => extractTypeFromQuickInfo(info));
		}

		if (expectedTypeTexts.length === 0) {
			continue;
		}

		const expectedTypes = new Map([...new Set(expectedTypeTexts)].map(type => [type, normalizeType(type)]));
		const actualType = expectedTypes.get(rawActualType.trim()) ?? normalizeType(rawActualType);

		const isTypeMatch = expectedTypes.values().toArray().includes(actualType);
		// If the types match, check for formatting errors and unordered numbers in unions
		// When there are several representations, suggest the expanded one.
		const expectedComment = getCommentForType(isTypeMatch ? normalizeType(rawActualType, true) : expectedTypes.get(expectedTypeTexts.at(-1)));

		if (!isTypeMatch || actualComment !== expectedComment) {
			reportTypeMismatch({
				messageId: isTypeMatch ? 'incorrectTwoslashFormat' : 'incorrectTwoslashType',
				context,
				start,
				end,
				data: {expectedComment, actualComment},
				fix: canFix ? expectedComment.split('\n').join(`${lineBreak}${indent}`) : undefined,
			});
		}
	}
}

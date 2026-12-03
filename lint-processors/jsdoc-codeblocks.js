// @ts-check
import tsParser from '@typescript-eslint/parser';
import {getTypeScriptCodeblocks} from '../lint-rules/codeblocks.js';

/**
@import {Linter} from 'eslint';
*/

/**
@typedef {{text: string, lineOffset: number, characterOffset: number, indent: string, originalCode: string}} CodeblockData
@type {Map<string, CodeblockData[]>}
*/
const codeblockDataPerFile = new Map();

/**
Records source and virtual line starts and the indentation removed at each line.

@param {string} code - The original indented code.
@param {string} indent - The indentation removed from lines with that prefix.
*/
function getLineOffsets(code, indent) {
	let sourceOffset = 0;
	let removedIndentation = 0;

	return code.split('\n').map(line => {
		const lineIndent = line.startsWith(indent) ? indent.length : 0;
		const virtualOffset = sourceOffset - removedIndentation;
		removedIndentation += lineIndent;
		const offsets = {sourceOffset, virtualOffset, removedIndentation, lineIndent};
		sourceOffset += line.length + 1;
		return offsets;
	});
}

/**
Finds the virtual line containing an offset without scanning the preceding lines.

@param {ReturnType<typeof getLineOffsets>} lines - The offsets in source order.
@param {number} index - The position in the dedented code.
*/
function getLineAtOffset(lines, index) {
	let lower = 0;
	let upper = lines.length;
	while (lower + 1 < upper) {
		const middle = Math.floor((lower + upper) / 2);
		if (lines[middle].virtualOffset > index) {
			upper = middle;
		} else {
			lower = middle;
		}
	}

	return lines[lower];
}

/**
Extracts examples in one comment while tracking line offsets in order.

@param {ReturnType<typeof tsParser.parse>['comments'][number]} comment - The parsed JSDoc comment.
@yields {CodeblockData} An example and its location in the original file.
*/
function * getCommentCodeblocks(comment) {
	let lineBreak = comment.value.indexOf('\n');
	let lineOffset = comment.loc.start.line;

	for (const match of getTypeScriptCodeblocks(comment.value)) {
		const {indent} = match;
		// Virtual examples exclude the final line break before the closing fence, so a CRLF example does not end with a lone CR.
		const code = match.code.replace(/\r?\n$/v, '');

		// An empty line followed by a closing fence still has no example source.
		if (!code) {
			continue;
		}

		const codeLines = code.split('\n');
		const indentSize = indent.length;

		// Skip comments that are not consistently indented
		if (codeLines.some(line => line.trim() !== '' && !line.startsWith(indent))) {
			continue;
		}

		const dedentedCode = codeLines
			.map(line => line.startsWith(indent) ? line.slice(indentSize) : line)
			.join('\n');

		// Each example starts after the previous one, so visit each preceding line break once.
		while (lineBreak !== -1 && lineBreak < match.index) {
			lineOffset++;
			lineBreak = comment.value.indexOf('\n', lineBreak + 1);
		}

		yield {
			text: dedentedCode,
			lineOffset,
			characterOffset: comment.range[0] + match.codeStart + 2, // +2 because `comment.value` doesn't include the starting `/*`
			indent,
			originalCode: code,
		};
	}
}

export const jsdocCodeblocksProcessor = {
	supportsAutofix: true,

	/**
	Extracts the code blocks in the JSDoc comments of the file as separate virtual files to lint.

	@param {string} text - The source text of the file.
	@param {string} filename - The path of the file.
	@returns {(string | Linter.ProcessorFile)[]} The source text of the file, followed by a virtual file for each code block.
	*/
	preprocess(text, filename) {
		codeblockDataPerFile.delete(filename);
		if (!text.includes('/**') || (!text.includes('```') && !text.includes('~~~'))) {
			return [text];
		}

		let ast;
		try {
			// ESLint applies fixes to source text after removing its BOM.
			ast = tsParser.parse(text.replace(/^\u{FEFF}/v, ''));
		} catch {
			// Let the configured ESLint parser report invalid source with its original location.
			return [text];
		}

		const jsdocComments = ast.comments.filter(
			comment => comment.type === 'Block' && comment.value.startsWith('*'),
		);

		// All codeblocks in all JSDoc comments in the file
		const codeblocks = jsdocComments.values().flatMap(comment => getCommentCodeblocks(comment)).toArray();

		codeblockDataPerFile.set(filename, codeblocks);

		// First entry is for the entire file. A virtual filename becomes `/path/to/type-fest/source/and.d.ts/1_1.ts` in ESLint.
		return [text, ...codeblocks.map(({text: code}, index) => ({text: code, filename: `${index + 1}.ts`}))];
	},

	/**
	Maps the lint messages of the virtual code block files back to their locations in the original file.

	@param {import('eslint').Linter.LintMessage[][]} messages - The lint messages for the file, followed by the lint messages for each code block.
	@param {string} filename - The path of the file.
	@returns {import('eslint').Linter.LintMessage[]} The lint messages with locations in the original file.
	*/
	postprocess(messages, filename) {
		const codeblocks = codeblockDataPerFile.get(filename) || [];
		codeblockDataPerFile.delete(filename);

		const normalizedMessages = [...(messages[0] ?? [])]; // First entry contains errors for the entire file, and it doesn't need any adjustments

		for (const [index, codeblockMessages] of messages.slice(1).entries()) {
			const codeblockData = codeblocks[index];

			if (!codeblockData) {
				// This should ideally never happen
				continue;
			}

			const {lineOffset, characterOffset, indent, originalCode} = codeblockData;
			const lineOffsets = indent.length > 0 && codeblockMessages.length > 0 ? getLineOffsets(originalCode, indent) : [];

			// Maps a fix onto the original file, or returns `undefined` when the mapped fix would close the JSDoc comment.
			const mapFixToOriginal = fix => {
				fix.text = fix.text.split('\n').join(`\n${indent}`);

				const startLine = getLineAtOffset(lineOffsets, fix.range[0]);
				const endLine = getLineAtOffset(lineOffsets, fix.range[1]);
				let start = fix.range[0] + (startLine?.removedIndentation ?? 0);
				// A virtual line starts after its removed indentation in the original source.
				const end = fix.range[1] + (endLine?.removedIndentation ?? 0);
				if (startLine?.lineIndent === 0) {
					// A short blank line can become nonblank, so restore its structural prefix before re-extraction.
					fix.text = indent + originalCode.slice(startLine.sourceOffset, start) + fix.text;
					start = startLine.sourceOffset;
				}

				// The original code cannot contain a JSDoc terminator. Check the fix and the one character on either side.
				const replacement = originalCode.slice(Math.max(start - 1, 0), start) + fix.text + (originalCode[end] ?? '');
				if (replacement.includes('*/')) {
					return;
				}

				fix.range = [start + characterOffset, end + characterOffset];
				return fix;
			};

			for (const message of codeblockMessages) {
				message.column += lineOffsets[message.line - 1]?.lineIndent ?? 0;

				const endLine = message.endLine ?? message.line;
				if (typeof message.endColumn === 'number' && (message.endColumn > 1 || endLine === message.line)) {
					// An exclusive endpoint at column 1 of a following line marks the end of the previous line. Keep it before the indentation.
					message.endColumn += lineOffsets[endLine - 1]?.lineIndent ?? 0;
				}

				message.line += lineOffset;
				if (typeof message.endLine === 'number') {
					message.endLine += lineOffset;
				}

				message.fix &&= mapFixToOriginal(message.fix);
				message.suggestions &&= message.suggestions.filter(({fix}) => mapFixToOriginal(fix));

				normalizedMessages.push(message);
			}
		}

		return normalizedMessages;
	},
};

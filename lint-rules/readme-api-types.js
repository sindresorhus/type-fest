// @ts-check
/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {getTypeEntry} from './readme-type-entry.js';

/**
The markdown heading node type from the rule visitor.
@typedef {Parameters<NonNullable<import('@eslint/markdown').MarkdownRuleVisitor['heading']>>[0]} MarkdownHeading
*/

/**
Checks whether a node is a type alias or interface declaration.
@param {ts.Node} node The node to check.
@returns {node is ts.TypeAliasDeclaration | ts.InterfaceDeclaration} Whether the node is a type alias or interface declaration.
*/
const isTypeOrInterface = node => ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node);

/**
Checks whether a declaration has a `@deprecated` tag.
@param {ts.Node} node The declaration to check.
@returns {boolean} Whether the declaration is deprecated.
*/
const isDeprecated = node => ts.getJSDocTags(node).some(tag => tag.tagName.text === 'deprecated');

/**
Checks whether a public type is excluded from the readme API section. `*Options` types, deprecated types, and `Tag` are excluded. `Tag` is exported only so declaration emit can name it.
@param {string} typeName The exported type name.
@param {ts.TypeAliasDeclaration | ts.InterfaceDeclaration} declaration The original declaration, which may have a different name from the export.
@returns {boolean} Whether the type is excluded.
*/
const isExcludedType = (typeName, declaration) => typeName.endsWith('Options')
	|| typeName === 'Tag'
	|| isDeprecated(declaration);

/**
Collects public types from the index's actual module exports, resolving renamed, local, and star re-exports.
@param {string} indexPath The type-fest index declaration.
*/
function getRequiredTypes(indexPath) {
	// Binding and module resolution are sufficient here. The README does not need to type-check the declarations.
	const program = ts.createProgram([indexPath], {
		module: ts.ModuleKind.ESNext,
		moduleResolution: ts.ModuleResolutionKind.Bundler,
		noLib: true,
		types: [],
	});
	const checker = program.getTypeChecker();
	const indexSource = program.getSourceFile(indexPath);
	const indexSymbol = indexSource && checker.getSymbolAtLocation(indexSource);
	const requiredTypes = new Set();

	if (indexSymbol) {
		for (const symbol of checker.getExportsOfModule(indexSymbol)) {
			const resolvedSymbol = symbol.flags === ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
			const declaration = resolvedSymbol.declarations?.find(declaration => isTypeOrInterface(declaration));
			if (declaration && !program.isSourceFileFromExternalLibrary(declaration.getSourceFile()) && !isExcludedType(symbol.name, declaration)) {
				requiredTypes.add(symbol.name);
			}
		}
	}

	return requiredTypes;
}

/**
@type {import('@eslint/markdown').MarkdownRuleDefinition}
*/
export const readmeApiTypesRule = {
	meta: {
		type: 'suggestion',
		language: 'markdown/commonmark',
		docs: {
			description: 'Enforces that every type exported from `index.d.ts` has exactly one entry in the readme API section.',
		},
		messages: {
			missingType: 'Type `{{typeName}}` is exported from `index.d.ts` but has no entry in the readme API section.',
			duplicateType: 'Type `{{typeName}}` is listed more than once in the readme API section.',
		},
		schema: [],
	},
	create(context) {
		if (path.basename(context.filename) !== 'readme.md') {
			return {};
		}

		/**
		Checks for a level-two API heading.
		@param {MarkdownHeading | undefined} heading The heading to check.
		@returns {boolean} Whether the heading starts an API section.
		*/
		const isApiHeading = heading => heading?.depth === 2 && heading.children.find(child => child.type === 'text')?.value === 'API';
		const sectionHeadings = context.sourceCode.ast.children.filter(node => node.type === 'heading').filter(heading => heading.depth <= 2);
		const apiHeading = sectionHeadings.findLast(heading => isApiHeading(heading));
		if (!apiHeading) {
			return {};
		}

		const indexPath = path.join(path.dirname(context.filename), 'index.d.ts');

		const requiredTypes = fs.existsSync(indexPath) ? getRequiredTypes(indexPath) : new Set();

		const listedTypes = new Set();

		return {
			listItem(node) {
				const [itemStart] = context.sourceCode.getRange(node);
				const section = sectionHeadings.findLast(heading => context.sourceCode.getRange(heading)[0] < itemStart);
				if (!isApiHeading(section)) {
					return;
				}

				const entry = getTypeEntry(node, context.sourceCode);
				if (!entry) {
					return;
				}

				const {linkNode, typeName} = entry;
				if (!requiredTypes.has(typeName)) {
					return;
				}

				if (listedTypes.has(typeName)) {
					context.report({
						node: linkNode,
						messageId: 'duplicateType',
						data: {typeName},
					});
					return;
				}

				listedTypes.add(typeName);
			},
			'root:exit'() {
				for (const typeName of requiredTypes) {
					if (!listedTypes.has(typeName)) {
						context.report({
							node: apiHeading,
							messageId: 'missingType',
							data: {typeName},
						});
					}
				}
			},
		};
	},
};

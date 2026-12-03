// @ts-check
/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {getTypeEntry} from './readme-type-entry.js';
import {getReadmeTypeExports, releaseReadmeTypeExports} from './readme-type-exports.js';

/**
@type {import('@eslint/markdown').MarkdownRuleDefinition}
*/
export const readmeJSDocSyncRule = {
	meta: {
		type: 'suggestion',
		language: 'markdown/commonmark',
		docs: {
			description: 'Enforces that type descriptions in the README exactly match the first line of their source JSDoc.',
		},
		fixable: 'code',
		messages: {
			mismatch: 'Type description does not match the source JSDoc.\n\nExpected: {{expected}}\n\nFound: {{actual}}',
			missingTypeOrJSDoc: 'Type `{{typeName}}` in `{{filePath}}` either does not exist or lacks JSDoc documentation.',
			fileNotFound: 'Linked file `{{filePath}}` not found.',
		},
		schema: [],
	},
	create(context) {
		if (path.basename(context.filename) !== 'readme.md') {
			return {};
		}

		// Reuse source files within this pass, but reload them on the next lint invocation.
		/**
		@type {Map<string, ts.SourceFile>}
		*/
		const sourceFiles = new Map();
		const indexPath = path.join(path.dirname(context.filename), 'index.d.ts');
		const publicTypes = getReadmeTypeExports(context.sourceCode, indexPath);

		return {
			listItem(node) {
				const entry = getTypeEntry(node, context.sourceCode);
				if (!entry) {
					return;
				}

				const {paragraph, linkNode, filePath, typeName} = entry;
				// Compare the visible description before any trailing HTML comments.
				const lastDescriptionNode = paragraph.children.findLast(child =>
					child.type === 'html' ? !child.value.startsWith('<!--') : child.type !== 'text' || child.value.trim() !== '',
				) ?? linkNode;
				const [, linkEnd] = context.sourceCode.getRange(linkNode);
				const [, descriptionEnd] = context.sourceCode.getRange(lastDescriptionNode);
				const typeDescription = context.sourceCode.text.slice(linkEnd, descriptionEnd).trimEnd().split(' - ').slice(1).join(' - ');

				const absolutePath = path.resolve(path.dirname(context.filename), filePath);

				// A public alias can link to its original declaration or to a re-export in the package's export graph.
				const publicType = publicTypes.get(typeName)?.declaration;
				let declaration;
				if (publicType && (
					path.normalize(publicType.getSourceFile().fileName) === absolutePath
					|| getReadmeTypeExports(context.sourceCode, indexPath, absolutePath).values().some(exportedType => exportedType.declaration === publicType)
				)) {
					declaration = publicType;
				} else {
					let sourceFile = sourceFiles.get(absolutePath);
					if (!sourceFile) {
						let sourceContent;
						try {
							sourceContent = fs.readFileSync(absolutePath, 'utf8');
						} catch {
							return context.report({
								node: linkNode,
								messageId: 'fileNotFound',
								data: {
									filePath: linkNode.url,
								},
							});
						}

						sourceFile = ts.createSourceFile(linkNode.url, sourceContent, ts.ScriptTarget.Latest, true);
						sourceFiles.set(absolutePath, sourceFile);
					}

					if (!publicType) {
						declaration = ts.forEachChild(sourceFile, child =>
							(ts.isTypeAliasDeclaration(child) || ts.isInterfaceDeclaration(child)) && child.name.text === typeName ? child : undefined,
						);
					}
				}

				const jsdoc = declaration && ts.getJSDocCommentsAndTags(declaration).find(comment => ts.isJSDoc(comment));
				// Read the first description line before any block tags, keeping the original spelling of inline links.
				let jsdocDescription = jsdoc?.comment && jsdoc.getSourceFile().text
					.slice(jsdoc.getStart() + 3, jsdoc.tags?.[0]?.getStart() ?? (jsdoc.getEnd() - 2))
					.trim().split(/\r?\n/v, 1)[0]?.trimEnd();

				if (!jsdocDescription) {
					return context.report({
						node: linkNode,
						messageId: 'missingTypeOrJSDoc',
						data: {
							typeName,
							filePath: linkNode.url,
						},
					});
				}

				const tagRegex = /\{@link\s+(?<content>[^\s\}][^\}]*)\}/gv;
				// This simply replaces "{@link SymbolName}" with "`SymbolName`".
				// It doesn't handle captions or external links, for example, "{@link SymbolName | some caption}" simply becomes "`SymbolName | some caption`".
				// For external links, markdown syntax should be used, like "[type-fest](https://github.com/sindresorhus/type-fest)".
				// And for symbols, if just "`SymbolName`" isn't sufficient, then for those specific cases this rule should be disabled.
				jsdocDescription = jsdocDescription.replaceAll(tagRegex, (_, content) => `\`${content}\``);

				if (typeDescription !== jsdocDescription) {
					context.report({
						node,
						messageId: 'mismatch',
						data: {
							expected: jsdocDescription,
							actual: typeDescription,
						},
						// Comments can contain author notes, so leave their paragraph unchanged.
						fix: context.sourceCode.getText(paragraph).includes('<!--')
							? undefined
							: fixer => fixer.replaceText(paragraph, `${context.sourceCode.getText(linkNode)} - ${jsdocDescription}`),
					});
				}
			},
			'root:exit'() {
				releaseReadmeTypeExports(context.sourceCode);
			},
		};
	},
};

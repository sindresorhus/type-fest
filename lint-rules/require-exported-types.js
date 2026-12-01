import ts from 'typescript';
import {getProjectIndexPath} from './project-index-path.js';

// TypeScript replaces the Program when files change, so cached symbols stay within their project snapshot.
const indexExportsByProgram = new WeakMap();

export const requireExportedTypesRule = /** @type {const} */ ({
	meta: {
		type: 'suggestion',
		docs: {
			description: 'Enforce that exported types are also exported from index.d.ts',
			category: 'Best Practices',
			recommended: true,
		},
		messages: {
			missingExport: 'Type `{{typeName}}` is exported from this file but not from index.d.ts. '
				+ 'Add it to index.d.ts or use `// eslint-disable-next-line type-fest/require-exported-types` to ignore.',
			noTypeInfo: 'Rule requires TypeScript type information. Configure `parserServices` in your ESLint config.',
		},
		schema: [
			{
				type: 'object',
				properties: {
					indexFile: {
						type: 'string',
						description: 'Path to the index file (default: "index.d.ts")',
					},
				},
				additionalProperties: false,
			},
		],
	},
	defaultOptions: [],
	create(context) {
		// Only run on TypeScript declaration files in source directory, and skip internal files
		// Convert to forward slashes for consistent path checking across platforms
		const filename = context.filename.replaceAll('\\', '/');
		if (!filename.includes('/source/') || !filename.endsWith('.d.ts') || filename.includes('/internal/')) {
			return {};
		}

		const options = context.options?.[0] ?? {};

		// Get TypeScript type-aware services
		const {parserServices} = context.sourceCode;

		// Type information is required for this rule
		if (!parserServices?.program || !parserServices?.esTreeNodeToTSNodeMap) {
			// Report once per file that type information is required
			return {
				'Program'(node) {
					context.report({
						node,
						messageId: 'noTypeInfo',
					});
				},
			};
		}

		const {program} = parserServices;
		const checker = program.getTypeChecker();
		// Several export names can refer to the same symbol. Distinct symbols may share a declaration name.
		const getExportedSymbols = module => new Set(checker.getExportsOfModule(module).map(symbol =>
			symbol.flags === ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
		));

		const indexPath = getProjectIndexPath(filename, options.indexFile);

		let indexExportsByPath = indexExportsByProgram.get(program);
		if (!indexExportsByPath) {
			indexExportsByPath = new Map();
			indexExportsByProgram.set(program, indexExportsByPath);
		}

		// Reuse index export symbols across files in this Program, resolving aliases to their declarations.
		let indexExports = indexExportsByPath.get(indexPath);
		if (!indexExports) {
			// Get the source file for index.d.ts
			const indexSourceFile = program.getSourceFile(indexPath);
			const indexSymbol = indexSourceFile && checker.getSymbolAtLocation(indexSourceFile);
			indexExports = indexSymbol ? getExportedSymbols(indexSymbol) : new Set();
			indexExportsByPath.set(indexPath, indexExports);
		}

		const checkExportedSymbol = (symbol, sourceFile) => {
			if (indexExports.has(symbol)) {
				return;
			}

			for (const declaration of symbol.declarations ?? []) {
				// Re-exports belong to their original source, so only this file's declarations are checked.
				if (declaration.getSourceFile() !== sourceFile || !(ts.isTypeAliasDeclaration(declaration) || ts.isInterfaceDeclaration(declaration))) {
					continue;
				}

				const declarationNode = parserServices.tsNodeToESTreeNodeMap.get(declaration);
				const typeName = declarationNode.id.name;

				// Skip types starting with underscore (internal/private convention) or inside a declare namespace.
				if (typeName.startsWith('_') || context.sourceCode.getAncestors(declarationNode).some(ancestor => ancestor.type === 'TSModuleDeclaration' && ancestor.declare)) {
					continue;
				}

				context.report({node: declarationNode, messageId: 'missingExport', data: {typeName}});
				return;
			}
		};

		return {
			// Handle type aliases and interfaces from the module's exports, including separate export lists.
			'Program:exit'(node) {
				const sourceFile = parserServices.esTreeNodeToTSNodeMap.get(node);
				const sourceSymbol = checker.getSymbolAtLocation(sourceFile);
				if (!sourceSymbol) {
					return;
				}

				for (const symbol of getExportedSymbols(sourceSymbol)) {
					checkExportedSymbol(symbol, sourceFile);
				}
			},
		};
	},
});

import path from 'node:path';
import ts from 'typescript';
import {withDeclarationExtension} from './declaration-extension.js';

// An extensionless import may already resolve to a directory's declaration entry point.
function getDeclarationImportPath(importPath, filename) {
	const {resolvedModule} = ts.resolveModuleName(importPath, filename, {moduleResolution: ts.ModuleResolutionKind.Bundler}, ts.sys);
	if (resolvedModule?.extension === ts.Extension.Dts) {
		const relative = path.relative(path.dirname(filename), resolvedModule.resolvedFileName).replaceAll(path.sep, '/');
		return relative.startsWith('../') ? relative : `./${relative}`;
	}

	return withDeclarationExtension(importPath);
}

export const importPathRule = /** @type {const} */ ({
	meta: {
		type: 'problem',
		docs: {
			description: 'Enforces import paths to end with a \'.d.ts\' extension.',
		},
		fixable: 'code',
		messages: {
			incorrectImportPath:
                'Import path \'{{importPath}}\' must end with a \'.d.ts\' extension. Use \'{{fixedImportPath}}\' instead.',
		},
		schema: [],
	},
	defaultOptions: [],
	create(context) {
		return {
			'ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, TSImportType'(node) {
				// Exit if not an import or export from a module
				if (!node.source) {
					return;
				}

				const importPath = node.source.value;

				// Check only relative paths that do not already use the declaration extension.
				if (!(importPath.startsWith('./') || importPath.startsWith('../')) || importPath.endsWith('.d.ts')) {
					return;
				}

				const fixedImportPath = getDeclarationImportPath(importPath, context.filename);

				context.report({
					node: node.source,
					messageId: 'incorrectImportPath',
					fix(fixer) {
						// Serialize the decoded path before wrapping it in the rule's single quotes.
						const escapedImportPath = JSON.stringify(fixedImportPath).slice(1, -1).replaceAll('\'', String.raw`\'`);
						return fixer.replaceText(node.source, `'${escapedImportPath}'`);
					},
					data: {importPath, fixedImportPath},
				});
			},
		};
	},
});

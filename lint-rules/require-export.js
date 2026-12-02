export const requireExportRule = /** @type {const} */ ({
	meta: {
		type: 'problem',
		docs: {
			description: 'Ensure .d.ts files always have `export {}` to avoid being treated as global',
			category: 'Best Practices',
			recommended: true,
		},
		messages: {
			noEmptyExport: 'File must have `export {}` to ensure it is treated as a module.',
		},
		fixable: 'code',
	},
	defaultOptions: [],
	create(context) {
		const filename = context.filename.replaceAll('\\', '/');

		// Only check source .d.ts files
		if (!filename.includes('/source/') || !filename.endsWith('.d.ts')) {
			return {};
		}

		return {
			Program(node) {
				// Check for a top-level `export {}`, because a namespace export does not make the file a module.
				const hasEmptyExport = node.body.some(statement => statement.type === 'ExportNamedDeclaration'
					&& !statement.declaration && statement.specifiers.length === 0 && !statement.source);

				if (!hasEmptyExport) {
					context.report({
						node,
						messageId: 'noEmptyExport',
						fix(fixer) {
							// Add export {} at the end of the file using its line endings.
							const newline = context.sourceCode.text.includes('\r\n') ? '\r\n' : '\n';
							return fixer.insertTextAfter(node, `${newline}export {};${newline}`);
						},
					});
				}
			},
		};
	},
});

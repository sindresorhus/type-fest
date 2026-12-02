import path from 'node:path';
import {withDeclarationExtension} from './declaration-extension.js';

export const sourceFilesExtensionRule = /** @type {const} */ ({
	meta: {
		type: 'problem',
		docs: {
			description: 'Enforces source files to end with a \'.d.ts\' extension.',
		},
		fixable: 'code',
		messages: {
			incorrectFilename:
				'Filename \'{{filename}}\' must end with a \'.d.ts\' extension. Use \'{{fixedFilename}}\' instead.',
		},
		schema: [],
	},
	defaultOptions: [],
	create(context) {
		const filename = path.basename(context.filename);

		if (filename.endsWith('.d.ts')) {
			return {};
		}

		return {
			Program(node) {
				const fixedFilename = withDeclarationExtension(filename);

				context.report({
					loc: {column: 0, line: 1}, // Report error on start of the file
					node,
					messageId: 'incorrectFilename',
					data: {filename, fixedFilename},
				});
			},
		};
	},
});

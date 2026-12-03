import path from 'node:path';
import {test} from 'node:test';
import {Linter} from 'eslint';
import tsParser from '@typescript-eslint/parser';
import {createFixtures, fence, jsdoc} from './testing-utilities.js';
import {requireExportedTypesRule} from './require-exported-types.js';
import {validateJSDocCodeblocksRule} from './validate-jsdoc-codeblocks.js';

test('an internal parent directory does not hide a project’s public declarations', t => {
	const publicDeclaration = `${jsdoc(fence('const value: number = \'wrong\';'))}\nexport type Example = string;\nexport {};\n`;
	const {fixturePath} = createFixtures(cleanup => t.after(cleanup), {
		'internal/project/package.json': '{"type":"module"}',
		'internal/project/tsconfig.json': '{"include":["**/*.d.ts"]}',
		'internal/project/index.d.ts': 'export {};\n',
		'internal/project/source/public.d.ts': publicDeclaration,
		'internal/project/source/internal/private.d.ts': publicDeclaration,
	});
	const project = fixturePath('internal/project');
	const linter = new Linter({cwd: project});
	const configuration = [{
		files: ['**/*.d.ts'],
		languageOptions: {parser: tsParser, parserOptions: {project: './tsconfig.json', tsconfigRootDir: project}},
		plugins: {local: {rules: {exports: requireExportedTypesRule, examples: validateJSDocCodeblocksRule}}},
		rules: {'local/exports': 'error', 'local/examples': 'error'},
	}];
	const publicMessages = linter.verify(publicDeclaration, configuration, {filename: path.join(project, 'source/public.d.ts')});
	t.assert.deepStrictEqual(publicMessages.map(({messageId}) => messageId), ['invalidCodeblock', 'missingExport']);
	t.assert.deepStrictEqual(linter.verify(publicDeclaration, configuration, {filename: path.join(project, 'source/internal/private.d.ts')}), []);
});

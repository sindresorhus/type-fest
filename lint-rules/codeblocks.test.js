import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getCodeblocks} from './codeblocks.js';

for (const newline of ['\n', '\r\n']) {
	const lineEndingName = newline === '\n' ? 'LF' : 'CRLF';
	test(`fence scanning preserves ${lineEndingName} bodies, languages and offsets`, () => {
		const indentation = ' \t';
		const first = [`${indentation}\`\`\` ts `, `${indentation}const marker = 'inline \`\`\`';`, `${indentation}\`\`\` `].join(newline);
		const second = ['```json', '```ts', 'not TypeScript !!!', '```'].join(newline);
		const unfinished = ['```ts', 'unfinished', '```typescript', 'still unfinished'].join(newline);
		const text = [first, second, unfinished].join(newline);
		const blocks = [...getCodeblocks(text)];
		assert.deepEqual(blocks, [{
			code: `${indentation}const marker = 'inline \`\`\`';${newline}`,
			language: ` ts ${newline === '\r\n' ? '\r' : ''}`,
			indent: indentation,
			index: 0,
			codeStart: text.indexOf(`${indentation}const marker`),
		}, {
			code: ['```ts', 'not TypeScript !!!', ''].join(newline),
			language: `json${newline === '\r\n' ? '\r' : ''}`,
			indent: '',
			index: text.indexOf('```json'),
			codeStart: text.indexOf('```ts', text.indexOf('```json')),
		}]);
	});
}

test('fence scanning accepts an EOF closing fence and ignores incomplete blocks', () => {
	assert.deepEqual([...getCodeblocks('```ts\n```')], [{code: '', language: 'ts', indent: '', index: 0, codeStart: 6}]);
	assert.deepEqual([...getCodeblocks('```')], []);
	assert.deepEqual([...getCodeblocks('```ts\nconst value = 1;')], []);
	assert.deepEqual([...getCodeblocks('Inline ```ts\nconst value = 1;\n```')], []);
});

test('a wider backtick fence protects shorter runs within the example', () => {
	const text = ['````ts', '```', 'type Value = 1;', '`````', '```ts', 'type Other = 2;', '```'].join('\n');
	const [first, second] = getCodeblocks(text);
	assert.deepEqual(first, {code: '```\ntype Value = 1;\n', language: 'ts', indent: '', index: 0, codeStart: 7});
	assert.equal(second.code, 'type Other = 2;\n');
});

test('tilde fences protect shorter runs and unescaped backticks', () => {
	const text = ['~~~~text with `backticks`', '~~~', '```ts', 'type Example = 1;', '```', '~~~~~', '~~~ts', 'type Checked = 2;', '~~~~'].join('\n');
	const blocks = [...getCodeblocks(text)];
	assert.deepEqual(blocks.map(({code, language}) => ({code, language})), [
		{code: '~~~\n```ts\ntype Example = 1;\n```\n', language: 'text with `backticks`'},
		{code: 'type Checked = 2;\n', language: 'ts'},
	]);
});

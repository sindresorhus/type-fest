import assert from 'node:assert/strict';
import path from 'node:path';
import {test} from 'node:test';
import ts from 'typescript';

test('ReadonlyDate keeps the data fields on an augmented Date but removes its setters', () => {
	// An augmentation in test-d would change Date for every type test.
	const filename = path.join(import.meta.dirname, 'readonly-date-fixture.ts');
	const source = `
import {expectTypeOf} from 'nz';
import type {ReadonlyDate} from '../index.d.ts';

declare global {
	interface Date {
		settings?: 'local' | 'utc';
		setApplicationOffset?(minutes: number): void;
		setLegacyClock: Function;
		setUntypedClock: any;
	}
}

declare const date: ReadonlyDate;
expectTypeOf(date.settings).toBe<'local' | 'utc' | undefined>();
expectTypeOf<'setApplicationOffset'>().not.toBeAssignableTo<keyof ReadonlyDate>();
// @ts-expect-error A loosely typed function still cannot change a readonly date.
date.setLegacyClock();
// @ts-expect-error An untyped setter cannot be called through a readonly date either.
date.setUntypedClock();
// @ts-expect-error The additional data field is readonly too.
date.settings = 'utc';
`;
	const options = {
		module: ts.ModuleKind.NodeNext,
		target: ts.ScriptTarget.ES2020,
		exactOptionalPropertyTypes: true,
		strict: true,
		noEmit: true,
		skipLibCheck: true,
		types: [],
	};
	const host = ts.createCompilerHost(options);
	const {getSourceFile} = host;
	host.getSourceFile = (name, languageVersion, ...arguments_) => name === filename
		? ts.createSourceFile(name, source, languageVersion)
		: getSourceFile(name, languageVersion, ...arguments_);
	const program = ts.createProgram([filename], options, host);
	const messages = ts.getPreEmitDiagnostics(program).map(({messageText}) => ts.flattenDiagnosticMessageText(messageText, '\n'));
	assert.deepEqual(messages, []);
});

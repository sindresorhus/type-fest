import assert from 'node:assert/strict';
import path from 'node:path';
import {test} from 'node:test';
import ts from 'typescript';
import {createFSBackedSystem, createVirtualTypeScriptEnvironment} from '@typescript/vfs';

for (const instanceType of ['{}', 'unknown']) {
	test(`a platform declaration returning ${instanceType} preserves other platform types and rejects arbitrary values`, () => {
		const root = path.join(import.meta.dirname, '..');
		const filename = path.join(import.meta.dirname, 'structured-cloneable-fixture.ts');
		// Region Capture's CropTarget intentionally has no instance members. Isolate that declaration from other tests.
		const source = `
import {expectTypeOf} from 'nz';
import type {IsAny, StructuredCloneable} from '../index.d.ts';

declare global {
	var CropTarget: {new (): ${instanceType}};
}

expectTypeOf<() => void>().not.toBeAssignableTo<StructuredCloneable>();
expectTypeOf<{callback: () => void}>().not.toBeAssignableTo<StructuredCloneable>();
expectTypeOf<symbol>().not.toBeAssignableTo<StructuredCloneable>();
expectTypeOf<unknown>().not.toBeAssignableTo<StructuredCloneable>();
expectTypeOf<IsAny<StructuredCloneable>>().toBe<false>();
expectTypeOf<{}>().toBeAssignableTo<StructuredCloneable>();
expectTypeOf<{label: string; createdAt: Date}>().toBeAssignableTo<StructuredCloneable>();
expectTypeOf<ImageBitmap>().toBeAssignableTo<StructuredCloneable>();
expectTypeOf<Blob>().toBeAssignableTo<StructuredCloneable>();
`;
		const files = new Map([[filename, source]]);
		const system = createFSBackedSystem(files, root, ts);
		const {languageService} = createVirtualTypeScriptEnvironment(system, [filename], ts, {
			module: ts.ModuleKind.NodeNext,
			target: ts.ScriptTarget.ESNext,
			strict: true,
			exactOptionalPropertyTypes: true,
			types: [],
		});
		try {
			const messages = languageService.getSemanticDiagnostics(filename).map(({messageText}) => ts.flattenDiagnosticMessageText(messageText, '\n'));
			assert.deepEqual(messages, []);
		} finally {
			languageService.dispose();
		}
	});
}

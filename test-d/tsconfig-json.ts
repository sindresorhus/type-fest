import {expectTypeOf} from 'nz';
import type {PluginImport} from 'typescript';
import type {Jsonifiable, TsConfigJson} from '../index.d.ts';

const tsConfig: TsConfigJson = {};

expectTypeOf(tsConfig.compileOnSave).toBe<boolean | undefined>();
expectTypeOf(tsConfig.compilerOptions).toBe<TsConfigJson.CompilerOptions | undefined>();
expectTypeOf(tsConfig.exclude).toBe<string[] | undefined>();
expectTypeOf(tsConfig.extends).toBe<string | string[] | undefined>();
expectTypeOf(tsConfig.files).toBe<string[] | undefined>();
expectTypeOf(tsConfig.include).toBe<string[] | undefined>();
expectTypeOf(tsConfig.references).toBe<TsConfigJson.References[] | undefined>();
expectTypeOf(tsConfig.typeAcquisition).toBe<TsConfigJson.TypeAcquisition | undefined>();
expectTypeOf(tsConfig).toBeAssignableTo<Jsonifiable>();

expectTypeOf(tsConfig.compilerOptions?.noCheck).toBe<boolean | undefined>();

// `--lib` names that `tsc` accepts must be accepted here too.
({compilerOptions: {lib: ['es2016', 'es2016.intl']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['ES2016.Intl']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['esnext.sharedmemory']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['ESNext.SharedMemory']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['esnext.date']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['ESNext.Date']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['esnext.typedarrays']}}) satisfies TsConfigJson;
({compilerOptions: {lib: ['ESNext.TypedArrays']}}) satisfies TsConfigJson;

// A lib name that `tsc` rejects must be rejected here too, otherwise a typo passes silently. `es2022.sharedmemory` is the odd one out: TypeScript has no `lib.es2022.sharedmemory.d.ts`.
type Lib = NonNullable<TsConfigJson.CompilerOptions['lib']>[number];

expectTypeOf<'es2024.sharedmemory'>().toBeAssignableTo<Lib>();
// @ts-expect-error -- There is no `es2022.sharedmemory` lib.
expectTypeOf<'es2022.sharedmemory'>().toBeAssignableTo<Lib>();
// @ts-expect-error -- There is no `ES2022.SharedMemory` lib either.
expectTypeOf<'ES2022.SharedMemory'>().toBeAssignableTo<Lib>();
// @ts-expect-error -- There is no such lib.
expectTypeOf<'not-a-real-lib'>().toBeAssignableTo<Lib>();

// The compiler rejects a boolean for `generateTrace` with "requires a value of type string".
({compilerOptions: {generateTrace: 'trace'}}) satisfies TsConfigJson;
// @ts-expect-error -- the compiler requires a string here
({compilerOptions: {generateTrace: true}}) satisfies TsConfigJson;

// The compiler compares these values case-insensitively and the TSConfig reference documents the camelCase spellings, so the common spellings are accepted.
({watchOptions: {watchFile: 'useFsEvents'}}) satisfies TsConfigJson;
({watchOptions: {watchFile: 'fixedPollingInterval'}}) satisfies TsConfigJson;
({watchOptions: {watchDirectory: 'fixedChunkSizePolling'}}) satisfies TsConfigJson;
({watchOptions: {fallbackPolling: 'dynamicPriority'}}) satisfies TsConfigJson;

// The watch strategies are only valid under `watchOptions`: tsc answers "Unknown compiler option" for them inside `compilerOptions`, so a config written from this type must not compile here.
// @ts-expect-error
({compilerOptions: {watchFile: 'fixedPollingInterval'}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {watchDirectory: 'useFsEvents'}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {fallbackPolling: 'fixedInterval'}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {watch: true}}) satisfies TsConfigJson;

// `listFilesOnly` is a command-line-only flag: tsc answers "can only be specified on command line" for it inside `compilerOptions`, so a config written from this type must not compile here.
// @ts-expect-error
({compilerOptions: {listFilesOnly: true}}) satisfies TsConfigJson;

// Every accepted compiler spelling has a lowercase counterpart, while arbitrary names stay rejected.
expectTypeOf<Lowercase<TsConfigJson.CompilerOptions.Module>>().toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<Lowercase<TsConfigJson.CompilerOptions.NewLine>>().toBeAssignableTo<TsConfigJson.CompilerOptions.NewLine>();
expectTypeOf<Lowercase<TsConfigJson.CompilerOptions.Target>>().toBeAssignableTo<TsConfigJson.CompilerOptions.Target>();
expectTypeOf<Lowercase<Lib>>().toBeAssignableTo<Lib>();

({compilerOptions: {module: 'NodeNext', target: 'ES2025', newLine: 'CRLF', lib: ['ES2025.Float16', 'DOM.AsyncIterable']}}) satisfies TsConfigJson;
({compilerOptions: {module: 'nodenext', target: 'es2025', newLine: 'crlf', lib: ['es2025.float16', 'dom.asynciterable']}}) satisfies TsConfigJson;
expectTypeOf<'node-next'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'ES2100'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Target>();
expectTypeOf<'CR'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.NewLine>();
expectTypeOf<string>().not.toBeAssignableTo<Lib>();
expectTypeOf<unknown>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();

// TypeScript 6.0 deprecated these options and values, and TypeScript 7.0 removed them.
({compilerOptions: {alwaysStrict: true, esModuleInterop: true, allowSyntheticDefaultImports: true}}) satisfies TsConfigJson;
({compilerOptions: {moduleResolution: 'bundler', paths: {'#/*': ['./source/*']}}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {baseUrl: '.'}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {outFile: 'out.js'}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {downlevelIteration: true}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {alwaysStrict: false}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {esModuleInterop: false}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {allowSyntheticDefaultImports: false}}) satisfies TsConfigJson;
expectTypeOf<'ES5'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Target>();
expectTypeOf<'es5'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Target>();
expectTypeOf<'AMD'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'UMD'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'System'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'None'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'amd'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'umd'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'system'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'none'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.Module>();
expectTypeOf<'classic'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.ModuleResolution>();
expectTypeOf<'node'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.ModuleResolution>();
expectTypeOf<'node10'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.ModuleResolution>();
expectTypeOf<'Classic'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.ModuleResolution>();
expectTypeOf<'Node'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.ModuleResolution>();
expectTypeOf<'Node10'>().not.toBeAssignableTo<TsConfigJson.CompilerOptions.ModuleResolution>();

// Language service plugins receive their options from the same object as `name`.
({
	compilerOptions: {
		plugins: [
			{name: 'typescript-styled-plugin', validate: false, lint: {validProperties: ['custom-property']}},
			{name: 'example-plugin', flags: [true, null, 2]},
			{name: 'optional-plugin', validate: undefined},
		],
	},
}) satisfies TsConfigJson;
expectTypeOf<{name: 'example-plugin'}>().toBeAssignableTo<TsConfigJson.CompilerOptions.Plugin>();
// @ts-expect-error Plugin options must be JSON values.
({compilerOptions: {plugins: [{name: 'example-plugin', configure: () => false}]}}) satisfies TsConfigJson;
// @ts-expect-error Plugin configuration still needs a name.
({compilerOptions: {plugins: [{validate: false}]}}) satisfies TsConfigJson;

// TypeScript's own plugin interface does not have a string index signature.
declare const appPlugin: PluginImport & {validate?: boolean};
({compilerOptions: {plugins: [appPlugin]}}) satisfies TsConfigJson;

({
	$schema: 'https://json.schemastore.org/tsconfig',
	compilerOptions: {strict: true},
}) satisfies TsConfigJson;
({$schema: './schemas/tsconfig.json', extends: './tsconfig.base.json'}) satisfies TsConfigJson;
expectTypeOf<TsConfigJson['$schema']>().toBe<string | undefined>();
expectTypeOf<{$schema: false}>().not.toBeAssignableTo<TsConfigJson>();

// TypeScript 7 can keep declarations from separate installs of the same version independent.
({compilerOptions: {deduplicatePackages: false}}) satisfies TsConfigJson;
({compilerOptions: {deduplicatePackages: true}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {deduplicatePackages: 'false'}}) satisfies TsConfigJson;

// TypeScript 7.0 accepts this as a CLI flag and ignores it in tsconfig.json.
// @ts-expect-error
({watchOptions: {watchInterval: 250}}) satisfies TsConfigJson;
// @ts-expect-error
({compilerOptions: {watchInterval: 250}}) satisfies TsConfigJson;

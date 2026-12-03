import {expectTypeOf} from 'nz';
import type {PackageJson, LiteralUnion, JsonObject, JsonValue} from '../index.d.ts';

const packageJson: PackageJson = {};

expectTypeOf(packageJson.name).toBe<string | undefined>();
expectTypeOf(packageJson.version).toBe<string | undefined>();
expectTypeOf(packageJson.description).toBe<string | undefined>();
expectTypeOf(packageJson.keywords).toBe<string[] | undefined>();
expectTypeOf(packageJson.homepage).toBe<LiteralUnion<'.', string> | undefined>();
expectTypeOf(packageJson.bugs).toBe<PackageJson.BugsLocation | undefined>();
expectTypeOf(packageJson.license).toBe<string | undefined>();
expectTypeOf(packageJson.licenses).toBe<Array<{type?: string; url?: string}> | undefined>();
expectTypeOf(packageJson.author).toBe<PackageJson.Person | undefined>();
expectTypeOf(packageJson.contributors).toBe<PackageJson.Person[] | undefined>();
expectTypeOf(packageJson.maintainers).toBe<PackageJson.Person[] | undefined>();
expectTypeOf(packageJson.files).toBe<string[] | undefined>();
expectTypeOf(packageJson.main).toBe<string | undefined>();
expectTypeOf(packageJson.packageManager).toBe<string | undefined>();
expectTypeOf(packageJson.bin).toBe<string | Partial<Record<string, string>> | undefined>();
expectTypeOf(packageJson.types).toBe<string | undefined>();
expectTypeOf(packageJson.typings).toBe<string | undefined>();
expectTypeOf(packageJson.man).toBe<string | string[] | undefined>();
expectTypeOf(packageJson.directories).toBe<PackageJson.DirectoryLocations | undefined>();
expectTypeOf(
	packageJson.repository,
).toBe<string | {type: string; url: string; directory?: string} | undefined>();
expectTypeOf(packageJson.scripts).toBe<PackageJson.Scripts | undefined>();
expectTypeOf(packageJson.config).toBe<JsonObject | undefined>();
expectTypeOf(packageJson.dependencies).toBe<PackageJson.Dependency | undefined>();
expectTypeOf(packageJson.devDependencies).toBe<PackageJson.Dependency | undefined>();
expectTypeOf(
	packageJson.optionalDependencies,
).toBe<PackageJson.Dependency | undefined>();
expectTypeOf(packageJson.peerDependencies).toBe<PackageJson.Dependency | undefined>();
expectTypeOf(packageJson.bundleDependencies).toBe<string[] | undefined>();
expectTypeOf(packageJson.bundledDependencies).toBe<string[] | undefined>();
expectTypeOf<{bundleDependencies: true}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{bundledDependencies: false}>().not.toBeAssignableTo<PackageJson>();
({bundleDependencies: ['parser'], bundledDependencies: ['formatter']}) satisfies PackageJson;
// @ts-expect-error The value is a list of dependency names.
({bundleDependencies: 'parser'}) satisfies PackageJson;
expectTypeOf(packageJson.resolutions).toBe<PackageJson.Dependency | undefined>();
expectTypeOf<string>().toBe<keyof PackageJson.Dependency>();
expectTypeOf(packageJson.workspaces).toBe<PackageJson.WorkspaceConfig | string[] | undefined>();
({foo: '1.0.0'}) satisfies PackageJson['overrides'];
({foo: {'.': '1.0.0', bar: '1.0.0'}}) satisfies PackageJson['overrides'];
({baz: {bar: {foo: '1.0.0'}}}) satisfies PackageJson['overrides'];
({foo: undefined}) satisfies PackageJson['overrides'];
({foo: {bar: undefined}}) satisfies PackageJson['overrides'];
expectTypeOf<string>().toBe<keyof PackageJson.DependencyOverrides>();
({
	name: 'unicorn',
	version: '>= 1.0.0',
	onFail: 'ignore',
}) satisfies PackageJson.DevEngineDependency;
expectTypeOf(packageJson.engines?.node).toBe<string | undefined>();
expectTypeOf(packageJson.engines?.npm).toBe<string | undefined>();
expectTypeOf(packageJson.engines?.pnpm).toBe<string | undefined>();
expectTypeOf(packageJson.engines?.yarn).toBe<string | undefined>();
expectTypeOf(packageJson.engineStrict).toBe<boolean | undefined>();
expectTypeOf(packageJson.os).toBeAssignableTo<
	| undefined
	| Array<LiteralUnion<
		'darwin' | 'linux' | 'win32' | '!darwin' | '!linux' | '!win32',
		string
	>>>();
expectTypeOf(packageJson.cpu).toBeAssignableTo<
	| undefined
	| Array<LiteralUnion<
		'x64' | 'ia32' | 'arm' | 'mips' | '!x64' | '!ia32' | '!arm' | '!mips',
		string
	>>>();
({'#unicorn': 'unicorn'}) satisfies PackageJson.Imports;
({
	'#unicorn': {
		import: {browser: 'unicorn', node: 'pony'},
		require: ['./fallback-1', './fallback-2', {default: './fallback-3', browser: null}],
		custom: null,
		default: 'horse',
	},
}) satisfies PackageJson.Imports;
({
	'./unicorn': {
		import: {browser: './unicorn.js', node: './pony.js'},
		require: ['./fallback-1', './fallback-2', {default: './fallback-3', browser: null}],
		custom: null,
		default: './horse.js',
	},
}) satisfies PackageJson.Exports;
expectTypeOf<{
	'./unicorn': undefined;
}>().not.toBeAssignableTo<PackageJson.Exports>();
// @ts-expect-error
const imports: PackageJson.Imports = {unicorn: 'unicorn'};
expectTypeOf(packageJson.preferGlobal).toBe<boolean | undefined>();
expectTypeOf(packageJson.private).toBe<boolean | undefined>();
expectTypeOf(packageJson.publishConfig).toBe<PackageJson.PublishConfig | undefined>();
expectTypeOf(packageJson.module).toBe<string | undefined>();
expectTypeOf(packageJson.esnext).toBe<
	| string
	| {
		[moduleName: string]: string | undefined;
		main?: string;
		browser?: string;
	}
	| undefined>();
expectTypeOf(packageJson.jspm).toBe<PackageJson | undefined>();

// Undefined assigns
({dep: undefined}) satisfies PackageJson.Dependency;
({engine: undefined}) satisfies typeof packageJson['engines'];
({unknownScript: undefined}) satisfies typeof packageJson['scripts'];
({bin: undefined}) satisfies typeof packageJson['bin'];
({
	'>=4': {
		'*': ['src'],
		somethingElse: undefined,
	},
	'<4': undefined,
}) satisfies typeof packageJson['typesVersions'];

// Must reject an object that contains properties with `undefined` values.
// See https://github.com/sindresorhus/type-fest/issues/272
declare function setConfig(config: JsonObject): void;

// @ts-expect-error
setConfig({bugs: undefined});
// @ts-expect-error
setConfig({bugs: {life: undefined}});

expectTypeOf<{bugs: undefined}>().not.toBeAssignableTo<JsonObject>();
expectTypeOf<{bugs: {life: undefined}}>().not.toBeAssignableTo<JsonObject>();

({}) satisfies JsonObject;
({bugs: 42}) satisfies JsonObject;
({bugs: [42]}) satisfies JsonObject;
({bugs: {life: 42}}) satisfies JsonObject;

// `PackageJson` should be a valid `JsonObject`.
// See https://github.com/sindresorhus/type-fest/issues/79
type UnknownRecord = Record<string, unknown>;

const unknownRecord: UnknownRecord = {};
const jsonObject: JsonObject = {};

expectTypeOf(packageJson).toBeAssignableTo<UnknownRecord>();
expectTypeOf(unknownRecord).not.toBeAssignableTo<PackageJson>();

expectTypeOf(jsonObject).toBeAssignableTo<PackageJson>();
expectTypeOf(packageJson).toBeAssignableTo<JsonObject>();

// Known limitation: Some nested types include `undefined` in their index signatures, so a value typed with one of them is not a `JsonObject`, and therefore not a `PackageJson`. `satisfies` keeps the literal type, which works.
// See https://github.com/sindresorhus/type-fest/issues/547
declare const scripts: PackageJson.Scripts;
expectTypeOf({scripts}).not.toBeAssignableTo<PackageJson>();
expectTypeOf({...packageJson, version: '2.0.0'}).not.toBeAssignableTo<PackageJson>();
expectTypeOf({scripts: {test: 'xo'} satisfies PackageJson.Scripts}).toBeAssignableTo<PackageJson>();

// The type describes a manifest as a reader sees it, so the loose forms npm tolerates when writing are not accepted.
// @ts-expect-error
({keywords: 'modules, stdlib, util'}) satisfies PackageJson;
// @ts-expect-error
({author: {email: 'a@example.com'}}) satisfies PackageJson;
// @ts-expect-error
({repository: {url: 'git+https://github.com/npm/cli.git'}}) satisfies PackageJson;

// `funding` accepts an array of string URLs and funding objects, alongside a single string or a single object.
['https://example.com/donate', {type: 'github', url: 'https://github.com/sponsors/x'}] satisfies PackageJson['funding'];

// A fallback `exports` array may contain `null` entries, which mean the module cannot be imported when nothing else in the array resolves.
({'./c': ['./c.js', null]}) satisfies PackageJson.Exports;
['./c.js', null] satisfies PackageJson.Exports;
// A null entry does not prevent a later valid fallback from resolving.
[null, {node: './node.js', default: './browser.js'}] satisfies PackageJson.Exports;
expectTypeOf<[{type: 'github'}]>().not.toBeAssignableTo<PackageJson['funding']>();
expectTypeOf<{gypfile: 'false'}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{libc: true}>().not.toBeAssignableTo<PackageJson>();

// `gypfile` and `libc` are documented npm fields. Without a declaration they fell through to the index signature, so reading them back gave `JsonValue | undefined`.
declare const documentedFields: PackageJson;
expectTypeOf(documentedFields.gypfile).toBe<boolean | undefined>();
({gypfile: true}) satisfies PackageJson;
({libc: ['glibc', 'musl']}) satisfies PackageJson;
({libc: ['!musl']}) satisfies PackageJson;
({libc: ['glibc']}) satisfies PackageJson;
// The npm docs show `libc` as a single string, and npm also accepts an array.
({libc: 'glibc'}) satisfies PackageJson;
({os: ['linux'], libc: 'musl'}) satisfies PackageJson;
expectTypeOf<{libc: [true]}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf(documentedFields.libc).toBe<
	| undefined
	| LiteralUnion<'glibc' | 'musl' | '!glibc' | '!musl', string>
	| Array<LiteralUnion<'glibc' | 'musl' | '!glibc' | '!musl', string>>>();

// Nested fallback arrays resolve recursively for both package exports and imports.
[null, ['./entry.js']] satisfies PackageJson.Exports;
({'#nested': [[], [null, './entry.js']]}) satisfies PackageJson.Imports;
({exports: {'.': [['./entry.js']]}}) satisfies PackageJson;

({
	'.': [{node: [[], [null, {import: [['./entry.js']], require: './entry.cjs'}]]}, './fallback.js'],
	'./features/*': [[{browser: ['./browser/*.js'], default: [['./features/*.js']]}]],
	'./blocked': [[null, []]],
}) satisfies PackageJson.Exports;
({
	'#features/*': [[{node: ['external-package/*'], default: [['./features/*.js']]}]],
}) satisfies PackageJson.Imports;
[] satisfies PackageJson.Exports;
[[[]], [null, [null]]] satisfies PackageJson.Exports;
({exports: [], imports: {'#empty': [[[]]]}}) satisfies PackageJson;

expectTypeOf<number>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<[[number]]>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<[{node: [[false]]}]>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<undefined>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<[[undefined]]>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<[{default: undefined}]>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<unknown>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<unknown[][]>().not.toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<{'#invalid': [[number]]}>().not.toBeAssignableTo<PackageJson.Imports>();
expectTypeOf<any[][]>().toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<never[][]>().toBeAssignableTo<PackageJson.Exports>();
expectTypeOf<PackageJson.Exports>().not.toBe<any>();
expectTypeOf<PackageJson.Exports>().not.toBe<never>();

function exportsAsJson<Value extends PackageJson.Exports>(value: Value): JsonValue {
	return value;
}

expectTypeOf(exportsAsJson([null, [{node: [['./entry.js']]}]])).toBe<JsonValue>();

// Required peers may explicitly disable optionality or use the default metadata.
({peerDependencies: {react: '*'}, peerDependenciesMeta: {react: {optional: false}}}) satisfies PackageJson;
({peerDependencies: {react: '*'}, peerDependenciesMeta: {react: {}}}) satisfies PackageJson;

function manifestWithPeerOptionality(optional: boolean): PackageJson {
	return {peerDependencies: {react: '*'}, peerDependenciesMeta: {react: {optional}}};
}

expectTypeOf(packageJson.peerDependenciesMeta?.['react']?.optional).toBe<boolean | undefined>();
({peerDependenciesMeta: {required: {optional: false}, defaulted: {}, integration: {optional: true}}}) satisfies PackageJson;
expectTypeOf<{peerDependenciesMeta: {react: {optional: 'false'}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{peerDependenciesMeta: {react: {optional: 0}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{peerDependenciesMeta: {react: {optional: null}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{peerDependenciesMeta: {react: {optional: undefined}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{peerDependenciesMeta: {react: {optional: unknown}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{peerDependenciesMeta: {react: {optional: any}}}>().toBeAssignableTo<PackageJson>();
expectTypeOf<{peerDependenciesMeta: {react: {optional: never}}}>().toBeAssignableTo<PackageJson>();

function readPeerOptionality<Manifest extends PackageJson>(manifest: Manifest): boolean | undefined {
	return manifest.peerDependenciesMeta?.['react']?.optional;
}

declare function preservePeerManifest<const Manifest extends PackageJson>(manifest: Manifest): Manifest;
const inferredRequiredPeer = preservePeerManifest({peerDependenciesMeta: {react: {optional: false}}});
expectTypeOf(inferredRequiredPeer.peerDependenciesMeta.react.optional).toBe<false>();
// @ts-expect-error The inferred flag remains readonly even when assigned its existing value.
inferredRequiredPeer.peerDependenciesMeta.react.optional = false;

({allowScripts: {esbuild: true, 'canvas': false, 'sharp@0.34.0': true}}) satisfies PackageJson;
({allowScripts: {}}) satisfies PackageJson;
expectTypeOf<PackageJson['allowScripts']>().toBe<Partial<Record<string, boolean>> | undefined>();
expectTypeOf<PackageJson['allowScripts']>().not.toBe<any>();
expectTypeOf<{allowScripts: {esbuild: 'true'}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{allowScripts: {esbuild: 1}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{allowScripts: string[]}>().not.toBeAssignableTo<PackageJson>();

({
	dependenciesMeta: {
		'@scope/native': {built: false, optional: true, unplugged: true},
		'local-button': {injected: true},
		'workspace-plugin': {custom: {enabled: true}},
	},
}) satisfies PackageJson;
expectTypeOf(packageJson.dependenciesMeta?.['@scope/native']?.built).toBe<boolean | undefined>();
expectTypeOf(packageJson.dependenciesMeta?.['@scope/native']?.optional).toBe<boolean | undefined>();
expectTypeOf(packageJson.dependenciesMeta?.['@scope/native']?.unplugged).toBe<boolean | undefined>();
expectTypeOf(packageJson.dependenciesMeta?.['local-button']?.injected).toBe<boolean | undefined>();
expectTypeOf<{dependenciesMeta: {'@scope/native': {built: 'false'}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{dependenciesMeta: {'local-button': {injected: 1}}}>().not.toBeAssignableTo<PackageJson>();

({publishConfig: {access: 'public', provenance: true}}) satisfies PackageJson;
({publishConfig: {provenance: false}}) satisfies PackageJson;
({publishConfig: {'provenance-file': 'attestations/bundle.json'}}) satisfies PackageJson;
expectTypeOf<PackageJson.PublishConfig['provenance']>().toBe<boolean | undefined>();
expectTypeOf<PackageJson.PublishConfig['provenance-file']>().toBe<string | undefined>();
expectTypeOf<{publishConfig: {provenance: 'true'}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {'provenance-file': false}}>().not.toBeAssignableTo<PackageJson>();

// Bun accepts shared and named dependency catalogs at either place in the manifest.
({
	workspaces: {
		packages: ['packages/*'],
		catalog: {react: '^19.0.0'},
		catalogs: {test: {vitest: '^4.0.0'}},
	},
}) satisfies PackageJson;
({workspaces: ['packages/*'], catalog: {react: '^19.0.0'}, catalogs: {test: {vitest: '^4.0.0'}}}) satisfies PackageJson;
expectTypeOf<PackageJson['catalog']>().toBe<PackageJson.Dependency | undefined>();
expectTypeOf<PackageJson.WorkspaceConfig['catalogs']>().toBe<Partial<Record<string, PackageJson.Dependency>> | undefined>();
expectTypeOf<{catalog: {react: 19}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{workspaces: {packages: string[]; catalogs: {test: {vitest: false}}}}>().not.toBeAssignableTo<PackageJson>();

({installConfig: {hoistingLimits: 'workspaces', selfReferences: false}}) satisfies PackageJson;
({installConfig: {hoistingLimits: 'dependencies'}}) satisfies PackageJson;
({installConfig: {hoistingLimits: 'none', selfReferences: true, extensionSetting: {enabled: true}}}) satisfies PackageJson;
expectTypeOf(packageJson.installConfig?.hoistingLimits).toBe<'workspaces' | 'dependencies' | 'none' | undefined>();
expectTypeOf(packageJson.installConfig?.selfReferences).toBe<boolean | undefined>();
expectTypeOf<{installConfig: {hoistingLimits: 'packages'}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{installConfig: {selfReferences: 'false'}}>().not.toBeAssignableTo<PackageJson>();

// Bun distinguishes an omitted trust list from an explicit empty one.
({trustedDependencies: ['esbuild', '@scope/native']}) satisfies PackageJson;
({trustedDependencies: []}) satisfies PackageJson;
expectTypeOf<PackageJson['trustedDependencies']>().toBe<string[] | undefined>();
expectTypeOf<{trustedDependencies: ['esbuild', 1]}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{trustedDependencies: {esbuild: true}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{trustedDependencies: null}>().not.toBeAssignableTo<PackageJson>();

// A Yarn tarball can replace entry points and mark additional files executable.
({
	publishConfig: {
		bin: {tool: './dist/cli.js'},
		browser: {'./server.js': false},
		main: './dist/index.cjs',
		module: './dist/index.js',
		type: 'module',
		types: './dist/index.d.ts',
		typings: './dist/index.d.ts',
		executableFiles: ['./dist/helper.js'],
		customRegistryOption: {enabled: true},
	},
}) satisfies PackageJson;
expectTypeOf<PackageJson.PublishConfig['bin']>().toBe<PackageJson['bin']>();
expectTypeOf<PackageJson.PublishConfig['browser']>().toBe<PackageJson['browser']>();
expectTypeOf<PackageJson.PublishConfig['type']>().toBe<'module' | 'commonjs' | undefined>();
expectTypeOf<PackageJson.PublishConfig['executableFiles']>().toBe<string[] | undefined>();
expectTypeOf<{publishConfig: {main: false}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {types: ['./dist/index.d.ts']}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {executableFiles: './dist/helper.js'}}>().not.toBeAssignableTo<PackageJson>();

({patchedDependencies: {'react@19.0.0': 'patches/react.patch', '@scope/tool@2.0.0': 'patches/tool.patch'}}) satisfies PackageJson;
({patchedDependencies: {}}) satisfies PackageJson;
expectTypeOf(packageJson.patchedDependencies?.['react@19.0.0']).toBe<string | undefined>();
expectTypeOf<{patchedDependencies: {'react@19.0.0': false}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{patchedDependencies: {'react@19.0.0': ['patches/react.patch']}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{patchedDependencies: string[]}>().not.toBeAssignableTo<PackageJson>();

// Bun adds dependency declarations without editing the dependency's manifest.
({
	packageExtensions: {
		'react-redux@7': {peerDependencies: {react: '*'}},
		'@scope/legacy-plugin@^2': {
			dependencies: {lodash: '^4.17.21'},
			optionalDependencies: {fsevents: '^2.3.3'},
			peerDependenciesMeta: {webpack: {optional: true}},
		},
	},
}) satisfies PackageJson;
expectTypeOf(packageJson.packageExtensions?.['react-redux@7']?.peerDependencies?.['react']).toBe<string | undefined>();
expectTypeOf(packageJson.packageExtensions?.['@scope/legacy-plugin@^2']?.peerDependenciesMeta?.['webpack']?.optional).toBe<boolean | undefined>();
expectTypeOf<{packageExtensions: string[]}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{packageExtensions: {'@scope/legacy-plugin': {dependencies: {lodash: true}}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{packageExtensions: {'react-redux': {peerDependenciesMeta: {react: {optional: 'true'}}}}}>().not.toBeAssignableTo<PackageJson>();

// A pnpm publish can use a generated manifest and override its entry points and supported engines.
({
	publishConfig: {
		directory: 'dist',
		linkDirectory: false,
		name: '@scope/release',
		exports: {'.': {types: './index.d.ts', default: './index.js'}},
		esnext: './modern.js',
		typesVersions: {'>=6': {'*': ['./index.d.ts']}},
		engines: {node: '>=22'},
		cpu: ['arm64'],
		os: ['darwin', 'linux'],
	},
}) satisfies PackageJson;
expectTypeOf(packageJson.publishConfig?.directory).toBe<string | undefined>();
expectTypeOf(packageJson.publishConfig?.linkDirectory).toBe<boolean | undefined>();
expectTypeOf<PackageJson.PublishConfig['exports']>().toBe<PackageJson['exports']>();
expectTypeOf<PackageJson.PublishConfig['typesVersions']>().toBe<PackageJson['typesVersions']>();
expectTypeOf<PackageJson['engines']>().toBe<PackageJson.PublishConfig['engines']>();
expectTypeOf<NonNullable<PackageJson.PublishConfig['engines']>['node']>().toBe<string | undefined>();
expectTypeOf<NonNullable<PackageJson['engines']>['vscode']>().toBe<string | undefined>();
expectTypeOf<NonNullable<PackageJson.PublishConfig['engines']>['vscode']>().toBe<string | undefined>();
expectTypeOf<NonNullable<PackageJson.PublishConfig['engines']>['runtime']>().toBe<string | PackageJson.DevEngineDependency | PackageJson.DevEngineDependency[] | undefined>();
expectTypeOf<PackageJson.PublishConfig['name']>().toBe<string | undefined>();
expectTypeOf<PackageJson['cpu']>().toBeAssignableTo<PackageJson.PublishConfig['cpu']>();
expectTypeOf<PackageJson['os']>().toBeAssignableTo<PackageJson.PublishConfig['os']>();
expectTypeOf<{publishConfig: {directory: true}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {linkDirectory: 'false'}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {exports: {'.': false}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {typesVersions: {'>=6': {'*': './index.d.ts'}}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {engines: {node: 22}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {engines: {pnpm: 10}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{publishConfig: {engines: {yarn: false}}}>().not.toBeAssignableTo<PackageJson>();
({
	publishConfig: {engines: {runtime: {name: 'node', version: '^24.11.0', onFail: 'download'}}},
}) satisfies PackageJson;
({
	publishConfig: {
		engines: {
			runtime: [
				{name: 'node', version: '^24.11.0', onFail: 'download'},
				{name: 'deno', version: '^2.4.3', onFail: 'download'},
			],
		},
	},
}) satisfies PackageJson;

// The packed manifest accepts the same runtime requirements as the publish override.
({engines: {runtime: {name: 'node', version: '^24.11.0', onFail: 'download'}}}) satisfies PackageJson;
expectTypeOf<{engines: {runtime: {name: 'node'; version: 24}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{engines: {yarn: {name: 'yarn'}}}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{engines: {vscode: {name: 'node'}}}>().not.toBeAssignableTo<PackageJson>();

// Published platform fields keep their array type. A publish override can use a raw scalar value.
expectTypeOf<{os: 'linux'}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{cpu: 'x64'}>().not.toBeAssignableTo<PackageJson>();
({os: ['darwin', 'linux'], cpu: ['arm64', 'x64']}) satisfies PackageJson;
({publishConfig: {os: 'linux', cpu: 'arm64'}}) satisfies PackageJson;
expectTypeOf<{os: true}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{cpu: [true]}>().not.toBeAssignableTo<PackageJson>();

// Package authors can opt in to or out of Yarn's archive extraction heuristic.
({preferUnplugged: true}) satisfies PackageJson;
({preferUnplugged: false}) satisfies PackageJson;
expectTypeOf(packageJson.preferUnplugged).toBe<boolean | undefined>();
expectTypeOf<{preferUnplugged: 'false'}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{preferUnplugged: 1}>().not.toBeAssignableTo<PackageJson>();
expectTypeOf<{preferUnplugged: null}>().not.toBeAssignableTo<PackageJson>();

import type {JsonObject, JsonValue} from './json-value.d.ts';
import type {LiteralUnion} from './literal-union.d.ts';

// A raw platform override can use one name or a list of names.
type PlatformFilter<Values extends string[]> = Values[number] | Values;

type EngineRequirements = PackageJson.DevEngineDependency | PackageJson.DevEngineDependency[];

type EngineRequirement = string | EngineRequirements;

type Engines = Partial<Record<string, EngineRequirement>> & Partial<Record<'bun' | 'deno' | 'node' | 'npm' | 'pnpm' | 'vscode' | 'yarn', string>> & {
	runtime?: EngineRequirement;
};

// A value of the `libc` field.
type Libc = LiteralUnion<
	| 'glibc'
	| 'musl'
	| '!glibc'
	| '!musl',
	string
>;

export namespace PackageJson {
	/**
	A person who has been involved in creating or maintaining the package.
	*/
	type Person =
		| string
		| {
			name: string;
			url?: string;
			email?: string;
		};

	type BugsLocation =
		| string
		| {
			/**
			The URL to the package's issue tracker.
			*/
			url?: string;

			/**
			The email address to which issues should be reported.
			*/
			email?: string;
		};

	type DirectoryLocations = {
		[directoryType: string]: JsonValue | undefined;

		/**
		Location for executable scripts. Sugar to generate entries in the `bin` property by walking the folder.
		*/
		bin?: string;

		/**
		Location for Markdown files.
		*/
		doc?: string;

		/**
		Location for example scripts.
		*/
		example?: string;

		/**
		Location for the bulk of the library.
		*/
		lib?: string;

		/**
		Location for man pages. Sugar to generate a `man` array by walking the folder.
		*/
		man?: string;

		/**
		Location for test files.
		*/
		test?: string;
	};

	type Scripts = {
		/**
		Run **before** the package is published (Also run on local `npm install` without any arguments).
		*/
		prepublish?: string;

		/**
		Run both **before** the package is packed and published, and on local `npm install` without any arguments. This is run **after** `prepublish`, but **before** `prepublishOnly`.
		*/
		prepare?: string;

		/**
		Run **before** the package is prepared and packed, **only** on `npm publish`.
		*/
		prepublishOnly?: string;

		/**
		Run **before** a tarball is packed (on `npm pack`, `npm publish`, and when installing git dependencies).
		*/
		prepack?: string;

		/**
		Run **after** the tarball has been generated and moved to its final destination.
		*/
		postpack?: string;

		/**
		Run **after** the package is published.
		*/
		publish?: string;

		/**
		Run **after** the package is published.
		*/
		postpublish?: string;

		/**
		Run **before** the package is installed.
		*/
		preinstall?: string;

		/**
		Run **after** the package is installed.
		*/
		install?: string;

		/**
		Run **after** the package is installed and after `install`.
		*/
		postinstall?: string;

		/**
		Run **before** the package is uninstalled and before `uninstall`.
		*/
		preuninstall?: string;

		/**
		Run **before** the package is uninstalled.
		*/
		uninstall?: string;

		/**
		Run **after** the package is uninstalled.
		*/
		postuninstall?: string;

		/**
		Run **before** bump the package version and before `version`.
		*/
		preversion?: string;

		/**
		Run **before** bump the package version.
		*/
		version?: string;

		/**
		Run **after** bump the package version.
		*/
		postversion?: string;

		/**
		Run with the `npm test` command, before `test`.
		*/
		pretest?: string;

		/**
		Run with the `npm test` command.
		*/
		test?: string;

		/**
		Run with the `npm test` command, after `test`.
		*/
		posttest?: string;

		/**
		Run with the `npm stop` command, before `stop`.
		*/
		prestop?: string;

		/**
		Run with the `npm stop` command.
		*/
		stop?: string;

		/**
		Run with the `npm stop` command, after `stop`.
		*/
		poststop?: string;

		/**
		Run with the `npm start` command, before `start`.
		*/
		prestart?: string;

		/**
		Run with the `npm start` command.
		*/
		start?: string;

		/**
		Run with the `npm start` command, after `start`.
		*/
		poststart?: string;

		/**
		Run with the `npm restart` command, before `restart`. Note: `npm restart` will run the `stop` and `start` scripts if no `restart` script is provided.
		*/
		prerestart?: string;

		/**
		Run with the `npm restart` command. Note: `npm restart` will run the `stop` and `start` scripts if no `restart` script is provided.
		*/
		restart?: string;

		/**
		Run with the `npm restart` command, after `restart`. Note: `npm restart` will run the `stop` and `start` scripts if no `restart` script is provided.
		*/
		postrestart?: string;
	} & Partial<Record<string, string>>;

	/**
	Dependencies of the package. The version range is a string which has one or more space-separated descriptors. Dependencies can also be identified with a tarball or Git URL.
	*/
	// `Partial` makes reading an unknown key give `string | undefined` without `noUncheckedIndexedAccess`, which is off by default. Revisit if TypeScript enables it by default.
	type Dependency = Partial<Record<string, string>>;

	/**
	Recursive map describing selective dependency version overrides supported by npm.
	*/
	type DependencyOverrides = {
		[packageName in string]: string | undefined | DependencyOverrides;
	};

	/**
	Specifies requirements for development environment components such as operating systems, runtimes, or package managers. Used to ensure consistent development environments across the team.
	*/
	type DevEngineDependency = {
		name: string;
		version?: string;
		onFail?: 'ignore' | 'warn' | 'error' | 'download';
	};

	/**
	A mapping of conditions and the paths to which they resolve.
	*/
	type ExportConditions = {
		[condition: string]: Exports;
	};

	/**
	An entry of the `funding` field, describing one way to support a package.

	@example
	```
	import type {PackageJson} from 'type-fest';

	const funding = {type: 'github', url: 'https://github.com/sponsors/sindresorhus'} satisfies PackageJson.Funding;
	```
	*/
	type Funding = {
		/**
		The type of funding.
		*/
		type?: LiteralUnion<
			| 'github'
			| 'opencollective'
			| 'patreon'
			| 'individual'
			| 'foundation'
			| 'corporation',
			string
		>;

		/**
		The URL to the funding page.
		*/
		url: string;
	};

	/**
	Entry points of a module, optionally with conditions and subpath exports.

	A fallback array may contain nested fallback arrays, conditional mappings, and `null` entries. Null entries are skipped while checking the remaining entries. If no entry resolves, `null` prevents the module from being imported.
	*/
	type Exports =
		| null
		| string
		| Exports[]
		| ExportConditions;

	/**
	Import map entries of a module, optionally with conditions and subpath imports.
	*/
	type Imports = {
		[key: `#${string}`]: Exports;
	};

	// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
	interface NonStandardEntryPoints {
		/**
		An ECMAScript module ID that is the primary entry point to the program.
		*/
		module?: string;

		/**
		A module ID with untranspiled code that is the primary entry point to the program.
		*/
		esnext?:
			| string
			| {
				[moduleName: string]: string | undefined;
				main?: string;
				browser?: string;
			};

		/**
		A hint to JavaScript bundlers or component tools when packaging modules for client side use.
		*/
		browser?:
			| string
			| Partial<Record<string, string | false>>;

		/**
		Denote which files in your project are "pure" and therefore safe for Webpack to prune if unused.

		[Read more.](https://webpack.js.org/guides/tree-shaking/)
		*/
		sideEffects?: boolean | string[];
	}

	type TypeScriptConfiguration = {
		/**
		Location of the bundled TypeScript declaration file.
		*/
		types?: string;

		/**
		Version selection map of TypeScript.
		*/
		typesVersions?: Partial<Record<string, Partial<Record<string, string[]>>>>;

		/**
		Location of the bundled TypeScript declaration file. Alias of `types`.
		*/
		typings?: string;
	};

	/**
	An alternative configuration for workspaces.
	*/
	type WorkspaceConfig = {
		/**
		An array of workspace pattern strings which contain the workspace packages.
		*/
		packages?: WorkspacePattern[];

		/**
		Designed to solve the problem of packages which break when their `node_modules` are moved to the root workspace directory - a process known as hoisting. For these packages, both within your workspace, and also some that have been installed via `node_modules`, it is important to have a mechanism for preventing the default Yarn workspace behavior. By adding workspace pattern strings here, Yarn will resume non-workspace behavior for any package which matches the defined patterns.

		[Supported](https://classic.yarnpkg.com/blog/2018/02/15/nohoist/) by Yarn.
		[Not supported](https://github.com/npm/rfcs/issues/287) by npm.
		*/
		nohoist?: WorkspacePattern[];
	} & BunWorkspaceCatalogs;

	type BunWorkspaceCatalogs = {
		/**
		Shared dependency versions referenced as `catalog:` in a Bun workspace.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {workspaces: ['packages/*'], catalog: {react: '^19.0.0'}} satisfies PackageJson;
		```
		*/
		catalog?: Dependency;

		/**
		Named dependency catalogs referenced as `catalog:<name>` in a Bun workspace.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {workspaces: {packages: ['packages/*'], catalogs: {testing: {vitest: '^4.0.0'}}}} satisfies PackageJson;
		```
		*/
		catalogs?: Partial<Record<string, Dependency>>;
	};

	type BunConfiguration = BunWorkspaceCatalogs & {
		/**
		Dependencies allowed to run install scripts in Bun. This list replaces Bun's defaults. An empty list disables all dependency install scripts. [Read more.](https://bun.com/docs/pm/lifecycle#trusteddependencies)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {trustedDependencies: ['esbuild']} satisfies PackageJson;
		```
		*/
		trustedDependencies?: string[];

		/**
		Patch paths mapped by dependency specifier. Bun writes this map in the root manifest. [Read more.](https://bun.com/docs/pm/cli/patch)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {patchedDependencies: {'react@19.0.0': 'patches/react.patch'}} satisfies PackageJson;
		```
		*/
		patchedDependencies?: Partial<Record<string, string>>;

		/**
		Adds missing dependency declarations to installed packages in Bun. The key is a package name with an optional version range. [Read more.](https://bun.com/docs/pm/package-extensions)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {packageExtensions: {'react-redux@7': {peerDependencies: {react: '*'}}}} satisfies PackageJson;
		```
		*/
		packageExtensions?: Partial<Record<string, Pick<PackageJsonStandard, 'dependencies' | 'optionalDependencies' | 'peerDependencies' | 'peerDependenciesMeta'>>>;
	};

	/**
	A workspace pattern points to a directory or group of directories which contain packages that should be included in the workspace installation process.

	The patterns are handled with [minimatch](https://github.com/isaacs/minimatch).

	@example
	`docs` → Include the docs directory and install its dependencies.
	`packages/*` → Include all nested directories within the packages directory, like `packages/cli` and `packages/core`.
	*/
	type WorkspacePattern = string;

	type YarnConfiguration = {
		/**
		If your package only allows one version of a given dependency, and you’d like to enforce the same behavior as `yarn install --flat` on the command-line, set this to `true`.

		Note that if your `package.json` contains `"flat": true` and other packages depend on yours (e.g. you are building a library rather than an app), those other packages will also need `"flat": true` in their `package.json` or be installed with `yarn install --flat` on the command-line.
		*/
		flat?: boolean;

		/**
		Selective version resolutions. Allows the definition of custom package versions inside dependencies without manual edits in the `yarn.lock` file.
		*/
		resolutions?: Dependency;

		/**
		Per-dependency settings used by [Yarn](https://yarnpkg.com/configuration/manifest#dependenciesMeta) and [pnpm](https://pnpm.io/package_json#dependenciesmeta).

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {dependenciesMeta: {canvas: {built: false}, button: {injected: true}}} satisfies PackageJson;
		```
		*/
		dependenciesMeta?: Partial<Record<string, JsonObject & {
			built?: boolean;
			optional?: boolean;
			unplugged?: boolean;
			injected?: boolean;
		}>>;

		/**
		Overrides for how Yarn installs this workspace with its `node-modules` linker. [Read more.](https://yarnpkg.com/configuration/manifest#installConfig)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {installConfig: {hoistingLimits: 'workspaces', selfReferences: false}} satisfies PackageJson;
		```
		*/
		installConfig?: JsonObject & {
			hoistingLimits?: 'workspaces' | 'dependencies' | 'none';
			selfReferences?: boolean;
		};

		/**
		Whether Yarn extracts this package from its cache archive before use. If absent, Yarn decides automatically. [Read more.](https://yarnpkg.com/configuration/manifest#preferUnplugged)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {preferUnplugged: true} satisfies PackageJson;
		```
		*/
		preferUnplugged?: boolean;
	};

	type JSPMConfiguration = {
		/**
		JSPM configuration.
		*/
		jspm?: PackageJson;
	};

	/**
	Type for [npm's `package.json` file](https://docs.npmjs.com/creating-a-package-json-file). Containing standard npm properties.
	*/
	// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
	interface PackageJsonStandard {
		/**
		The name of the package.
		*/
		name?: string;

		/**
		Package version, parseable by [`node-semver`](https://github.com/npm/node-semver).
		*/
		version?: string;

		/**
		Package description, listed in `npm search`.
		*/
		description?: string;

		/**
		Keywords associated with package, listed in `npm search`.
		*/
		keywords?: string[];

		/**
		The URL to the package's homepage.
		*/
		homepage?: LiteralUnion<'.', string>;

		/**
		The URL to the package's issue tracker and/or the email address to which issues should be reported.
		*/
		bugs?: BugsLocation;

		/**
		The license for the package.
		*/
		license?: string;

		/**
		The licenses for the package.
		*/
		licenses?: Array<{
			type?: string;
			url?: string;
		}>;

		author?: Person;

		/**
		A list of people who contributed to the package.
		*/
		contributors?: Person[];

		/**
		A list of people who maintain the package.
		*/
		maintainers?: Person[];

		/**
		The files included in the package.
		*/
		files?: string[];

		/**
		Resolution algorithm for importing ".js" files from the package's scope.

		[Read more.](https://nodejs.org/api/esm.html#esm_package_json_type_field)
		*/
		type?: 'module' | 'commonjs';

		/**
		The module ID that is the primary entry point to the program.
		*/
		main?: string;

		/**
		Subpath exports to define entry points of the package.

		[Read more.](https://nodejs.org/api/packages.html#subpath-exports)
		*/
		exports?: Exports;

		/**
		Subpath imports to define internal package import maps that only apply to import specifiers from within the package itself.

		[Read more.](https://nodejs.org/api/packages.html#subpath-imports)
		*/
		imports?: Imports;

		/**
		The executable files that should be installed into the `PATH`.
		*/
		bin?:
			| string
			| Partial<Record<string, string>>;

		/**
		Filenames to put in place for the `man` program to find.
		*/
		man?: string | string[];

		/**
		Indicates the structure of the package.
		*/
		directories?: DirectoryLocations;

		/**
		Location for the code repository.
		*/
		repository?:
			| string
			| {
				type: string;
				url: string;

				/**
			Relative path to package.json if it is placed in non-root directory (for example if it is part of a monorepo).

			[Read more.](https://github.com/npm/rfcs/blob/latest/implemented/0010-monorepo-subdirectory-declaration.md)
			*/
				directory?: string;
			};

		/**
		Script commands that are run at various times in the lifecycle of the package. The key is the lifecycle event, and the value is the command to run at that point.
		*/
		scripts?: Scripts;

		/**
		Dependency install-script policy. Each package specifier maps to `true` to approve its install scripts or `false` to deny them.

		[Read more.](https://docs.npmjs.com/cli/commands/npm-install-scripts/)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {allowScripts: {esbuild: true, canvas: false}} satisfies PackageJson;
		```
		*/
		allowScripts?: Partial<Record<string, boolean>>;

		/**
		Is used to set configuration parameters used in package scripts that persist across upgrades.
		*/
		config?: JsonObject;

		/**
		The dependencies of the package.
		*/
		dependencies?: Dependency;

		/**
		Additional tooling dependencies that are not required for the package to work. Usually test, build, or documentation tooling.
		*/
		devDependencies?: Dependency;

		/**
		Dependencies that are skipped if they fail to install.
		*/
		optionalDependencies?: Dependency;

		/**
		Dependencies that will usually be required by the package user directly or via another dependency.
		*/
		peerDependencies?: Dependency;

		/**
		Additional metadata for peer dependencies. Setting `optional` to `true` marks the peer as optional; `false` or an absent flag keeps it required.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {peerDependencies: {react: '*'}, peerDependenciesMeta: {react: {optional: false}}} satisfies PackageJson;
		```
		*/
		peerDependenciesMeta?: Partial<Record<string, {optional?: boolean}>>;

		/**
		Package names that are bundled when the package is published.
		*/
		bundledDependencies?: string[];

		/**
		Alias of `bundledDependencies`.
		*/
		bundleDependencies?: NonNullable<PackageJsonStandard['bundledDependencies']>;

		/**
		Overrides is used to support selective version overrides using npm, which lets you define custom package versions or ranges inside your dependencies.
		*/
		overrides?: DependencyOverrides;

		/**
		Engines that this package runs on, including pnpm [runtime requirements](https://pnpm.io/package_json#enginesruntime).

		When reading an arbitrary engine name, check whether the value is a string before using it as a version range.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {engines: {runtime: {name: 'node', version: '^24.11.0', onFail: 'download'}}} satisfies PackageJson;
		```
		*/
		engines?: Engines;

		/**
		@deprecated
		*/
		engineStrict?: boolean;

		/**
		Operating systems the module runs on.
		*/
		os?: Array<LiteralUnion<
			| 'aix'
			| 'darwin'
			| 'freebsd'
			| 'linux'
			| 'openbsd'
			| 'sunos'
			| 'win32'
			| '!aix'
			| '!darwin'
			| '!freebsd'
			| '!linux'
			| '!openbsd'
			| '!sunos'
			| '!win32',
			string
		>>;

		/**
		C standard library the module runs on. Only applies when `os` is `linux`. It can be a single value or an array of values.

		[Read more.](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#libc)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {os: ['linux'], libc: 'glibc'} satisfies PackageJson;
		const manifestWithArray = {os: ['linux'], libc: ['glibc', 'musl']} satisfies PackageJson;
		```
		*/
		libc?: Libc | Libc[];

		/**
		CPU architectures the module runs on.
		*/
		cpu?: Array<LiteralUnion<
			| 'arm'
			| 'arm64'
			| 'ia32'
			| 'mips'
			| 'mipsel'
			| 'ppc'
			| 'ppc64'
			| 's390'
			| 's390x'
			| 'x32'
			| 'x64'
			| '!arm'
			| '!arm64'
			| '!ia32'
			| '!mips'
			| '!mipsel'
			| '!ppc'
			| '!ppc64'
			| '!s390'
			| '!s390x'
			| '!x32'
			| '!x64',
			string
		>>;

		/**
		Define the runtime and package manager for developing the current project.
		*/
		devEngines?: {
			os?: EngineRequirements;
			cpu?: EngineRequirements;
			libc?: EngineRequirements;
			runtime?: EngineRequirements;
			packageManager?: EngineRequirements;
		};

		/**
		If set to `true`, a warning will be shown if package is installed locally. Useful if the package is primarily a command-line application that should be installed globally.

		@deprecated
		*/
		preferGlobal?: boolean;

		/**
		If set to `true`, then npm will refuse to publish it.
		*/
		private?: boolean;

		/**
		A set of config values that will be used at publish-time. It's especially handy to set the tag, registry or access, to ensure that a given package is not tagged with 'latest', published to the global public registry or that a scoped module is private by default.
		*/
		publishConfig?: PublishConfig;

		/**
		Describes and notifies consumers of a package's monetary support information.

		[Read more.](https://github.com/npm/rfcs/blob/main/implemented/0017-add-funding-support.md)

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {funding: ['https://example.com/donate', {type: 'github', url: 'https://github.com/sponsors/sindresorhus'}]} satisfies PackageJson;
		```
		*/
		funding?: string | Funding | Array<string | Funding>;

		/**
		Whether the package has a `binding.gyp` file. npm detects the file itself and writes `true`. Set it to `false` to stop npm from running `node-gyp rebuild` on install.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {gypfile: false} satisfies PackageJson;
		```
		*/
		gypfile?: boolean;

		/**
		Used to configure [npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces) / [Yarn workspaces](https://classic.yarnpkg.com/docs/workspaces/).

		Workspaces allow you to manage multiple packages within the same repository in such a way that you only need to run your install command once in order to install all of them in a single pass.

		Please note that the top-level `private` property of `package.json` **must** be set to `true` in order to use workspaces.
		*/
		workspaces?: WorkspacePattern[] | WorkspaceConfig;
	}

	/**
	Type for [`package.json` file used by the Node.js runtime](https://nodejs.org/api/packages.html#nodejs-packagejson-field-definitions).
	*/
	type NodeJsStandard = {
		/**
		Defines which package manager is expected to be used when working on the current project. It can set to any of the [supported package managers](https://nodejs.org/api/corepack.html#supported-package-managers), and will ensure that your teams use the exact same package manager versions without having to install anything else than Node.js.

		__This field is currently experimental and needs to be opted-in; check the [Corepack](https://nodejs.org/api/corepack.html) page for details about the procedure.__

		@example
		```json
		{
			"packageManager": "<package manager name>@<version>"
		}
		```
		*/
		packageManager?: string;
	};

	/**
	Publish settings, including the fields [Yarn](https://yarnpkg.com/configuration/manifest#publishConfig) and [pnpm](https://pnpm.io/package_json#publishconfig) override in the packed manifest.
	*/
	type PublishConfig = Pick<PackageJsonStandard, 'bin' | 'exports' | 'main' | 'name' | 'type'> & Pick<NonStandardEntryPoints, 'browser' | 'esnext' | 'module'> & Pick<TypeScriptConfiguration, 'types' | 'typesVersions' | 'typings'> & {
		/**
		Engine requirements to write into the packed manifest, including one or more pnpm [runtime requirements](https://pnpm.io/package_json#enginesruntime).

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {publishConfig: {engines: {runtime: {name: 'node', version: '^24.11.0', onFail: 'download'}}}} satisfies PackageJson;
		```
		*/
		engines?: Engines;

		os?: PlatformFilter<NonNullable<PackageJsonStandard['os']>>;
		cpu?: PlatformFilter<NonNullable<PackageJsonStandard['cpu']>>;
	} & {
		/**
		Additional, less common properties from the [npm docs on `publishConfig`](https://docs.npmjs.com/cli/v7/configuring-npm/package-json#publishconfig).
		*/
		[additionalProperties: string]: JsonValue | undefined;

		/**
		When publishing scoped packages, the access level defaults to restricted. If you want your scoped package to be publicly viewable (and installable) set `--access=public`. The only valid values for access are public and restricted. Unscoped packages always have an access level of public.
		*/
		access?: 'public' | 'restricted';

		/**
		Whether to generate a provenance statement when publishing from a supported CI environment.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {publishConfig: {access: 'public', provenance: true}} satisfies PackageJson;
		```
		*/
		provenance?: boolean;

		/**
		Path to an existing provenance bundle to use when publishing with npm.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {publishConfig: {'provenance-file': 'attestations/bundle.json'}} satisfies PackageJson;
		```
		*/
		'provenance-file'?: string;

		/**
		Subdirectory that pnpm publishes instead of the current package directory. The subdirectory must contain its own `package.json`.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {publishConfig: {directory: 'dist'}} satisfies PackageJson;
		```
		*/
		directory?: string;

		/**
		Whether pnpm links the package from `directory` during local development.

		@default true

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {publishConfig: {directory: 'dist', linkDirectory: false}} satisfies PackageJson;
		```
		*/
		linkDirectory?: boolean;

		/**
		Paths Yarn and pnpm mark as executable in the published tarball, in addition to the package's binaries.

		@example
		```
		import type {PackageJson} from 'type-fest';

		const manifest = {publishConfig: {executableFiles: ['./dist/helper.js']}} satisfies PackageJson;
		```
		*/
		executableFiles?: string[];

		/**
		The base URL of the npm registry.

		Default: `'https://registry.npmjs.org/'`
		*/
		registry?: string;

		/**
		The tag to publish the package under.

		Default: `'latest'`
		*/
		tag?: string;
	};
}

/**
Type for [npm's `package.json` file](https://docs.npmjs.com/creating-a-package-json-file). Also includes types for fields used by other popular projects, like TypeScript and Yarn.

Note: A value typed with a nested type that has an index signature, like `PackageJson.Scripts`, is not assignable to `PackageJson`, and neither is a spread with extra properties, like `{...packageJson, version: '2.0.0'}`. These index signatures include `undefined` to make reads of unknown keys safe, but `PackageJson` is also a `JsonObject`, which does not allow `undefined`. To fix it, do one of these:
- For a nested value, use `satisfies` instead of a type annotation.
- For a spread, copy the object first and then change the copy.

@example
```
import type {PackageJson} from 'type-fest';

const scripts = {test: 'xo'} satisfies PackageJson.Scripts;
const packageJson: PackageJson = {scripts};

const updatedPackageJson: PackageJson = {...packageJson};
updatedPackageJson.version = '2.0.0';
```

@category File
*/
export type PackageJson =
	JsonObject
	& PackageJson.NodeJsStandard
	& PackageJson.PackageJsonStandard
	& PackageJson.NonStandardEntryPoints
	& PackageJson.TypeScriptConfiguration
	& PackageJson.YarnConfiguration
	& PackageJson.BunConfiguration
	& PackageJson.JSPMConfiguration;

export {};

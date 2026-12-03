// @ts-check
/// <reference types="node" />
import fs from 'node:fs';
import ts from 'typescript';
import {getModuleExports} from './module-exports.js';

/**
@type {WeakMap<import('@eslint/markdown').MarkdownSourceCode, ts.Program>}
*/
const programs = new WeakMap();

/**
Collects a file's local type declarations by their exported names, following re-exports.
@param {import('@eslint/markdown').MarkdownSourceCode} sourceCode The README pass that owns the compiler snapshot.
@param {string} indexPath The root module of the package.
@param {string} [filePath] The module whose exports are listed.
*/
export function getReadmeTypeExports(sourceCode, indexPath, filePath = indexPath) {
	/**
	@type {Map<string, {declaration: ts.TypeAliasDeclaration | ts.InterfaceDeclaration, isDeprecated: boolean}>}
	*/
	const declarations = new Map();
	let program = programs.get(sourceCode);
	if (!program) {
		if (!fs.existsSync(indexPath)) {
			return declarations;
		}

		// Binding and module resolution are sufficient here. The README does not need to type-check the declarations.
		program = ts.createProgram([indexPath], {
			module: ts.ModuleKind.ESNext,
			moduleResolution: ts.ModuleResolutionKind.Bundler,
			noLib: true,
			types: [],
		});
		programs.set(sourceCode, program);
	}

	const checker = program.getTypeChecker();
	const sourceFile = program.getSourceFile(filePath);
	for (const [symbol, resolvedSymbol] of getModuleExports(checker, sourceFile)) {
		const declaration = resolvedSymbol.declarations?.find(node => ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node));
		if (!declaration || program.isSourceFileFromExternalLibrary(declaration.getSourceFile())) {
			continue;
		}

		// An export alias can be deprecated while its original declaration remains public.
		const isDeprecated = ts.getJSDocTags(declaration).some(tag => tag.tagName.text === 'deprecated')
			|| (symbol !== resolvedSymbol && symbol.getJsDocTags(checker).some(tag => tag.name === 'deprecated'));
		declarations.set(symbol.name, {declaration, isDeprecated});
	}

	return declarations;
}

/**
End the pass so reusing a parsed README still reads current declarations.
@param {import('@eslint/markdown').MarkdownSourceCode} sourceCode The parsed README.
*/
export function releaseReadmeTypeExports(sourceCode) {
	programs.delete(sourceCode);
}

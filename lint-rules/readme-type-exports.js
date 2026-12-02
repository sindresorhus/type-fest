// @ts-check
/// <reference types="node" />
import fs from 'node:fs';
import ts from 'typescript';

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
	@type {Map<string, ts.TypeAliasDeclaration | ts.InterfaceDeclaration>}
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
	const moduleSymbol = sourceFile && checker.getSymbolAtLocation(sourceFile);
	if (moduleSymbol) {
		for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
			const resolvedSymbol = symbol.flags === ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
			const declaration = resolvedSymbol.declarations?.find(node => ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node));
			if (declaration && !program.isSourceFileFromExternalLibrary(declaration.getSourceFile())) {
				declarations.set(symbol.name, declaration);
			}
		}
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

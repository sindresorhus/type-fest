// @ts-check
import ts from 'typescript';

/**
Resolves a public name to the symbol of its declaration.
@param {ts.TypeChecker} checker The current TypeScript checker.
@param {ts.Symbol} symbol A symbol returned by the module checker.
*/
export function resolveModuleExport(checker, symbol) {
	return symbol.flags === ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

/**
Reads a source file's public names alongside their resolved symbols.
@param {ts.TypeChecker} checker The current TypeScript checker.
@param {ts.SourceFile | undefined} sourceFile The module to read, if available.
@yields {[ts.Symbol, ts.Symbol]} The exported and resolved symbols, respectively.
*/
export function * getModuleExports(checker, sourceFile) {
	const moduleSymbol = sourceFile && checker.getSymbolAtLocation(sourceFile);
	if (moduleSymbol) {
		for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
			yield [symbol, resolveModuleExport(checker, symbol)];
		}
	}
}

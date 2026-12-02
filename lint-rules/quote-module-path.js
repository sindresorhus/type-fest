// Serialize the decoded path before wrapping it in single quotes.
export function quoteModulePath(modulePath) {
	return `'${JSON.stringify(modulePath).slice(1, -1).replaceAll('\'', String.raw`\'`)}'`;
}

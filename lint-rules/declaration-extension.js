import path from 'node:path';

// TypeScript declaration variants have a compound extension. Other filenames use their final suffix.
export function withDeclarationExtension(filename) {
	const extension = /\.d\.[cm]ts$/v.exec(filename)?.[0] ?? path.extname(filename);
	return `${filename.slice(0, filename.length - extension.length)}.d.ts`;
}

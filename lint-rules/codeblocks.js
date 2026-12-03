const FENCE_MARKER_REGEX = /^(?<indent>[\t ]*)(?<marker>`{3,}|~{3,})/gmv;
const EMPTY_INFO_REGEX = /^[\t ]*\r?$/v;

/**
Yields complete fenced blocks without rescanning an unfinished tail for every opening fence.

@param {string} text - The text containing the fences.
@returns {Generator<{code: string, language: string, indent: string, index: number, codeStart: number}>} The complete blocks in source order.
@yields {object} A complete fenced block with its original indentation and offsets.
*/
export function * getCodeblocks(text) {
	let opening;
	for (const fence of text.matchAll(FENCE_MARKER_REGEX)) {
		const {indent, marker} = fence.groups;
		const infoStart = fence.index + fence[0].length;
		const lineEnd = text.indexOf('\n', infoStart);
		const language = text.slice(infoStart, lineEnd === -1 ? undefined : lineEnd);
		if (!opening) {
			if (lineEnd !== -1 && (marker[0] === '~' || !language.includes('`'))) {
				opening = {marker, language, indent, index: fence.index, codeStart: lineEnd + 1};
			}
		} else if (marker[0] === opening.marker[0] && marker.length >= opening.marker.length && EMPTY_INFO_REGEX.test(language)) {
			yield {
				code: text.slice(opening.codeStart, fence.index),
				language: opening.language,
				indent: opening.indent,
				index: opening.index,
				codeStart: opening.codeStart,
			};
			opening = undefined;
		}
	}
}

/**
Yields only TypeScript examples. Consume non-TypeScript blocks before filtering, so their closing fences cannot open new examples.

@param {string} text - The text containing the fences.
*/
export function getTypeScriptCodeblocks(text) {
	// The first word labels the language. The remaining fence text can supply display metadata.
	return getCodeblocks(text).filter(({code, language}) => code && ['', 'ts', 'typescript'].includes(language.trim().split(/\s+/v, 1)[0]));
}

// @ts-check

/**
@type {WeakMap<import('@eslint/markdown').MarkdownSourceCode, Map<string, string>>}
*/
const definitionsBySource = new WeakMap();

/**
Resolves a Markdown reference using the first definition in source order.
@param {import('@eslint/markdown').MarkdownSourceCode} sourceCode The Markdown source.
@param {string} identifier The normalized reference identifier.
*/
function getReferenceUrl(sourceCode, identifier) {
	let definitions = definitionsBySource.get(sourceCode);
	if (!definitions) {
		definitions = new Map();
		// MarkdownSourceCode already records the traversal, including definitions inside containers.
		for (const step of sourceCode.traverse()) {
			if (step.kind !== 1 || step.phase !== 1) {
				continue;
			}

			const definition = /** @type {typeof sourceCode.ast | (typeof sourceCode.ast.children)[number]} */ (step.target);
			if (definition.type === 'definition' && !definitions.has(definition.identifier)) {
				definitions.set(definition.identifier, definition.url);
			}
		}

		definitionsBySource.set(sourceCode, definitions);
	}

	return definitions.get(identifier);
}

/**
Finds the local declaration link and type name at the start of a README list item.
@param {Parameters<NonNullable<import('@eslint/markdown').MarkdownRuleVisitor['listItem']>>[0]} node The list item to check.
@param {import('@eslint/markdown').MarkdownSourceCode} sourceCode The Markdown source.
*/
export const getTypeEntry = (node, sourceCode) => {
	// Quoted examples are independent of the README's API entries.
	if (sourceCode.getAncestors(node).some(ancestor => ancestor.type === 'blockquote')) {
		return undefined;
	}

	const paragraph = node.children.find(child => child.type === 'paragraph');
	if (!paragraph) {
		return undefined;
	}

	const [linkNode] = paragraph.children;
	if (linkNode?.type !== 'link' && linkNode?.type !== 'linkReference') {
		return undefined;
	}

	const url = linkNode.type === 'link' ? linkNode.url : getReferenceUrl(sourceCode, linkNode.identifier);
	if (!url || url.startsWith('http')) {
		return undefined;
	}

	// A GitHub line anchor keeps the same declaration file.
	const [filePath = ''] = url.split('#', 1);
	if (!filePath.endsWith('.d.ts')) {
		return undefined;
	}

	const [inlineCodeNode] = linkNode.children;
	return inlineCodeNode?.type === 'inlineCode' ? {paragraph, linkNode, url, filePath, typeName: inlineCodeNode.value} : undefined;
};

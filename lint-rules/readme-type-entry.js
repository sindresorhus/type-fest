// @ts-check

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
	if (linkNode?.type !== 'link' || linkNode.url.startsWith('http')) {
		return undefined;
	}

	// A GitHub line anchor keeps the same declaration file.
	const [filePath] = linkNode.url.split('#', 1);
	if (!filePath.endsWith('.d.ts')) {
		return undefined;
	}

	const [inlineCodeNode] = linkNode.children;
	return inlineCodeNode?.type === 'inlineCode' ? {paragraph, linkNode, filePath, typeName: inlineCodeNode.value} : undefined;
};

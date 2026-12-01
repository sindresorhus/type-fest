import fs from 'node:fs';
import path from 'node:path';

/**
Resolves the index path from the nearest directory with a package.json, falling back to the filesystem root.
@param {string} filename A source file in the project.
@param {string} [indexFilename] The index path relative to the project root.
*/
export const getProjectIndexPath = (filename, indexFilename = 'index.d.ts') => {
	let projectRoot = path.dirname(filename);
	while (projectRoot !== path.dirname(projectRoot)) {
		if (fs.existsSync(path.join(projectRoot, 'package.json'))) {
			break;
		}

		projectRoot = path.dirname(projectRoot);
	}

	return path.join(projectRoot, indexFilename);
};

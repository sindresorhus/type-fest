import fs from 'node:fs';
import path from 'node:path';

/**
Finds the nearest package directory, falling back to the filesystem root.
@param {string} filename A source file in the project.
*/
export const getProjectRootPath = filename => {
	let projectRoot = path.dirname(filename);
	while (projectRoot !== path.dirname(projectRoot)) {
		if (fs.existsSync(path.join(projectRoot, 'package.json'))) {
			break;
		}

		projectRoot = path.dirname(projectRoot);
	}

	return projectRoot;
};

/**
Resolves the index path relative to the project root.
@param {string} filename A source file in the project.
@param {string} [indexFilename] The index path relative to the project root.
*/
export const getProjectIndexPath = (filename, indexFilename = 'index.d.ts') => path.join(getProjectRootPath(filename), indexFilename);

/**
Only an `internal` directory within the package marks a declaration as internal.
@param {string} filename A source file in the project.
@param {string} [projectRoot] The root directory if already resolved.
*/
export const isInternalProjectFile = (filename, projectRoot = getProjectRootPath(filename)) => path.relative(projectRoot, filename).split(path.sep).includes('internal');

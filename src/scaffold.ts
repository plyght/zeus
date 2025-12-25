import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  getAuthFiles,
  getBaseFiles,
  getDbFiles,
  getMonorepoFiles,
  getSingleAppFiles,
  getUIFiles,
} from './templates';

export interface ScaffoldOptions {
  projectPath: string;
  projectName: string;
  structure: 'monorepo' | 'single';
  includeAuth: boolean;
  includeDb: boolean;
  includeUI: boolean;
}

export async function scaffold(options: ScaffoldOptions) {
  const { projectPath, projectName, structure, includeAuth, includeDb, includeUI } = options;

  const files: Record<string, string> = {};

  Object.assign(files, getBaseFiles(projectName));

  if (structure === 'monorepo') {
    Object.assign(files, getMonorepoFiles(projectName, includeAuth, includeDb, includeUI));
  } else {
    Object.assign(files, getSingleAppFiles(projectName, includeAuth, includeDb, includeUI));
  }

  if (includeAuth) {
    Object.assign(files, getAuthFiles(structure));
  }

  if (includeDb) {
    Object.assign(files, getDbFiles(structure));
  }

  if (includeUI) {
    Object.assign(files, getUIFiles(structure));
  }

  for (const [filePath, content] of Object.entries(files)) {
    const fullPath = join(projectPath, filePath);
    const dir = join(fullPath, '..');
    mkdirSync(dir, { recursive: true });
    writeFileSync(fullPath, content, 'utf-8');
  }
}

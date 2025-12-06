import * as fs from 'fs';
import * as path from 'path';

const SKIP_DIRECTORIES = ['node_modules', '.git', 'dist', 'build', '.next', 'out'];

export const findGitRepositories = async (startPath: string): Promise<string[]> => {
  const repositories: string[] = [];

  const searchDirectory = async (dirPath: string) => {
    try {
      const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });

      const hasGitFolder = entries.some(entry => entry.name === '.git' && entry.isDirectory());

      if (hasGitFolder) {
        repositories.push(dirPath);
        return;
      }

      for (const entry of entries) {
        if (entry.isDirectory() && !SKIP_DIRECTORIES.includes(entry.name)) {
          const fullPath = path.join(dirPath, entry.name);
          await searchDirectory(fullPath);
        }
      }
    } catch (error) {
      // skip
    }
  };

  await searchDirectory(startPath);
  return repositories;
};

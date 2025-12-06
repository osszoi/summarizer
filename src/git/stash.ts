import { execGitCommand } from '../utils/git-command';
import { GitStashEntry } from './types';

export const getStashEntries = async (repoPath: string, since: string): Promise<GitStashEntry[]> => {
  try {
    const output = await execGitCommand(repoPath, ['stash', 'list', '--date=iso']);

    if (!output || output.trim() === '') {
      return [];
    }

    const lines = output.trim().split('\n');
    const entries: GitStashEntry[] = [];

    const sinceDate = new Date(since);

    for (const line of lines) {
      const match = line.match(/^(stash@\{[0-9]+\}): (.+): (.+?)(\{([^}]+)\})?$/);

      if (match) {
        const ref = match[1];
        const message = match[3];
        const dateStr = match[5];

        if (dateStr) {
          const entryDate = new Date(dateStr);

          if (entryDate >= sinceDate) {
            entries.push({
              ref,
              message,
              date: dateStr
            });
          }
        }
      }
    }

    return entries;
  } catch (error) {
    return [];
  }
};

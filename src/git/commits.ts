import simpleGit from 'simple-git';
import { execGitCommand } from '../utils/git-command';
import { GitCommit } from './types';

export const getCommits = async (repoPath: string, since: string, author?: string, verbose?: boolean): Promise<GitCommit[]> => {
  const git = simpleGit(repoPath);

  try {
    const gitArgs = ['log', '--all', '--remotes', '--since', since, '--format=%H|||%an|||%ai|||%s|||%b|||END_COMMIT'];

    if (author) {
      gitArgs.push('--author', author);
    }

    if (verbose) {
      console.log(`[VERBOSE] Git command: git ${gitArgs.join(' ')}`);
    }

    const logOutput = await execGitCommand(repoPath, gitArgs);

    if (!logOutput || logOutput.trim() === '') {
      return [];
    }

    const commits: GitCommit[] = [];
    const commitBlocks = logOutput.split('|||END_COMMIT\n').filter(block => block.trim());

    for (const block of commitBlocks) {
      const parts = block.split('|||');
      if (parts.length >= 4) {
        const hash = parts[0].trim();
        const author = parts[1].trim();
        const date = parts[2].trim();
        const subject = parts[3].trim();
        const body = parts[4] ? parts[4].trim() : '';
        const message = body ? `${subject}\n${body}` : subject;

        let diff = '';
        try {
          diff = await git.show([hash, '--format=', '--patch']);
        } catch (error) {
          // diff might fail for merge commits or other reasons
        }

        commits.push({
          hash,
          author,
          date,
          message,
          diff
        });
      }
    }

    return commits;
  } catch (error) {
    if (verbose) {
      console.log(`[VERBOSE] Error getting commits: ${error instanceof Error ? error.message : String(error)}`);
    }
    return [];
  }
};

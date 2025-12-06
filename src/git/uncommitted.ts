import { execGitCommand } from '../utils/git-command';
import { GitUncommittedChanges } from './types';

export const getUncommittedChanges = async (repoPath: string): Promise<GitUncommittedChanges> => {
  const changes: GitUncommittedChanges = {
    staged: [],
    unstaged: [],
    untracked: []
  };

  try {
    const stagedOutput = await execGitCommand(repoPath, ['diff', '--cached', '--name-status']);
    if (stagedOutput && stagedOutput.trim() !== '') {
      changes.staged = stagedOutput.trim().split('\n').map(line => line.split('\t')[1]).filter(Boolean);
    }
  } catch (error) {
    // skip
  }

  try {
    const unstagedOutput = await execGitCommand(repoPath, ['diff', '--name-status']);
    if (unstagedOutput && unstagedOutput.trim() !== '') {
      changes.unstaged = unstagedOutput.trim().split('\n').map(line => line.split('\t')[1]).filter(Boolean);
    }
  } catch (error) {
    // skip
  }

  try {
    const untrackedOutput = await execGitCommand(repoPath, ['ls-files', '--others', '--exclude-standard']);
    if (untrackedOutput && untrackedOutput.trim() !== '') {
      changes.untracked = untrackedOutput.trim().split('\n').filter(Boolean);
    }
  } catch (error) {
    // skip
  }

  return changes;
};

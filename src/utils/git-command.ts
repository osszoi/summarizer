import simpleGit from 'simple-git';

export const execGitCommand = async (repoPath: string, command: string[]): Promise<string> => {
  const git = simpleGit(repoPath);

  try {
    const result = await git.raw(command);
    return result;
  } catch (error) {
    throw new Error(`Git command failed: ${error instanceof Error ? error.message : String(error)}`);
  }
};

export const getGitUser = async (repoPath: string): Promise<string> => {
  const git = simpleGit(repoPath);

  try {
    const name = await git.raw(['config', 'user.name']);
    return name.trim();
  } catch (error) {
    return '';
  }
};

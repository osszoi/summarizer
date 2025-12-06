export type OutputMode = 'business' | 'feature' | 'timeline';

export type SummaryMode = 'user' | 'dev';

export interface CLIOptions {
  time: string;
  mine: boolean;
  dev: boolean;
  combined: boolean;
  output: OutputMode;
}

export interface RepoChanges {
  repoPath: string;
  repoName: string;
  commits: Commit[];
  stashEntries: StashEntry[];
  uncommitted: UncommittedChanges;
}

export interface Commit {
  hash: string;
  author: string;
  date: string;
  message: string;
  diff: string;
}

export interface StashEntry {
  ref: string;
  message: string;
  date: string;
}

export interface UncommittedChanges {
  staged: string[];
  unstaged: string[];
  untracked: string[];
}

export interface RepoSummary {
  repoName: string;
  summary: string;
}

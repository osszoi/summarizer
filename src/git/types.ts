export interface GitCommit {
  hash: string;
  author: string;
  date: string;
  message: string;
  diff: string;
}

export interface GitStashEntry {
  ref: string;
  message: string;
  date: string;
}

export interface GitUncommittedChanges {
  staged: string[];
  unstaged: string[];
  untracked: string[];
}

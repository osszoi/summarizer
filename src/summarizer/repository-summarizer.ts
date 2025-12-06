import { query } from 'llm-querier';
import { RepoChanges, OutputMode } from '../types/index';
import { JiraTicket } from '../jira/types';
import { buildUserFriendlyPrompt, buildDeveloperFriendlyPrompt } from './prompts';

export const summarizeRepository = async (
  repoChanges: RepoChanges,
  jiraTickets: Map<string, JiraTicket>,
  mode: 'user' | 'dev',
  outputMode: OutputMode,
  llmConfig: { provider: string; model: string; apiKey: string }
): Promise<string> => {
  const hasChanges =
    repoChanges.commits.length > 0 ||
    repoChanges.stashEntries.length > 0 ||
    repoChanges.uncommitted.staged.length > 0 ||
    repoChanges.uncommitted.unstaged.length > 0 ||
    repoChanges.uncommitted.untracked.length > 0;

  if (!hasChanges) {
    return 'No changes in this time period';
  }

  const context: string[] = [];

  if (repoChanges.commits.length > 0) {
    context.push('=== COMMITS ===');
    for (const commit of repoChanges.commits) {
      let commitInfo = `${commit.date} - ${commit.author}: ${commit.message}`;

      const ticketMatches = commit.message.match(/[A-Z]+-\d+/g);
      if (ticketMatches) {
        for (const ticketId of ticketMatches) {
          const ticket = jiraTickets.get(ticketId);
          if (ticket) {
            commitInfo += `\n  [${ticketId}] ${ticket.summary}`;
            if (ticket.description) {
              commitInfo += `\n  Description: ${ticket.description}`;
            }
          }
        }
      }

      if (commit.diff) {
        commitInfo += `\n\nCode changes:\n${commit.diff}`;
      }

      context.push(commitInfo);
    }
  }

  if (repoChanges.stashEntries.length > 0) {
    context.push('\n=== STASH ENTRIES ===');
    for (const stash of repoChanges.stashEntries) {
      context.push(`${stash.date} - ${stash.message}`);
    }
  }

  if (repoChanges.uncommitted.staged.length > 0) {
    context.push('\n=== STAGED CHANGES ===');
    context.push(repoChanges.uncommitted.staged.join('\n'));
  }

  if (repoChanges.uncommitted.unstaged.length > 0) {
    context.push('\n=== UNSTAGED CHANGES ===');
    context.push(repoChanges.uncommitted.unstaged.join('\n'));
  }

  if (repoChanges.uncommitted.untracked.length > 0) {
    context.push('\n=== UNTRACKED FILES ===');
    context.push(repoChanges.uncommitted.untracked.join('\n'));
  }

  const prompt = mode === 'dev'
    ? buildDeveloperFriendlyPrompt()
    : buildUserFriendlyPrompt(outputMode);

  const summary = await query({
    prompt,
    context,
    provider: llmConfig.provider as any,
    model: llmConfig.model,
    apiKey: llmConfig.apiKey
  });

  return summary;
};

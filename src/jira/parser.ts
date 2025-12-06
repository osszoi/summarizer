import { JiraConfig } from './types';

export const extractJiraTickets = (commitMessages: string[], config: JiraConfig): string[] => {
  const ticketIds = new Set<string>();

  for (const message of commitMessages) {
    const matches = message.match(config.ticketPattern);

    if (matches) {
      for (const match of matches) {
        if (!match.endsWith('-0000') && !match.endsWith('-000')) {
          ticketIds.add(match);
        }
      }
    }
  }

  return Array.from(ticketIds);
};

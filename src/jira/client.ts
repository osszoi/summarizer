import axios from 'axios';
import chalk from 'chalk';
import { JiraConfig, JiraTicket } from './types';

export const fetchJiraTickets = async (ticketIds: string[], config: JiraConfig, verbose?: boolean): Promise<Map<string, JiraTicket>> => {
  const tickets = new Map<string, JiraTicket>();

  const fetchPromises = ticketIds.map(async (ticketId) => {
    try {
      const url = `${config.url}/rest/api/3/issue/${ticketId}`;
      if (verbose) console.log(chalk.gray(`[VERBOSE] Fetching Jira ticket: ${ticketId} from ${url}`));

      const response = await axios.get(url, {
        auth: {
          username: config.email,
          password: config.token
        },
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      const { key, fields } = response.data;

      tickets.set(key, {
        key,
        summary: fields.summary || '',
        description: fields.description || ''
      });

      if (verbose) console.log(chalk.gray(`[VERBOSE] ✓ Successfully fetched ${ticketId}`));
    } catch (error) {
      if (verbose) {
        if (axios.isAxiosError(error)) {
          console.log(chalk.yellow(`[VERBOSE] ✗ Failed to fetch ${ticketId}: ${error.response?.status} ${error.response?.statusText}`));
          if (error.response?.status === 401) {
            console.log(chalk.yellow(`[VERBOSE]   Authentication failed. Check your JIRA_TOKEN.`));
          } else if (error.response?.status === 404) {
            console.log(chalk.yellow(`[VERBOSE]   Ticket not found (might be deleted or from different project).`));
          } else if (error.response?.data) {
            console.log(chalk.yellow(`[VERBOSE]   Error details: ${JSON.stringify(error.response.data)}`));
          }
        } else {
          console.log(chalk.yellow(`[VERBOSE] ✗ Failed to fetch ${ticketId}: ${error instanceof Error ? error.message : String(error)}`));
        }
      }
    }
  });

  await Promise.all(fetchPromises);

  return tickets;
};

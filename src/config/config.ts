import { loadCredentials, saveCredentials } from '@edjl/config';
import { JiraConfig } from '../jira/types';

const CONFIG_PROJECT_NAME = 'summarizer';

export const getConfig = () => {
  return loadCredentials(CONFIG_PROJECT_NAME);
};

export const setConfig = (config: any) => {
  saveCredentials(CONFIG_PROJECT_NAME, config);
};

export const getLLMConfig = () => {
  const config = getConfig();
  const provider = config.provider;
  const model = config.model;
  const apiKey = config.apiKey;

  if (!provider || !model || !apiKey) {
    throw new Error(
      'Missing LLM configuration. Please run: summarize config set --provider <provider> --model <model> --api-key <key>'
    );
  }

  return { provider, model, apiKey };
};

export const getJiraConfig = (): JiraConfig | null => {
  const config = getConfig();
  const url = config.jiraUrl;
  const email = config.jiraEmail;
  const token = config.jiraToken;
  const patternStr = config.jiraTicketPattern || '[A-Z]+-\\d+';

  if (!url || !email || !token) {
    return null;
  }

  return {
    url,
    email,
    token,
    ticketPattern: new RegExp(patternStr, 'g')
  };
};

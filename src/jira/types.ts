export interface JiraTicket {
  key: string;
  summary: string;
  description: string;
}

export interface JiraConfig {
  url: string;
  email: string;
  token: string;
  ticketPattern: RegExp;
}

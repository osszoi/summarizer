# Summarizer

A CLI tool that summarizes git changes across repositories using LLM.

## Features

- 🔍 **Auto-discovery**: Recursively finds all git repositories in current directory
- 📊 **Comprehensive tracking**: Captures commits, stashes, and uncommitted changes from all branches
- 🎫 **Jira integration**: Automatically extracts and enriches commit messages with Jira ticket details
- 🤖 **LLM-powered**: Generates intelligent summaries using your preferred LLM provider
- 👥 **Flexible filtering**: Summarize everyone's work or just your own
- 📝 **Multiple output modes**: User-friendly (for stakeholders) or developer-friendly formats

## Installation

```bash
npm install
npm run build
```

## Setup

Configure the tool using the `config` command:

```bash
# Set LLM configuration (required)
./bin/summarize config set --provider openai --model gpt-4 --api-key sk-...

# Set Jira configuration (optional)
./bin/summarize config set --jira-url https://your-domain.atlassian.net --jira-email your-email@company.com --jira-token your-token

# Set custom Jira ticket pattern (optional, default: [A-Z]+-\d+)
./bin/summarize config set --jira-pattern "[A-Z]+-\d+"

# View current configuration
./bin/summarize config show
```

Configuration is stored in `~/.config/summarizer/config.json`

## Usage

### Basic Usage

```bash
# Summarize yesterday's changes
./bin/summarize yesterday

# Summarize last 3 days
./bin/summarize "3 days ago"

# Summarize last week
./bin/summarize "1 week ago"

# Specific date
./bin/summarize 2025-01-10
```

### Options

#### `--mine`
Only include your changes (filtered by git user):
```bash
./bin/summarize yesterday --mine
```

#### `--dev`
Developer-friendly output with technical details:
```bash
./bin/summarize yesterday --dev
```

#### `--combined`
Combine all repositories into a single summary:
```bash
./bin/summarize yesterday --combined
```

#### `--output <format>`
Choose user-friendly output format (default: `feature`):

- **`business`**: Business-focused bullet points
  ```bash
  ./bin/summarize yesterday --output business
  ```

- **`feature`**: Grouped by feature/area (default)
  ```bash
  ./bin/summarize yesterday --output feature
  ```

- **`timeline`**: Narrative story format
  ```bash
  ./bin/summarize yesterday --output timeline
  ```

### Combined Examples

```bash
# Only my changes, developer-friendly
./bin/summarize "3 days ago" --mine --dev

# Combined summary across all repos, business format
./bin/summarize "1 week ago" --combined --output business

# All flags together
./bin/summarize yesterday --mine --dev --combined
```

## Output Modes

### User-Friendly (Default)

Designed for non-technical stakeholders:
- **No technical jargon** - No file names, code references, or implementation details
- **Business value focus** - What changed from a user/business perspective
- **Three formats**:
  - `business`: Simple bullet points of improvements
  - `feature`: Grouped by feature area
  - `timeline`: Narrative story of the work

### Developer-Friendly (`--dev`)

Designed for technical audiences:
- High-level technical details
- Key files and modules mentioned
- Architectural decisions highlighted

## How It Works

1. **Repository Discovery**: Recursively searches current directory for git repositories
2. **Change Collection**: For each repository, gathers:
   - All commits from all branches (local + remote)
   - Stash entries
   - Uncommitted changes (staged, unstaged, untracked)
3. **Jira Enrichment** (optional): Extracts ticket IDs from commit messages and fetches descriptions
4. **LLM Summary**: Sends changes to LLM with appropriate prompt based on mode
5. **Output**: Displays summaries per repository or combined

## Jira Integration

The tool automatically detects Jira ticket IDs in commit messages (e.g., `PROJ-123`) and fetches their descriptions to provide more context to the LLM.

- Placeholder tickets (ending in `-0000`) are ignored
- Ticket pattern is configurable via `--jira-pattern` option
- If Jira credentials are not provided, the tool works without Jira enrichment

## Supported Time Formats

Git's `--since` parameter supports many formats:
- Relative: `yesterday`, `3 days ago`, `2 weeks ago`, `1 month ago`
- Absolute: `2025-01-10`, `2025-01-10 14:30:00`
- ISO 8601: `2025-01-10T14:30:00Z`

## Development

```bash
# Run in development mode with tsx
npm run dev yesterday

# Build TypeScript
npm run build

# Run built version
npm start yesterday
```

## Configuration Management

The tool uses `@edjl/config` to store configuration in `~/.config/summarizer/config.json`.

### Available Commands

```bash
# Show current configuration
./bin/summarize config show

# Set individual values
./bin/summarize config set --provider openai
./bin/summarize config set --model gpt-4
./bin/summarize config set --api-key sk-...
./bin/summarize config set --jira-url https://your-domain.atlassian.net
./bin/summarize config set --jira-email your-email@company.com
./bin/summarize config set --jira-token your-token
./bin/summarize config set --jira-pattern "[A-Z]+-\d+"

# Set multiple values at once
./bin/summarize config set --provider openai --model gpt-4 --api-key sk-...
./bin/summarize config set --jira-url https://your-domain.atlassian.net --jira-email your@email.com --jira-token your-token
```

### Config Structure

```json
{
  "provider": "openai",
  "model": "gpt-4",
  "apiKey": "sk-...",
  "jiraUrl": "https://your-domain.atlassian.net",
  "jiraEmail": "your-email@company.com",
  "jiraToken": "your-jira-token",
  "jiraTicketPattern": "[A-Z]+-\\d+"
}
```

## Project Structure

```
src/
├── cli.ts                      # CLI entry point
├── config/
│   └── config.ts               # Configuration management
├── discovery/
│   └── repo-finder.ts          # Find git repos recursively
├── git/
│   ├── commits.ts              # Get commits from all branches
│   ├── stash.ts                # Get stash entries
│   └── uncommitted.ts          # Get staged/unstaged/untracked
├── jira/
│   ├── client.ts               # Jira API client
│   └── parser.ts               # Parse ticket IDs
├── summarizer/
│   ├── prompts.ts              # Prompt templates
│   ├── repository-summarizer.ts # Summary per repo
│   └── combined-summarizer.ts   # Combined summary
├── types/
│   └── index.ts                # TypeScript types
└── utils/
    └── git-command.ts          # Git command execution
```

## License

MIT

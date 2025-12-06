#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import * as path from 'path';
import { getLLMConfig, getJiraConfig, getConfig, setConfig } from './config/config';
import { findGitRepositories } from './discovery/repo-finder';
import { getCommits } from './git/commits';
import { getStashEntries } from './git/stash';
import { getUncommittedChanges } from './git/uncommitted';
import { extractJiraTickets } from './jira/parser';
import { fetchJiraTickets } from './jira/client';
import { summarizeRepository } from './summarizer/repository-summarizer';
import { summarizeCombined } from './summarizer/combined-summarizer';
import { getGitUser, execGitCommand } from './utils/git-command';
import { RepoChanges, OutputMode } from './types/index';

const program = new Command();

program
  .name('summarize')
  .version('1.0.0')
  .description('Summarize git changes across repositories');

const configCmd = program
  .command('config')
  .description('Manage configuration');

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const config = getConfig();
    console.log(chalk.cyan('Current configuration:\n'));
    console.log(JSON.stringify(config, null, 2));
  });

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--provider <provider>', 'LLM provider (openai, deepseek, google)')
  .option('--model <model>', 'LLM model name')
  .option('--api-key <key>', 'LLM API key')
  .option('--jira-url <url>', 'Jira base URL')
  .option('--jira-email <email>', 'Jira account email')
  .option('--jira-token <token>', 'Jira API token')
  .option('--jira-pattern <pattern>', 'Jira ticket pattern regex')
  .action((options: any) => {
    const config = getConfig();

    if (options.provider) config.provider = options.provider;
    if (options.model) config.model = options.model;
    if (options.apiKey) config.apiKey = options.apiKey;
    if (options.jiraUrl) config.jiraUrl = options.jiraUrl;
    if (options.jiraEmail) config.jiraEmail = options.jiraEmail;
    if (options.jiraToken) config.jiraToken = options.jiraToken;
    if (options.jiraPattern) config.jiraTicketPattern = options.jiraPattern;

    setConfig(config);
    console.log(chalk.green('✓ Configuration updated successfully'));
  });

program
  .argument('<time>', 'Time period (e.g., yesterday, 3 days ago, 2025-01-10)')
  .option('--mine', 'Only my changes', false)
  .option('--dev', 'Developer-friendly output', false)
  .option('--combined', 'Combine all repos into one summary', false)
  .option('--output <format>', 'User-friendly format: business|feature|timeline', 'feature')
  .option('--verbose', 'Verbose output showing detailed operations', false)
  .action(async (time: string, options: any) => {
    try {
      const verbose = options.verbose;

      if (verbose) console.log(chalk.gray('[VERBOSE] Starting summarizer...'));

      console.log(chalk.blue('🔍 Finding git repositories...\n'));

      const currentDir = process.cwd();
      if (verbose) console.log(chalk.gray(`[VERBOSE] Searching from: ${currentDir}`));

      const repositories = await findGitRepositories(currentDir);

      if (verbose) console.log(chalk.gray(`[VERBOSE] Found ${repositories.length} repositories`));

      if (repositories.length === 0) {
        console.log(chalk.yellow('No git repositories found in current directory or subdirectories.'));
        process.exit(0);
      }

      console.log(chalk.green(`Found ${repositories.length} repositories:\n`));
      for (const repo of repositories) {
        console.log(chalk.gray(`  - ${repo}`));
      }
      console.log();

      console.log(chalk.blue('🔄 Fetching latest changes from remotes...\n'));

      const fetchPromises = repositories.map(async (repoPath) => {
        const repoName = path.basename(repoPath);
        try {
          if (verbose) console.log(chalk.gray(`[VERBOSE] Fetching from remotes for ${repoName}...`));
          await execGitCommand(repoPath, ['fetch', '--all']);
          if (verbose) console.log(chalk.gray(`[VERBOSE] ✓ Fetch completed for ${repoName}`));
        } catch (error) {
          console.log(chalk.yellow(`⚠️  Failed to fetch for ${repoName}`));
          if (verbose) console.log(chalk.gray(`[VERBOSE] Error: ${error instanceof Error ? error.message : String(error)}`));
        }
      });

      await Promise.all(fetchPromises);
      console.log(chalk.green('✓ Fetch completed\n'));

      if (verbose) console.log(chalk.gray('[VERBOSE] Loading LLM configuration...'));
      const llmConfig = getLLMConfig();
      if (verbose) console.log(chalk.gray(`[VERBOSE] LLM Config - Provider: ${llmConfig.provider}, Model: ${llmConfig.model}`));

      if (verbose) console.log(chalk.gray('[VERBOSE] Loading Jira configuration...'));
      const jiraConfig = getJiraConfig();

      if (!jiraConfig) {
        console.log(chalk.yellow('⚠️  Jira configuration not found. Continuing without Jira integration.\n'));
      } else {
        if (verbose) console.log(chalk.gray(`[VERBOSE] Jira Config - URL: ${jiraConfig.url}, Email: ${jiraConfig.email}`));
      }

      console.log(chalk.blue('📊 Collecting changes...\n'));

      const allRepoChanges: RepoChanges[] = [];

      const changePromises = repositories.map(async (repoPath) => {
        const repoName = path.basename(repoPath);

        if (verbose) console.log(chalk.gray(`[VERBOSE] Collecting changes for ${repoName}...`));

        let author: string | undefined = undefined;
        if (options.mine) {
          author = await getGitUser(repoPath);
          if (!author) {
            console.log(chalk.yellow(`⚠️  Could not determine git user for ${repoName}, skipping --mine filter`));
          } else {
            if (verbose) console.log(chalk.gray(`[VERBOSE] Filtering by author: ${author}`));
          }
        }

        if (verbose) console.log(chalk.gray(`[VERBOSE] Getting commits, stashes, and uncommitted changes for ${repoName}...`));
        if (verbose) console.log(chalk.gray(`[VERBOSE] Time parameter: "${time}"`));
        const [commits, stashEntries, uncommitted] = await Promise.all([
          getCommits(repoPath, time, author, verbose),
          getStashEntries(repoPath, time),
          getUncommittedChanges(repoPath)
        ]);

        if (verbose) {
          console.log(chalk.gray(`[VERBOSE] ${repoName} - Commits: ${commits.length}, Stashes: ${stashEntries.length}, Staged: ${uncommitted.staged.length}, Unstaged: ${uncommitted.unstaged.length}, Untracked: ${uncommitted.untracked.length}`));
          if (commits.length > 0) {
            console.log(chalk.gray(`[VERBOSE] Commit messages being added to context for ${repoName}:`));
            for (const commit of commits) {
              console.log(chalk.gray(`  - ${commit.message.split('\n')[0]}`));
            }
          }
        }

        return {
          repoPath,
          repoName,
          commits,
          stashEntries,
          uncommitted
        };
      });

      const repoChangesResults = await Promise.all(changePromises);
      allRepoChanges.push(...repoChangesResults);

      console.log(chalk.blue('🎫 Extracting Jira tickets...\n'));

      let jiraTickets = new Map();

      if (jiraConfig) {
        if (verbose) console.log(chalk.gray('[VERBOSE] Extracting Jira ticket IDs from commit messages...'));
        const allCommitMessages = allRepoChanges.flatMap(rc => rc.commits.map(c => c.message));
        const ticketIds = extractJiraTickets(allCommitMessages, jiraConfig);

        if (ticketIds.length > 0) {
          console.log(chalk.gray(`Found ${ticketIds.length} unique ticket(s): ${ticketIds.join(', ')}\n`));
          if (verbose) console.log(chalk.gray('[VERBOSE] Fetching Jira ticket details from API...'));
          jiraTickets = await fetchJiraTickets(ticketIds, jiraConfig, verbose);
          if (verbose) console.log(chalk.gray(`[VERBOSE] Successfully fetched ${jiraTickets.size} ticket(s)`));
        } else {
          if (verbose) console.log(chalk.gray('[VERBOSE] No Jira tickets found in commit messages'));
        }
      }

      console.log(chalk.blue('🤖 Generating summaries with LLM...\n'));

      const mode: 'user' | 'dev' = options.dev ? 'dev' : 'user';
      const outputMode: OutputMode = options.output as OutputMode;

      if (verbose) console.log(chalk.gray(`[VERBOSE] Summary mode: ${mode}, Output format: ${outputMode}`));

      if (options.combined) {
        if (verbose) console.log(chalk.gray('[VERBOSE] Generating combined summary for all repositories...'));
        const combinedSummary = await summarizeCombined(
          allRepoChanges,
          jiraTickets,
          mode,
          outputMode,
          llmConfig
        );
        if (verbose) console.log(chalk.gray('[VERBOSE] Combined summary generated'));


        console.log(chalk.bold.cyan('\n📋 Combined Summary\n'));
        if (combinedSummary === 'No changes in this time period') {
          console.log(chalk.gray(combinedSummary));
        } else {
          console.log(combinedSummary);
        }
        console.log();
      } else {
        for (const repoChanges of allRepoChanges) {
          console.log(chalk.bold.cyan(`\n📂 ${repoChanges.repoName}\n`));

          if (verbose) console.log(chalk.gray(`[VERBOSE] Generating summary for ${repoChanges.repoName}...`));
          const summary = await summarizeRepository(
            repoChanges,
            jiraTickets,
            mode,
            outputMode,
            llmConfig
          );
          if (verbose) console.log(chalk.gray(`[VERBOSE] Summary generated for ${repoChanges.repoName}`));

          if (summary === 'No changes in this time period') {
            console.log(chalk.gray(summary));
          } else {
            console.log(summary);
          }
          console.log();
        }
      }

      if (verbose) console.log(chalk.gray('[VERBOSE] All summaries generated successfully'));
      console.log(chalk.green('✅ Done!\n'));
    } catch (error) {
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program.parse();

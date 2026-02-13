#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import pkg from 'enquirer';

const { prompt } = pkg;

import { generateConventionalCommit } from '@ai-conv-commit-cli/core';
import { execa } from 'execa';
import { loadConfig, saveConfig, CONFIG_PATH } from '@ai-conv-commit-cli/core';

// ──────────────────────────────────────────────────────────────
// Setup / Config commands
// ──────────────────────────────────────────────────────────────

program
  .command('setup')
  .description('Interactive setup – store your Gemini API key')
  .action(async () => {
    console.log(chalk.cyan('conv-mit setup\n'));

    const config = await loadConfig();

    const answers = await prompt<{
      geminiApiKey: string;
      defaultModel: string;
    }>([
      {
        type: 'password',
        name: 'geminiApiKey',
        message: 'Enter your Gemini API key (from https://aistudio.google.com)',
        initial: config.geminiApiKey || '',
        required: true,
      },
      {
        type: 'input',
        name: 'defaultModel',
        message: 'Default model (leave empty for gemini-flash-latest)',
        initial: config.defaultModel || 'gemini-flash-latest',
      },
    ]);

    const newConfig: typeof config = {
      ...config,
      geminiApiKey: answers.geminiApiKey,
      defaultModel: answers.defaultModel || undefined,
    };

    await saveConfig(newConfig);

    console.log(chalk.green('\nConfiguration saved!'));
    console.log(chalk.gray(`Location: ${CONFIG_PATH}`));
  });

program
  .command('config')
  .description('Show current configuration (hides API key)')
  .action(async () => {
    const config = await loadConfig();
    console.log(chalk.cyan('Current config:'));
    console.log(
      JSON.stringify(
        {
          ...config,
          geminiApiKey: config.geminiApiKey ? '••••••••' : undefined,
        },
        null,
        2,
      ),
    );
  });

// ──────────────────────────────────────────────────────────────
// Main commit command (updated)
// ──────────────────────────────────────────────────────────────

program
  .name('conv-mit')
  .description('AI-powered Conventional Commit CLI')
  .option('--yes', 'Auto-commit without asking')
  .option('--model <model>', 'Override model')
  .option('--api-key <key>', 'Override API key (one-time)')
  .action(async (opts) => {
    const spinner = ora('Analyzing staged changes...').start();

    try {
      const message = await generateConventionalCommit({
        apiKey: opts.apiKey,
        model: opts.model,
      });

      spinner.succeed('Message generated!');

      // ── rest of your original code remains almost the same ──
      console.log('\n' + chalk.bold.cyan('Suggested commit message:'));
      console.log(chalk.gray('─'.repeat(70)));
      console.log(chalk.green(message));
      console.log(chalk.gray('─'.repeat(70)) + '\n');

      let finalMessage = message;

      if (!opts.yes) {
        const { useIt } = await prompt<{ useIt: boolean }>({
          type: 'confirm',
          name: 'useIt',
          message: 'Use this commit message?',
          initial: true,
        });

        if (!useIt) {
          console.log(chalk.yellow('Commit cancelled.'));
          return;
        }

        const { edit } = await prompt<{ edit: boolean }>({
          type: 'confirm',
          name: 'edit',
          message: 'Edit the message before committing?',
          initial: false,
        });

        if (edit) {
          const { edited } = await prompt<{ edited: string }>({
            type: 'input',
            name: 'edited',
            message: 'Edit commit message (multi-line supported):',
            initial: message,
            multiline: true,
          });
          finalMessage = edited?.trim() ?? message;
        }
      }

      const commitSpinner = ora('Committing...').start();
      await execa('git', ['commit', '-m', finalMessage]);
      commitSpinner.succeed(chalk.green.bold('✓ Commit successful!'));
    } catch (err: any) {
      spinner.fail('Failed');
      console.error(chalk.red('Error:'), err.message);
      process.exit(1);
    }
  });

program.parse();

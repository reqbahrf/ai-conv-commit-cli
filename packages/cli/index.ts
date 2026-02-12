#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { prompt } from 'enquirer';
import { generateConventionalCommit } from '@ai-conv-commit-cli/core';
import { execa } from 'execa';

program
  .name('ai-commit')
  .description('AI-powered Conventional Commit CLI')
  .option('--yes', 'Auto-commit without asking')
  .option('--model <model>', 'Gemini model (default: gemini-2.0-flash-001)')
  .option('--api-key <key>', 'Override GEMINI_API_KEY')
  .action(async (opts) => {
    const spinner = ora('Analyzing staged changes with Gemini...').start();

    try {
      const message = await generateConventionalCommit({
        apiKey: opts.apiKey,
        model: opts.model,
      });

      spinner.succeed('Message generated!');

      console.log('\n' + chalk.bold.cyan('Suggested commit message:'));
      console.log(chalk.gray('─'.repeat(70)));
      console.log(chalk.green(message));
      console.log(chalk.gray('─'.repeat(70)) + '\n');

      let finalMessage = message;

      if (!opts.yes) {
        const useIt = await prompt<{ useIt: boolean }>({
          type: 'confirm',
          name: 'useIt',
          message: 'Use this commit message?',
          initial: true,
        });

        if (!useIt.useIt) {
          console.log(chalk.yellow('Commit cancelled.'));
          return;
        }

        const edit = await prompt<{ edit: boolean }>({
          type: 'confirm',
          name: 'edit',
          message: 'Edit the message before committing?',
          initial: false,
        });

        if (edit.edit) {
          const edited = await prompt<{ edited: string }>({
            type: 'input',
            name: 'edited',
            message: 'Edit commit message (multi-line supported):',
            initial: message,
            multiline: true,
          });
          finalMessage = edited?.edited.trim();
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

import { GeminiProvider } from './providers/gemini.js';
import { getStagedDiff } from './git.js';
import type { GenerateOptions } from './types.js';
import { loadConfig } from './config.js';

export async function generateConventionalCommit(
  options: GenerateOptions = {},
): Promise<string> {
  const config = await loadConfig();

  const apiKey =
    options.apiKey || // highest priority: --api-key flag
    process.env.GEMINI_API_KEY || // then env var (good for CI/scripts)
    config.geminiApiKey; // then persisted config

  if (!apiKey) {
    throw new Error(
      'No Gemini API key found.\n\n' +
        'Set it via:\n' +
        '  1. --api-key YOUR_KEY\n' +
        '  2. export GEMINI_API_KEY=...\n' +
        '  3. Run: conv-mit setup',
    );
  }

  const diff = await getStagedDiff();
  if (!diff) {
    throw new Error('No staged changes found. Use `git add` first.');
  }

  const provider = new GeminiProvider();
  return provider.generate(diff, {
    apiKey,
    model: options.model || config.defaultModel || 'gemini-2.0-flash-001',
  });
}

export { loadConfig, saveConfig, CONFIG_PATH } from './config.js';
export * from './git.js';
export * from './types.js';

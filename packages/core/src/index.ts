import { GeminiProvider } from './providers/gemini.js';
import { getStagedDiff } from './git.js';
import type { GenerateOptions } from './types.js';

export async function generateConventionalCommit(
  options: GenerateOptions = {},
): Promise<string> {
  const diff = await getStagedDiff();
  if (!diff) {
    throw new Error('No staged changes found. Use `git add` first.');
  }

  const provider = new GeminiProvider();
  return await provider.generate(diff, options);
}

export * from './git.js';
export * from './types.js';

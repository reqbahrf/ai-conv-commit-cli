import { execa } from 'execa';

export async function getStagedDiff(): Promise<string> {
  try {
    const { stdout } = await execa('git', ['diff', '--cached']);
    return stdout.trim();
  } catch (err) {
    throw new Error(
      'Failed to get staged diff. Are you in a Git repo with staged changes?',
    );
  }
}

export async function getStagedFiles(): Promise<string[]> {
  const { stdout } = await execa('git', ['diff', '--cached', '--name-only']);
  return stdout.trim().split('\n').filter(Boolean);
}

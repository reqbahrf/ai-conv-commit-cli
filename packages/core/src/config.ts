import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const homedir = os.homedir();
const isWindows = process.platform === 'win32';

const CONFIG_DIR = isWindows
  ? path.join(
      process.env.APPDATA || path.join(homedir, 'AppData', 'Roaming'),
      'conv-mit',
    )
  : path.join(homedir, '.config', 'conv-mit');

export const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');

export interface CliConfig {
  geminiApiKey?: string;
  defaultModel?: string;
}

export async function ensureConfigDir(): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true });
}

export async function loadConfig(): Promise<CliConfig> {
  try {
    const content = await fs.readFile(CONFIG_PATH, 'utf-8');
    return JSON.parse(content) as CliConfig;
  } catch (err: any) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}

export async function saveConfig(config: CliConfig): Promise<void> {
  await ensureConfigDir();
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
  if (!isWindows) {
    await fs.chmod(CONFIG_PATH, 0o600);
  }
}

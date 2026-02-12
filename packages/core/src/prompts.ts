export function buildSystemPrompt(): string {
  return `You are an expert software engineer. Generate a Conventional Commit message strictly following the Conventional Commits specification (v1.0.0).

Rules:
- Format: <type>[optional scope]: <description>
- Types: feat, fix, docs, style, refactor, perf, test, chore, ci, build, revert
- Subject: imperative mood, max 72 characters, no trailing period
- Body (optional): explain WHAT changed and WHY. Separate from subject with a blank line.
- Breaking changes: use ! after type/scope and add a "BREAKING CHANGE:" footer
- Be concise, professional, and clear.
- Output ONLY the commit message. No explanations, no markdown, no code blocks.`;
}

export function buildUserPrompt(diff: string): string {
  return `Here are the staged changes:\n\n${diff}\n\nGenerate the commit message now.`;
}

import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildSystemPrompt, buildUserPrompt } from '../prompts.js';

export class GeminiProvider {
  async generate(
    diff: string,
    options: { apiKey?: string; model?: string } = {},
  ): Promise<string> {
    const apiKey = options.apiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'GEMINI_API_KEY is required. Get one at https://aistudio.google.com/app/apikey',
      );
    }

    const ai = new GoogleGenerativeAI(apiKey);
    const model = options.model || 'gemini-2.0-flash-001';
    const genModel = ai.getGenerativeModel({ model: 'gemini-2.0-flash-001' });

    const result = await genModel.generateContent({
      contents: [
        { role: 'user', parts: [{ text: buildSystemPrompt() }] },
        { role: 'user', parts: [{ text: buildUserPrompt(diff) }] },
      ],
    });

    let message = result.response?.text() || '';

    // Clean common model artifacts
    message = message
      .replace(/^```[\w]*\n?/, '')
      .replace(/\n?```$/, '')
      .trim();

    return message;
  }
}

import { GoogleGenAI } from '@google/genai';
import type { ProviderCallResult, ProviderConfig } from '../types.js';

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
  if (!apiKey) {
    throw new Error('Gemini API key not configured');
  }
  geminiClient ||= new GoogleGenAI({ apiKey });
  return geminiClient;
}

export async function callGeminiText(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): Promise<ProviderCallResult> {
  const chat = getGeminiClient().chats.create({
    model: config.model,
    history: history.map((h) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }],
    })),
    config: {
      systemInstruction: systemPrompt,
      temperature: config.temperature,
    },
  });

  const result = await chat.sendMessage({ message });
  // Gemini SDK exposes either a string `text` field or a `text()` accessor
  // depending on the response variant; tolerate both.
  const anyResult = result as { text?: string | (() => string) };
  const textValue = typeof anyResult.text === 'function' ? anyResult.text() : anyResult.text ?? '';
  return { text: textValue, raw: result };
}

export async function callGeminiJson(
  config: ProviderConfig,
  prompt: string,
  schema: unknown,
): Promise<ProviderCallResult> {
  const response = await getGeminiClient().models.generateContent({
    model: config.model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema as never,
    },
  });
  const anyResp = response as { text?: string | (() => string) };
  const textValue =
    typeof anyResp.text === 'function' ? anyResp.text() : anyResp.text ?? '';
  return { text: textValue, raw: response };
}

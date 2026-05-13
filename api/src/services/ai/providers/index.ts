import {
  AI_DEFAULT_MAX_TOKENS,
  AI_DEFAULT_TEMPERATURE,
} from '../../../config/constants.js';
import type {
  EduProviderName,
  ProviderCallResult,
  ProviderConfig,
} from '../types.js';
import { callGeminiText } from './gemini.js';
import { callOpenAI } from './openai.js';
import { callAzureOpenAI } from './azure.js';
import { callClaude } from './claude.js';

export const PROVIDERS: Record<EduProviderName, ProviderConfig> = {
  gemini: {
    name: 'gemini',
    model: process.env.GEMINI_CHAT_MODEL || 'gemini-2.0-flash',
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
  openai: {
    name: 'openai',
    model: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini',
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
  azure_openai: {
    name: 'azure_openai',
    model: process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini',
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
  claude: {
    name: 'claude',
    model: process.env.CLAUDE_MODEL || 'claude-haiku-4-5-20251001',
    maxTokens: AI_DEFAULT_MAX_TOKENS,
    temperature: AI_DEFAULT_TEMPERATURE,
    supportsJson: true,
  },
};

export interface DispatchInput {
  provider: EduProviderName;
  systemPrompt: string;
  message: string;
  history: { role: 'user' | 'assistant'; text: string }[];
}

export async function dispatchToProvider(
  input: DispatchInput,
): Promise<ProviderCallResult> {
  const cfg = PROVIDERS[input.provider];
  switch (input.provider) {
    case 'gemini':
      return callGeminiText(cfg, input.systemPrompt, input.message, input.history);
    case 'openai':
      return callOpenAI(cfg, input.systemPrompt, input.message, input.history);
    case 'azure_openai':
      return callAzureOpenAI(cfg, input.systemPrompt, input.message, input.history);
    case 'claude':
      return callClaude(cfg, input.systemPrompt, input.message, input.history);
  }
}

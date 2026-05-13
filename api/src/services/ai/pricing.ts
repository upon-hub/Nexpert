import type { EduProviderName } from './types.js';

/**
 * Per-million-token USD prices for each provider+model. Update when providers
 * publish new rates. Returning `null` from estimateCostUsd means "we don't
 * know" — store NULL so analytics queries can distinguish unpriced rows from
 * truly-zero-cost ones.
 *
 * Sources / last update:
 *   - Gemini: ai.google.dev/pricing
 *   - OpenAI: openai.com/api/pricing
 *   - Anthropic: anthropic.com/pricing
 *   - Azure OpenAI: matches OpenAI list price for same model
 *   Last verified: 2026-04-01.
 */

interface PricePerMillionTokens {
  inputUsd: number;
  outputUsd: number;
  /** Optional Anthropic prompt-cache pricing. */
  cacheWriteUsd?: number;
  cacheReadUsd?: number;
}

const PRICING: Record<EduProviderName, Record<string, PricePerMillionTokens>> = {
  gemini: {
    'gemini-2.0-flash': { inputUsd: 0.075, outputUsd: 0.3 },
    'gemini-1.5-flash': { inputUsd: 0.075, outputUsd: 0.3 },
    'gemini-1.5-pro': { inputUsd: 1.25, outputUsd: 5.0 },
  },
  openai: {
    'gpt-4o-mini': { inputUsd: 0.15, outputUsd: 0.6 },
    'gpt-4o': { inputUsd: 2.5, outputUsd: 10 },
  },
  azure_openai: {
    'gpt-4o-mini': { inputUsd: 0.15, outputUsd: 0.6 },
    'gpt-4o': { inputUsd: 2.5, outputUsd: 10 },
  },
  claude: {
    'claude-3-haiku-20240307': { inputUsd: 0.25, outputUsd: 1.25 },
    'claude-haiku-4-5-20251001': {
      inputUsd: 1.0,
      outputUsd: 5.0,
      cacheWriteUsd: 1.25,
      cacheReadUsd: 0.1,
    },
    'claude-sonnet-4-6': {
      inputUsd: 3.0,
      outputUsd: 15.0,
      cacheWriteUsd: 3.75,
      cacheReadUsd: 0.3,
    },
    'claude-opus-4-7': {
      inputUsd: 15.0,
      outputUsd: 75.0,
      cacheWriteUsd: 18.75,
      cacheReadUsd: 1.5,
    },
  },
};

export function estimateCostUsd(
  provider: EduProviderName,
  model: string,
  inputTokens: number,
  outputTokens: number,
): number | null {
  const rate = PRICING[provider]?.[model];
  if (!rate) return null;

  const inputCost = (inputTokens / 1_000_000) * rate.inputUsd;
  const outputCost = (outputTokens / 1_000_000) * rate.outputUsd;
  return Number((inputCost + outputCost).toFixed(6));
}

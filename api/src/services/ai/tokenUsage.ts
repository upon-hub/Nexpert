import { query } from '../../config/database.js';
import { PROMPT_VERSION } from '../promptRegistry.js';
import { estimateCostUsd } from './pricing.js';
import type { EduProviderName, TokenUsage } from './types.js';

interface AnyUsageShape {
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    inputTokens?: number;
    outputTokens?: number;
  };
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    inputTokens?: number;
    outputTokens?: number;
    input_tokens?: number;
    output_tokens?: number;
    cache_creation_input_tokens?: number;
    cache_read_input_tokens?: number;
  };
}

export function extractTokenUsage(
  provider: EduProviderName,
  model: string,
  raw: unknown,
): TokenUsage | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as AnyUsageShape;

  let inputTokens = 0;
  let outputTokens = 0;

  try {
    if (provider === 'gemini') {
      const meta = r.usageMetadata;
      const fallback = r.usage;
      inputTokens = meta?.promptTokenCount ?? meta?.inputTokens ?? fallback?.inputTokens ?? 0;
      outputTokens = meta?.candidatesTokenCount ?? meta?.outputTokens ?? fallback?.outputTokens ?? 0;
    } else if (provider === 'openai' || provider === 'azure_openai') {
      inputTokens = r.usage?.prompt_tokens ?? 0;
      outputTokens = r.usage?.completion_tokens ?? 0;
    } else if (provider === 'claude') {
      // Anthropic: input_tokens already excludes cached reads, so the bill is
      // (input_tokens * input) + (cache_creation_input_tokens * cacheWrite) +
      // (cache_read_input_tokens * cacheRead). Pricing.ts handles the headline
      // input rate; cache deltas are a future enhancement.
      inputTokens = r.usage?.input_tokens ?? 0;
      outputTokens = r.usage?.output_tokens ?? 0;
    }
  } catch (err) {
    console.error('Failed to extract token usage:', err);
    return undefined;
  }

  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    model,
    provider,
    promptVersion: PROMPT_VERSION,
    costEstimateUsd: estimateCostUsd(provider, model, inputTokens, outputTokens),
  };
}

export async function logTokenUsage(
  userId: string,
  feature: 'strategic_plan' | 'chat' | 'assessment_recommendations',
  usage: TokenUsage,
): Promise<void> {
  try {
    const requestType =
      feature === 'strategic_plan' ? 'planning' : feature === 'assessment_recommendations' ? 'assessment' : 'chat';
    await query(
      `INSERT INTO ai_usage (user_id, request_type, model, tokens_input, tokens_output, cost_estimate)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        requestType,
        `${usage.provider}:${usage.model}`,
        usage.inputTokens,
        usage.outputTokens,
        usage.costEstimateUsd ?? null,
      ],
    );
  } catch (err) {
    console.error('Failed to log AI usage:', err);
  }
}

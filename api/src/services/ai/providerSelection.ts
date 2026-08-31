import { query } from '../../config/database.js';
import type { EduCostTier, EduProviderName, ProviderConfig } from './types.js';

/**
 * Order providers by enabled-status + cost preference. Provider is "enabled"
 * iff its credentials are present in env. Selection is deterministic so
 * fallback ordering is predictable.
 */

function enabledProviders(): EduProviderName[] {
  const enabled: EduProviderName[] = [];
  if (
    process.env.AZURE_FOUNDRY_API_KEY &&
    process.env.AZURE_FOUNDRY_BASE_URL
  ) {
    enabled.push('azure_openai');
  } else if (process.env.AZURE_OPENAI_API_KEY && process.env.AZURE_OPENAI_ENDPOINT) {
    enabled.push('azure_openai');
  }
  if (process.env.GEMINI_API_KEY || process.env.API_KEY) enabled.push('gemini');
  if (process.env.OPENAI_API_KEY) enabled.push('openai');
  if (process.env.CLAUDE_API_KEY) enabled.push('claude');
  return enabled;
}

export function selectPrimaryProvider(costTier: EduCostTier = 'BASIC'): EduProviderName {
  const enabled = enabledProviders();
  if (enabled.length === 0) {
    // Nothing configured; surface the failure at call time rather than here.
    return 'gemini';
  }

  if (enabled.includes('azure_openai')) return 'azure_openai';

  if (costTier === 'BASIC') {
    if (enabled.includes('gemini')) return 'gemini';
    if (enabled.includes('openai')) return 'openai';
  } else {
    if (enabled.includes('openai')) return 'openai';
    if (enabled.includes('claude')) return 'claude';
  }

  return enabled[0];
}

export function getFallbackOrder(primary: EduProviderName): EduProviderName[] {
  const order: EduProviderName[] = ['gemini', 'openai', 'azure_openai', 'claude'];
  return order.filter((p) => p !== primary);
}

export interface RuntimeRoutingPolicy {
  primaryProvider: EduProviderName;
  primaryModel: string;
  fallbackProviders: EduProviderName[];
  configOverrides: Partial<Pick<ProviderConfig, 'maxTokens' | 'temperature'>>;
}

export async function loadRoutingPolicy(
  feature: 'strategic_plan' | 'chat' | 'assessment_recommendations',
): Promise<RuntimeRoutingPolicy | null> {
  try {
    const result = await query(
      `SELECT primary_provider, primary_model, fallback_providers, max_tokens, temperature
       FROM ai_routing_policies
       WHERE feature = $1 AND enabled = true
       LIMIT 1`,
      [feature],
    );
    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      primaryProvider: row.primary_provider as EduProviderName,
      primaryModel: row.primary_model,
      fallbackProviders: (row.fallback_providers || []) as EduProviderName[],
      configOverrides: {
        maxTokens: row.max_tokens ? Number(row.max_tokens) : undefined,
        temperature: row.temperature !== null ? Number(row.temperature) : undefined,
      },
    };
  } catch (err) {
    // DB-driven routing is optional; fall back to env-based routing if the table
    // is not migrated yet or the DB is temporarily unavailable.
    console.warn('AI routing policy unavailable, falling back to env routing:', err);
    return null;
  }
}

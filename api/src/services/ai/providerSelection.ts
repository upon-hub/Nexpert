import type { EduCostTier, EduProviderName } from './types.js';

/**
 * Order providers by enabled-status + cost preference. Provider is "enabled"
 * iff its credentials are present in env. Selection is deterministic so
 * fallback ordering is predictable.
 */

function enabledProviders(): EduProviderName[] {
  const enabled: EduProviderName[] = [];
  if (process.env.GEMINI_API_KEY || process.env.API_KEY) enabled.push('gemini');
  if (process.env.OPENAI_API_KEY) enabled.push('openai');
  if (process.env.AZURE_OPENAI_API_KEY && process.env.AZURE_OPENAI_ENDPOINT) {
    enabled.push('azure_openai');
  }
  if (process.env.CLAUDE_API_KEY) enabled.push('claude');
  return enabled;
}

export function selectPrimaryProvider(costTier: EduCostTier = 'BASIC'): EduProviderName {
  const enabled = enabledProviders();
  if (enabled.length === 0) {
    // Nothing configured; surface the failure at call time rather than here.
    return 'gemini';
  }

  if (costTier === 'BASIC') {
    if (enabled.includes('gemini')) return 'gemini';
    if (enabled.includes('openai')) return 'openai';
  } else {
    if (enabled.includes('openai')) return 'openai';
    if (enabled.includes('claude')) return 'claude';
    if (enabled.includes('azure_openai')) return 'azure_openai';
  }

  return enabled[0];
}

export function getFallbackOrder(primary: EduProviderName): EduProviderName[] {
  const order: EduProviderName[] = ['gemini', 'openai', 'azure_openai', 'claude'];
  return order.filter((p) => p !== primary);
}

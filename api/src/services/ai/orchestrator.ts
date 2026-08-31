import { AI_RETRY_BACKOFF_MS } from '../../config/constants.js';
import { ASSESSMENT_RECOMMENDATIONS_SYSTEM_PROMPT, CHAT_SYSTEM_PROMPT, STRATEGIC_PLAN_SYSTEM_PROMPT } from '../promptRegistry.js';
import { isCircuitOpen, recordFailure, recordSuccess } from './circuitBreaker.js';
import { callGeminiJson } from './providers/gemini.js';
import { PROVIDERS, dispatchToProvider } from './providers/index.js';
import { buildAssessmentContextSnippet, buildStudentContextSnippet } from './promptContext.js';
import { getFallbackOrder, loadRoutingPolicy, selectPrimaryProvider } from './providerSelection.js';
import { extractTokenUsage, logTokenUsage } from './tokenUsage.js';
import type {
  EduAIRequest,
  EduAIResponse,
  EduProviderName,
  ProviderConfig,
} from './types.js';

function isTransientError(message: string): boolean {
  return (
    message.includes('ECONN') ||
    message.includes('ENOTFOUND') ||
    message.includes('timeout') ||
    message.startsWith('5') ||
    message.includes('rate limit')
  );
}

function isRecoverableForFallback(message: string): boolean {
  return (
    message.includes('max_tokens') ||
    message.includes('context length') ||
    message.includes('token limit') ||
    message.includes('ECONN') ||
    message.includes('ENOTFOUND') ||
    message.includes('timeout') ||
    message.includes('5xx') ||
    message.includes('500')
  );
}

async function callProviderWithFallback(
  req: EduAIRequest,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = [],
): Promise<EduAIResponse<string>> {
  const policy = await loadRoutingPolicy(req.feature);
  const primary = policy?.primaryProvider || selectPrimaryProvider(req.costTier);
  const tried: EduProviderName[] = [];
  const fallbackProviders = policy?.fallbackProviders?.length
    ? policy.fallbackProviders
    : getFallbackOrder(primary);
  const providersToTry: EduProviderName[] = [primary, ...fallbackProviders];

  const configFor = (provider: EduProviderName): ProviderConfig => {
    const base = PROVIDERS[provider];
    if (policy && provider === primary) {
      return {
        ...base,
        model: policy.primaryModel,
        ...policy.configOverrides,
      };
    }
    return base;
  };

  for (const provider of providersToTry) {
    if (await isCircuitOpen(provider)) continue;

    const cfg = configFor(provider);
    tried.push(provider);

    try {
      let result;
      const invokeOnce = () =>
        dispatchToProvider({ provider, systemPrompt, message, history, config: cfg });

      try {
        result = await invokeOnce();
      } catch (innerErr) {
        const msg = (innerErr as Error)?.message ?? '';
        if (!isTransientError(msg)) throw innerErr;

        await new Promise((resolve) => setTimeout(resolve, AI_RETRY_BACKOFF_MS));
        result = await invokeOnce();
      }

      const usage = extractTokenUsage(provider, cfg.model, result.raw);
      if (usage) {
        await logTokenUsage(req.userId, req.feature, usage);
      }
      await recordSuccess(provider);

      return {
        success: true,
        data: result.text,
        provider,
        model: cfg.model,
        tokenUsage: usage,
      };
    } catch (err) {
      const msg = (err as Error)?.message ?? '';
      console.error(`AI provider ${provider} failed:`, msg || err);
      await recordFailure(provider);

      // Stop trying further providers on errors that are clearly not
      // transient/capacity-related (e.g. authentication, malformed request).
      if (!isRecoverableForFallback(msg)) {
        return {
          success: false,
          error: msg || 'AI request failed',
          provider,
          model: cfg.model,
        };
      }
    }
  }

  return {
    success: false,
    error:
      'All AI providers are currently unavailable. Please try again later or contact support if this persists.',
    provider: tried[0],
  };
}

export async function handleChatRequest(
  req: EduAIRequest,
): Promise<EduAIResponse<string>> {
  if (!req.message) {
    return { success: false, error: 'Message is required' };
  }

  const studentSnippet = buildStudentContextSnippet(req.studentContext);
  const systemPrompt =
    CHAT_SYSTEM_PROMPT +
    `\n\nPOLICY:\n- Stay strictly within academic and career guidance.\n- If user asks about unrelated topics (politics, explicit content, medical, financial, etc.), politely refuse and redirect to their study goals.\n- Use age-appropriate language based on the student context.\n- If information is not provided in the student context, say you do not know instead of guessing.` +
    studentSnippet;

  return callProviderWithFallback(req, systemPrompt, req.message, req.history || []);
}

/**
 * Shared JSON-structured-output path for strategic-plan-shaped requests:
 * uses Gemini's structured-output mode when Gemini is the selected/admin
 * routed provider, otherwise falls back to the generic provider path
 * (Azure Foundry/OpenAI/Claude) with best-effort JSON parsing.
 */
async function runJsonTask(
  req: EduAIRequest,
  basePrompt: string,
  schema: unknown,
  errorLabel: string,
  fallbackMessage: string,
): Promise<EduAIResponse<unknown>> {
  const policy = await loadRoutingPolicy(req.feature);
  const primary = policy?.primaryProvider || selectPrimaryProvider(req.costTier);

  if (primary === 'gemini' && (process.env.GEMINI_API_KEY || process.env.API_KEY)) {
    try {
      const cfg = PROVIDERS.gemini;
      const { text, raw } = await callGeminiJson(cfg, basePrompt, schema);
      const usage = extractTokenUsage('gemini', cfg.model, raw);
      if (usage) {
        await logTokenUsage(req.userId, req.feature, usage);
      }
      const data = JSON.parse(text.trim());
      return {
        success: true,
        data,
        provider: 'gemini',
        model: cfg.model,
        tokenUsage: usage,
      };
    } catch (err) {
      const msg = (err as Error)?.message ?? '';
      console.error(`${errorLabel} Gemini error:`, err);
      return {
        success: false,
        error: msg || fallbackMessage,
        provider: 'gemini',
        model: PROVIDERS.gemini.model,
      };
    }
  }

  try {
    const result = await callProviderWithFallback(req, basePrompt, `Generate a JSON ${errorLabel.toLowerCase()}.`, []);
    if (!result.success || typeof result.data !== 'string') {
      return result;
    }
    try {
      const parsed = JSON.parse(result.data);
      return { ...result, data: parsed };
    } catch {
      return result;
    }
  } catch (err) {
    return {
      success: false,
      error: (err as Error)?.message ?? fallbackMessage,
    };
  }
}

export async function handleStrategicPlanRequest(
  req: EduAIRequest,
  schema: unknown,
): Promise<EduAIResponse<unknown>> {
  const profile = req.profile || {};

  const basePrompt =
    STRATEGIC_PLAN_SYSTEM_PROMPT +
    '\n\nCRITICAL SAFETY:\n- Only discuss academic and career planning.\n- Do not include any unrelated political, explicit, or sensitive content.\n- Tailor tone and recommendations to the student age and school context.' +
    buildStudentContextSnippet(req.studentContext) +
    `\n\nSTUDENT PROFILE (summarised for context):\n- Name: ${profile.name || 'Student'}\n- Curriculum: ${
      profile.curriculum || 'Unknown'
    }\n- Current Year: ${profile.currentYearLevel || 11}\n- Target Degree: ${
      profile.degreeTarget || 'Degree'
    }\n- Target Major: ${profile.majorTarget || 'Major'}\n- Target Universities: ${
      (profile.targetUniversities || []).join(', ') || 'TBD'
    }\n- Interests: ${(profile.interests || []).join(', ') || 'Not specified'}\n\n` +
    buildAssessmentContextSnippet(profile) +
    '\n\nWhen ASSESSMENT SIGNALS are present, use them to shape the strategic analysis text, subject/pathway rationale, and university/major choices — they are measured, not guessed. ' +
    'Return a single JSON object strictly matching the provided schema. No markdown, no commentary.';

  return runJsonTask(req, basePrompt, schema, 'Strategic plan', 'Failed to generate strategic plan');
}

export async function handleAssessmentRecommendationsRequest(
  req: EduAIRequest,
  schema: unknown,
): Promise<EduAIResponse<unknown>> {
  const profile = req.profile || {};

  const assessmentSnippet = buildAssessmentContextSnippet(profile);
  if (!assessmentSnippet) {
    return { success: false, error: 'At least one assessment result is required' };
  }

  const basePrompt =
    ASSESSMENT_RECOMMENDATIONS_SYSTEM_PROMPT +
    assessmentSnippet +
    (profile.targetDegree || profile.targetMajor
      ? `\n\nSTATED GOALS (may be absent this early — do not fabricate if missing):\n- Target Degree: ${
          profile.targetDegree || 'Not yet set'
        }\n- Target Major: ${profile.targetMajor || 'Not yet set'}`
      : '') +
    '\n\nReturn a single JSON object strictly matching the provided schema. No markdown, no commentary.';

  return runJsonTask(req, basePrompt, schema, 'Assessment recommendations', 'Failed to generate assessment recommendations');
}

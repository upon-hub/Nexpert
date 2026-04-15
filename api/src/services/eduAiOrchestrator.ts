import { GoogleGenAI } from '@google/genai';
import { query } from '../config/database.js';
import { PROMPT_VERSION, STRATEGIC_PLAN_SYSTEM_PROMPT, CHAT_SYSTEM_PROMPT } from './promptRegistry.js';

export type EduTaskType = 'strategic_plan' | 'chat';

export type EduCostTier = 'BASIC' | 'PREMIUM';

export type EduProviderName = 'gemini' | 'openai' | 'azure_openai' | 'claude';

export interface StudentContext {
  age?: number;
  school?: string;
  schoolType?: string;
  yearLevel?: number;
  curriculum?: string;
  language?: string;
  profileSummary?: string;
}

export interface EduAIRequest {
  userId: string;
  taskType: EduTaskType;
  feature: 'strategic_plan' | 'chat';
  message?: string;
  history?: { role: 'user' | 'assistant'; text: string }[];
  profile?: Record<string, any>;
  studentContext?: StudentContext;
  costTier?: EduCostTier;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  model: string;
  provider: EduProviderName;
  promptVersion: string;
}

export interface EduAIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  tokenUsage?: TokenUsage;
  provider?: EduProviderName;
  model?: string;
}

interface ProviderConfig {
  name: EduProviderName;
  model: string;
  maxTokens: number;
  temperature: number;
  supportsJson: boolean;
}

interface CircuitBreakerState {
  failureCount: number;
  openedUntil?: number;
}

const GEMINI_CLIENT = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || '',
});

const PROVIDERS: Record<EduProviderName, ProviderConfig> = {
  gemini: {
    name: 'gemini',
    model: process.env.GEMINI_CHAT_MODEL || 'gemini-2.0-flash',
    maxTokens: 4096,
    temperature: 0.7,
    supportsJson: true,
  },
  openai: {
    name: 'openai',
    model: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini',
    maxTokens: 4096,
    temperature: 0.7,
    supportsJson: true,
  },
  azure_openai: {
    name: 'azure_openai',
    model: process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini',
    maxTokens: 4096,
    temperature: 0.7,
    supportsJson: true,
  },
  claude: {
    name: 'claude',
    model: process.env.CLAUDE_MODEL || 'claude-3-haiku-20240307',
    maxTokens: 4096,
    temperature: 0.7,
    supportsJson: true,
  },
};

const circuitBreakerState: Record<EduProviderName, CircuitBreakerState> = {
  gemini: { failureCount: 0 },
  openai: { failureCount: 0 },
  azure_openai: { failureCount: 0 },
  claude: { failureCount: 0 },
};


function isCircuitOpen(provider: EduProviderName): boolean {
  const state = circuitBreakerState[provider];
  if (!state.openedUntil) return false;
  if (Date.now() > state.openedUntil) {
    state.openedUntil = undefined;
    state.failureCount = 0;
    return false;
  }
  return true;
}

function recordFailure(provider: EduProviderName) {
  const state = circuitBreakerState[provider];
  state.failureCount += 1;
  if (state.failureCount >= 3 && !state.openedUntil) {
    // Open circuit for 5 minutes after 3 consecutive failures
    state.openedUntil = Date.now() + 5 * 60 * 1000;
  }
}

function recordSuccess(provider: EduProviderName) {
  const state = circuitBreakerState[provider];
  state.failureCount = 0;
  state.openedUntil = undefined;
}

function selectPrimaryProvider(costTier: EduCostTier = 'BASIC'): EduProviderName {
  // Default order: Gemini (cheap), OpenAI, Azure, Claude
  const enabled: EduProviderName[] = [];

  if (process.env.GEMINI_API_KEY || process.env.API_KEY) {
    enabled.push('gemini');
  }
  if (process.env.OPENAI_API_KEY) {
    enabled.push('openai');
  }
  if (process.env.AZURE_OPENAI_API_KEY && process.env.AZURE_OPENAI_ENDPOINT) {
    enabled.push('azure_openai');
  }
  if (process.env.CLAUDE_API_KEY) {
    enabled.push('claude');
  }

  if (enabled.length === 0) {
    // Fallback to gemini config even if key missing; request will fail but be handled
    return 'gemini';
  }

  if (costTier === 'BASIC') {
    // Prefer cheaper / flash models
    if (enabled.includes('gemini')) return 'gemini';
    if (enabled.includes('openai')) return 'openai';
  } else {
    // PREMIUM: favour higher quality if available
    if (enabled.includes('openai')) return 'openai';
    if (enabled.includes('claude')) return 'claude';
    if (enabled.includes('azure_openai')) return 'azure_openai';
  }

  return enabled[0];
}

function getFallbackOrder(primary: EduProviderName): EduProviderName[] {
  const order: EduProviderName[] = ['gemini', 'openai', 'azure_openai', 'claude'];
  return order.filter((p) => p !== primary);
}

async function logTokenUsage(
  userId: string,
  feature: 'strategic_plan' | 'chat',
  usage: TokenUsage
): Promise<void> {
  try {
    const requestType = feature === 'strategic_plan' ? 'planning' : 'chat';
    await query(
      `INSERT INTO ai_usage (user_id, request_type, model, tokens_input, tokens_output, cost_estimate)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, requestType, `${usage.provider}:${usage.model}`, usage.inputTokens, usage.outputTokens, null]
    );
  } catch (err) {
    console.error('Failed to log AI usage:', err);
  }
}

function buildStudentContextSnippet(ctx?: StudentContext): string {
  if (!ctx) return '';
  const parts: string[] = [];
  if (ctx.age !== undefined) parts.push(`Age: ${ctx.age}`);
  if (ctx.school) parts.push(`School: ${ctx.school}`);
  if (ctx.schoolType) parts.push(`School type: ${ctx.schoolType}`);
  if (ctx.yearLevel !== undefined) parts.push(`Year level: ${ctx.yearLevel}`);
  if (ctx.curriculum) parts.push(`Curriculum: ${ctx.curriculum}`);
  if (ctx.language) parts.push(`Primary language: ${ctx.language}`);
  if (ctx.profileSummary) parts.push(`Learning profile: ${ctx.profileSummary}`);

  if (!parts.length) return '';
  return `\n\nSTUDENT CONTEXT (use for age-appropriate, curriculum-aligned answers only):\n- ${parts.join(
    '\n- '
  )}`;
}

function extractTokenUsageFromAny(
  provider: EduProviderName,
  model: string,
  raw: any
): TokenUsage | undefined {
  try {
    if (provider === 'gemini') {
      const usage = raw?.usageMetadata || raw?.usage;
      const inputTokens = usage?.promptTokenCount ?? usage?.inputTokens ?? 0;
      const outputTokens = usage?.candidatesTokenCount ?? usage?.outputTokens ?? 0;
      return {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        model,
        provider,
        promptVersion: PROMPT_VERSION,
      };
    }

    if (provider === 'openai' || provider === 'azure_openai') {
      const usage = raw?.usage;
      const inputTokens = usage?.prompt_tokens ?? 0;
      const outputTokens = usage?.completion_tokens ?? 0;
      return {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        model,
        provider,
        promptVersion: PROMPT_VERSION,
      };
    }

    if (provider === 'claude') {
      const usage = raw?.usage;
      const inputTokens = usage?.input_tokens ?? 0;
      const outputTokens = usage?.output_tokens ?? 0;
      return {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        model,
        provider,
        promptVersion: PROMPT_VERSION,
      };
    }
  } catch (err) {
    console.error('Failed to extract token usage:', err);
  }

  return undefined;
}

async function callGeminiText(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<{ text: string; raw: any }> {
  const chat = GEMINI_CLIENT.chats.create({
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
  const text = (result as any).text ?? (result as any).text?.() ?? '';
  return { text, raw: result };
}

async function callGeminiJson(
  config: ProviderConfig,
  prompt: string,
  schema: any
): Promise<{ text: string; raw: any }> {
  const response = await GEMINI_CLIENT.models.generateContent({
    model: config.model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
    },
  });
  const text = (response as any).text?.() ?? (response as any).text ?? '';
  return { text, raw: response };
}

async function callOpenAI(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<{ text: string; raw: any }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: 'user', content: message },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      max_tokens: config.maxTokens,
      temperature: config.temperature,
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI error: ${res.status}`);
  }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? '';
  return { text, raw: data };
}

async function callAzureOpenAI(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<{ text: string; raw: any }> {
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';
  if (!apiKey || !endpoint) {
    throw new Error('Azure OpenAI not configured');
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: 'user', content: message },
  ];

  const url = `${endpoint}/openai/deployments/${config.model}/chat/completions?api-version=${apiVersion}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      messages,
      max_tokens: config.maxTokens,
      temperature: config.temperature,
    }),
  });

  if (!res.ok) {
    throw new Error(`Azure OpenAI error: ${res.status}`);
  }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? '';
  return { text, raw: data };
}

async function callClaude(
  config: ProviderConfig,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<{ text: string; raw: any }> {
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    throw new Error('Claude API key not configured');
  }

  const messages = [
    ...history.map((h) => ({
      role: h.role,
      content: [{ type: 'text', text: h.text }],
    })),
    { role: 'user', content: [{ type: 'text', text: message }] },
  ];

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.model,
      system: systemPrompt,
      messages,
      max_tokens: config.maxTokens,
      temperature: config.temperature,
    }),
  });

  if (!res.ok) {
    throw new Error(`Claude error: ${res.status}`);
  }
  const data = await res.json();
  const text = data.content?.[0]?.text ?? '';
  return { text, raw: data };
}

async function callProviderWithFallback(
  req: EduAIRequest,
  systemPrompt: string,
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<EduAIResponse<string>> {
  const primary = selectPrimaryProvider(req.costTier);
  const tried: EduProviderName[] = [];

  const providersToTry: EduProviderName[] = [primary, ...getFallbackOrder(primary)];

  for (const provider of providersToTry) {
    if (isCircuitOpen(provider)) {
      continue;
    }

    const cfg = PROVIDERS[provider];
    tried.push(provider);
    try {
      let result: { text: string; raw: any };

      const invokeOnce = async () => {
        if (provider === 'gemini') {
          return callGeminiText(cfg, systemPrompt, message, history);
        } else if (provider === 'openai') {
          return callOpenAI(cfg, systemPrompt, message, history);
        } else if (provider === 'azure_openai') {
          return callAzureOpenAI(cfg, systemPrompt, message, history);
        } else {
          return callClaude(cfg, systemPrompt, message, history);
        }
      };

      // One retry with small backoff for transient errors
      try {
        result = await invokeOnce();
      } catch (innerErr: any) {
        const msg = innerErr?.message || '';
        const transient =
          typeof msg === 'string' &&
          (msg.includes('ECONN') ||
            msg.includes('ENOTFOUND') ||
            msg.includes('timeout') ||
            msg.startsWith('5') ||
            msg.includes('rate limit'));

        if (!transient) {
          throw innerErr;
        }

        await new Promise((resolve) => setTimeout(resolve, 250));
        result = await invokeOnce();
      }

      const usage = extractTokenUsageFromAny(provider, cfg.model, result.raw);
      if (usage) {
        await logTokenUsage(req.userId, req.feature, usage);
      }

      recordSuccess(provider);

      return {
        success: true,
        data: result.text,
        provider,
        model: cfg.model,
        tokenUsage: usage,
      };
    } catch (err: any) {
      console.error(`AI provider ${provider} failed:`, err?.message || err);
      recordFailure(provider);

      const isTokenError =
        typeof err?.message === 'string' &&
        (err.message.includes('max_tokens') ||
          err.message.includes('context length') ||
          err.message.includes('token limit'));

      const isOutageLike =
        typeof err?.message === 'string' &&
        (err.message.includes('ECONN') ||
          err.message.includes('ENOTFOUND') ||
          err.message.includes('timeout') ||
          err.message.includes('5xx') ||
          err.message.includes('500'));

      if (!isTokenError && !isOutageLike) {
        // For non-transient errors, do not try further providers
        return {
          success: false,
          error: err?.message || 'AI request failed',
          provider,
          model: cfg.model,
        };
      }

      // otherwise, continue to next provider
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
  req: EduAIRequest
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

export async function handleStrategicPlanRequest(
  req: EduAIRequest,
  schema: any
): Promise<EduAIResponse<any>> {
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
    'Return a single JSON object strictly matching the provided schema. No markdown, no commentary.';

  const primary = selectPrimaryProvider(req.costTier);

  // Strategic plan is currently guaranteed only for Gemini JSON; other providers fall back to text-only summary.
  if (primary === 'gemini' || !process.env.OPENAI_API_KEY) {
    try {
      const cfg = PROVIDERS.gemini;
      const { text, raw } = await callGeminiJson(cfg, basePrompt, schema);
      const usage = extractTokenUsageFromAny('gemini', cfg.model, raw);
      if (usage) {
        await logTokenUsage(req.userId, 'strategic_plan', usage);
      }
      const data = JSON.parse(text.trim());
      return {
        success: true,
        data,
        provider: 'gemini',
        model: cfg.model,
        tokenUsage: usage,
      };
    } catch (err: any) {
      console.error('Strategic plan Gemini error:', err);
      return {
        success: false,
        error: err?.message || 'Failed to generate strategic plan',
        provider: 'gemini',
        model: PROVIDERS.gemini.model,
      };
    }
  }

  try {
    const result = await callProviderWithFallback(req, basePrompt, 'Generate a JSON strategic plan.', []);
    if (!result.success || typeof result.data !== 'string') {
      return result;
    }
    // Best-effort JSON parse; if it fails, return raw text
    try {
      const parsed = JSON.parse(result.data);
      return { ...result, data: parsed };
    } catch {
      return result;
    }
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Failed to generate strategic plan',
    };
  }
}


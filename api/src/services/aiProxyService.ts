/**
 * Server-side AI proxy with:
 * - Pre-model filtering (via aiFilterService)
 * - Token/cost tracking
 * - Response consistency (via promptRegistry)
 */

import { GoogleGenAI, Type } from '@google/genai';
import { filterChatRequest, filterStrategicPlanRequest, validateChatOutput } from './aiFilterService.js';
import { PROMPT_VERSION, STRATEGIC_PLAN_SYSTEM_PROMPT, CHAT_SYSTEM_PROMPT } from './promptRegistry.js';
import { query } from '../config/database.js';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || '',
});

const MODEL_STRATEGIC = process.env.GEMINI_STRATEGIC_MODEL || 'gemini-2.0-flash';
const MODEL_CHAT = process.env.GEMINI_CHAT_MODEL || 'gemini-2.0-flash';

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  model: string;
  promptVersion: string;
}

export interface AiProxyResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  tokenUsage?: TokenUsage;
}

async function logTokenUsage(
  userId: string,
  feature: 'strategic_plan' | 'chat',
  tokenUsage: TokenUsage
): Promise<void> {
  try {
    const requestType = feature === 'strategic_plan' ? 'planning' : 'chat';
    await query(
      `INSERT INTO ai_usage (user_id, request_type, model, tokens_input, tokens_output, cost_estimate)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        requestType,
        tokenUsage.model,
        tokenUsage.inputTokens,
        tokenUsage.outputTokens,
        null, // cost_estimate - can be computed from token rates
      ]
    );
  } catch (err) {
    console.error('Failed to log AI usage:', err);
  }
}

function extractTokenCounts(response: any, model: string = MODEL_CHAT): TokenUsage {
  const usage = response?.usageMetadata || response?.usage;
  const inputTokens = usage?.promptTokenCount ?? usage?.inputTokens ?? 0;
  const outputTokens = usage?.candidatesTokenCount ?? usage?.outputTokens ?? 0;
  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    model,
    promptVersion: PROMPT_VERSION,
  };
}

export async function generateStrategicPlanProxy(
  userId: string,
  profile: Record<string, any>
): Promise<AiProxyResult<any>> {
  const filterResult = filterStrategicPlanRequest(profile);
  if (!filterResult.allowed) {
    return { success: false, error: filterResult.reason };
  }

  try {
    const prompt = buildStrategicPlanPrompt(profile);
    const response = await ai.models.generateContent({
      model: MODEL_STRATEGIC,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: getStrategicPlanSchema(),
      },
    });

    const text = (response as any).text?.() ?? (response as any).text;
    if (!text) {
      return { success: false, error: 'Empty AI response' };
    }

    const data = JSON.parse(text.trim());
    const tokenUsage = extractTokenCounts(response);
    tokenUsage.model = MODEL_STRATEGIC;
    await logTokenUsage(userId, 'strategic_plan', tokenUsage);

    return { success: true, data, tokenUsage };
  } catch (err: any) {
    console.error('Strategic plan AI error:', err);
    return {
      success: false,
      error: err?.message || 'Failed to generate strategic plan',
    };
  }
}

export async function chatProxy(
  userId: string,
  message: string,
  history: { role: string; text: string }[]
): Promise<AiProxyResult<string>> {
  const filterResult = filterChatRequest(message, history.length);
  if (!filterResult.allowed) {
    return { success: false, error: filterResult.reason };
  }

  try {
    const chat = ai.chats.create({
      model: MODEL_CHAT,
      config: {
        systemInstruction: CHAT_SYSTEM_PROMPT,
      },
      history: history.map((h) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }],
      })),
    });

    const result = await chat.sendMessage({ message });
    const text = (result as any).text ?? (result as any).text?.() ?? '';
    const outputCheck = validateChatOutput(text);
    if (!outputCheck.allowed) {
      return { success: false, error: outputCheck.reason };
    }
    const tokenUsage = extractTokenCounts(result, MODEL_CHAT);
    await logTokenUsage(userId, 'chat', tokenUsage);

    return { success: true, data: text, tokenUsage };
  } catch (err: any) {
    console.error('Chat AI error:', err);
    return {
      success: false,
      error: err?.message || 'Failed to get AI response',
    };
  }
}

function buildStrategicPlanPrompt(profile: Record<string, any>): string {
  return `${STRATEGIC_PLAN_SYSTEM_PROMPT}

**STUDENT PROFILE:**
- Name: ${profile.name || 'Student'}
- Curriculum: ${profile.curriculum}
- Current Year: ${profile.currentYearLevel || 11}
- Target: ${profile.degreeTarget || 'Degree'} in ${profile.majorTarget || 'Major'} at ${(profile.targetUniversities || []).join(', ') || 'TBD'}
- Interests: ${(profile.interests || []).join(', ') || 'Not specified'}

Format according to the schema. Output valid JSON only.`;
}

function getStrategicPlanSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      strategicAnalysis: { type: Type.STRING },
      universityGoals: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            degree: { type: Type.STRING },
            location: { type: Type.STRING },
            color: { type: Type.STRING },
            logoInitials: { type: Type.STRING },
            qsRank: { type: Type.STRING },
            conversionRate: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            requirements: {
              type: Type.OBJECT,
              properties: {
                nceaText: { type: Type.STRING },
                ibText: { type: Type.STRING },
                atarText: { type: Type.STRING },
                prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
            pathways: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  suitabilityScore: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  universityEntrySummary: { type: Type.STRING },
                  pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                  cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  years: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        year: { type: Type.NUMBER },
                        calendarYear: { type: Type.NUMBER },
                        qualification: { type: Type.STRING },
                        focus: { type: Type.STRING },
                        modules: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.STRING },
                              name: { type: Type.STRING },
                              code: { type: Type.STRING },
                              rationale: { type: Type.STRING },
                              level: { type: Type.STRING },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      termPlan: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.NUMBER },
            academicFocus: { type: Type.STRING },
            sportFocus: { type: Type.STRING },
            keyDates: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
      year12TermPlan: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.NUMBER },
            academicFocus: { type: Type.STRING },
            sportFocus: { type: Type.STRING },
            keyDates: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
      weeklySchedule: {
        type: Type.OBJECT,
        properties: {
          termFocus: { type: Type.STRING },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      time: { type: Type.STRING },
                      activity: { type: Type.STRING },
                      type: { type: Type.STRING },
                      intensity: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}

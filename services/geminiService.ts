/**
 * AI service - all calls go through backend /api/ai/* only.
 * No client-side LLM API keys or direct provider calls.
 */
import { api, ApiError } from './apiClient';
import type { StudentProfile, AIResponse } from '../types';

// Sentinel returned when the backend rejects the request because the user has hit
// their free-tier AI cap (HTTP 429 with an upgrade hint). The UI surfaces an upgrade prompt.
export const RATE_LIMIT_SENTINEL = 'NEXPERT_RATE_LIMITED';

function isRateLimited(e: unknown): boolean {
  return e instanceof ApiError && (e.status === 429 || /limit|requests|upgrade/i.test(e.message));
}

export async function generateStrategicPlan(profile: StudentProfile): Promise<AIResponse> {
  try {
    const res = await api.ai.generateStrategicPlan(profile as Record<string, unknown>);
    return res.data as AIResponse;
  } catch (error) {
    if (isRateLimited(error)) {
      return {
        strategicAnalysis: RATE_LIMIT_SENTINEL,
        universityGoals: [],
        termPlan: [],
        year12TermPlan: [],
        weeklySchedule: { termFocus: 'Standard', days: [] },
      };
    }
    console.error('AI strategic plan error:', error);
    return {
      strategicAnalysis: 'AI is temporarily unavailable. Please sign in and try again, or check your connection.',
      universityGoals: [],
      termPlan: [],
      year12TermPlan: [],
      weeklySchedule: { termFocus: 'Standard', days: [] },
    };
  }
}

export async function chatWithCounselor(
  history: { role: 'user' | 'model'; text: string }[],
  message: string
): Promise<string> {
  try {
    const res = await api.ai.chat(
      message,
      history.map((h) => ({ role: h.role, text: h.text }))
    );
    return res.message;
  } catch (e) {
    if (isRateLimited(e)) {
      return RATE_LIMIT_SENTINEL;
    }
    console.error('AI chat error:', e);
    return 'Nexpert is currently offline. Please sign in and try again, or check your connection.';
  }
}

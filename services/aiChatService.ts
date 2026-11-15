// AI Chatbot Service - all AI calls go through backend /api/ai/* only. No client-side LLM API keys.
import { api } from './apiClient';
import type { ChatMessage, ChatSession, AIChatConfig, StudentProfile } from '../types';

// ============================================================================
// CONFIGURATION (UI and limits display only; enforcement is server-side)
// ============================================================================

export const AI_CHAT_CONFIG: AIChatConfig = {
  gemini: {
    enabled: true,
    model: 'gemini-3-flash-preview',
    maxTokens: 4096,
    temperature: 0.7,
  },
  chatgpt: {
    enabled: true,
    model: 'gpt-4-turbo-preview',
    maxTokens: 4096,
    temperature: 0.7,
  },
  rateLimit: {
    free: 5,
    premium: 100,
    family: 100,
  },
};

// ============================================================================
// RATE LIMIT DISPLAY (server enforces; this is for UI hint only)
// ============================================================================

export const getRemainingRequests = (userId: string, tier: 'free' | 'premium' | 'family'): number => {
  return AI_CHAT_CONFIG.rateLimit[tier];
};

// ============================================================================
// UNIFIED CHAT SERVICE (backend only)
// ============================================================================

export interface ChatRequest {
  userId: string;
  messages: ChatMessage[];
  newMessage: string;
  studentProfile?: StudentProfile;
  preferredModel?: 'gemini' | 'chatgpt' | 'auto';
  userTier: 'free' | 'premium' | 'family';
}

export interface ChatResponse {
  message: string;
  model: 'gemini' | 'chatgpt';
  remainingRequests: number;
  success: boolean;
  error?: string;
}

export const sendChatMessage = async (request: ChatRequest): Promise<ChatResponse> => {
  const { messages, newMessage, userTier } = request;
  const history = messages.map((m) => ({ role: m.role, text: m.content }));

  try {
    const res = await api.ai.chat(newMessage, history);
    return {
      message: res.message,
      model: 'gemini',
      remainingRequests: AI_CHAT_CONFIG.rateLimit[userTier],
      success: true,
    };
  } catch (error: unknown) {
    const err = error as { status?: number; message?: string };
    const isRateLimit = err?.status === 429 || (err?.message && /limit|too many/i.test(String(err.message)));
    return {
      message: '',
      model: 'gemini',
      remainingRequests: 0,
      success: false,
      error: isRateLimit
        ? (userTier === 'free'
          ? "You've used all your free AI requests. Upgrade to continue."
          : 'You have reached your daily limit. It will reset at midnight.')
        : 'Failed to get AI response. Please sign in and try again.',
    };
  }
};

// ============================================================================
// CHAT SESSION MANAGEMENT (in-memory UI state only)
// ============================================================================

const chatSessionStore: Map<string, ChatSession> = new Map();

export const createChatSession = (userId: string, studentProfileId?: string): ChatSession => {
  const session: ChatSession = {
    id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    studentProfileId,
    messages: [],
    model: 'gemini',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  chatSessionStore.set(session.id, session);
  return session;
};

export const getChatSession = (sessionId: string): ChatSession | undefined => {
  return chatSessionStore.get(sessionId);
};

export const addMessageToSession = (sessionId: string, message: ChatMessage): void => {
  const session = chatSessionStore.get(sessionId);
  if (session) {
    session.messages.push(message);
    session.updatedAt = new Date().toISOString();
  }
};

export const clearChatSession = (sessionId: string): void => {
  const session = chatSessionStore.get(sessionId);
  if (session) {
    session.messages = [];
    session.updatedAt = new Date().toISOString();
  }
};

export const deleteChatSession = (sessionId: string): void => {
  chatSessionStore.delete(sessionId);
};

// ============================================================================
// PREMIUM FEATURE CHECKS
// ============================================================================

export const isPremiumFeature = (feature: string): boolean => {
  const premiumFeatures = [
    'ai_chat',
    'strategic_plan',
    'chatgpt_access',
    'unlimited_profiles',
    'assessment_recommendations',
    'export_plans',
  ];
  return premiumFeatures.includes(feature);
};

export const canAccessFeature = (feature: string, userTier: 'free' | 'premium' | 'family'): boolean => {
  if (!isPremiumFeature(feature)) return true;
  if (userTier === 'free') {
    const limitedFreeFeatures = ['ai_chat'];
    return limitedFreeFeatures.includes(feature);
  }
  return true;
};

// ============================================================================
// SUGGESTED PROMPTS (no LLM; static lists)
// ============================================================================

export const getSuggestedPrompts = (studentProfile?: StudentProfile): string[] => {
  const basePrompts = [
    'What subjects should I take for university?',
    "How do I calculate my Rank Score?",
    "What's the difference between NCEA and IB?",
    'What are the entry requirements for Medicine?',
    'How can I improve my chances of getting into university?',
  ];

  if (!studentProfile) return basePrompts;

  const personalizedPrompts: string[] = [];

  if (studentProfile.curriculum === 'NCEA') {
    personalizedPrompts.push(
      'How many credits do I need for University Entrance?',
      "What's the best strategy to maximize my Rank Score?"
    );
  } else if (studentProfile.curriculum === 'IB') {
    personalizedPrompts.push(
      'How do HL and SL subjects affect my IB score?',
      "What's the best combination for my target degree?"
    );
  } else if (studentProfile.curriculum === 'Cambridge') {
    personalizedPrompts.push(
      'How are UCAS tariff points calculated?',
      'Should I take A-Levels or stick with AS-Levels?'
    );
  }

  if (studentProfile.degreeTarget) {
    personalizedPrompts.push(
      `What do I need to study ${studentProfile.degreeTarget}?`,
      `What universities are best for ${studentProfile.degreeTarget}?`
    );
  }

  if (studentProfile.targetUniversities.length > 0) {
    const uni = studentProfile.targetUniversities[0];
    personalizedPrompts.push(
      `What are the entry requirements for ${uni}?`,
      `What scholarships are available at ${uni}?`
    );
  }

  return [...personalizedPrompts.slice(0, 3), ...basePrompts.slice(0, 2)];
};

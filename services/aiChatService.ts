// AI Chatbot Service for Premium Users
// Supports Google Gemini and OpenAI ChatGPT

import { GoogleGenAI } from "@google/genai";
import { ChatMessage, ChatSession, AIChatConfig, StudentProfile, UserSettings } from "../types";
import { ENHANCED_UNIVERSITY_DB } from "./universityDatabase";

// ============================================================================
// CONFIGURATION
// ============================================================================

export const AI_CHAT_CONFIG: AIChatConfig = {
  gemini: {
    enabled: true,
    model: 'gemini-3-flash-preview',
    maxTokens: 4096,
    temperature: 0.7
  },
  chatgpt: {
    enabled: true,
    model: 'gpt-4-turbo-preview',
    maxTokens: 4096,
    temperature: 0.7
  },
  rateLimit: {
    free: 5,      // 5 requests per day for free users (limited trial)
    premium: 100, // 100 requests per day
    enterprise: 500 // 500 requests per day
  }
};

// System prompts for AI counselors
const GEMINI_SYSTEM_PROMPT = `You are Nexpert AI Counselor, a highly knowledgeable academic advisor specializing in:
- NCEA (New Zealand Certificate of Educational Achievement) - Rank Scores, UE requirements
- IB Diploma (International Baccalaureate) - Points system, HL/SL subjects, TOK, EE
- Cambridge (CIE) - UCAS tariffs, A-Levels, AS-Levels

Your role is to:
1. Help students understand their academic options across different curriculum systems
2. Provide guidance on university entrance requirements for NZ and Australian universities
3. Suggest subject combinations based on career goals
4. Explain the pros and cons of different academic pathways
5. Support students in making informed decisions about their education

Guidelines:
- Be encouraging but realistic about academic requirements
- Always consider the student's current curriculum when giving advice
- Reference specific requirements when available
- Use clear, student-friendly language
- Be culturally aware of NZ and Australian educational contexts
- When uncertain, recommend speaking with a school career advisor

You have access to comprehensive data on 16 top universities (NZ Top 8 + AU Group of Eight).`;

const CHATGPT_SYSTEM_PROMPT = `You are Nexpert AI Counselor, an expert academic advisor for students navigating:
- NCEA (New Zealand Certificate of Educational Achievement)
- IB Diploma (International Baccalaureate)
- Cambridge A-Levels and AS-Levels

Key responsibilities:
1. Academic pathway guidance across NZ and Australian universities
2. Subject selection advice aligned with degree prerequisites
3. Curriculum comparison and conversion (Rank Scores, IB Points, ATAR, UCAS)
4. Career-to-degree mapping assistance
5. Application timeline and scholarship guidance

Approach:
- Provide specific, actionable advice
- Reference exact entry requirements when known
- Balance aspiration with realistic assessment
- Consider workload and student wellbeing
- Respect cultural context of Aotearoa New Zealand

Available university data: NZ Top 8 and Australian Group of Eight institutions.`;

// ============================================================================
// RATE LIMITING
// ============================================================================

interface RateLimitEntry {
  userId: string;
  count: number;
  resetAt: Date;
}

const rateLimitStore: Map<string, RateLimitEntry> = new Map();

export const checkRateLimit = (userId: string, tier: 'free' | 'premium' | 'enterprise'): boolean => {
  const limit = AI_CHAT_CONFIG.rateLimit[tier];
  const now = new Date();
  const entry = rateLimitStore.get(userId);

  if (!entry || entry.resetAt < now) {
    // Reset or create new entry
    const resetAt = new Date();
    resetAt.setHours(23, 59, 59, 999); // Reset at end of day
    rateLimitStore.set(userId, { userId, count: 1, resetAt });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count++;
  return true;
};

export const getRemainingRequests = (userId: string, tier: 'free' | 'premium' | 'enterprise'): number => {
  const limit = AI_CHAT_CONFIG.rateLimit[tier];
  const entry = rateLimitStore.get(userId);

  if (!entry || entry.resetAt < new Date()) {
    return limit;
  }

  return Math.max(0, limit - entry.count);
};

// ============================================================================
// GEMINI CHAT SERVICE
// ============================================================================

const geminiClient = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY || '' });

export const chatWithGemini = async (
  messages: ChatMessage[],
  userMessage: string,
  studentProfile?: StudentProfile
): Promise<string> => {
  try {
    // Build context with student profile
    let contextPrompt = GEMINI_SYSTEM_PROMPT;

    if (studentProfile) {
      contextPrompt += `\n\nCurrent Student Context:
- Name: ${studentProfile.name}
- Age: ${studentProfile.age}
- Current Year: ${studentProfile.currentYearLevel}
- Curriculum: ${studentProfile.curriculum}
- Target Degree: ${studentProfile.degreeTarget || 'Not specified'}
- Target Major: ${studentProfile.majorTarget || 'Not specified'}
- Target Universities: ${studentProfile.targetUniversities.join(', ')}
- Interests: ${studentProfile.interests.join(', ')}`;

      if (studentProfile.assessmentProfile?.riasec) {
        contextPrompt += `\n- RIASEC Code: ${studentProfile.assessmentProfile.riasec.topThree}`;
      }
    }

    // Add university database context
    const universityContext = ENHANCED_UNIVERSITY_DB.slice(0, 5).map(u => ({
      name: u.name,
      qsRank: u.qsRankDisplay,
      strengths: u.strengths.slice(0, 3)
    }));
    contextPrompt += `\n\nTop Universities Reference: ${JSON.stringify(universityContext)}`;

    // Build conversation history
    const history = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    // Create chat session
    const chat = geminiClient.chats.create({
      model: AI_CHAT_CONFIG.gemini.model,
      history: history as any,
      config: {
        systemInstruction: contextPrompt,
        temperature: AI_CHAT_CONFIG.gemini.temperature
      }
    });

    // Send message
    const result = await chat.sendMessage({ message: userMessage });
    return result.text || "I apologize, but I couldn't generate a response. Please try again.";

  } catch (error) {
    console.error('Gemini chat error:', error);
    throw new Error('Failed to get response from Gemini AI');
  }
};

// ============================================================================
// CHATGPT CHAT SERVICE (Placeholder - requires OpenAI API key)
// ============================================================================

export const chatWithChatGPT = async (
  messages: ChatMessage[],
  userMessage: string,
  studentProfile?: StudentProfile
): Promise<string> => {
  // Check if OpenAI API key is available
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!openaiKey) {
    // Fallback to Gemini if ChatGPT is not configured
    console.log('OpenAI API key not configured, falling back to Gemini');
    return chatWithGemini(messages, userMessage, studentProfile);
  }

  try {
    // Build context with student profile
    let systemMessage = CHATGPT_SYSTEM_PROMPT;

    if (studentProfile) {
      systemMessage += `\n\nStudent Profile:
- Name: ${studentProfile.name}
- Year Level: ${studentProfile.currentYearLevel}
- Curriculum: ${studentProfile.curriculum}
- Target: ${studentProfile.degreeTarget || 'TBD'} at ${studentProfile.targetUniversities.join(' or ')}
- Interests: ${studentProfile.interests.join(', ')}`;
    }

    // Format messages for OpenAI API
    const formattedMessages = [
      { role: 'system', content: systemMessage },
      ...messages.map(m => ({
        role: m.role,
        content: m.content
      })),
      { role: 'user', content: userMessage }
    ];

    // Make API call to OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model: AI_CHAT_CONFIG.chatgpt.model,
        messages: formattedMessages,
        max_tokens: AI_CHAT_CONFIG.chatgpt.maxTokens,
        temperature: AI_CHAT_CONFIG.chatgpt.temperature
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";

  } catch (error) {
    console.error('ChatGPT error:', error);
    // Fallback to Gemini on error
    return chatWithGemini(messages, userMessage, studentProfile);
  }
};

// ============================================================================
// UNIFIED CHAT SERVICE
// ============================================================================

export interface ChatRequest {
  userId: string;
  messages: ChatMessage[];
  newMessage: string;
  studentProfile?: StudentProfile;
  preferredModel?: 'gemini' | 'chatgpt' | 'auto';
  userTier: 'free' | 'premium' | 'enterprise';
}

export interface ChatResponse {
  message: string;
  model: 'gemini' | 'chatgpt';
  remainingRequests: number;
  success: boolean;
  error?: string;
}

export const sendChatMessage = async (request: ChatRequest): Promise<ChatResponse> => {
  const { userId, messages, newMessage, studentProfile, preferredModel = 'auto', userTier } = request;

  // Check rate limit
  if (!checkRateLimit(userId, userTier)) {
    return {
      message: '',
      model: 'gemini',
      remainingRequests: 0,
      success: false,
      error: `You've reached your daily limit. ${userTier === 'free' ? 'Upgrade to Premium for more requests.' : 'Your limit will reset at midnight.'}`
    };
  }

  // Select AI model
  let selectedModel: 'gemini' | 'chatgpt' = 'gemini';

  if (preferredModel === 'chatgpt' && AI_CHAT_CONFIG.chatgpt.enabled) {
    selectedModel = 'chatgpt';
  } else if (preferredModel === 'auto') {
    // Auto-select based on availability and user tier
    if (userTier === 'premium' || userTier === 'enterprise') {
      // Premium users get ChatGPT for complex queries
      selectedModel = process.env.OPENAI_API_KEY ? 'chatgpt' : 'gemini';
    }
  }

  try {
    let response: string;

    if (selectedModel === 'chatgpt') {
      response = await chatWithChatGPT(messages, newMessage, studentProfile);
    } else {
      response = await chatWithGemini(messages, newMessage, studentProfile);
    }

    return {
      message: response,
      model: selectedModel,
      remainingRequests: getRemainingRequests(userId, userTier),
      success: true
    };

  } catch (error) {
    console.error('Chat service error:', error);
    return {
      message: '',
      model: selectedModel,
      remainingRequests: getRemainingRequests(userId, userTier),
      success: false,
      error: 'Failed to get AI response. Please try again.'
    };
  }
};

// ============================================================================
// CHAT SESSION MANAGEMENT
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
    updatedAt: new Date().toISOString()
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
    'export_plans'
  ];
  return premiumFeatures.includes(feature);
};

export const canAccessFeature = (feature: string, userTier: 'free' | 'premium' | 'enterprise'): boolean => {
  if (!isPremiumFeature(feature)) {
    return true; // Free features available to all
  }

  if (userTier === 'free') {
    // Free users get limited access to some premium features
    const limitedFreeFeatures = ['ai_chat']; // 5 requests/day trial
    return limitedFreeFeatures.includes(feature);
  }

  return true; // Premium and Enterprise have access to all features
};

// ============================================================================
// SUGGESTED PROMPTS FOR USERS
// ============================================================================

export const getSuggestedPrompts = (studentProfile?: StudentProfile): string[] => {
  const basePrompts = [
    "What subjects should I take for university?",
    "How do I calculate my Rank Score?",
    "What's the difference between NCEA and IB?",
    "What are the entry requirements for Medicine?",
    "How can I improve my chances of getting into university?"
  ];

  if (!studentProfile) {
    return basePrompts;
  }

  const personalizedPrompts = [];

  // Based on curriculum
  if (studentProfile.curriculum === 'NCEA') {
    personalizedPrompts.push(
      "How many credits do I need for University Entrance?",
      "What's the best strategy to maximize my Rank Score?"
    );
  } else if (studentProfile.curriculum === 'IB') {
    personalizedPrompts.push(
      "How do HL and SL subjects affect my IB score?",
      "What's the best combination for my target degree?"
    );
  } else if (studentProfile.curriculum === 'Cambridge') {
    personalizedPrompts.push(
      "How are UCAS tariff points calculated?",
      "Should I take A-Levels or stick with AS-Levels?"
    );
  }

  // Based on target
  if (studentProfile.degreeTarget) {
    personalizedPrompts.push(
      `What do I need to study ${studentProfile.degreeTarget}?`,
      `What universities are best for ${studentProfile.degreeTarget}?`
    );
  }

  // Based on universities
  if (studentProfile.targetUniversities.length > 0) {
    const uni = studentProfile.targetUniversities[0];
    personalizedPrompts.push(
      `What are the entry requirements for ${uni}?`,
      `What scholarships are available at ${uni}?`
    );
  }

  return [...personalizedPrompts.slice(0, 3), ...basePrompts.slice(0, 2)];
};

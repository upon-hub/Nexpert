import { Type } from '@google/genai';
import {
  EduAIResponse,
  EduAIRequest,
  handleChatRequest,
  handleStrategicPlanRequest,
  handleAssessmentRecommendationsRequest,
  TokenUsage,
} from './eduAiOrchestrator.js';
import {
  filterChatRequest,
  filterStrategicPlanRequest,
  filterAssessmentRecommendationsRequest,
  validateChatOutput,
} from './aiFilterService.js';

export async function generateStrategicPlanProxy(
  userId: string,
  profile: Record<string, any>
): Promise<EduAIResponse<any>> {
  const filterResult = filterStrategicPlanRequest(profile);
  if (!filterResult.allowed) {
    return { success: false, error: filterResult.reason };
  }

  const req: EduAIRequest = {
    userId,
    taskType: 'strategic_plan',
    feature: 'strategic_plan',
    profile,
    // studentContext is derived from profile; keep token footprint minimal
    studentContext: {
      age: profile.age,
      school: profile.school,
      yearLevel: profile.currentYearLevel,
      curriculum: profile.curriculum,
      language: profile.primaryLanguage,
    },
    costTier: 'PREMIUM',
  };

  return handleStrategicPlanRequest(req, getStrategicPlanSchema());
}

export interface AssessmentRecommendationsPayload {
  assessmentProfile: {
    riasec?: unknown;
    tahatu?: unknown;
  };
  achievements?: unknown[];
  targetDegree?: string;
  targetMajor?: string;
}

export async function generateAssessmentRecommendationsProxy(
  userId: string,
  payload: AssessmentRecommendationsPayload
): Promise<EduAIResponse<any>> {
  const filterResult = filterAssessmentRecommendationsRequest(payload);
  if (!filterResult.allowed) {
    return { success: false, error: filterResult.reason };
  }

  const req: EduAIRequest = {
    userId,
    taskType: 'assessment_recommendations',
    feature: 'assessment_recommendations',
    // handleAssessmentRecommendationsRequest reads assessmentProfile/achievements
    // /targetDegree/targetMajor off `profile`, mirroring the strategic-plan shape.
    profile: {
      assessmentProfile: payload.assessmentProfile,
      achievements: payload.achievements,
      targetDegree: payload.targetDegree,
      targetMajor: payload.targetMajor,
    },
    costTier: 'BASIC',
  };

  return handleAssessmentRecommendationsRequest(req, getAssessmentRecommendationsSchema());
}

export async function chatProxy(
  userId: string,
  message: string,
  history: { role: string; text: string }[]
): Promise<EduAIResponse<string>> {
  const filterResult = filterChatRequest(message, history.length);
  if (!filterResult.allowed) {
    return { success: false, error: filterResult.reason };
  }

  try {
    const req: EduAIRequest = {
      userId,
      taskType: 'chat',
      feature: 'chat',
      message,
      history: history.map((h) => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        text: h.text,
      })),
      costTier: 'BASIC',
    };

    const result = await handleChatRequest(req);
    if (!result.success || !result.data) {
      return result;
    }

    const text = result.data;
    const outputCheck = validateChatOutput(text);
    if (!outputCheck.allowed) {
      return { success: false, error: outputCheck.reason };
    }

    return {
      ...result,
      data: text,
    };
  } catch (err: any) {
    console.error('Chat AI error:', err);
    return {
      success: false,
      error: err?.message || 'Failed to get AI response',
    };
  }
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

function getAssessmentRecommendationsSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      suggestedUniversities: { type: Type.ARRAY, items: { type: Type.STRING } },
      suggestedMajors: { type: Type.ARRAY, items: { type: Type.STRING } },
      careerMatches: { type: Type.ARRAY, items: { type: Type.STRING } },
      reasoning: { type: Type.STRING },
    },
    required: ['suggestedUniversities', 'suggestedMajors', 'careerMatches', 'reasoning'],
  };
}

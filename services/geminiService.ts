
import { GoogleGenAI, Type } from "@google/genai";
import { StudentProfile, AIResponse } from "../types";
import { UNIVERSITY_DB } from "./universityData";
import { formatAchievementsForAI, filterByCategory } from "./achievementService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const DB_GROUNDING = UNIVERSITY_DB.map(u => ({
  name: u.name,
  country: u.country,
  degrees: u.degrees.map(d => ({ name: d.name, req: d.requirements }))
}));

const SYSTEM_KNOWLEDGE = `
  You are 'Nexpert Advisor', the world-class academic strategist.
  
  CORE CURRICULUM LOGIC:
  - NCEA (NZ): Focus on Rank Scores (max 320), UE Literacy/Numeracy, and Approved Subjects.
  - IB Diploma: Focus on 45-point scale, HL/SL balance, Theory of Knowledge, and CAS.
  - Cambridge (CIE): Focus on UCAS tariff points, A-Level vs AS-Level balance, and prerequisites.
  
  VERIFIED UNIVERSITY REPOSITORY (Ground your advice here):
  ${JSON.stringify(DB_GROUNDING.slice(0, 5))}
  
  STRATEGY FOR YEAR 11 (Critical Pivot):
  - Assess suitability for the chosen system: ${DB_GROUNDING[0].name} and Go8 preferences.
  - Match subjects exactly to prerequisites for the target degree.
`;

export const generateStrategicPlan = async (profile: StudentProfile): Promise<AIResponse> => {
  const modelId = "gemini-3-pro-preview";

  // Build assessment context
  let assessmentContext = '';
  if (profile.assessmentProfile) {
    assessmentContext = '\n**ASSESSMENT RESULTS:**\n';
    if (profile.assessmentProfile.riasec) {
      assessmentContext += `- RIASEC Code: ${profile.assessmentProfile.riasec.topThree}\n`;
      assessmentContext += `- Top Personality Types: ${profile.assessmentProfile.riasec.topThree.split('').join(', ')}\n`;
    }
    if (profile.assessmentProfile.tahatu) {
      assessmentContext += `- Top Interests: ${profile.assessmentProfile.tahatu.topInterests.join(', ')}\n`;
      assessmentContext += `- Career Pathways: ${profile.assessmentProfile.tahatu.careerPathways.join(', ')}\n`;
    }
    if (profile.assessmentProfile.aiRecommendations) {
      assessmentContext += `- Recommended Universities: ${profile.assessmentProfile.aiRecommendations.suggestedUniversities.join(', ')}\n`;
      assessmentContext += `- Recommended Majors: ${profile.assessmentProfile.aiRecommendations.suggestedMajors.join(', ')}\n`;
      assessmentContext += `- Assessment Reasoning: ${profile.assessmentProfile.aiRecommendations.reasoning}\n`;
    }
    assessmentContext += '\nUse these assessment results to inform and enhance the strategic plan recommendations.\n';
  }

  // Build achievements context
  let achievementsContext = '';
  if (profile.achievements && profile.achievements.length > 0) {
    achievementsContext = '\n**ACHIEVEMENTS & COMPETENCIES:**\n';
    achievementsContext += formatAchievementsForAI(profile.achievements);
    
    // Achievement analysis
    const leadershipRoles = filterByCategory(profile.achievements, 'leadership');
    const musicAchievements = filterByCategory(profile.achievements, 'music');
    const awards = filterByCategory(profile.achievements, 'award');
    const sportsAchievements = filterByCategory(profile.achievements, 'sports');
    const debateAchievements = filterByCategory(profile.achievements, 'debate');
    const academyAchievements = filterByCategory(profile.achievements, 'academy');
    
    achievementsContext += '\n\n**ACHIEVEMENT ANALYSIS:**\n';
    achievementsContext += `- Total Achievements: ${profile.achievements.length}\n`;
    achievementsContext += `- Leadership Roles: ${leadershipRoles.length}\n`;
    achievementsContext += `- Music Achievements: ${musicAchievements.length}\n`;
    achievementsContext += `- Awards: ${awards.length} (${awards.map(a => a.title).join(', ')})\n`;
    achievementsContext += `- Sports Achievements: ${sportsAchievements.length}\n`;
    achievementsContext += `- Debate Achievements: ${debateAchievements.length}\n`;
    achievementsContext += `- Academic Competitions: ${academyAchievements.length}\n`;
    
    // Highlight high-value achievements
    const highValueAchievements = profile.achievements.filter(a => 
      a.title.toLowerCase().includes('duke of edinburgh') ||
      a.level === 'gold' ||
      a.level === 'national' ||
      a.level === 'international'
    );
    if (highValueAchievements.length > 0) {
      achievementsContext += `\n- High-Value Achievements: ${highValueAchievements.map(a => a.title).join(', ')}\n`;
    }
    
    achievementsContext += '\n**IMPORTANT:** Consider these achievements when:\n';
    achievementsContext += '1. Recommending universities (many value well-rounded students with diverse achievements)\n';
    achievementsContext += '2. Suggesting scholarship opportunities (achievements strengthen applications)\n';
    achievementsContext += '3. Identifying Specific Knowledge areas (achievements reveal unique strengths)\n';
    achievementsContext += '4. Building competitive moat analysis (achievements create differentiation)\n';
    achievementsContext += '5. Assessing leadership potential (leadership roles indicate readiness)\n';
    achievementsContext += '6. Evaluating well-roundedness (diverse achievements show versatility)\n';
  }

  const prompt = `
    ${SYSTEM_KNOWLEDGE}
    ${assessmentContext}
    ${achievementsContext}
    
    **STUDENT PROFILE:**
    - Name: ${profile.name}
    - Curriculum: ${profile.curriculum}
    - Current Year: ${profile.currentYearLevel}
    - Target: ${profile.degreeTarget} in ${profile.majorTarget} at ${profile.targetUniversities[0]}
    - Interests: ${profile.interests.join(', ')}
    ${profile.achievements && profile.achievements.length > 0 
      ? `- Achievements: ${profile.achievements.length} total (see detailed breakdown above)`
      : '- Achievements: None recorded yet'}

    **CRITICAL OUTPUT CONSTRAINTS:**
    1. **VALID JSON**: single object, no markdown.
    2. **CURRICULUM SPECIFICITY**: If NCEA, use Achievement Standard codes (e.g. AS91585). If IB, use HL/SL designations. If Cambridge, use A/AS Level codes.
    3. **COMPLETE**: 4 terms per year, 7 days per week.
    4. **ACHIEVEMENT INTEGRATION**: When recommending universities and pathways, consider how the student's achievements strengthen their application and demonstrate Specific Knowledge.
    
    Format according to the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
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
                      prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } }
                    }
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
                                    standards: {
                                      type: Type.ARRAY,
                                      items: {
                                        type: Type.OBJECT,
                                        properties: {
                                          number: { type: Type.STRING },
                                          title: { type: Type.STRING },
                                          credits: { type: Type.NUMBER },
                                          assessment: { type: Type.STRING },
                                          difficulty: { type: Type.STRING },
                                          description: { type: Type.STRING }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            termPlan: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT, 
                properties: { 
                  term: { type: Type.NUMBER }, 
                  academicFocus: { type: Type.STRING }, 
                  sportFocus: { type: Type.STRING }, 
                  keyDates: { type: Type.ARRAY, items: { type: Type.STRING } } 
                } 
              } 
            },
            year12TermPlan: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT, 
                properties: { 
                  term: { type: Type.NUMBER }, 
                  academicFocus: { type: Type.STRING }, 
                  sportFocus: { type: Type.STRING }, 
                  keyDates: { type: Type.ARRAY, items: { type: Type.STRING } } 
                } 
              } 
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
                            intensity: { type: Type.STRING } 
                          } 
                        } 
                      } 
                    } 
                  } 
                } 
              } 
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim()) as AIResponse;
    }
    throw new Error("Empty response");
  } catch (error) {
    console.error("AI Service Error:", error);
    return {
      strategicAnalysis: "Calibrating for chosen curriculum...",
      universityGoals: [],
      termPlan: [],
      year12TermPlan: [],
      weeklySchedule: { termFocus: "Standard", days: [] }
    };
  }
};

export const chatWithCounselor = async (history: { role: 'user' | 'model', text: string }[], message: string) => {
    try {
        const chat = ai.chats.create({
            model: "gemini-3-flash-preview",
            history: history.map(h => ({ role: h.role, parts: [{ text: h.text }] }))
        });
        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (e) {
        return "Nexpert is currently offline. Please check your connection.";
    }
};

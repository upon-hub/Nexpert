import { RIASECResults, TahatuResults, Achievement } from '../types';
import { UNIVERSITY_DB } from './universityData';
import { valueAchievement, calculatePortfolioScore } from './achievementValuationService';
import { filterByCategory } from './achievementService';
import { aiApi } from './apiClient';

// RIASEC to Major Mapping
const RIASEC_TO_MAJORS: Record<string, string[]> = {
  'R': ['Engineering', 'Architecture', 'Agriculture', 'Construction', 'Mechanics'],
  'I': ['Science', 'Medicine', 'Research', 'Mathematics', 'Physics', 'Chemistry'],
  'A': ['Arts', 'Design', 'Media', 'Music', 'Creative Writing', 'Film'],
  'S': ['Education', 'Social Work', 'Psychology', 'Counseling', 'Nursing'],
  'E': ['Business', 'Law', 'Management', 'Marketing', 'Entrepreneurship'],
  'C': ['Accounting', 'Finance', 'Administration', 'Data Analysis', 'Information Systems']
};

// Tahatu categories to career pathways
const TAHATU_TO_CAREERS: Record<string, string[]> = {
  'Technology & Computing': ['Software Engineering', 'Computer Science', 'Information Technology'],
  'Health & Medicine': ['Medicine', 'Nursing', 'Physiotherapy', 'Pharmacy'],
  'Business & Commerce': ['Business Administration', 'Commerce', 'Economics', 'Management'],
  'Arts & Design': ['Fine Arts', 'Graphic Design', 'Architecture', 'Media Studies'],
  'Education & Teaching': ['Education', 'Teaching', 'Early Childhood Education'],
  'Engineering & Construction': ['Civil Engineering', 'Mechanical Engineering', 'Construction'],
  'Science & Research': ['Science', 'Research', 'Laboratory Science'],
  'Social Services': ['Social Work', 'Psychology', 'Counseling'],
  'Law & Justice': ['Law', 'Criminology', 'Justice Studies'],
  'Media & Communications': ['Journalism', 'Communications', 'Media Studies']
};

export const recommendationService = {
  // Get recommended majors based on RIASEC code
  getRecommendedMajors: (riasec: RIASECResults): string[] => {
    const majors: string[] = [];
    const topCodes = riasec.topThree.split('');

    topCodes.forEach(code => {
      const codeMajors = RIASEC_TO_MAJORS[code] || [];
      majors.push(...codeMajors);
    });

    // Remove duplicates
    return [...new Set(majors)];
  },

  // Get recommended universities based on RIASEC, Tahatu, and Achievements
  getRecommendedUniversities: (
    riasec?: RIASECResults, 
    tahatu?: TahatuResults,
    achievements?: Achievement[],
    targetDegree?: string,
    targetMajor?: string
  ): string[] => {
    const universities: string[] = [];
    const universityScores: Record<string, number> = {};

    // Get majors from RIASEC
    if (riasec) {
      const majors = recommendationService.getRecommendedMajors(riasec);
      
      // Find universities that offer these majors
      UNIVERSITY_DB.forEach(uni => {
        uni.degrees.forEach(degree => {
          degree.majors.forEach(major => {
            if (majors.some(m => major.name.toLowerCase().includes(m.toLowerCase()))) {
              if (!universities.includes(uni.name)) {
                universities.push(uni.name);
              }
              // Score universities
              universityScores[uni.name] = (universityScores[uni.name] || 0) + 10;
            }
          });
        });
      });
    }

    // Add universities based on Tahatu interests
    if (tahatu) {
      tahatu.careerPathways.forEach(pathway => {
        const careers = TAHATU_TO_CAREERS[pathway] || [];
        careers.forEach(career => {
          UNIVERSITY_DB.forEach(uni => {
            uni.degrees.forEach(degree => {
              degree.majors.forEach(major => {
                if (major.name.toLowerCase().includes(career.toLowerCase())) {
                  if (!universities.includes(uni.name)) {
                    universities.push(uni.name);
                  }
                  universityScores[uni.name] = (universityScores[uni.name] || 0) + 8;
                }
              });
            });
          });
        });
      });
    }

    // ACHIEVEMENT-BASED SCORING
    if (achievements && achievements.length > 0) {
      const portfolioScore = calculatePortfolioScore(achievements, {
        targetDegree,
        targetMajor
      });

      // Boost universities based on achievement portfolio strength
      // Universities value well-rounded students with diverse achievements
      const achievementBoost = Math.min(20, portfolioScore.averageWeight);
      
      universities.forEach(uni => {
        universityScores[uni.name] = (universityScores[uni.name] || 0) + achievementBoost;
      });

      // High-value achievements boost all universities
      const highValueAchievements = achievements.filter(a => 
        a.title.toLowerCase().includes('duke of edinburgh') ||
        a.level === 'gold' ||
        a.level === 'national' ||
        a.level === 'international'
      );
      
      if (highValueAchievements.length > 0) {
        universities.forEach(uni => {
          universityScores[uni.name] = (universityScores[uni.name] || 0) + 15;
        });
      }

      // Leadership roles boost (universities value leadership)
      const leadershipRoles = filterByCategory(achievements, 'leadership');
      if (leadershipRoles.length > 0) {
        universities.forEach(uni => {
          universityScores[uni.name] = (universityScores[uni.name] || 0) + 10;
        });
      }

      // Awards boost (especially Duke of Edinburgh)
      const awards = filterByCategory(achievements, 'award');
      if (awards.length > 0) {
        const hasDukeOfEdinburgh = awards.some(a => 
          a.title.toLowerCase().includes('duke of edinburgh')
        );
        if (hasDukeOfEdinburgh) {
          universities.forEach(uni => {
            universityScores[uni.name] = (universityScores[uni.name] || 0) + 12;
          });
        } else {
          universities.forEach(uni => {
            universityScores[uni.name] = (universityScores[uni.name] || 0) + 8;
          });
        }
      }
    }

    // Sort by score and return top 5
    const sortedUniversities = universities
      .map(uni => ({ name: uni, score: universityScores[uni] || 0 }))
      .sort((a, b) => b.score - a.score)
      .map(u => u.name);

    return sortedUniversities.slice(0, 5);
  },

  // Get career matches
  getCareerMatches: (riasec?: RIASECResults, tahatu?: TahatuResults): string[] => {
    const careers: string[] = [];

    if (riasec) {
      const topCodes = riasec.topThree.split('');
      topCodes.forEach(code => {
        const codeMajors = RIASEC_TO_MAJORS[code] || [];
        careers.push(...codeMajors);
      });
    }

    if (tahatu) {
      tahatu.careerPathways.forEach(pathway => {
        const pathwayCareers = TAHATU_TO_CAREERS[pathway] || [];
        careers.push(...pathwayCareers);
      });
    }

    return [...new Set(careers)].slice(0, 10);
  },

  // Generate AI recommendations reasoning
  generateReasoning: (
    riasec?: RIASECResults, 
    tahatu?: TahatuResults,
    achievements?: Achievement[]
  ): string => {
    let reasoning = 'Based on your assessment results';
    
    if (achievements && achievements.length > 0) {
      reasoning += ' and achievements';
    }
    reasoning += ', ';

    if (riasec) {
      const topCodes = riasec.topThree.split('');
      const codeNames: Record<string, string> = {
        'R': 'Realistic',
        'I': 'Investigative',
        'A': 'Artistic',
        'S': 'Social',
        'E': 'Enterprising',
        'C': 'Conventional'
      };
      reasoning += `your top Holland codes are ${topCodes.map(c => codeNames[c]).join(', ')}, `;
    }

    if (tahatu) {
      reasoning += `and your primary interests align with ${tahatu.topInterests.join(', ')}. `;
    }

    // Add achievement context
    if (achievements && achievements.length > 0) {
      const leadershipRoles = filterByCategory(achievements, 'leadership');
      const awards = filterByCategory(achievements, 'award');
      const highValueAchievements = achievements.filter(a => 
        a.title.toLowerCase().includes('duke of edinburgh') ||
        a.level === 'gold' ||
        a.level === 'national'
      );

      const achievementNotes: string[] = [];
      if (leadershipRoles.length > 0) {
        achievementNotes.push(`${leadershipRoles.length} leadership role(s)`);
      }
      if (awards.length > 0) {
        achievementNotes.push(`${awards.length} award(s)`);
      }
      if (highValueAchievements.length > 0) {
        achievementNotes.push('high-value achievements');
      }

      if (achievementNotes.length > 0) {
        reasoning += `Your achievements (${achievementNotes.join(', ')}) strengthen your university applications and demonstrate well-roundedness. `;
      }
    }

    reasoning += 'This suggests you would excel in careers that combine these interests and personality traits.';

    return reasoning;
  },

  // AI-powered recommendations: calls the backend (POST /api/ai/assessment-recommendations),
  // which grounds a real model call in the student's RIASEC/Tahatu results. Falls back to the
  // static lookup-table recommendations above if the call fails (offline, rate-limited, no
  // AI provider configured, etc.) so onboarding never blocks on AI availability.
  generateAIRecommendations: async (
    riasec?: RIASECResults,
    tahatu?: TahatuResults,
    achievements?: Achievement[],
    targetDegree?: string,
    targetMajor?: string
  ): Promise<{
    suggestedUniversities: string[];
    suggestedMajors: string[];
    careerMatches: string[];
    reasoning: string;
  }> => {
    const staticFallback = () => ({
      suggestedUniversities: recommendationService.getRecommendedUniversities(riasec, tahatu, achievements, targetDegree, targetMajor),
      suggestedMajors: riasec ? recommendationService.getRecommendedMajors(riasec) : [],
      careerMatches: recommendationService.getCareerMatches(riasec, tahatu),
      reasoning: recommendationService.generateReasoning(riasec, tahatu, achievements),
    });

    if (!riasec && !tahatu) {
      return staticFallback();
    }

    try {
      const res = await aiApi.generateAssessmentRecommendations({
        assessmentProfile: { riasec, tahatu },
        achievements,
        targetDegree,
        targetMajor,
      });
      return res.data;
    } catch (error) {
      console.error('AI assessment recommendations failed, using static fallback:', error);
      return staticFallback();
    }
  }
};

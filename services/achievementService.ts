import { Achievement, AchievementCategory, AchievementLevel, StudentProfile } from '../types';

export interface AchievementRelevance {
  achievement: Achievement;
  relevanceScore: number; // 0-100
  reasoning: string;
  weight: number; // Multiplier for recommendation algorithms
}

/**
 * Filter achievements by category
 */
export function filterByCategory(
  achievements: Achievement[],
  category: AchievementCategory
): Achievement[] {
  return achievements.filter(a => a.category === category);
}

/**
 * Get achievements by multiple categories
 */
export function filterByCategories(
  achievements: Achievement[],
  categories: AchievementCategory[]
): Achievement[] {
  return achievements.filter(a => categories.includes(a.category));
}

/**
 * Get all achievement categories present in achievements array
 */
export function getCategories(achievements: Achievement[]): AchievementCategory[] {
  const categories = new Set<AchievementCategory>();
  achievements.forEach(a => categories.add(a.category));
  return Array.from(categories);
}

/**
 * Calculate relevance score for an achievement based on context
 * Context-dependent weighting: Higher scores for achievements relevant to target degree/major
 */
export function calculateRelevance(
  achievement: Achievement,
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): AchievementRelevance {
  let relevanceScore = 50; // Base score
  let reasoning = '';
  const factors: string[] = [];

  // Base value by achievement type and level
  const baseValue = getBaseValue(achievement);
  relevanceScore = baseValue;
  factors.push(`Base value: ${baseValue} (${achievement.category} ${achievement.level || 'standard'})`);

  // Context value: Relevance to target degree/major
  const contextValue = getContextValue(achievement, context);
  if (contextValue > 0) {
    // Weighted combination: 60% base, 40% context
    relevanceScore = Math.round(baseValue * 0.6 + contextValue * 0.4);
    factors.push(`Context relevance: ${contextValue} (${context.targetMajor || context.targetDegree || 'general'})`);
  }

  // Adjust for achievement level
  const levelMultiplier = getLevelMultiplier(achievement.level);
  if (levelMultiplier !== 1) {
    relevanceScore = Math.min(100, Math.round(relevanceScore * levelMultiplier));
    factors.push(`Level multiplier: ${levelMultiplier}x`);
  }

  // Calculate weight for recommendation algorithms
  const weight = relevanceScore / 100;

  reasoning = factors.join('. ');

  return {
    achievement,
    relevanceScore: Math.min(100, Math.max(0, relevanceScore)),
    reasoning,
    weight
  };
}

/**
 * Get base value for achievement type
 */
function getBaseValue(achievement: Achievement): number {
  const baseValues: Record<AchievementCategory, number> = {
    award: 85,           // Awards generally high value
    leadership: 75,     // Leadership highly valued
    music: 60,          // Music achievements
    sports: 55,         // Sports achievements
    academy: 70,       // Academic competitions
    debate: 65,        // Debate competitions
    culture: 50,        // Cultural activities
    communication: 70,  // Communication skills
    volunteer: 60,      // Volunteer work
    other: 40           // Other achievements
  };

  return baseValues[achievement.category] || 50;
}

/**
 * Get context value based on relevance to target degree/major
 */
function getContextValue(
  achievement: Achievement,
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): number {
  if (!context.targetDegree && !context.targetMajor) {
    return 50; // Neutral if no target
  }

  const target = (context.targetMajor || context.targetDegree || '').toLowerCase();
  
  // High relevance mappings
  const highRelevance: Record<AchievementCategory, string[]> = {
    music: ['music', 'performing arts', 'arts', 'creative'],
    sports: ['sports', 'exercise', 'physical education', 'kinesiology'],
    academy: ['mathematics', 'science', 'engineering', 'computer', 'physics', 'chemistry'],
    debate: ['law', 'politics', 'political science', 'international relations', 'journalism'],
    leadership: ['business', 'management', 'commerce', 'economics', 'entrepreneurship'],
    culture: ['arts', 'humanities', 'languages', 'cultural studies', 'anthropology'],
    communication: ['journalism', 'communications', 'media', 'public relations', 'marketing'],
    award: [], // Awards are universally valued
    volunteer: ['social work', 'nursing', 'education', 'health'],
    other: []
  };

  // Check for high relevance
  const relevantKeywords = highRelevance[achievement.category] || [];
  const isHighlyRelevant = relevantKeywords.some(keyword => target.includes(keyword));
  
  if (isHighlyRelevant) {
    return 90; // Very high relevance
  }

  // Awards (Duke of Edinburgh, citizenship) are universally valued
  if (achievement.category === 'award') {
    // Duke of Edinburgh Gold is especially valuable
    if (achievement.title.toLowerCase().includes('duke of edinburgh') && 
        achievement.level === 'gold') {
      return 95;
    }
    return 85; // High value for all awards
  }

  // Leadership is generally valuable
  if (achievement.category === 'leadership') {
    return 75;
  }

  // Communication skills are valuable for most degrees
  if (achievement.category === 'communication') {
    return 70;
  }

  // Medium relevance for related fields
  return 50;
}

/**
 * Get multiplier based on achievement level
 */
function getLevelMultiplier(level?: AchievementLevel): number {
  if (!level) return 1.0;

  const multipliers: Record<string, number> = {
    // Prestige levels
    'gold': 1.3,
    'platinum': 1.4,
    'silver': 1.1,
    'bronze': 1.0,
    // Geographic levels
    'international': 1.4,
    'national': 1.2,
    'regional': 1.1,
    'local': 1.0,
    // Competition levels
    'champion': 1.3,
    'winner': 1.2,
    'finalist': 1.1,
    'participant': 1.0,
    // Skill levels
    'expert': 1.3,
    'advanced': 1.2,
    'intermediate': 1.1,
    'beginner': 1.0
  };

  // Check for grade levels (e.g., "Grade 8", "Level 3")
  if (typeof level === 'string') {
    const gradeMatch = level.match(/grade\s*(\d+)/i);
    if (gradeMatch) {
      const gradeNum = parseInt(gradeMatch[1]);
      // Higher grades = higher multiplier (Grade 8+ = 1.3, Grade 5-7 = 1.2, etc.)
      if (gradeNum >= 8) return 1.3;
      if (gradeNum >= 5) return 1.2;
      if (gradeNum >= 3) return 1.1;
      return 1.0;
    }
  }

  return multipliers[level.toLowerCase()] || 1.0;
}

/**
 * Calculate overall achievement score for a student
 */
export function calculateAchievementScore(
  achievements: Achievement[],
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): {
  totalScore: number;
  averageRelevance: number;
  topAchievements: AchievementRelevance[];
  categoryBreakdown: Record<AchievementCategory, number>;
} {
  if (achievements.length === 0) {
    return {
      totalScore: 0,
      averageRelevance: 0,
      topAchievements: [],
      categoryBreakdown: {} as Record<AchievementCategory, number>
    };
  }

  // Calculate relevance for each achievement
  const relevances = achievements.map(a => calculateRelevance(a, context));
  
  // Sort by relevance score
  relevances.sort((a, b) => b.relevanceScore - a.relevanceScore);

  // Calculate totals
  const totalScore = relevances.reduce((sum, r) => sum + r.relevanceScore, 0);
  const averageRelevance = totalScore / relevances.length;

  // Get top 5 achievements
  const topAchievements = relevances.slice(0, 5);

  // Category breakdown
  const categoryBreakdown: Record<AchievementCategory, number> = {} as Record<AchievementCategory, number>;
  achievements.forEach(a => {
    categoryBreakdown[a.category] = (categoryBreakdown[a.category] || 0) + 1;
  });

  return {
    totalScore,
    averageRelevance,
    topAchievements,
    categoryBreakdown
  };
}

/**
 * Validate achievement data
 */
export function validateAchievement(achievement: Partial<Achievement>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!achievement.category) {
    errors.push('Category is required');
  }

  if (!achievement.title || achievement.title.trim().length === 0) {
    errors.push('Title is required');
  }

  if (!achievement.year || achievement.year < 2000 || achievement.year > new Date().getFullYear() + 1) {
    errors.push('Valid year is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Format achievements for display in AI prompts
 */
export function formatAchievementsForAI(achievements: Achievement[]): string {
  if (achievements.length === 0) {
    return 'No achievements recorded.';
  }

  const byCategory: Record<AchievementCategory, Achievement[]> = {} as Record<AchievementCategory, Achievement[]>;
  achievements.forEach(a => {
    if (!byCategory[a.category]) {
      byCategory[a.category] = [];
    }
    byCategory[a.category].push(a);
  });

  const sections: string[] = [];
  
  Object.entries(byCategory).forEach(([category, categoryAchievements]) => {
    const categoryTitle = category.charAt(0).toUpperCase() + category.slice(1);
    const items = categoryAchievements.map(a => {
      const parts = [a.title];
      if (a.level) parts.push(`(${a.level})`);
      if (a.year) parts.push(`- ${a.year}`);
      if (a.organization) parts.push(`by ${a.organization}`);
      return `  - ${parts.join(' ')}`;
    });
    sections.push(`${categoryTitle}:\n${items.join('\n')}`);
  });

  return sections.join('\n\n');
}

/**
 * Get achievement diversity score (how well-rounded the student is)
 */
export function getAchievementDiversity(achievements: Achievement[]): {
  diversityScore: number; // 0-100
  categoriesCovered: number;
  totalCategories: number;
  missingCategories: AchievementCategory[];
} {
  const allCategories: AchievementCategory[] = [
    'music', 'sports', 'academy', 'debate', 'award',
    'leadership', 'culture', 'communication', 'volunteer', 'other'
  ];

  const coveredCategories = new Set<AchievementCategory>();
  achievements.forEach(a => coveredCategories.add(a.category));

  const diversityScore = Math.round((coveredCategories.size / allCategories.length) * 100);
  const missingCategories = allCategories.filter(cat => !coveredCategories.has(cat));

  return {
    diversityScore,
    categoriesCovered: coveredCategories.size,
    totalCategories: allCategories.length,
    missingCategories
  };
}

/**
 * Recommend achievements to add based on student profile and goals
 */
export function recommendAchievements(
  profile: StudentProfile,
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): {
  recommended: AchievementCategory[];
  reasoning: string;
} {
  const existingCategories = new Set<AchievementCategory>();
  (profile.achievements || []).forEach(a => existingCategories.add(a.category));

  const recommendations: AchievementCategory[] = [];
  const reasons: string[] = [];

  // Always recommend awards (universally valued)
  if (!existingCategories.has('award')) {
    recommendations.push('award');
    reasons.push('Awards like Duke of Edinburgh are highly valued by universities');
  }

  // Recommend based on target degree/major
  const target = (context.targetMajor || context.targetDegree || '').toLowerCase();
  
  if (target.includes('music') && !existingCategories.has('music')) {
    recommendations.push('music');
    reasons.push('Music achievements align with your music degree goals');
  }

  if ((target.includes('business') || target.includes('management')) && !existingCategories.has('leadership')) {
    recommendations.push('leadership');
    reasons.push('Leadership roles demonstrate management potential');
  }

  if ((target.includes('law') || target.includes('politics')) && !existingCategories.has('debate')) {
    recommendations.push('debate');
    reasons.push('Debate experience is valuable for law and politics degrees');
  }

  if ((target.includes('journalism') || target.includes('communications')) && !existingCategories.has('communication')) {
    recommendations.push('communication');
    reasons.push('Communication skills are essential for journalism and communications');
  }

  // Recommend for well-roundedness
  if (existingCategories.size < 3) {
    if (!existingCategories.has('volunteer')) {
      recommendations.push('volunteer');
      reasons.push('Volunteer work shows community engagement');
    }
    if (!existingCategories.has('sports')) {
      recommendations.push('sports');
      reasons.push('Sports achievements demonstrate teamwork and dedication');
    }
  }

  return {
    recommended: recommendations,
    reasoning: reasons.join('. ')
  };
}

import { Achievement, AchievementCategory, AchievementLevel } from '../types';

export interface AchievementValue {
  baseValue: number;        // Intrinsic value (0-100)
  contextValue: number;     // Value in context of target (0-100)
  finalWeight: number;       // Weighted score for recommendations
  reasoning: string;         // Explanation of valuation
}

/**
 * Value an achievement with context-dependent weighting
 */
export function valueAchievement(
  achievement: Achievement,
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): AchievementValue {
  // Calculate base value (intrinsic value of achievement type and level)
  const baseValue = calculateBaseValue(achievement);
  
  // Calculate context value (relevance to target degree/major/university)
  const contextValue = calculateContextValue(achievement, context);
  
  // Calculate final weight (weighted combination)
  // Formula: finalWeight = (baseValue * 0.4) + (contextValue * 0.6)
  // This gives more weight to context relevance
  const finalWeight = Math.round(baseValue * 0.4 + contextValue * 0.6);
  
  // Generate reasoning
  const reasoning = generateReasoning(achievement, baseValue, contextValue, context);

  return {
    baseValue,
    contextValue,
    finalWeight,
    reasoning
  };
}

/**
 * Calculate base value based on achievement type and level
 */
function calculateBaseValue(achievement: Achievement): number {
  // Base values by category (intrinsic worth)
  const categoryBaseValues: Record<AchievementCategory, number> = {
    award: 90,           // Awards are highly valued (Duke of Edinburgh, citizenship)
    leadership: 75,      // Leadership demonstrates character
    academy: 70,         // Academic competitions show intellectual ability
    debate: 65,          // Debate shows critical thinking
    communication: 70,   // Communication skills are valuable
    music: 60,           // Music achievements
    sports: 55,          // Sports achievements
    volunteer: 60,       // Volunteer work shows character
    culture: 50,         // Cultural activities
    other: 40            // Other achievements
  };

  let baseValue = categoryBaseValues[achievement.category] || 50;

  // Adjust for level
  const levelAdjustment = getLevelAdjustment(achievement.level);
  baseValue = Math.min(100, baseValue + levelAdjustment);

  return Math.round(baseValue);
}

/**
 * Calculate context value based on relevance to target
 */
function calculateContextValue(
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

  // High context value scenarios (90-100)
  if (isHighlyRelevant(achievement, target)) {
    return 95;
  }

  // Medium-high context value scenarios (70-85)
  if (isModeratelyRelevant(achievement, target)) {
    return 80;
  }

  // Medium context value (50-65)
  if (isSomewhatRelevant(achievement, target)) {
    return 60;
  }

  // Low context value (20-40)
  if (isUnrelated(achievement, target)) {
    return 30;
  }

  // Default: neutral
  return 50;
}

/**
 * Check if achievement is highly relevant to target
 */
function isHighlyRelevant(achievement: Achievement, target: string): boolean {
  // Music achievement for Music degree
  if (achievement.category === 'music' && target.includes('music')) {
    return true;
  }

  // Leadership for Business/Management
  if (achievement.category === 'leadership' && 
      (target.includes('business') || target.includes('management') || 
       target.includes('commerce') || target.includes('economics'))) {
    return true;
  }

  // Debate for Law/Politics
  if (achievement.category === 'debate' && 
      (target.includes('law') || target.includes('politics') || 
       target.includes('political science'))) {
    return true;
  }

  // Academy competitions for STEM
  if (achievement.category === 'academy' && 
      (target.includes('engineering') || target.includes('mathematics') || 
       target.includes('science') || target.includes('computer'))) {
    return true;
  }

  // Communication for Journalism/Media
  if (achievement.category === 'communication' && 
      (target.includes('journalism') || target.includes('media') || 
       target.includes('communications'))) {
    return true;
  }

  // Duke of Edinburgh Gold is universally highly valued
  if (achievement.category === 'award' && 
      achievement.title.toLowerCase().includes('duke of edinburgh') &&
      achievement.level === 'gold') {
    return true;
  }

  return false;
}

/**
 * Check if achievement is moderately relevant
 */
function isModeratelyRelevant(achievement: Achievement, target: string): boolean {
  // Sports for Sports Science/Physical Education
  if (achievement.category === 'sports' && 
      (target.includes('sports') || target.includes('physical education') || 
       target.includes('exercise'))) {
    return true;
  }

  // Culture for Arts/Humanities
  if (achievement.category === 'culture' && 
      (target.includes('arts') || target.includes('humanities') || 
       target.includes('cultural'))) {
    return true;
  }

  // Awards are generally moderately-high value
  if (achievement.category === 'award') {
    return true;
  }

  // Leadership is generally valuable
  if (achievement.category === 'leadership') {
    return true;
  }

  // Communication skills are valuable for most degrees
  if (achievement.category === 'communication') {
    return true;
  }

  return false;
}

/**
 * Check if achievement is somewhat relevant
 */
function isSomewhatRelevant(achievement: Achievement, target: string): boolean {
  // Volunteer work for Social Work/Education/Health
  if (achievement.category === 'volunteer' && 
      (target.includes('social') || target.includes('education') || 
       target.includes('nursing') || target.includes('health'))) {
    return true;
  }

  // Most achievements have some value
  return true;
}

/**
 * Check if achievement is unrelated
 */
function isUnrelated(achievement: Achievement, target: string): boolean {
  // Music for Engineering (very different)
  if (achievement.category === 'music' && target.includes('engineering')) {
    return false; // Actually, this could be somewhat relevant (shows dedication)
  }

  // Sports for Music (very different)
  if (achievement.category === 'sports' && target.includes('music')) {
    return false; // Could show well-roundedness
  }

  // Actually, most achievements have some value (shows well-roundedness)
  // Only truly unrelated would be very specific mismatches
  return false;
}

/**
 * Get level adjustment for base value
 */
function getLevelAdjustment(level?: AchievementLevel): number {
  if (!level) return 0;

  const adjustments: Record<string, number> = {
    // Prestige levels
    'gold': +15,
    'platinum': +20,
    'silver': +10,
    'bronze': +5,
    // Geographic levels
    'international': +20,
    'national': +15,
    'regional': +10,
    'local': +5,
    // Competition levels
    'champion': +15,
    'winner': +12,
    'finalist': +8,
    'participant': +3,
    // Skill levels
    'expert': +15,
    'advanced': +10,
    'intermediate': +5,
    'beginner': +0
  };

  // Check for grade levels (e.g., "Grade 8", "Level 3")
  if (typeof level === 'string') {
    const gradeMatch = level.match(/grade\s*(\d+)/i);
    if (gradeMatch) {
      const gradeNum = parseInt(gradeMatch[1]);
      // Higher grades = higher adjustment
      if (gradeNum >= 8) return +15;
      if (gradeNum >= 5) return +10;
      if (gradeNum >= 3) return +5;
      return +0;
    }
  }

  return adjustments[level.toLowerCase()] || 0;
}

/**
 * Generate reasoning for valuation
 */
function generateReasoning(
  achievement: Achievement,
  baseValue: number,
  contextValue: number,
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): string {
  const parts: string[] = [];

  // Base value explanation
  if (baseValue >= 80) {
    parts.push(`High intrinsic value (${baseValue}/100) due to ${achievement.category} achievement`);
  } else if (baseValue >= 60) {
    parts.push(`Moderate-high intrinsic value (${baseValue}/100) for ${achievement.category}`);
  } else {
    parts.push(`Moderate intrinsic value (${baseValue}/100) for ${achievement.category}`);
  }

  // Context value explanation
  if (context.targetMajor || context.targetDegree) {
    const target = context.targetMajor || context.targetDegree;
    if (contextValue >= 90) {
      parts.push(`highly relevant to ${target} (${contextValue}/100)`);
    } else if (contextValue >= 70) {
      parts.push(`moderately relevant to ${target} (${contextValue}/100)`);
    } else if (contextValue >= 50) {
      parts.push(`somewhat relevant to ${target} (${contextValue}/100)`);
    } else {
      parts.push(`less directly relevant to ${target} (${contextValue}/100), but still valuable`);
    }
  }

  // Level explanation
  if (achievement.level) {
    if (['gold', 'platinum', 'international', 'champion', 'expert'].includes(achievement.level.toLowerCase())) {
      parts.push(`prestigious ${achievement.level} level`);
    } else if (typeof achievement.level === 'string' && achievement.level.match(/grade\s*(\d+)/i)) {
      parts.push(`advanced ${achievement.level} level`);
    }
  }

  // Special cases
  if (achievement.title.toLowerCase().includes('duke of edinburgh') && achievement.level === 'gold') {
    parts.push('Duke of Edinburgh Gold Award is universally highly valued by universities');
  }

  return parts.join('. ');
}

/**
 * Calculate weighted achievement portfolio score
 */
export function calculatePortfolioScore(
  achievements: Achievement[],
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): {
  totalScore: number;
  averageWeight: number;
  topContributors: Array<{ achievement: Achievement; value: AchievementValue }>;
  categoryScores: Record<AchievementCategory, number>;
} {
  if (achievements.length === 0) {
    return {
      totalScore: 0,
      averageWeight: 0,
      topContributors: [],
      categoryScores: {} as Record<AchievementCategory, number>
    };
  }

  // Value each achievement
  const valuedAchievements = achievements.map(a => ({
    achievement: a,
    value: valueAchievement(a, context)
  }));

  // Sort by final weight
  valuedAchievements.sort((a, b) => b.value.finalWeight - a.value.finalWeight);

  // Calculate totals
  const totalScore = valuedAchievements.reduce((sum, va) => sum + va.value.finalWeight, 0);
  const averageWeight = totalScore / valuedAchievements.length;

  // Get top 5 contributors
  const topContributors = valuedAchievements.slice(0, 5);

  // Category scores
  const categoryScores: Record<AchievementCategory, number> = {} as Record<AchievementCategory, number>;
  valuedAchievements.forEach(va => {
    const category = va.achievement.category;
    categoryScores[category] = (categoryScores[category] || 0) + va.value.finalWeight;
  });

  return {
    totalScore,
    averageWeight,
    topContributors,
    categoryScores
  };
}

/**
 * Compare two achievement portfolios
 */
export function comparePortfolios(
  portfolio1: Achievement[],
  portfolio2: Achievement[],
  context: {
    targetDegree?: string;
    targetMajor?: string;
    targetUniversity?: string;
  }
): {
  portfolio1Score: number;
  portfolio2Score: number;
  winner: 'portfolio1' | 'portfolio2' | 'tie';
  differences: string[];
} {
  const score1 = calculatePortfolioScore(portfolio1, context);
  const score2 = calculatePortfolioScore(portfolio2, context);

  const differences: string[] = [];

  if (score1.totalScore > score2.totalScore) {
    differences.push(`Portfolio 1 has higher total score (${score1.totalScore} vs ${score2.totalScore})`);
  } else if (score2.totalScore > score1.totalScore) {
    differences.push(`Portfolio 2 has higher total score (${score2.totalScore} vs ${score1.totalScore})`);
  }

  if (score1.averageWeight > score2.averageWeight) {
    differences.push(`Portfolio 1 has higher average achievement value`);
  } else if (score2.averageWeight > score1.averageWeight) {
    differences.push(`Portfolio 2 has higher average achievement value`);
  }

  return {
    portfolio1Score: score1.totalScore,
    portfolio2Score: score2.totalScore,
    winner: score1.totalScore > score2.totalScore ? 'portfolio1' 
           : score2.totalScore > score1.totalScore ? 'portfolio2' 
           : 'tie',
    differences
  };
}

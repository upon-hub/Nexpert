import { LearningPath, Achievement } from '../types';
import { filterByCategory } from './achievementService';

export interface PathOption {
  id: LearningPath;
  title: string;
  titleCN: string;
  description: string;
  descriptionCN: string;
  icon: string;
  features: string[];
  featuresCN: string[];
  targetAudience: string;
  targetAudienceCN: string;
  risks: string[];
  risksCN: string[];
  benefits: string[];
  benefitsCN: string[];
  color: string;
  colorLight: string;
}

export const PATH_OPTIONS: PathOption[] = [
  {
    id: 'traditional',
    title: 'University-first plan',
    titleCN: '大学优先规划',
    description: 'Best when the family wants to protect ranked university options first: prerequisites, rank score, subject choices, and application evidence.',
    descriptionCN: '适合先保住大学选择：先看先修课、Rank Score、选课和申请材料。',
    icon: 'GraduationCap',
    features: [
      'University admission planning',
      'Academic grade optimization',
      'Scholarship opportunities',
      'Degree and major selection',
      'Traditional career pathways'
    ],
    featuresCN: [
      '大学入学规划',
      '学术成绩优化',
      '奖学金机会',
      '学位和专业选择',
      '传统职业路径'
    ],
    targetAudience: 'Parents and students who value university education',
    targetAudienceCN: '重视大学教育的家长和学生',
    risks: [
      'High cost and time investment',
      'May not be necessary in future',
      'Traditional paths may become obsolete',
      'Limited flexibility'
    ],
    risksCN: [
      '高昂的成本和时间投入',
      '未来可能不再必要',
      '传统路径可能过时',
      '灵活性有限'
    ],
    benefits: [
      'Recognized credentials',
      'Traditional career paths',
      'Parent approval and support',
      'Structured learning environment',
      'Networking opportunities'
    ],
    benefitsCN: [
      '认可的证书',
      '传统职业路径',
      '家长认可和支持',
      '结构化学习环境',
      '人脉网络机会'
    ],
    color: 'indigo',
    colorLight: 'indigo-50'
  },
  {
    id: 'emerging',
    title: 'Skills-first plan',
    titleCN: '技能优先规划',
    description: 'Best when the student is not motivated by rankings yet: discover strengths, build projects, test careers, and keep minimum academic doors open.',
    descriptionCN: '适合学生暂时不被排名驱动：先发现优势、做项目、试职业，同时保留基本升学通道。',
    icon: 'Zap',
    features: [
      'Specific Knowledge discovery',
      'AI iteration mastery',
      'Project portfolio building',
      'Apprenticeship matching',
      'Knowledge scaling (personal brand/software tool)'
    ],
    featuresCN: [
      '特定知识发现',
      'AI迭代能力培养',
      '项目作品集建设',
      '学徒制匹配',
      '知识扩展（个人品牌/软件工具）'
    ],
    targetAudience: 'Students questioning traditional paths, wanting faster entry to workforce',
    targetAudienceCN: '质疑传统路径、希望快速进入职场的学生',
    risks: [
      'Less recognized credentials',
      'Parent concerns and resistance',
      'Uncertain outcomes',
      'Requires self-discipline',
      'Market volatility'
    ],
    risksCN: [
      '认可度较低的证书',
      '家长的担忧和阻力',
      '结果不确定',
      '需要自律',
      '市场波动'
    ],
    benefits: [
      'Faster entry to workforce',
      'Lower cost',
      'Focus on practical skills',
      'Maximum flexibility',
      'Build competitive edge early'
    ],
    benefitsCN: [
      '更快进入职场',
      '成本更低',
      '专注于实用技能',
      '最大灵活性',
      '早期建立竞争优势'
    ],
    color: 'emerald',
    colorLight: 'emerald-50'
  },
  {
    id: 'hybrid',
    title: 'Balanced hedge plan',
    titleCN: '双轨保险规划',
    description: 'Best when parent and student disagree: keep university prerequisites alive while building visible skills and portfolio proof.',
    descriptionCN: '适合家长和学生意见不一致：大学先修课不断，同时建立技能和作品集证据。',
    icon: 'Target',
    features: [
      'University planning + skills development',
      'Academic achievement + project portfolio',
      'Degree + skill certifications',
      'Traditional credentials + competitive edge',
      'Balanced approach'
    ],
    featuresCN: [
      '大学规划 + 技能发展',
      '学术成就 + 项目作品集',
      '学位 + 技能认证',
      '传统证书 + 竞争优势',
      '平衡的方法'
    ],
    targetAudience: 'Students who want both university and skills',
    targetAudienceCN: '希望同时获得大学和技能的学生',
    risks: [
      'Higher workload',
      'Higher cost',
      'May spread too thin',
      'Time management challenges',
      'Potential burnout'
    ],
    risksCN: [
      '更高的工作量',
      '更高的成本',
      '可能分散精力',
      '时间管理挑战',
      '可能过度疲劳'
    ],
    benefits: [
      'Maximum flexibility',
      'Covers all bases',
      'Appeals to both generations',
      'Best of both worlds',
      'Future-proof approach'
    ],
    benefitsCN: [
      '最大灵活性',
      '覆盖所有基础',
      '满足两代人需求',
      '两全其美',
      '面向未来的方法'
    ],
    color: 'purple',
    colorLight: 'purple-50'
  },
  {
    id: 'exploring',
    title: 'Decide later mode',
    titleCN: '先探索再决定',
    description: 'Best when the student is unsure: compare routes without committing, then choose once interests and constraints are clearer.',
    descriptionCN: '适合学生还不确定：先比较路线，不急着承诺，等兴趣和限制更清楚再选。',
    icon: 'Sparkles',
    features: [
      'Access to all tools',
      'Specific Knowledge discovery',
      'Path comparison tools',
      'No pressure to choose immediately',
      'Informed decision later'
    ],
    featuresCN: [
      '访问所有工具',
      '特定知识发现',
      '路径比较工具',
      '不强制立即选择',
      '稍后做出明智决定'
    ],
    targetAudience: 'Students unsure about their path',
    targetAudienceCN: '不确定自己路径的学生',
    risks: [
      'May delay decisions',
      'Less focused approach',
      'Potential analysis paralysis',
      'Missed opportunities',
      'Uncertainty stress'
    ],
    risksCN: [
      '可能延迟决定',
      '方法不够专注',
      '可能过度分析',
      '错失机会',
      '不确定性压力'
    ],
    benefits: [
      'No commitment pressure',
      'Full exploration',
      'Informed decision later',
      'Discover what fits best',
      'Flexible timeline'
    ],
    benefitsCN: [
      '没有承诺压力',
      '充分探索',
      '稍后做出明智决定',
      '发现最适合的',
      '灵活的时间表'
    ],
    color: 'amber',
    colorLight: 'amber-50'
  }
];

/**
 * Get all path options
 */
export function getPathOptions(): PathOption[] {
  return PATH_OPTIONS;
}

/**
 * Get details for a specific path
 */
export function getPathDetails(path: LearningPath): PathOption | undefined {
  return PATH_OPTIONS.find(p => p.id === path);
}

/**
 * Compare multiple paths
 */
export interface PathComparison {
  paths: PathOption[];
  differences: {
    feature: string;
    traditional: boolean;
    emerging: boolean;
    hybrid: boolean;
    exploring: boolean;
  }[];
}

export function comparePaths(paths: LearningPath[]): PathComparison {
  const pathOptions = paths.map(p => getPathDetails(p)).filter(Boolean) as PathOption[];
  
  // Extract unique features across all paths
  const allFeatures = new Set<string>();
  pathOptions.forEach(p => {
    p.features.forEach(f => allFeatures.add(f));
  });

  const differences = Array.from(allFeatures).map(feature => ({
    feature,
    traditional: pathOptions.some(p => p.id === 'traditional' && p.features.includes(feature)),
    emerging: pathOptions.some(p => p.id === 'emerging' && p.features.includes(feature)),
    hybrid: pathOptions.some(p => p.id === 'hybrid' && p.features.includes(feature)),
    exploring: pathOptions.some(p => p.id === 'exploring' && p.features.includes(feature))
  }));

  return {
    paths: pathOptions,
    differences
  };
}

/**
 * Recommend a path based on student profile
 */
export interface PathRecommendation {
  recommended: LearningPath;
  reasoning: string;
  confidence: number; // 0-100
  alternatives: {
    path: LearningPath;
    score: number;
    reason: string;
  }[];
}

export function recommendPath(profile: {
  age?: number;
  interests?: string[];
  degreeTarget?: string;
  targetUniversities?: string[];
  learningPath?: LearningPath;
  achievements?: Achievement[];
}): PathRecommendation {
  const scores: Record<LearningPath, number> = {
    traditional: 0,
    emerging: 0,
    hybrid: 0,
    exploring: 0
  };

  // If already has a path preference, respect it
  if (profile.learningPath && profile.learningPath !== 'exploring') {
    scores[profile.learningPath] += 30;
  }

  // University goals indicate traditional path
  if (profile.targetUniversities && profile.targetUniversities.length > 0) {
    scores.traditional += 25;
    scores.hybrid += 15;
  }

  // Degree target indicates traditional path
  if (profile.degreeTarget) {
    scores.traditional += 20;
    scores.hybrid += 10;
  }

  // No clear goals indicates exploring
  if (!profile.degreeTarget && (!profile.targetUniversities || profile.targetUniversities.length === 0)) {
    scores.exploring += 20;
  }

  // Age factor - younger students might prefer exploring
  if (profile.age && profile.age < 16) {
    scores.exploring += 15;
  }

  // Interests indicate emerging path potential
  if (profile.interests && profile.interests.length > 0) {
    scores.emerging += 10;
    scores.hybrid += 10;
  }

  // ACHIEVEMENT-BASED SCORING
  if (profile.achievements && profile.achievements.length > 0) {
    const leadershipRoles = filterByCategory(profile.achievements, 'leadership');
    const musicAchievements = filterByCategory(profile.achievements, 'music');
    const awards = filterByCategory(profile.achievements, 'award');
    const sportsAchievements = filterByCategory(profile.achievements, 'sports');
    const communicationAchievements = filterByCategory(profile.achievements, 'communication');
    const academyAchievements = filterByCategory(profile.achievements, 'academy');

    // Leadership roles → emerging/hybrid paths (demonstrates initiative)
    if (leadershipRoles.length > 0) {
      scores.emerging += 15;
      scores.hybrid += 12;
      scores.traditional += 5; // Also valued in traditional path
    }

    // Music/sports achievements → emerging path (Specific Knowledge)
    if (musicAchievements.length > 0 || sportsAchievements.length > 0) {
      scores.emerging += 10;
      scores.hybrid += 8;
    }

    // Awards (Duke of Edinburgh, citizenship) → traditional/hybrid (university value)
    if (awards.length > 0) {
      const hasHighValueAward = awards.some(a => 
        a.title.toLowerCase().includes('duke of edinburgh') ||
        a.level === 'gold' ||
        a.level === 'national'
      );
      if (hasHighValueAward) {
        scores.traditional += 15;
        scores.hybrid += 12;
      } else {
        scores.traditional += 8;
        scores.hybrid += 6;
      }
    }

    // Communication skills → emerging path (personal brand)
    if (communicationAchievements.length > 0) {
      scores.emerging += 12;
      scores.hybrid += 8;
    }

    // Academic competitions → traditional/hybrid (academic excellence)
    if (academyAchievements.length > 0) {
      scores.traditional += 10;
      scores.hybrid += 8;
    }

    // Well-rounded achievements → hybrid path (best of both worlds)
    const uniqueCategories = new Set(profile.achievements.map(a => a.category)).size;
    if (uniqueCategories >= 4) {
      scores.hybrid += 10;
      scores.traditional += 5; // Well-rounded students valued by universities
    }
  }

  // Find highest scoring path
  const sortedPaths = Object.entries(scores)
    .map(([path, score]) => ({ path: path as LearningPath, score }))
    .sort((a, b) => b.score - a.score);

  const recommended = sortedPaths[0].path;
  const maxScore = sortedPaths[0].score;
  const confidence = Math.min(100, maxScore);

  // Generate reasoning
  let reasoning = '';
  const achievementFactors: string[] = [];
  
  if (profile.achievements && profile.achievements.length > 0) {
    const leadershipRoles = filterByCategory(profile.achievements, 'leadership');
    const awards = filterByCategory(profile.achievements, 'award');
    
    if (leadershipRoles.length > 0) {
      achievementFactors.push(`your ${leadershipRoles.length} leadership role(s)`);
    }
    if (awards.length > 0) {
      achievementFactors.push(`your ${awards.length} award(s)`);
    }
  }

  if (recommended === 'traditional') {
    reasoning = 'Your university goals and degree targets suggest a traditional path would align well with your aspirations.';
    if (achievementFactors.length > 0) {
      reasoning += ` Your achievements (${achievementFactors.join(', ')}) strengthen your university application.`;
    }
  } else if (recommended === 'emerging') {
    reasoning = 'Your interests and lack of specific university goals suggest an emerging skills path could help you build competitive advantages faster.';
    if (achievementFactors.length > 0) {
      reasoning += ` Your achievements (${achievementFactors.join(', ')}) demonstrate Specific Knowledge that can be scaled.`;
    }
  } else if (recommended === 'hybrid') {
    reasoning = 'You have both university goals and diverse interests - a hybrid approach could give you the best of both worlds.';
    if (achievementFactors.length > 0) {
      reasoning += ` Your achievements (${achievementFactors.join(', ')}) support both academic and skills development.`;
    }
  } else {
    reasoning = 'You\'re still exploring your options. Take time to discover your Specific Knowledge before committing to a path.';
    if (achievementFactors.length > 0) {
      reasoning += ` Your achievements (${achievementFactors.join(', ')}) can help identify your strengths.`;
    }
  }

  const alternatives = sortedPaths
    .slice(1)
    .map(({ path, score }) => ({
      path,
      score,
      reason: `Alternative option with ${score}% match based on your profile.`
    }));

  return {
    recommended,
    reasoning,
    confidence,
    alternatives
  };
}

/**
 * Check if path transition is appropriate
 */
export interface PathTransitionCheck {
  shouldTransition: boolean;
  recommendedPath?: LearningPath;
  reasoning: string;
  confidence: number;
}

export function shouldTransitionPath(
  currentPath: LearningPath,
  profile: {
    age?: number;
    interests?: string[];
    degreeTarget?: string;
    targetUniversities?: string[];
    assessmentProfile?: any;
  }
): PathTransitionCheck {
  // If exploring, always allow transition
  if (currentPath === 'exploring') {
    const recommendation = recommendPath(profile);
    return {
      shouldTransition: recommendation.confidence > 60,
      recommendedPath: recommendation.recommended,
      reasoning: recommendation.reasoning,
      confidence: recommendation.confidence
    };
  }

  // Check if current path still aligns
  const recommendation = recommendPath({ ...profile, learningPath: currentPath });
  
  // If confidence is low, suggest transition
  if (recommendation.confidence < 50) {
    const betterPath = recommendation.alternatives[0];
    return {
      shouldTransition: true,
      recommendedPath: betterPath.path,
      reasoning: `Your profile better aligns with ${betterPath.path} path. ${betterPath.reason}`,
      confidence: betterPath.score
    };
  }

  return {
    shouldTransition: false,
    reasoning: `Your current ${currentPath} path still aligns well with your profile.`,
    confidence: recommendation.confidence
  };
}

/**
 * Curriculum Effort Service
 * Calculates and compares effort levels across NCEA, IB, and Cambridge curricula
 */

import { CurriculumType } from '../types';

export type EffortLevel = 'Low' | 'Medium' | 'High' | 'Very High';

export interface CurriculumEffortMetrics {
  curriculum: CurriculumType;
  effortLevel: EffortLevel;
  subjectsRequired: number;
  assessmentTypes: string[];
  externalExamRatio: number; // 0-1, percentage of external assessment
  researchProject: boolean;
  coreRequirements: string[];
  workloadEstimate: string; // e.g., "25-30 hours/week"
  typicalPathway: string;
}

export interface EffortComparison {
  ncea: CurriculumEffortMetrics;
  ib: CurriculumEffortMetrics;
  cambridge: CurriculumEffortMetrics;
  recommendation?: {
    bestFit: CurriculumType;
    reasoning: string;
  };
}

export const curriculumEffortService = {
  /**
   * Get effort metrics for NCEA
   */
  getNCEAMetrics: (): CurriculumEffortMetrics => {
    return {
      curriculum: 'NCEA',
      effortLevel: 'Medium',
      subjectsRequired: 5, // Typically 5-6 subjects
      assessmentTypes: ['Internal Assessment', 'External Exams'],
      externalExamRatio: 0.3, // ~30% external exams
      researchProject: false,
      coreRequirements: ['Literacy (10 credits)', 'Numeracy (10 credits)', '80 Level 3 credits'],
      workloadEstimate: '20-25 hours/week',
      typicalPathway: '5-6 subjects at Level 3, mix of internal and external assessment'
    };
  },

  /**
   * Get effort metrics for IB
   */
  getIBMetrics: (): CurriculumEffortMetrics => {
    return {
      curriculum: 'IB',
      effortLevel: 'Very High',
      subjectsRequired: 6, // 6 subjects (3 HL + 3 SL)
      assessmentTypes: ['Internal Assessment', 'External Exams', 'Extended Essay', 'Theory of Knowledge', 'CAS'],
      externalExamRatio: 0.7, // ~70% external assessment
      researchProject: true, // Extended Essay
      coreRequirements: [
        '6 subjects (3 HL + 3 SL)',
        'Extended Essay (4000 words)',
        'Theory of Knowledge',
        'CAS (Creativity, Activity, Service)'
      ],
      workloadEstimate: '35-40 hours/week',
      typicalPathway: '6 subjects + Extended Essay + TOK + CAS, high external exam focus'
    };
  },

  /**
   * Get effort metrics for Cambridge
   */
  getCambridgeMetrics: (): CurriculumEffortMetrics => {
    return {
      curriculum: 'Cambridge',
      effortLevel: 'High',
      subjectsRequired: 3, // Typically 3-4 A-Levels
      assessmentTypes: ['External Exams', 'Coursework (some subjects)'],
      externalExamRatio: 0.85, // ~85% external exams
      researchProject: false,
      coreRequirements: [
        '3-4 A-Level subjects',
        'AS-Levels in Year 12 (optional)',
        'Final A-Level exams in Year 13'
      ],
      workloadEstimate: '30-35 hours/week',
      typicalPathway: '3-4 A-Levels, primarily external exam-based assessment'
    };
  },

  /**
   * Get effort metrics for a specific curriculum
   */
  getMetrics: (curriculum: CurriculumType): CurriculumEffortMetrics => {
    switch (curriculum) {
      case 'NCEA':
        return curriculumEffortService.getNCEAMetrics();
      case 'IB':
        return curriculumEffortService.getIBMetrics();
      case 'Cambridge':
        return curriculumEffortService.getCambridgeMetrics();
    }
  },

  /**
   * Compare effort levels across all curricula
   */
  compareAll: (): EffortComparison => {
    const ncea = curriculumEffortService.getNCEAMetrics();
    const ib = curriculumEffortService.getIBMetrics();
    const cambridge = curriculumEffortService.getCambridgeMetrics();

    // Determine best fit based on effort level
    const effortOrder: Record<EffortLevel, number> = {
      'Low': 1,
      'Medium': 2,
      'High': 3,
      'Very High': 4
    };

    const allMetrics = [ncea, ib, cambridge];
    const sortedByEffort = [...allMetrics].sort((a, b) => 
      effortOrder[a.effortLevel] - effortOrder[b.effortLevel]
    );

    let recommendation;
    if (sortedByEffort[0].effortLevel === 'Medium') {
      recommendation = {
        bestFit: 'NCEA' as CurriculumType,
        reasoning: 'NCEA offers a balanced workload with flexible assessment options, making it suitable for students who want a moderate academic challenge.'
      };
    } else if (sortedByEffort[0].effortLevel === 'High') {
      recommendation = {
        bestFit: 'Cambridge' as CurriculumType,
        reasoning: 'Cambridge provides a rigorous academic pathway with high external exam focus, ideal for students targeting top universities.'
      };
    } else {
      recommendation = {
        bestFit: 'IB' as CurriculumType,
        reasoning: 'IB offers the most comprehensive and internationally recognized qualification, suitable for highly motivated students seeking a holistic education.'
      };
    }

    return {
      ncea,
      ib,
      cambridge,
      recommendation
    };
  },

  /**
   * Get effort level description
   */
  getEffortDescription: (level: EffortLevel): string => {
    const descriptions: Record<EffortLevel, string> = {
      'Low': 'Minimal academic workload, suitable for students with other significant commitments.',
      'Medium': 'Moderate academic workload with balanced assessment types and flexible options.',
      'High': 'Significant academic workload requiring consistent effort and strong time management.',
      'Very High': 'Intensive academic workload with multiple assessment types and high expectations.'
    };
    return descriptions[level];
  },

  /**
   * Calculate effort score (1-10) for comparison
   */
  getEffortScore: (metrics: CurriculumEffortMetrics): number => {
    const levelScores: Record<EffortLevel, number> = {
      'Low': 2,
      'Medium': 5,
      'High': 7,
      'Very High': 9
    };

    let score = levelScores[metrics.effortLevel];
    
    // Adjust based on subjects required
    if (metrics.subjectsRequired > 5) score += 1;
    if (metrics.subjectsRequired > 6) score += 1;
    
    // Adjust based on external exam ratio
    if (metrics.externalExamRatio > 0.7) score += 1;
    
    // Adjust based on research project
    if (metrics.researchProject) score += 1;
    
    return Math.min(10, score);
  },

  /**
   * Recommend curriculum based on student preferences
   */
  recommendCurriculum: (preferences: {
    preferredWorkload?: 'Low' | 'Medium' | 'High' | 'Very High';
    preferExternalExams?: boolean;
    wantResearchProject?: boolean;
    targetUniversities?: string[];
  }): CurriculumType => {
    const comparison = curriculumEffortService.compareAll();
    
    // If preference for workload specified
    if (preferences.preferredWorkload) {
      const matching = [comparison.ncea, comparison.ib, comparison.cambridge]
        .find(m => m.effortLevel === preferences.preferredWorkload);
      if (matching) return matching.curriculum;
    }
    
    // If prefer external exams
    if (preferences.preferExternalExams) {
      // Cambridge has highest external exam ratio
      return 'Cambridge';
    }
    
    // If want research project
    if (preferences.wantResearchProject) {
      return 'IB'; // Only IB has Extended Essay
    }
    
    // Default recommendation
    return comparison.recommendation?.bestFit || 'NCEA';
  }
};

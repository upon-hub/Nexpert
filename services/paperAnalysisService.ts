import { StudentProfile, SubjectResult, CurriculumType } from '../types';
import { subjectRecommendationService } from './subjectRecommendationService';
import { opportunityCostService } from './opportunityCostService';

/**
 * Paper Analysis Service
 * 
 * Analyzes each paper/subject a student is taking and provides:
 * - Alignment scores with degree goals
 * - Recommendations for paper-level changes
 * - Opportunity cost analysis for each paper
 * - Alternative paper suggestions
 */

export interface PaperAnalysis {
  paperName: string;
  level: string; // e.g., "Level 3", "HL", "A-Level"
  currentGrade?: string;
  alignmentScore: number; // 0-100
  alignmentWithGoals: {
    essential: boolean;
    recommended: boolean;
    beneficial: boolean;
    notRelevant: boolean;
  };
  recommendation: 'Keep' | 'Replace' | 'Upgrade' | 'Drop';
  reasoning: string;
  opportunityCost: {
    ifKept: string[]; // What doors stay open
    ifDropped: string[]; // What doors close
    ifReplaced: {
      replacement: string;
      gain: string[];
      lose: string[];
    }[];
  };
  alternatives: {
    paper: string;
    level: string;
    tradeOff: string;
    alignmentImpact: number;
    effortChange: string;
  }[];
}

export interface PaperAnalysisResult {
  papers: PaperAnalysis[];
  overallAlignment: number; // 0-100
  recommendations: {
    keep: string[];
    replace: { from: string; to: string; reason: string }[];
    upgrade: { paper: string; reason: string }[];
    drop: { paper: string; reason: string }[];
  };
  opportunityCostSummary: {
    currentPath: {
      papers: string[];
      availableDegrees: number;
      effortLevel: string;
    };
    optimalPath: {
      papers: string[];
      availableDegrees: number;
      effortLevel: string;
      improvements: string[];
    };
  };
}

/**
 * Analyze all papers/subjects for a student
 */
export function analyzePapers(
  studentProfile: StudentProfile
): PaperAnalysisResult {
  const papers = extractPapers(studentProfile);
  const curriculum = studentProfile.curriculum || studentProfile.detectedCurriculum || 'NCEA';
  
  const analyses: PaperAnalysis[] = papers.map(paper => 
    analyzePaper(paper, studentProfile, curriculum)
  );

  const overallAlignment = calculateOverallAlignment(analyses);
  const recommendations = generateRecommendations(analyses, studentProfile);
  const opportunityCostSummary = generateOpportunityCostSummary(
    papers,
    recommendations,
    studentProfile
  );

  return {
    papers: analyses,
    overallAlignment,
    recommendations,
    opportunityCostSummary
  };
}

/**
 * Analyze a single paper/subject
 */
export function analyzePaper(
  paper: SubjectResult,
  studentProfile: StudentProfile,
  curriculum: CurriculumType
): PaperAnalysis {
  const paperName = paper.subjectName;
  const level = paper.level || getDefaultLevel(curriculum);
  
  // Get subject recommendations for student's goals
  const subjectRecs = studentProfile.degreeTarget && studentProfile.majorTarget
    ? subjectRecommendationService.recommendSubjects(
        studentProfile,
        studentProfile.degreeTarget,
        studentProfile.majorTarget
      )
    : null;

  // Determine alignment
  const alignment = determineAlignment(paperName, subjectRecs);
  const alignmentScore = calculatePaperAlignmentScore(paper, alignment, subjectRecs);

  // Generate recommendation
  const recommendation = determineRecommendation(paper, alignment, studentProfile, curriculum);
  const reasoning = generateReasoning(paper, alignment, recommendation, studentProfile);

  // Calculate opportunity costs
  const opportunityCost = calculatePaperOpportunityCost(
    paperName,
    studentProfile,
    curriculum
  );

  // Generate alternatives
  const alternatives = generatePaperAlternatives(
    paper,
    studentProfile,
    curriculum,
    subjectRecs
  );

  return {
    paperName,
    level,
    currentGrade: paper.grade,
    alignmentScore,
    alignmentWithGoals: alignment,
    recommendation,
    reasoning,
    opportunityCost,
    alternatives
  };
}

/**
 * Compare current papers with recommended papers
 */
export function comparePapersWithRecommendations(
  currentPapers: SubjectResult[],
  recommendedPapers: string[],
  studentProfile: StudentProfile
): {
  matches: { paper: string; status: 'Essential' | 'Recommended' | 'Beneficial' }[];
  missing: { paper: string; priority: 'Essential' | 'Recommended' | 'Beneficial'; reason: string }[];
  extra: { paper: string; recommendation: 'Keep' | 'Drop'; reason: string }[];
} {
  const currentPaperNames = currentPapers.map(p => p.subjectName);
  
  const matches: { paper: string; status: 'Essential' | 'Recommended' | 'Beneficial' }[] = [];
  const missing: { paper: string; priority: 'Essential' | 'Recommended' | 'Beneficial'; reason: string }[] = [];
  const extra: { paper: string; recommendation: 'Keep' | 'Drop'; reason: string }[] = [];

  const subjectRecs = studentProfile.degreeTarget && studentProfile.majorTarget
    ? subjectRecommendationService.recommendSubjects(
        studentProfile,
        studentProfile.degreeTarget,
        studentProfile.majorTarget
      )
    : null;

  if (subjectRecs) {
    // Check essential subjects
    subjectRecs.recommendations
      .filter(r => r.priority === 'Essential')
      .forEach(rec => {
        const hasPaper = currentPaperNames.some(cp => cp.toLowerCase().includes(rec.subject.toLowerCase()));
        if (hasPaper) {
          matches.push({ paper: rec.subject, status: 'Essential' });
        } else {
          missing.push({ 
            paper: rec.subject, 
            priority: 'Essential',
            reason: rec.reason
          });
        }
      });

    // Check recommended subjects
    subjectRecs.recommendations
      .filter(r => r.priority === 'Highly Recommended')
      .forEach(rec => {
        const hasPaper = currentPaperNames.some(cp => cp.toLowerCase().includes(rec.subject.toLowerCase()));
        if (hasPaper) {
          matches.push({ paper: rec.subject, status: 'Recommended' });
        } else {
          missing.push({ 
            paper: rec.subject, 
            priority: 'Recommended',
            reason: rec.reason
          });
        }
      });
  }

  // Find extra papers (not in recommendations)
  currentPaperNames.forEach(paperName => {
    const isRecommended = subjectRecs?.recommendations.some(r => 
      r.subject.toLowerCase().includes(paperName.toLowerCase())
    );
    
    if (!isRecommended) {
      extra.push({
        paper: paperName,
        recommendation: 'Keep', // Default to keep unless it conflicts
        reason: 'Not directly aligned with goals but may still be valuable'
      });
    }
  });

  return { matches, missing, extra };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function extractPapers(profile: StudentProfile): SubjectResult[] {
  if (profile.schoolReport?.subjects) {
    return profile.schoolReport.subjects;
  }
  return [];
}

function getDefaultLevel(curriculum: CurriculumType): string {
  switch (curriculum) {
    case 'NCEA':
      return 'Level 3';
    case 'IB':
      return 'HL/SL';
    case 'Cambridge':
      return 'A-Level';
    default:
      return 'Level 3';
  }
}

function determineAlignment(
  paperName: string,
  subjectRecs: ReturnType<typeof subjectRecommendationService.recommendSubjects> | null
): {
  essential: boolean;
  recommended: boolean;
  beneficial: boolean;
  notRelevant: boolean;
} {
  if (!subjectRecs) {
    return {
      essential: false,
      recommended: false,
      beneficial: false,
      notRelevant: true
    };
  }

  const essential = subjectRecs.recommendations.some(r => 
    r.priority === 'Essential' && 
    r.subject.toLowerCase().includes(paperName.toLowerCase())
  );

  const recommended = subjectRecs.recommendations.some(r => 
    r.priority === 'Highly Recommended' && 
    r.subject.toLowerCase().includes(paperName.toLowerCase())
  );

  const beneficial = subjectRecs.recommendations.some(r => 
    r.priority === 'Beneficial' && 
    r.subject.toLowerCase().includes(paperName.toLowerCase())
  );

  return {
    essential,
    recommended,
    beneficial,
    notRelevant: !essential && !recommended && !beneficial
  };
}

function calculatePaperAlignmentScore(
  paper: SubjectResult,
  alignment: { essential: boolean; recommended: boolean; beneficial: boolean; notRelevant: boolean },
  subjectRecs: ReturnType<typeof subjectRecommendationService.recommendSubjects> | null
): number {
  if (alignment.essential) return 100;
  if (alignment.recommended) return 80;
  if (alignment.beneficial) return 60;
  if (alignment.notRelevant) return 30;

  // Boost score based on grade
  let gradeBonus = 0;
  if (paper.grade) {
    if (paper.grade.includes('Excellence') || paper.grade === 'A*' || paper.grade === 'A' || paper.grade === '7') {
      gradeBonus = 10;
    } else if (paper.grade.includes('Merit') || paper.grade === 'B' || paper.grade === '6') {
      gradeBonus = 5;
    }
  }

  return Math.min(100, (alignment.essential ? 100 : alignment.recommended ? 80 : alignment.beneficial ? 60 : 30) + gradeBonus);
}

function determineRecommendation(
  paper: SubjectResult,
  alignment: { essential: boolean; recommended: boolean; beneficial: boolean; notRelevant: boolean },
  profile: StudentProfile,
  curriculum: CurriculumType
): 'Keep' | 'Replace' | 'Upgrade' | 'Drop' {
  if (alignment.essential) {
    return 'Keep';
  }

  if (alignment.recommended) {
    // Check if grade is good
    if (paper.grade && (paper.grade.includes('Excellence') || paper.grade === 'A*' || paper.grade === 'A')) {
      return 'Keep';
    }
    return 'Upgrade';
  }

  if (alignment.beneficial) {
    return 'Keep';
  }

  // Not relevant - check if we can replace with something better
  const papers = extractPapers(profile);
  if (papers.length > 5) {
    return 'Replace'; // Can afford to replace if we have many papers
  }

  return 'Keep'; // Default to keep unless explicitly problematic
}

function generateReasoning(
  paper: SubjectResult,
  alignment: { essential: boolean; recommended: boolean; beneficial: boolean; notRelevant: boolean },
  recommendation: 'Keep' | 'Replace' | 'Upgrade' | 'Drop',
  profile: StudentProfile
): string {
  if (recommendation === 'Keep') {
    if (alignment.essential) {
      return `${paper.subjectName} is essential for your target degree/major`;
    } else if (alignment.recommended) {
      return `${paper.subjectName} is highly recommended for your goals`;
    } else {
      return `${paper.subjectName} aligns with your goals`;
    }
  } else if (recommendation === 'Replace') {
    return `${paper.subjectName} is not aligned with your goals. Consider replacing with a more relevant subject`;
  } else if (recommendation === 'Upgrade') {
    return `Improve your grade in ${paper.subjectName} to strengthen your application`;
  } else {
    return `Consider dropping ${paper.subjectName} if you need to reduce workload`;
  }
}

function calculatePaperOpportunityCost(
  paperName: string,
  profile: StudentProfile,
  curriculum: CurriculumType
): {
  ifKept: string[];
  ifDropped: string[];
  ifReplaced: {
    replacement: string;
    gain: string[];
    lose: string[];
  }[];
} {
  const currentPapers = extractPapers(profile);
  const currentPaperNames = currentPapers.map(p => p.subjectName);

  // What stays open if kept
  const ifKept = findDegreesWithPaper(paperName, profile);

  // What closes if dropped
  const papersWithoutThis = currentPaperNames.filter(p => p !== paperName);
  const ifDropped = findDegreesRequiringPaper(paperName, profile);

  // Replacement options
  const ifReplaced: {
    replacement: string;
    gain: string[];
    lose: string[];
  }[] = [];

  const commonReplacements = getCommonReplacements(paperName, curriculum);
  commonReplacements.forEach(replacement => {
    const papersWithReplacement = [...papersWithoutThis, replacement];
    const gain = findDegreesWithPaper(replacement, profile);
    const lose = ifKept.filter(d => !findDegreesWithPaper(replacement, profile).includes(d));
    
    ifReplaced.push({
      replacement,
      gain,
      lose
    });
  });

  return {
    ifKept,
    ifDropped,
    ifReplaced
  };
}

function findDegreesWithPaper(paperName: string, profile: StudentProfile): string[] {
  const degrees: string[] = [];
  
  // Simplified - in production would check actual requirements
  if (paperName.toLowerCase().includes('mathematics') || paperName.toLowerCase().includes('calculus')) {
    degrees.push('Engineering degrees', 'Science degrees', 'Commerce degrees');
  }
  if (paperName.toLowerCase().includes('physics')) {
    degrees.push('Engineering degrees', 'Physics degrees');
  }
  if (paperName.toLowerCase().includes('chemistry')) {
    degrees.push('Chemistry degrees', 'Medicine', 'Engineering degrees');
  }
  if (paperName.toLowerCase().includes('biology')) {
    degrees.push('Biology degrees', 'Medicine', 'Health Sciences');
  }

  return degrees;
}

function findDegreesRequiringPaper(paperName: string, profile: StudentProfile): string[] {
  return findDegreesWithPaper(paperName, profile); // Simplified
}

function getCommonReplacements(paperName: string, curriculum: CurriculumType): string[] {
  const replacements: string[] = [];
  
  // Common subject swaps
  if (paperName.toLowerCase().includes('history')) {
    replacements.push('Classical Studies', 'Geography', 'Economics');
  }
  if (paperName.toLowerCase().includes('geography')) {
    replacements.push('History', 'Economics', 'Environmental Science');
  }
  if (paperName.toLowerCase().includes('art')) {
    replacements.push('Design', 'Media Studies', 'Photography');
  }

  return replacements;
}

function generatePaperAlternatives(
  paper: SubjectResult,
  profile: StudentProfile,
  curriculum: CurriculumType,
  subjectRecs: ReturnType<typeof subjectRecommendationService.recommendSubjects> | null
): {
  paper: string;
  level: string;
  tradeOff: string;
  alignmentImpact: number;
  effortChange: string;
}[] {
  const alternatives: {
    paper: string;
    level: string;
    tradeOff: string;
    alignmentImpact: number;
    effortChange: string;
  }[] = [];

  if (subjectRecs) {
    // Get recommended subjects that student isn't taking
    const currentPapers = extractPapers(profile);
    const currentPaperNames = currentPapers.map(p => p.subjectName);

    subjectRecs.recommendations
      .filter(r => !currentPaperNames.some(cp => cp.toLowerCase().includes(r.subject.toLowerCase())))
      .slice(0, 3)
      .forEach(rec => {
        alternatives.push({
          paper: rec.subject,
          level: rec.level,
          tradeOff: rec.reason,
          alignmentImpact: rec.priority === 'Essential' ? 30 : rec.priority === 'Highly Recommended' ? 20 : 10,
          effortChange: rec.opportunityCost.effortLevel === 'High' ? '+1 level' : 'Same'
        });
      });
  }

  return alternatives;
}

function calculateOverallAlignment(analyses: PaperAnalysis[]): number {
  if (analyses.length === 0) return 0;
  
  const totalScore = analyses.reduce((sum, analysis) => sum + analysis.alignmentScore, 0);
  return Math.round(totalScore / analyses.length);
}

function generateRecommendations(
  analyses: PaperAnalysis[],
  profile: StudentProfile
): {
  keep: string[];
  replace: { from: string; to: string; reason: string }[];
  upgrade: { paper: string; reason: string }[];
  drop: { paper: string; reason: string }[];
} {
  const keep: string[] = [];
  const replace: { from: string; to: string; reason: string }[] = [];
  const upgrade: { paper: string; reason: string }[] = [];
  const drop: { paper: string; reason: string }[] = [];

  analyses.forEach(analysis => {
    if (analysis.recommendation === 'Keep') {
      keep.push(analysis.paperName);
    } else if (analysis.recommendation === 'Replace') {
      const bestAlternative = analysis.alternatives[0];
      if (bestAlternative) {
        replace.push({
          from: analysis.paperName,
          to: bestAlternative.paper,
          reason: bestAlternative.tradeOff
        });
      }
    } else if (analysis.recommendation === 'Upgrade') {
      upgrade.push({
        paper: analysis.paperName,
        reason: analysis.reasoning
      });
    } else if (analysis.recommendation === 'Drop') {
      drop.push({
        paper: analysis.paperName,
        reason: analysis.reasoning
      });
    }
  });

  return { keep, replace, upgrade, drop };
}

function generateOpportunityCostSummary(
  papers: SubjectResult[],
  recommendations: {
    keep: string[];
    replace: { from: string; to: string; reason: string }[];
    upgrade: { paper: string; reason: string }[];
    drop: { paper: string; reason: string }[];
  },
  profile: StudentProfile
): {
  currentPath: {
    papers: string[];
    availableDegrees: number;
    effortLevel: string;
  };
  optimalPath: {
    papers: string[];
    availableDegrees: number;
    effortLevel: string;
    improvements: string[];
  };
} {
  const currentPapers = papers.map(p => p.subjectName);
  
  // Calculate optimal path
  const optimalPapers = [...recommendations.keep];
  recommendations.replace.forEach(r => optimalPapers.push(r.to));
  recommendations.upgrade.forEach(u => optimalPapers.push(u.paper));

  const currentPathAnalysis = opportunityCostService.analyzeOpportunityCosts(profile);
  const optimalPathAnalysis = opportunityCostService.analyzeOpportunityCosts({
    ...profile,
    schoolReport: {
      ...profile.schoolReport!,
      subjects: optimalPapers.map(name => ({
        subjectName: name,
        level: 'Level 3'
      }))
    } as any
  });

  const improvements: string[] = [];
  if (recommendations.replace.length > 0) {
    improvements.push(`Replace ${recommendations.replace.length} paper(s) for better alignment`);
  }
  if (recommendations.upgrade.length > 0) {
    improvements.push(`Upgrade ${recommendations.upgrade.length} paper(s) to strengthen application`);
  }

  return {
    currentPath: {
      papers: currentPapers,
      availableDegrees: currentPathAnalysis.currentPath.availableDegrees.length,
      effortLevel: currentPathAnalysis.currentPath.effortLevel
    },
    optimalPath: {
      papers: optimalPapers,
      availableDegrees: optimalPathAnalysis.currentPath.availableDegrees.length,
      effortLevel: optimalPathAnalysis.currentPath.effortLevel,
      improvements
    }
  };
}

export const paperAnalysisService = {
  analyzePapers,
  analyzePaper,
  comparePapersWithRecommendations
};

import { OpportunityCostAnalysis, StudentProfile, CurriculumType } from '../types';
import { UNIVERSITY_DB, Degree, Major } from './universityData';
import { subjectRecommendationService } from './subjectRecommendationService';
import { curriculumEffortService } from './curriculumEffortService';

/**
 * Opportunity Cost Service
 * 
 * Analyzes what degrees/majors become available or unavailable
 * based on subject choices, and compares alternative pathways.
 */

export interface SubjectPath {
  subjects: string[];
  availableDegrees: string[];
  effortLevel: 'Low' | 'Medium' | 'High' | 'Very High';
  alignmentScore: number; // 0-100
}

export interface OpportunityCostResult {
  currentPath: SubjectPath;
  alternativePaths: {
    path: SubjectPath;
    tradeOffs: {
      gain: string[]; // Degrees/majors that become available
      lose: string[]; // Degrees/majors that become unavailable
      effortChange: string;
      alignmentChange: number; // How alignment score changes
    };
    recommendation: string;
  }[];
  optimalPath: {
    subjects: string[];
    reasoning: string;
    effortVsReward: string;
  };
}

/**
 * Analyze opportunity costs for current subject choices
 */
export function analyzeOpportunityCosts(
  studentProfile: StudentProfile,
  targetDegree?: string,
  targetMajor?: string
): OpportunityCostResult {
  const currentSubjects = extractCurrentSubjects(studentProfile);
  const curriculum = studentProfile.curriculum || studentProfile.detectedCurriculum || 'NCEA';

  // Get current path analysis
  const currentPath = analyzePath(currentSubjects, studentProfile, targetDegree, targetMajor);

  // Generate alternative paths
  const alternativePaths = generateAlternativePaths(
    currentSubjects,
    studentProfile,
    targetDegree,
    targetMajor,
    curriculum
  );

  // Determine optimal path
  const optimalPath = determineOptimalPath(
    currentPath,
    alternativePaths,
    targetDegree,
    targetMajor
  );

  return {
    currentPath,
    alternativePaths,
    optimalPath
  };
}

/**
 * Generate "what-if" scenarios for different subject combinations
 */
export function generateWhatIfScenarios(
  baseSubjects: string[],
  studentProfile: StudentProfile,
  modifications: {
    add?: string[];
    remove?: string[];
    replace?: { from: string; to: string }[];
  }[]
): OpportunityCostAnalysis {
  const scenarios = modifications.map(mod => {
    let subjects = [...baseSubjects];
    
    if (mod.add) {
      subjects = [...subjects, ...mod.add];
    }
    if (mod.remove) {
      subjects = subjects.filter(s => !mod.remove!.includes(s));
    }
    if (mod.replace) {
      mod.replace.forEach(({ from, to }) => {
        const index = subjects.indexOf(from);
        if (index !== -1) {
          subjects[index] = to;
        }
      });
    }

    return analyzePath(subjects, studentProfile, studentProfile.degreeTarget, studentProfile.majorTarget);
  });

  const currentPath = analyzePath(baseSubjects, studentProfile, studentProfile.degreeTarget, studentProfile.majorTarget);

  return {
    currentPath: {
      subjects: currentPath.subjects,
      availableDegrees: currentPath.availableDegrees,
      effortLevel: currentPath.effortLevel
    },
    alternativePaths: scenarios.map((scenario, idx) => {
      const mod = modifications[idx];
      const gain = scenario.availableDegrees.filter(d => !currentPath.availableDegrees.includes(d));
      const lose = currentPath.availableDegrees.filter(d => !scenario.availableDegrees.includes(d));
      
      return {
        subjects: scenario.subjects,
        availableDegrees: scenario.availableDegrees,
        effortLevel: scenario.effortLevel,
        tradeOffs: {
          gain,
          lose,
          effortChange: compareEffortLevels(currentPath.effortLevel, scenario.effortLevel)
        }
      };
    }),
    recommendation: {
      optimalPath: optimalPathFromScenarios(currentPath, scenarios).subjects,
      reasoning: generateReasoning(currentPath, scenarios, studentProfile),
      effortVsReward: calculateEffortVsReward(currentPath, scenarios)
    }
  };
}

/**
 * Compare two subject combinations and show what opens/closes
 */
export function compareSubjectCombinations(
  combination1: string[],
  combination2: string[],
  studentProfile: StudentProfile
): {
  combination1: SubjectPath;
  combination2: SubjectPath;
  differences: {
    degreesOnlyIn1: string[];
    degreesOnlyIn2: string[];
    effortDifference: string;
    alignmentDifference: number;
  };
  recommendation: string;
} {
  const path1 = analyzePath(combination1, studentProfile, studentProfile.degreeTarget, studentProfile.majorTarget);
  const path2 = analyzePath(combination2, studentProfile, studentProfile.degreeTarget, studentProfile.majorTarget);

  const degreesOnlyIn1 = path1.availableDegrees.filter(d => !path2.availableDegrees.includes(d));
  const degreesOnlyIn2 = path2.availableDegrees.filter(d => !path1.availableDegrees.includes(d));

  return {
    combination1: path1,
    combination2: path2,
    differences: {
      degreesOnlyIn1,
      degreesOnlyIn2,
      effortDifference: compareEffortLevels(path1.effortLevel, path2.effortLevel),
      alignmentDifference: path2.alignmentScore - path1.alignmentScore
    },
    recommendation: generateComparisonRecommendation(path1, path2, studentProfile)
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function extractCurrentSubjects(profile: StudentProfile): string[] {
  const subjects: string[] = [];
  
  if (profile.schoolReport?.subjects) {
    profile.schoolReport.subjects.forEach(subject => {
      if (subject.subjectName && !subjects.includes(subject.subjectName)) {
        subjects.push(subject.subjectName);
      }
    });
  }

  if (profile.acceleratedSubjects) {
    profile.acceleratedSubjects.forEach(subject => {
      if (!subjects.includes(subject)) {
        subjects.push(subject);
      }
    });
  }

  return subjects;
}

function analyzePath(
  subjects: string[],
  profile: StudentProfile,
  targetDegree?: string,
  targetMajor?: string
): SubjectPath {
  const availableDegrees = findAvailableDegrees(subjects, profile, targetDegree, targetMajor);
  const effortLevel = calculateEffortLevel(subjects, profile.curriculum || 'NCEA');
  const alignmentScore = calculateAlignmentScore(subjects, profile, targetDegree, targetMajor);

  return {
    subjects,
    availableDegrees,
    effortLevel,
    alignmentScore
  };
}

function findAvailableDegrees(
  subjects: string[],
  profile: StudentProfile,
  targetDegree?: string,
  targetMajor?: string
): string[] {
  const available: string[] = [];

  for (const uni of UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      // Check general requirements
      if (checkMeetsRequirements(subjects, degree.generalRequirements, profile.curriculum || 'NCEA')) {
        // Check if any major is accessible
        for (const major of degree.majors) {
          if (checkMeetsRequirements(subjects, major.prerequisites, profile.curriculum || 'NCEA')) {
            available.push(`${uni.name} - ${degree.name} - ${major.name}`);
            break; // Only add degree once
          }
        }
      }
    }
  }

  return available;
}

function checkMeetsRequirements(
  subjects: string[],
  requirements: import('./universityData').CurriculumRequirement,
  curriculum: CurriculumType
): boolean {
  if (curriculum === 'NCEA') {
    const required = requirements.ncea.specificRequirements;
    let matchCount = 0;
    required.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && subjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        matchCount++;
      }
    });
    return matchCount >= required.length * 0.6; // At least 60% match
  } else if (curriculum === 'IB') {
    const hlRequired = requirements.ib.hlRequirements;
    let hlMatchCount = 0;
    hlRequired.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && subjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        hlMatchCount++;
      }
    });
    return hlMatchCount >= hlRequired.length * 0.5; // At least 50% HL match
  } else if (curriculum === 'Cambridge') {
    const aLevelsRequired = requirements.cambridge.aLevels;
    let matchCount = 0;
    aLevelsRequired.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && subjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        matchCount++;
      }
    });
    return matchCount >= aLevelsRequired.length * 0.5; // At least 50% match
  }
  return false;
}

function extractSubjectFromRequirement(req: string): string | null {
  const match = req.match(/(?:credits|points|level|hl|sl|a-level|as-level)\s+([a-z]+)/i);
  if (match) {
    return match[1];
  }
  
  const subjects = ['Mathematics', 'Calculus', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Economics'];
  for (const subject of subjects) {
    if (req.toLowerCase().includes(subject.toLowerCase())) {
      return subject;
    }
  }
  
  return null;
}

function calculateEffortLevel(subjects: string[], curriculum: CurriculumType): 'Low' | 'Medium' | 'High' | 'Very High' {
  const metrics = curriculumEffortService.compareAll();
  const baseEffort = curriculum === 'NCEA' 
    ? metrics.ncea.effortLevel 
    : curriculum === 'IB' 
    ? metrics.ib.effortLevel 
    : metrics.cambridge.effortLevel;

  // Adjust based on number of subjects
  const subjectCount = subjects.length;
  if (subjectCount >= 6) {
    return 'Very High';
  } else if (subjectCount >= 5) {
    return baseEffort === 'Low' ? 'Medium' : baseEffort === 'Medium' ? 'High' : 'Very High';
  } else if (subjectCount <= 3) {
    return baseEffort === 'Very High' ? 'High' : baseEffort === 'High' ? 'Medium' : 'Low';
  }

  return baseEffort as 'Low' | 'Medium' | 'High' | 'Very High';
}

function calculateAlignmentScore(
  subjects: string[],
  profile: StudentProfile,
  targetDegree?: string,
  targetMajor?: string
): number {
  if (!targetDegree || !targetMajor) {
    return 50; // Neutral score
  }

  const result = subjectRecommendationService.recommendSubjects(profile, targetDegree, targetMajor);
  return result.currentAlignment.score;
}

function generateAlternativePaths(
  currentSubjects: string[],
  profile: StudentProfile,
  targetDegree?: string,
  targetMajor?: string,
  curriculum: CurriculumType = 'NCEA'
): {
  path: SubjectPath;
  tradeOffs: {
    gain: string[];
    lose: string[];
    effortChange: string;
    alignmentChange: number;
  };
  recommendation: string;
}[] {
  const alternatives: {
    path: SubjectPath;
    tradeOffs: {
      gain: string[];
      lose: string[];
      effortChange: string;
      alignmentChange: number;
    };
    recommendation: string;
  }[] = [];

  const currentPath = analyzePath(currentSubjects, profile, targetDegree, targetMajor);

  // Generate alternatives by adding common subjects
  const commonSubjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Economics'];
  const missingSubjects = commonSubjects.filter(s => 
    !currentSubjects.some(cs => cs.toLowerCase().includes(s.toLowerCase()))
  );

  missingSubjects.slice(0, 3).forEach(subject => {
    const alternativeSubjects = [...currentSubjects, subject];
    const alternativePath = analyzePath(alternativeSubjects, profile, targetDegree, targetMajor);

    const gain = alternativePath.availableDegrees.filter(d => !currentPath.availableDegrees.includes(d));
    const lose = currentPath.availableDegrees.filter(d => !alternativePath.availableDegrees.includes(d));

    alternatives.push({
      path: alternativePath,
      tradeOffs: {
        gain,
        lose,
        effortChange: compareEffortLevels(currentPath.effortLevel, alternativePath.effortLevel),
        alignmentChange: alternativePath.alignmentScore - currentPath.alignmentScore
      },
      recommendation: generatePathRecommendation(alternativePath, currentPath, subject, 'add')
    });
  });

  // Generate alternatives by removing subjects (if more than 4)
  if (currentSubjects.length > 4) {
    currentSubjects.slice(0, 2).forEach(subject => {
      const alternativeSubjects = currentSubjects.filter(s => s !== subject);
      const alternativePath = analyzePath(alternativeSubjects, profile, targetDegree, targetMajor);

      const gain = alternativePath.availableDegrees.filter(d => !currentPath.availableDegrees.includes(d));
      const lose = currentPath.availableDegrees.filter(d => !alternativePath.availableDegrees.includes(d));

      alternatives.push({
        path: alternativePath,
        tradeOffs: {
          gain,
          lose,
          effortChange: compareEffortLevels(currentPath.effortLevel, alternativePath.effortLevel),
          alignmentChange: alternativePath.alignmentScore - currentPath.alignmentScore
        },
        recommendation: generatePathRecommendation(alternativePath, currentPath, subject, 'remove')
      });
    });
  }

  return alternatives;
}

function determineOptimalPath(
  currentPath: SubjectPath,
  alternativePaths: {
    path: SubjectPath;
    tradeOffs: {
      gain: string[];
      lose: string[];
      effortChange: string;
      alignmentChange: number;
    };
    recommendation: string;
  }[],
  targetDegree?: string,
  targetMajor?: string
): {
  subjects: string[];
  reasoning: string;
  effortVsReward: string;
} {
  // Find path with best alignment score
  let bestPath = currentPath;
  let bestAlternative = null;

  for (const alt of alternativePaths) {
    if (alt.path.alignmentScore > bestPath.alignmentScore && 
        alt.tradeOffs.gain.length > alt.tradeOffs.lose.length) {
      bestPath = alt.path;
      bestAlternative = alt;
    }
  }

  if (bestAlternative) {
    return {
      subjects: bestPath.subjects,
      reasoning: bestAlternative.recommendation,
      effortVsReward: `Alignment improved by ${bestAlternative.tradeOffs.alignmentChange} points with ${bestAlternative.tradeOffs.effortChange}`
    };
  }

  return {
    subjects: currentPath.subjects,
    reasoning: 'Current subject combination provides good balance of opportunities and effort',
    effortVsReward: `Current path offers ${currentPath.availableDegrees.length} degree options with ${currentPath.effortLevel} effort`
  };
}

function compareEffortLevels(
  level1: 'Low' | 'Medium' | 'High' | 'Very High',
  level2: 'Low' | 'Medium' | 'High' | 'Very High'
): string {
  const levels = ['Low', 'Medium', 'High', 'Very High'];
  const idx1 = levels.indexOf(level1);
  const idx2 = levels.indexOf(level2);

  if (idx2 > idx1) {
    return `+${idx2 - idx1} level(s) more effort`;
  } else if (idx2 < idx1) {
    return `${idx1 - idx2} level(s) less effort`;
  }
  return 'Same effort level';
}

function generatePathRecommendation(
  alternativePath: SubjectPath,
  currentPath: SubjectPath,
  subject: string,
  action: 'add' | 'remove'
): string {
  if (action === 'add') {
    if (alternativePath.alignmentScore > currentPath.alignmentScore) {
      return `Adding ${subject} improves alignment and opens ${alternativePath.tradeOffs.gain.length} additional degree options`;
    } else {
      return `Adding ${subject} opens ${alternativePath.tradeOffs.gain.length} additional degree options`;
    }
  } else {
    if (alternativePath.tradeOffs.lose.length === 0) {
      return `Removing ${subject} reduces effort without losing degree options`;
    } else {
      return `Removing ${subject} reduces effort but closes ${alternativePath.tradeOffs.lose.length} degree options`;
    }
  }
}

function generateComparisonRecommendation(
  path1: SubjectPath,
  path2: SubjectPath,
  profile: StudentProfile
): string {
  if (path1.alignmentScore > path2.alignmentScore && path1.availableDegrees.length > path2.availableDegrees.length) {
    return 'First combination provides better alignment and more degree options';
  } else if (path2.alignmentScore > path1.alignmentScore && path2.availableDegrees.length > path1.availableDegrees.length) {
    return 'Second combination provides better alignment and more degree options';
  } else if (path1.effortLevel < path2.effortLevel) {
    return 'First combination requires less effort while maintaining similar opportunities';
  } else if (path2.effortLevel < path1.effortLevel) {
    return 'Second combination requires less effort while maintaining similar opportunities';
  }
  return 'Both combinations offer similar opportunities and effort levels';
}

function optimalPathFromScenarios(
  currentPath: SubjectPath,
  scenarios: SubjectPath[]
): SubjectPath {
  let best = currentPath;
  for (const scenario of scenarios) {
    if (scenario.alignmentScore > best.alignmentScore) {
      best = scenario;
    }
  }
  return best;
}

function generateReasoning(
  currentPath: SubjectPath,
  scenarios: SubjectPath[],
  profile: StudentProfile
): string {
  const bestScenario = optimalPathFromScenarios(currentPath, scenarios);
  if (bestScenario === currentPath) {
    return 'Current subject combination is optimal for your goals';
  }
  return `Optimal path includes ${bestScenario.subjects.join(', ')} providing ${bestScenario.availableDegrees.length} degree options`;
}

function calculateEffortVsReward(
  currentPath: SubjectPath,
  scenarios: SubjectPath[]
): string {
  const bestScenario = optimalPathFromScenarios(currentPath, scenarios);
  const effortDiff = compareEffortLevels(currentPath.effortLevel, bestScenario.effortLevel);
  return `Best alignment: ${bestScenario.alignmentScore}% with ${bestScenario.effortLevel} effort (${effortDiff})`;
}

export const opportunityCostService = {
  analyzeOpportunityCosts,
  generateWhatIfScenarios,
  compareSubjectCombinations
};

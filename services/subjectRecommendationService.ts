import { StudentProfile, SubjectRecommendation, CurriculumRequirement, CurriculumType } from '../types';
import { UNIVERSITY_DB, Degree, Major } from './universityData';
import { curriculumEffortService } from './curriculumEffortService';

/**
 * Subject Recommendation Service
 * 
 * Provides intelligent subject recommendations based on:
 * - Student's current profile and academic performance
 * - Target degree and major requirements
 * - Curriculum type (NCEA, IB, Cambridge)
 * - Opportunity costs and effort levels
 */

export interface SubjectRecommendationResult {
  recommendations: SubjectRecommendation[];
  currentAlignment: {
    score: number; // 0-100
    missingEssential: string[];
    missingRecommended: string[];
    strengths: string[];
  };
  alternatives: {
    subject: string;
    tradeOff: string;
    effortDifference: string;
    alignmentImpact: number; // How much alignment improves/degrades
  }[];
  effortAnalysis: {
    currentEffort: 'Low' | 'Medium' | 'High' | 'Very High';
    recommendedEffort: 'Low' | 'Medium' | 'High' | 'Very High';
    workloadEstimate: string;
  };
}

/**
 * Get recommended subjects for a student based on their goals
 */
export function recommendSubjects(
  studentProfile: StudentProfile,
  targetDegree?: string,
  targetMajor?: string
): SubjectRecommendationResult {
  const curriculum = studentProfile.curriculum || studentProfile.detectedCurriculum || 'NCEA';
  const currentSubjects = extractCurrentSubjects(studentProfile);
  
  // Find target degree and major requirements
  let degreeRequirements: CurriculumRequirement | null = null;
  let majorRequirements: CurriculumRequirement | null = null;
  let subjectRecommendations: { essential: string[]; recommended: string[]; beneficial: string[] } | null = null;

  if (targetDegree && targetMajor) {
    const { degree, major } = findDegreeAndMajor(targetDegree, targetMajor);
    if (degree && major) {
      degreeRequirements = degree.generalRequirements;
      majorRequirements = major.prerequisites;
      subjectRecommendations = major.subjectRecommendations;
    }
  } else if (targetDegree) {
    const degree = findDegree(targetDegree);
    if (degree) {
      degreeRequirements = degree.generalRequirements;
    }
  }

  // Generate recommendations based on curriculum
  const recommendations = generateRecommendations(
    curriculum,
    currentSubjects,
    degreeRequirements,
    majorRequirements,
    subjectRecommendations,
    studentProfile
  );

  // Calculate current alignment
  const alignment = calculateAlignment(
    currentSubjects,
    subjectRecommendations,
    degreeRequirements,
    majorRequirements,
    curriculum
  );

  // Generate alternatives
  const alternatives = generateAlternatives(
    currentSubjects,
    subjectRecommendations,
    curriculum
  );

  // Calculate effort analysis
  const effortAnalysis = calculateEffortAnalysis(
    curriculum,
    currentSubjects,
    recommendations
  );

  return {
    recommendations,
    currentAlignment: alignment,
    alternatives,
    effortAnalysis
  };
}

/**
 * Analyze opportunity cost of current subject choices
 */
export function analyzeOpportunityCost(
  currentSubjects: string[],
  alternativeSubjects: string[],
  goals: { degree?: string; major?: string }
): {
  currentPath: {
    subjects: string[];
    availableDegrees: string[];
    effortLevel: string;
  };
  alternativePath: {
    subjects: string[];
    availableDegrees: string[];
    effortLevel: string;
    tradeOffs: {
      gain: string[];
      lose: string[];
      effortChange: string;
    };
  };
} {
  const currentDegrees = findAvailableDegrees(currentSubjects, goals);
  const alternativeDegrees = findAvailableDegrees(alternativeSubjects, goals);

  const currentEffort = calculateOverallEffort(currentSubjects);
  const alternativeEffort = calculateOverallEffort(alternativeSubjects);

  const gain = alternativeDegrees.filter(d => !currentDegrees.includes(d));
  const lose = currentDegrees.filter(d => !alternativeDegrees.includes(d));

  return {
    currentPath: {
      subjects: currentSubjects,
      availableDegrees: currentDegrees,
      effortLevel: currentEffort
    },
    alternativePath: {
      subjects: alternativeSubjects,
      availableDegrees: alternativeDegrees,
      effortLevel: alternativeEffort,
      tradeOffs: {
        gain,
        lose,
        effortChange: compareEffortLevels(currentEffort, alternativeEffort)
      }
    }
  };
}

/**
 * Check if student's subjects meet degree/major prerequisites
 */
export function checkPrerequisites(
  studentSubjects: string[],
  degreeRequirements: CurriculumRequirement,
  curriculum: CurriculumType
): {
  meetsRequirements: boolean;
  missingPrerequisites: string[];
  warnings: string[];
  score: number; // 0-100
} {
  const missing: string[] = [];
  const warnings: string[] = [];

  let score = 100;

  if (curriculum === 'NCEA') {
    const required = degreeRequirements.ncea.specificRequirements;
    required.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !studentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        missing.push(req);
        score -= 10;
      }
    });

    // Check approved subjects
    if (degreeRequirements.ncea.approvedSubjects.length > 0) {
      const hasApproved = degreeRequirements.ncea.approvedSubjects.some(
        approved => studentSubjects.some(s => s.toLowerCase().includes(approved.toLowerCase()))
      );
      if (!hasApproved) {
        warnings.push('No approved subjects found');
        score -= 5;
      }
    }
  } else if (curriculum === 'IB') {
    const hlRequired = degreeRequirements.ib.hlRequirements;
    hlRequired.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !studentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        missing.push(req);
        score -= 15; // HL requirements are more critical
      }
    });

    const slRequired = degreeRequirements.ib.slRequirements;
    slRequired.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !studentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        warnings.push(`Missing SL requirement: ${req}`);
        score -= 5;
      }
    });
  } else if (curriculum === 'Cambridge') {
    const aLevelsRequired = degreeRequirements.cambridge.aLevels;
    aLevelsRequired.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !studentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
        missing.push(req);
        score -= 15;
      }
    });
  }

  return {
    meetsRequirements: missing.length === 0 && warnings.length === 0,
    missingPrerequisites: missing,
    warnings,
    score: Math.max(0, score)
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function extractCurrentSubjects(profile: StudentProfile): string[] {
  const subjects: string[] = [];
  
  // Extract from school report if available
  if (profile.schoolReport?.subjects) {
    profile.schoolReport.subjects.forEach(subject => {
      if (subject.subjectName && !subjects.includes(subject.subjectName)) {
        subjects.push(subject.subjectName);
      }
    });
  }

  // Add accelerated subjects
  if (profile.acceleratedSubjects) {
    profile.acceleratedSubjects.forEach(subject => {
      if (!subjects.includes(subject)) {
        subjects.push(subject);
      }
    });
  }

  return subjects;
}

function findDegreeAndMajor(degreeName: string, majorName: string): { degree: Degree | null; major: Major | null } {
  for (const uni of UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      if (degree.name.toLowerCase().includes(degreeName.toLowerCase())) {
        for (const major of degree.majors) {
          if (major.name.toLowerCase().includes(majorName.toLowerCase())) {
            return { degree, major };
          }
        }
      }
    }
  }
  return { degree: null, major: null };
}

function findDegree(degreeName: string): Degree | null {
  for (const uni of UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      if (degree.name.toLowerCase().includes(degreeName.toLowerCase())) {
        return degree;
      }
    }
  }
  return null;
}

function generateRecommendations(
  curriculum: CurriculumType,
  currentSubjects: string[],
  degreeRequirements: CurriculumRequirement | null,
  majorRequirements: CurriculumRequirement | null,
  subjectRecommendations: { essential: string[]; recommended: string[]; beneficial: string[] } | null,
  profile: StudentProfile
): SubjectRecommendation[] {
  const recommendations: SubjectRecommendation[] = [];
  const requirements = majorRequirements || degreeRequirements;

  if (!requirements) {
    // Generic recommendations based on curriculum
    return getGenericRecommendations(curriculum, currentSubjects);
  }

  // Essential subjects
  if (subjectRecommendations) {
    subjectRecommendations.essential.forEach(subject => {
      const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
      recommendations.push({
        subject,
        level: getLevelForCurriculum(curriculum),
        priority: 'Essential',
        reason: hasSubject 
          ? 'You are already taking this essential subject'
          : 'Required for your target degree/major',
        opportunityCost: {
          ifNotTaken: getDegreesUnavailableWithoutSubject(subject),
          effortLevel: 'Medium',
          alternatives: []
        }
      });
    });

    // Recommended subjects
    subjectRecommendations.recommended.forEach(subject => {
      const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
      if (!hasSubject) {
        recommendations.push({
          subject,
          level: getLevelForCurriculum(curriculum),
          priority: 'Highly Recommended',
          reason: 'Strongly recommended for your target degree/major',
          opportunityCost: {
            ifNotTaken: [],
            effortLevel: 'Medium',
            alternatives: []
          }
        });
      }
    });

    // Beneficial subjects
    subjectRecommendations.beneficial.forEach(subject => {
      const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
      if (!hasSubject) {
        recommendations.push({
          subject,
          level: getLevelForCurriculum(curriculum),
          priority: 'Beneficial',
          reason: 'Would be helpful but not required',
          opportunityCost: {
            ifNotTaken: [],
            effortLevel: 'Low',
            alternatives: []
          }
        });
      }
    });
  }

  // Add curriculum-specific requirements
  if (curriculum === 'NCEA') {
    const nceaReqs = requirements.ncea.specificRequirements;
    nceaReqs.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !recommendations.some(r => r.subject.toLowerCase().includes(subject.toLowerCase()))) {
        recommendations.push({
          subject: subject,
          level: 'Level 3',
          priority: 'Essential',
          reason: `Required: ${req}`,
          opportunityCost: {
            ifNotTaken: [],
            effortLevel: 'Medium',
            alternatives: []
          }
        });
      }
    });
  } else if (curriculum === 'IB') {
    const hlReqs = requirements.ib.hlRequirements;
    hlReqs.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !recommendations.some(r => r.subject.toLowerCase().includes(subject.toLowerCase()))) {
        recommendations.push({
          subject: subject,
          level: 'HL',
          priority: 'Essential',
          reason: `Required at Higher Level: ${req}`,
          opportunityCost: {
            ifNotTaken: [],
            effortLevel: 'High',
            alternatives: []
          }
        });
      }
    });
  } else if (curriculum === 'Cambridge') {
    const aLevelReqs = requirements.cambridge.aLevels;
    aLevelReqs.forEach(req => {
      const subject = extractSubjectFromRequirement(req);
      if (subject && !recommendations.some(r => r.subject.toLowerCase().includes(subject.toLowerCase()))) {
        recommendations.push({
          subject: subject,
          level: 'A-Level',
          priority: 'Essential',
          reason: `Required at A-Level: ${req}`,
          opportunityCost: {
            ifNotTaken: [],
            effortLevel: 'High',
            alternatives: []
          }
        });
      }
    });
  }

  return recommendations;
}

function getGenericRecommendations(curriculum: CurriculumType, currentSubjects: string[]): SubjectRecommendation[] {
  const commonSubjects = ['Mathematics', 'English', 'Science'];
  const recommendations: SubjectRecommendation[] = [];

  commonSubjects.forEach(subject => {
    const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
    if (!hasSubject) {
      recommendations.push({
        subject,
        level: getLevelForCurriculum(curriculum),
        priority: 'Highly Recommended',
        reason: 'Commonly required for university entry',
        opportunityCost: {
          ifNotTaken: [],
          effortLevel: 'Medium',
          alternatives: []
        }
      });
    }
  });

  return recommendations;
}

function getLevelForCurriculum(curriculum: CurriculumType): string {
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

function extractSubjectFromRequirement(req: string): string | null {
  // Extract subject name from requirement string
  // e.g., "14 credits Calculus" -> "Calculus"
  const match = req.match(/(?:credits|points|level|hl|sl|a-level|as-level)\s+([a-z]+)/i);
  if (match) {
    return match[1];
  }
  
  // Try to find common subject names
  const subjects = ['Mathematics', 'Calculus', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Economics'];
  for (const subject of subjects) {
    if (req.toLowerCase().includes(subject.toLowerCase())) {
      return subject;
    }
  }
  
  return null;
}

function calculateAlignment(
  currentSubjects: string[],
  subjectRecommendations: { essential: string[]; recommended: string[]; beneficial: string[] } | null,
  degreeRequirements: CurriculumRequirement | null,
  majorRequirements: CurriculumRequirement | null,
  curriculum: CurriculumType
): {
  score: number;
  missingEssential: string[];
  missingRecommended: string[];
  strengths: string[];
} {
  if (!subjectRecommendations) {
    return {
      score: 50, // Neutral score if no recommendations
      missingEssential: [],
      missingRecommended: [],
      strengths: currentSubjects
    };
  }

  const missingEssential: string[] = [];
  const missingRecommended: string[] = [];
  const strengths: string[] = [];

  // Check essential subjects
  subjectRecommendations.essential.forEach(subject => {
    const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
    if (hasSubject) {
      strengths.push(subject);
    } else {
      missingEssential.push(subject);
    }
  });

  // Check recommended subjects
  subjectRecommendations.recommended.forEach(subject => {
    const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
    if (!hasSubject) {
      missingRecommended.push(subject);
    } else {
      strengths.push(subject);
    }
  });

  // Calculate score
  const totalEssential = subjectRecommendations.essential.length;
  const totalRecommended = subjectRecommendations.recommended.length;
  const essentialScore = totalEssential > 0 
    ? ((totalEssential - missingEssential.length) / totalEssential) * 60
    : 0;
  const recommendedScore = totalRecommended > 0
    ? ((totalRecommended - missingRecommended.length) / totalRecommended) * 40
    : 0;

  const score = Math.round(essentialScore + recommendedScore);

  return {
    score,
    missingEssential,
    missingRecommended,
    strengths
  };
}

function generateAlternatives(
  currentSubjects: string[],
  subjectRecommendations: { essential: string[]; recommended: string[]; beneficial: string[] } | null,
  curriculum: CurriculumType
): {
  subject: string;
  tradeOff: string;
  effortDifference: string;
  alignmentImpact: number;
}[] {
  if (!subjectRecommendations) {
    return [];
  }

  const alternatives: {
    subject: string;
    tradeOff: string;
    effortDifference: string;
    alignmentImpact: number;
  }[] = [];

  // Suggest alternatives for missing recommended subjects
  subjectRecommendations.recommended.forEach(subject => {
    const hasSubject = currentSubjects.some(s => s.toLowerCase().includes(subject.toLowerCase()));
    if (!hasSubject) {
      alternatives.push({
        subject,
        tradeOff: `Adding ${subject} would improve your alignment with target degree requirements`,
        effortDifference: 'Medium',
        alignmentImpact: 10
      });
    }
  });

  return alternatives;
}

function calculateEffortAnalysis(
  curriculum: CurriculumType,
  currentSubjects: string[],
  recommendations: SubjectRecommendation[]
): {
  currentEffort: 'Low' | 'Medium' | 'High' | 'Very High';
  recommendedEffort: 'Low' | 'Medium' | 'High' | 'Very High';
  workloadEstimate: string;
} {
  const metrics = curriculumEffortService.compareAll();
  const curriculumMetrics = curriculum === 'NCEA' 
    ? metrics.ncea 
    : curriculum === 'IB' 
    ? metrics.ib 
    : metrics.cambridge;

  const currentEffort = curriculumMetrics.effortLevel as 'Low' | 'Medium' | 'High' | 'Very High';
  
  // If recommendations include many HL/A-Level subjects, effort increases
  const highLevelCount = recommendations.filter(r => 
    r.level.includes('HL') || r.level.includes('A-Level')
  ).length;
  
  let recommendedEffort: 'Low' | 'Medium' | 'High' | 'Very High' = currentEffort;
  if (highLevelCount >= 3) {
    recommendedEffort = 'Very High';
  } else if (highLevelCount >= 2) {
    recommendedEffort = 'High';
  }

  return {
    currentEffort,
    recommendedEffort,
    workloadEstimate: curriculumMetrics.workloadEstimate || '20-25 hours/week'
  };
}

function findAvailableDegrees(
  subjects: string[],
  goals: { degree?: string; major?: string }
): string[] {
  const available: string[] = [];
  
  for (const uni of UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      // Check if subjects meet general requirements
      const meetsGeneral = checkSubjectMatch(subjects, degree.generalRequirements);
      if (meetsGeneral) {
        available.push(`${uni.name} - ${degree.name}`);
      }
    }
  }
  
  return available;
}

function checkSubjectMatch(subjects: string[], requirements: CurriculumRequirement): boolean {
  // Simplified check - in production, this would be more sophisticated
  const requiredSubjects = [
    ...requirements.ncea.specificRequirements,
    ...requirements.ib.hlRequirements,
    ...requirements.cambridge.aLevels
  ];
  
  let matchCount = 0;
  requiredSubjects.forEach(req => {
    const subject = extractSubjectFromRequirement(req);
    if (subject && subjects.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
      matchCount++;
    }
  });
  
  return matchCount >= requiredSubjects.length * 0.5; // At least 50% match
}

function calculateOverallEffort(subjects: string[]): string {
  // Simplified effort calculation
  if (subjects.length >= 6) return 'Very High';
  if (subjects.length >= 5) return 'High';
  if (subjects.length >= 4) return 'Medium';
  return 'Low';
}

function compareEffortLevels(
  current: string,
  alternative: string
): string {
  const levels = ['Low', 'Medium', 'High', 'Very High'];
  const currentIdx = levels.indexOf(current);
  const altIdx = levels.indexOf(alternative);
  
  if (altIdx > currentIdx) {
    return `+${altIdx - currentIdx} level(s) more effort`;
  } else if (altIdx < currentIdx) {
    return `${currentIdx - altIdx} level(s) less effort`;
  }
  return 'Same effort level';
}

function getDegreesUnavailableWithoutSubject(subject: string): string[] {
  const unavailable: string[] = [];
  
  for (const uni of UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      for (const major of degree.majors) {
        const essential = major.subjectRecommendations.essential;
        if (essential.some(s => s.toLowerCase().includes(subject.toLowerCase()))) {
          unavailable.push(`${uni.name} - ${degree.name} - ${major.name}`);
        }
      }
    }
  }
  
  return unavailable.slice(0, 5); // Limit to 5 examples
}

export const subjectRecommendationService = {
  recommendSubjects,
  analyzeOpportunityCost,
  checkPrerequisites
};

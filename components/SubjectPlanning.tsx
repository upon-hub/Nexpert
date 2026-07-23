/**
 * SubjectPlanning.tsx
 * Year-by-year subject planning with prerequisite tracking
 */

import React, { useState } from 'react';
import {
  Calendar,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Target,
  TrendingUp,
  Info
} from 'lucide-react';
import { StudentProfile, CurriculumType } from '../types';
import { subjectRecommendationService } from '../services/subjectRecommendationService';

interface SubjectPlanningProps {
  studentProfile: StudentProfile;
  targetDegree?: string;
  targetMajor?: string;
}

interface YearPlan {
  year: number;
  yearLevel: number;
  subjects: string[];
  prerequisites: {
    met: string[];
    missing: string[];
  };
}

export const SubjectPlanning: React.FC<SubjectPlanningProps> = ({
  studentProfile,
  targetDegree,
  targetMajor
}) => {
  const curriculum = studentProfile.curriculum || studentProfile.detectedCurriculum || 'NCEA';
  const currentYear = studentProfile.currentYearLevel || 11;
  const targetYear = studentProfile.targetYearLevel || 13;

  // Generate year-by-year plan
  const [yearPlans, setYearPlans] = useState<YearPlan[]>(() => {
    return generateYearPlans(studentProfile, currentYear, targetYear, curriculum, targetDegree, targetMajor);
  });

  const recommendations = subjectRecommendationService.recommendSubjects(
    studentProfile,
    targetDegree || studentProfile.degreeTarget,
    targetMajor || studentProfile.majorTarget
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-medium text-gray-900">Subject Planning</h2>
        <p className="text-gray-600 mt-1">
          Plan your subjects year-by-year with prerequisite tracking
        </p>
      </div>

      {/* Year Plans */}
      <div className="space-y-4">
        {yearPlans.map((plan, idx) => (
          <YearPlanCard
            key={idx}
            plan={plan}
            isCurrentYear={plan.yearLevel === currentYear}
            curriculum={curriculum}
            recommendations={recommendations}
          />
        ))}
      </div>

      {/* Prerequisite Chain Visualization */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5" />
          Prerequisite Chain
        </h3>
        <div className="space-y-3">
          {getPrerequisiteChains(curriculum).map((chain, idx) => (
            <div key={idx} className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center gap-2 flex-wrap">
                {chain.map((subject, subjectIdx) => (
                  <React.Fragment key={subjectIdx}>
                    <div className="flex items-center gap-2">
                      <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded text-sm font-medium">
                        {subject}
                      </span>
                      {yearPlans.some(yp => yp.subjects.includes(subject)) && (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                    {subjectIdx < chain.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations Summary */}
      <div className="bg-indigo-50 rounded-lg border border-indigo-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Planning Recommendations</h3>
        <div className="space-y-2">
          {recommendations.recommendations
            .filter(r => r.priority === 'Essential')
            .map((rec, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                <Info className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>{rec.subject}</strong> should be taken in Year {getRecommendedYear(rec.subject, curriculum, currentYear)}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

interface YearPlanCardProps {
  plan: YearPlan;
  isCurrentYear: boolean;
  curriculum: CurriculumType;
  recommendations: any;
}

const YearPlanCard: React.FC<YearPlanCardProps> = ({
  plan,
  isCurrentYear,
  curriculum,
  recommendations
}) => {
  return (
    <div className={`bg-white rounded-lg border-2 ${
      isCurrentYear ? 'border-indigo-500' : 'border-gray-200'
    } p-6`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`rounded-full p-2 ${
            isCurrentYear ? 'bg-indigo-100' : 'bg-gray-100'
          }`}>
            <Calendar className={`w-5 h-5 ${
              isCurrentYear ? 'text-indigo-600' : 'text-gray-600'
            }`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Year {plan.yearLevel} ({plan.year})
            </h3>
            {isCurrentYear && (
              <span className="text-sm text-indigo-600 font-medium">Current Year</span>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600">Subjects</div>
          <div className="text-xl font-medium text-gray-900">{plan.subjects.length}</div>
        </div>
      </div>

      {/* Subjects */}
      <div className="mb-4">
        <div className="flex flex-wrap gap-2">
          {plan.subjects.map((subject, idx) => {
            const rec = recommendations.recommendations.find((r: any) =>
              r.subject.toLowerCase().includes(subject.toLowerCase())
            );
            const isEssential = rec?.priority === 'Essential';
            const isRecommended = rec?.priority === 'Highly Recommended';

            return (
              <span
                key={idx}
                className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${
                  isEssential
                    ? 'bg-red-100 text-red-700'
                    : isRecommended
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {subject}
                {isEssential && <Target className="w-3 h-3" />}
              </span>
            );
          })}
        </div>
      </div>

      {/* Prerequisites */}
      {plan.prerequisites.missing.length > 0 && (
        <div className="bg-red-50 rounded-lg p-3 border border-red-200">
          <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
            <AlertCircle className="w-4 h-4" />
            Missing Prerequisites
          </div>
          <ul className="space-y-1">
            {plan.prerequisites.missing.map((req, idx) => (
              <li key={idx} className="text-sm text-red-700">• {req}</li>
            ))}
          </ul>
        </div>
      )}

      {plan.prerequisites.met.length > 0 && plan.prerequisites.missing.length === 0 && (
        <div className="bg-green-50 rounded-lg p-3 border border-green-200">
          <div className="flex items-center gap-2 text-green-700 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            All prerequisites met
          </div>
        </div>
      )}
    </div>
  );
};

function generateYearPlans(
  profile: StudentProfile,
  currentYear: number,
  targetYear: number,
  curriculum: CurriculumType,
  targetDegree?: string,
  targetMajor?: string
): YearPlan[] {
  const plans: YearPlan[] = [];
  const currentYearCalendar = new Date().getFullYear();

  for (let yearLevel = currentYear; yearLevel <= targetYear; yearLevel++) {
    const year = currentYearCalendar + (yearLevel - currentYear);
    
    // Get subjects for this year level
    const subjects = getSubjectsForYearLevel(yearLevel, curriculum, profile);
    
    // Check prerequisites
    const prerequisites = checkPrerequisitesForYear(subjects, yearLevel, curriculum);

    plans.push({
      year,
      yearLevel,
      subjects,
      prerequisites
    });
  }

  return plans;
}

function getSubjectsForYearLevel(
  yearLevel: number,
  curriculum: CurriculumType,
  profile: StudentProfile
): string[] {
  // Extract from profile if available
  if (profile.schoolReport?.subjects) {
    const yearSubjects = profile.schoolReport.subjects
      .filter(s => {
        if (curriculum === 'NCEA') {
          return s.level === `Level ${yearLevel - 10}`;
        }
        return true; // Simplified for IB/Cambridge
      })
      .map(s => s.subjectName);
    
    if (yearSubjects.length > 0) {
      return yearSubjects;
    }
  }

  // Default subjects by year level
  const defaultSubjects: Record<number, string[]> = {
    11: ['Mathematics', 'English', 'Science', 'Social Studies'],
    12: ['Mathematics', 'English', 'Physics', 'Chemistry'],
    13: ['Mathematics', 'Physics', 'Chemistry', 'Biology']
  };

  return defaultSubjects[yearLevel] || [];
}

function checkPrerequisitesForYear(
  subjects: string[],
  yearLevel: number,
  curriculum: CurriculumType
): {
  met: string[];
  missing: string[];
} {
  const met: string[] = [];
  const missing: string[] = [];

  // Simplified prerequisite checking
  if (yearLevel === 12) {
    if (!subjects.some(s => s.toLowerCase().includes('mathematics'))) {
      missing.push('Mathematics (Year 11)');
    } else {
      met.push('Mathematics');
    }
  }

  if (yearLevel === 13) {
    if (!subjects.some(s => s.toLowerCase().includes('mathematics'))) {
      missing.push('Mathematics (Year 12)');
    } else {
      met.push('Mathematics');
    }
  }

  return { met, missing };
}

function getPrerequisiteChains(curriculum: CurriculumType): string[][] {
  return [
    ['Mathematics Level 1', 'Mathematics Level 2', 'Mathematics Level 3'],
    ['Physics Level 1', 'Physics Level 2', 'Physics Level 3'],
    ['Chemistry Level 1', 'Chemistry Level 2', 'Chemistry Level 3']
  ];
}

function getRecommendedYear(subject: string, curriculum: CurriculumType, currentYear: number): number {
  // Simplified logic - in production would be more sophisticated
  if (subject.toLowerCase().includes('mathematics') || 
      subject.toLowerCase().includes('calculus')) {
    return Math.max(currentYear, 11);
  }
  if (subject.toLowerCase().includes('physics') || 
      subject.toLowerCase().includes('chemistry')) {
    return Math.max(currentYear, 12);
  }
  return currentYear;
}

/**
 * SubjectSelectionWizard.tsx
 * Step-by-step subject selection with real-time prerequisite checking
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Target,
  Info,
  XCircle,
  Check
} from 'lucide-react';
import { StudentProfile, CurriculumType } from '../types';
import { subjectRecommendationService } from '../services/subjectRecommendationService';
import { opportunityCostService } from '../services/opportunityCostService';

interface SubjectSelectionWizardProps {
  studentProfile: StudentProfile;
  targetDegree?: string;
  targetMajor?: string;
  onComplete?: (subjects: string[]) => void;
  onCancel?: () => void;
}

export const SubjectSelectionWizard: React.FC<SubjectSelectionWizardProps> = ({
  studentProfile,
  targetDegree,
  targetMajor,
  onComplete,
  onCancel
}) => {
  const curriculum = studentProfile.curriculum || studentProfile.detectedCurriculum || 'NCEA';
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  // Get recommendations
  const recommendations = subjectRecommendationService.recommendSubjects(
    studentProfile,
    targetDegree || studentProfile.degreeTarget,
    targetMajor || studentProfile.majorTarget
  );

  // Common subjects by curriculum
  const availableSubjects = getAvailableSubjects(curriculum);
  const requiredSubjects = recommendations.recommendations.filter(r => r.priority === 'Essential');

  // Check prerequisites
  const prerequisiteCheck = subjectRecommendationService.checkPrerequisites(
    selectedSubjects,
    recommendations.recommendations[0]?.opportunityCost || {} as any,
    curriculum
  );

  const handleSubjectToggle = (subject: string) => {
    if (selectedSubjects.includes(subject)) {
      setSelectedSubjects(selectedSubjects.filter(s => s !== subject));
    } else {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
  };

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete?.(selectedSubjects);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      onCancel?.();
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg border border-gray-200 p-6">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            Step {currentStep + 1} of 3
          </span>
          <span className="text-sm text-gray-500">
            {selectedSubjects.length} subject(s) selected
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentStep + 1) / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      {currentStep === 0 && (
        <EssentialSubjectsStep
          requiredSubjects={requiredSubjects}
          selectedSubjects={selectedSubjects}
          onToggle={handleSubjectToggle}
          curriculum={curriculum}
        />
      )}

      {currentStep === 1 && (
        <RecommendedSubjectsStep
          recommendations={recommendations.recommendations.filter(r => r.priority === 'Highly Recommended')}
          selectedSubjects={selectedSubjects}
          onToggle={handleSubjectToggle}
          curriculum={curriculum}
        />
      )}

      {currentStep === 2 && (
        <ReviewStep
          selectedSubjects={selectedSubjects}
          recommendations={recommendations}
          prerequisiteCheck={prerequisiteCheck}
          curriculum={curriculum}
        />
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {currentStep === 0 ? 'Cancel' : 'Back'}
        </button>
        <button
          onClick={handleNext}
          disabled={selectedSubjects.length === 0}
          className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {currentStep === 2 ? 'Complete' : 'Next'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

interface EssentialSubjectsStepProps {
  requiredSubjects: any[];
  selectedSubjects: string[];
  onToggle: (subject: string) => void;
  curriculum: CurriculumType;
}

const EssentialSubjectsStep: React.FC<EssentialSubjectsStepProps> = ({
  requiredSubjects,
  selectedSubjects,
  onToggle,
  curriculum
}) => {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-[#0f172a] mb-2">Essential Subjects</h2>
      <p className="text-gray-600 mb-6">
        Select all essential subjects required for your target degree/major
      </p>

      <div className="space-y-3">
        {requiredSubjects.map((rec, idx) => {
          const isSelected = selectedSubjects.some(s => s.toLowerCase().includes(rec.subject.toLowerCase()));
          return (
            <div
              key={idx}
              onClick={() => onToggle(rec.subject)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isSelected ? (
                    <CheckCircle2 className="w-5 h-5 text-red-600" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
                  )}
                  <div>
                    <div className="font-semibold text-gray-900">{rec.subject}</div>
                    <div className="text-sm text-gray-600">{rec.reason}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                    Essential
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {requiredSubjects.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          <Info className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No essential subjects identified for your goals.</p>
          <p className="text-sm mt-2">You can proceed to recommended subjects.</p>
        </div>
      )}
    </div>
  );
};

interface RecommendedSubjectsStepProps {
  recommendations: any[];
  selectedSubjects: string[];
  onToggle: (subject: string) => void;
  curriculum: CurriculumType;
}

const RecommendedSubjectsStep: React.FC<RecommendedSubjectsStepProps> = ({
  recommendations,
  selectedSubjects,
  onToggle,
  curriculum
}) => {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-[#0f172a] mb-2">Recommended Subjects</h2>
      <p className="text-gray-600 mb-6">
        Select additional subjects that are highly recommended for your goals
      </p>

      <div className="space-y-3">
        {recommendations.map((rec, idx) => {
          const isSelected = selectedSubjects.some(s => s.toLowerCase().includes(rec.subject.toLowerCase()));
          return (
            <div
              key={idx}
              onClick={() => onToggle(rec.subject)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'border-amber-500 bg-amber-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isSelected ? (
                    <CheckCircle2 className="w-5 h-5 text-amber-600" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
                  )}
                  <div>
                    <div className="font-semibold text-gray-900">{rec.subject}</div>
                    <div className="text-sm text-gray-600">{rec.reason}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
                    Recommended
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {recommendations.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          <Info className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No additional recommended subjects.</p>
        </div>
      )}
    </div>
  );
};

interface ReviewStepProps {
  selectedSubjects: string[];
  recommendations: any;
  prerequisiteCheck: any;
  curriculum: CurriculumType;
}

const ReviewStep: React.FC<ReviewStepProps> = ({
  selectedSubjects,
  recommendations,
  prerequisiteCheck,
  curriculum
}) => {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-[#0f172a] mb-2">Review Your Selection</h2>
      <p className="text-gray-600 mb-6">
        Review your selected subjects and check prerequisite fulfillment
      </p>

      {/* Selected Subjects */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Selected Subjects ({selectedSubjects.length})</h3>
        <div className="flex flex-wrap gap-2">
          {selectedSubjects.map((subject, idx) => (
            <span
              key={idx}
              className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              {subject}
            </span>
          ))}
        </div>
      </div>

      {/* Prerequisite Check */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Target className="w-5 h-5" />
          Prerequisite Check
        </h3>
        {prerequisiteCheck.meetsRequirements ? (
          <div className="flex items-center gap-2 text-green-700">
            <CheckCircle2 className="w-5 h-5" />
            <span>All prerequisites met!</span>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-red-700 mb-2">
              <AlertCircle className="w-5 h-5" />
              <span>Missing prerequisites</span>
            </div>
            <ul className="space-y-1 ml-7">
              {prerequisiteCheck.missingPrerequisites.map((req: string, idx: number) => (
                <li key={idx} className="text-sm text-gray-700">• {req}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Alignment Score */}
      <div className="bg-indigo-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Alignment Score</h3>
        <div className="flex items-center gap-4">
          <div className="text-xl font-medium text-indigo-600">
            {recommendations.currentAlignment.score}%
          </div>
          <div className="flex-1 bg-gray-200 rounded-full h-3">
            <div
              className="bg-indigo-600 h-3 rounded-full"
              style={{ width: `${recommendations.currentAlignment.score}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

function getAvailableSubjects(curriculum: CurriculumType): string[] {
  const commonSubjects = {
    NCEA: [
      'Mathematics', 'Calculus', 'Statistics', 'English', 'Physics', 'Chemistry',
      'Biology', 'History', 'Geography', 'Economics', 'Classical Studies',
      'Art', 'Design', 'Digital Technologies', 'Computer Science'
    ],
    IB: [
      'Mathematics HL', 'Mathematics SL', 'English HL', 'English SL',
      'Physics HL', 'Physics SL', 'Chemistry HL', 'Chemistry SL',
      'Biology HL', 'Biology SL', 'History HL', 'History SL',
      'Economics HL', 'Economics SL'
    ],
    Cambridge: [
      'Mathematics A-Level', 'Mathematics AS-Level', 'English A-Level',
      'Physics A-Level', 'Chemistry A-Level', 'Biology A-Level',
      'History A-Level', 'Economics A-Level'
    ]
  };

  return commonSubjects[curriculum] || commonSubjects.NCEA;
}

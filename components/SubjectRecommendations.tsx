/**
 * SubjectRecommendations.tsx
 * Displays recommended subjects with opportunity cost analysis
 */

import React from 'react';
import {
  BookOpen,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Target,
  Info,
  ArrowRight,
  XCircle
} from 'lucide-react';
import { StudentProfile } from '../types';
import { subjectRecommendationService, SubjectRecommendationResult } from '../services/subjectRecommendationService';

interface SubjectRecommendationsProps {
  studentProfile: StudentProfile;
  targetDegree?: string;
  targetMajor?: string;
}

export const SubjectRecommendations: React.FC<SubjectRecommendationsProps> = ({
  studentProfile,
  targetDegree,
  targetMajor
}) => {
  const result = subjectRecommendationService.recommendSubjects(
    studentProfile,
    targetDegree || studentProfile.degreeTarget,
    targetMajor || studentProfile.majorTarget
  );

  const { recommendations, currentAlignment, alternatives, effortAnalysis } = result;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-medium text-gray-900">Subject Recommendations</h2>
        <p className="text-gray-600 mt-1">
          Based on your goals: {targetDegree || studentProfile.degreeTarget || 'Not specified'}
          {targetMajor || studentProfile.majorTarget ? ` - ${targetMajor || studentProfile.majorTarget}` : ''}
        </p>
      </div>

      {/* Current Alignment Score */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Current Alignment</h3>
            <div className="flex items-center gap-4">
              <div className="text-lg font-medium text-indigo-600">{currentAlignment.score}%</div>
              <div className="w-48 bg-gray-200 rounded-full h-3">
                <div
                  className="bg-indigo-600 h-3 rounded-full transition-all"
                  style={{ width: `${currentAlignment.score}%` }}
                />
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600 mb-1">Effort Level</div>
            <div className="text-lg font-semibold text-gray-900">{effortAnalysis.currentEffort}</div>
            <div className="text-xs text-gray-500 mt-1">{effortAnalysis.workloadEstimate}</div>
          </div>
        </div>

        {/* Alignment Details */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          {currentAlignment.strengths.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-green-200">
              <div className="text-xs text-gray-500 mb-1">Strengths</div>
              <div className="text-sm font-medium text-green-700">
                {currentAlignment.strengths.length} subject(s) aligned
              </div>
            </div>
          )}
          {currentAlignment.missingEssential.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-red-200">
              <div className="text-xs text-gray-500 mb-1">Missing Essential</div>
              <div className="text-sm font-medium text-red-700">
                {currentAlignment.missingEssential.length} subject(s)
              </div>
            </div>
          )}
          {currentAlignment.missingRecommended.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-amber-200">
              <div className="text-xs text-gray-500 mb-1">Missing Recommended</div>
              <div className="text-sm font-medium text-amber-700">
                {currentAlignment.missingRecommended.length} subject(s)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations by Priority */}
      <div className="space-y-4">
        {recommendations
          .filter(r => r.priority === 'Essential')
          .map((rec, idx) => (
            <RecommendationCard key={`essential-${idx}`} recommendation={rec} priority="Essential" />
          ))}
        {recommendations
          .filter(r => r.priority === 'Highly Recommended')
          .map((rec, idx) => (
            <RecommendationCard key={`recommended-${idx}`} recommendation={rec} priority="Recommended" />
          ))}
        {recommendations
          .filter(r => r.priority === 'Beneficial')
          .map((rec, idx) => (
            <RecommendationCard key={`beneficial-${idx}`} recommendation={rec} priority="Beneficial" />
          ))}
      </div>

      {/* Alternatives */}
      {alternatives.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-600" />
            Alternative Options
          </h3>
          <div className="space-y-3">
            {alternatives.map((alt, idx) => (
              <div key={idx} className="bg-white rounded-lg p-4 border border-amber-200">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{alt.subject}</div>
                    <div className="text-sm text-gray-600 mt-1">{alt.tradeOff}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-green-600">
                      +{alt.alignmentImpact}% alignment
                    </div>
                    <div className="text-xs text-gray-500">{alt.effortDifference}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Effort Analysis */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Effort Analysis</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-gray-600 mb-1">Current Effort</div>
            <div className="text-xl font-semibold text-gray-900">{effortAnalysis.currentEffort}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-1">Recommended Effort</div>
            <div className="text-xl font-semibold text-gray-900">{effortAnalysis.recommendedEffort}</div>
          </div>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <Info className="w-4 h-4 inline mr-1" />
          Estimated workload: {effortAnalysis.workloadEstimate}
        </div>
      </div>
    </div>
  );
};

interface RecommendationCardProps {
  recommendation: import('../services/subjectRecommendationService').SubjectRecommendation;
  priority: 'Essential' | 'Recommended' | 'Beneficial';
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation, priority }) => {
  const priorityColors = {
    Essential: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      icon: AlertCircle,
      badge: 'bg-red-100 text-red-700'
    },
    Recommended: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: Target,
      badge: 'bg-amber-100 text-amber-700'
    },
    Beneficial: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      icon: Info,
      badge: 'bg-blue-100 text-blue-700'
    }
  };

  const colors = priorityColors[priority];
  const Icon = colors.icon;

  return (
    <div className={`${colors.bg} rounded-lg border ${colors.border} p-5`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Icon className={`w-5 h-5 ${colors.text}`} />
            <span className={`text-sm font-semibold px-2 py-1 rounded ${colors.badge}`}>
              {priority}
            </span>
            <span className="text-lg font-medium text-gray-900">{recommendation.subject}</span>
            <span className="text-sm text-gray-500">({recommendation.level})</span>
          </div>
          <p className="text-sm text-gray-700 mb-3">{recommendation.reason}</p>

          {/* Opportunity Cost */}
          {recommendation.opportunityCost.ifNotTaken.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-xs font-medium text-gray-600 mb-2">If not taken:</div>
              <ul className="space-y-1">
                {recommendation.opportunityCost.ifNotTaken.slice(0, 3).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-600">
                    <XCircle className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Alternatives */}
          {recommendation.alternatives && recommendation.alternatives.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-medium text-gray-600 mb-2">Alternatives:</div>
              <div className="space-y-2">
                {recommendation.alternatives.map((alt, idx) => (
                  <div key={idx} className="bg-white rounded-lg p-2 border border-gray-200">
                    <div className="flex items-center gap-2">
                      <ArrowRight className="w-3 h-3 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{alt.subject}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1 ml-5">{alt.tradeOff}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

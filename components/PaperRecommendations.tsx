/**
 * PaperRecommendations.tsx
 * Shows paper-level recommendations and alternatives
 */

import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Info,
  Target
} from 'lucide-react';
import { StudentProfile } from '../types';
import { paperAnalysisService, PaperAnalysisResult } from '../services/paperAnalysisService';

interface PaperRecommendationsProps {
  studentProfile: StudentProfile;
}

export const PaperRecommendations: React.FC<PaperRecommendationsProps> = ({ studentProfile }) => {
  const result = paperAnalysisService.analyzePapers(studentProfile);
  const { papers, overallAlignment, recommendations, opportunityCostSummary } = result;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-medium text-gray-900">Paper-Level Analysis</h2>
        <p className="text-gray-600 mt-1">
          Detailed analysis of each paper/subject you're taking
        </p>
      </div>

      {/* Overall Alignment */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Overall Alignment</h3>
            <div className="flex items-center gap-4">
              <div className="text-lg font-medium text-indigo-600">{overallAlignment}%</div>
              <div className="w-48 bg-gray-200 rounded-full h-3">
                <div
                  className="bg-indigo-600 h-3 rounded-full transition-all"
                  style={{ width: `${overallAlignment}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Paper Analysis Cards */}
      <div className="space-y-4">
        {papers.map((paper, idx) => (
          <PaperCard key={idx} paper={paper} />
        ))}
      </div>

      {/* Recommendations Summary */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendations Summary</h3>
        
        {recommendations.keep.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
              <CheckCircle2 className="w-5 h-5" />
              Keep ({recommendations.keep.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {recommendations.keep.map((paper, idx) => (
                <span key={idx} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">
                  {paper}
                </span>
              ))}
            </div>
          </div>
        )}

        {recommendations.replace.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 text-amber-700 font-medium mb-2">
              <ArrowRight className="w-5 h-5" />
              Replace ({recommendations.replace.length})
            </div>
            <div className="space-y-2">
              {recommendations.replace.map((rec, idx) => (
                <div key={idx} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{rec.from}</span>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{rec.to}</span>
                  </div>
                  <div className="text-sm text-gray-600 mt-1">{rec.reason}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {recommendations.upgrade.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 text-blue-700 font-medium mb-2">
              <TrendingUp className="w-5 h-5" />
              Upgrade ({recommendations.upgrade.length})
            </div>
            <div className="space-y-2">
              {recommendations.upgrade.map((upgrade, idx) => (
                <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="font-medium text-gray-900">{upgrade.paper}</div>
                  <div className="text-sm text-gray-600 mt-1">{upgrade.reason}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {recommendations.drop.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
              <XCircle className="w-5 h-5" />
              Consider Dropping ({recommendations.drop.length})
            </div>
            <div className="space-y-2">
              {recommendations.drop.map((drop, idx) => (
                <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="font-medium text-gray-900">{drop.paper}</div>
                  <div className="text-sm text-gray-600 mt-1">{drop.reason}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Opportunity Cost Summary */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Opportunity Cost Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-gray-600 mb-2">Current Path</div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="text-lg font-medium text-gray-900">
                {opportunityCostSummary.currentPath.availableDegrees}
              </div>
              <div className="text-sm text-gray-600 mt-1">degree options</div>
              <div className="text-xs text-gray-500 mt-2">
                Effort: {opportunityCostSummary.currentPath.effortLevel}
              </div>
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-2">Optimal Path</div>
            <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
              <div className="text-lg font-medium text-indigo-600">
                {opportunityCostSummary.optimalPath.availableDegrees}
              </div>
              <div className="text-sm text-indigo-600 mt-1">degree options</div>
              <div className="text-xs text-indigo-500 mt-2">
                Effort: {opportunityCostSummary.optimalPath.effortLevel}
              </div>
            </div>
          </div>
        </div>
        {opportunityCostSummary.optimalPath.improvements.length > 0 && (
          <div className="mt-4">
            <div className="text-sm font-medium text-gray-700 mb-2">Improvements:</div>
            <ul className="space-y-1">
              {opportunityCostSummary.optimalPath.improvements.map((improvement, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

interface PaperCardProps {
  paper: import('../services/paperAnalysisService').PaperAnalysis;
}

const PaperCard: React.FC<PaperCardProps> = ({ paper }) => {
  const recommendationColors = {
    Keep: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: CheckCircle2 },
    Replace: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: ArrowRight },
    Upgrade: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: TrendingUp },
    Drop: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: XCircle }
  };

  const colors = recommendationColors[paper.recommendation];
  const Icon = colors.icon;

  return (
    <div className={`${colors.bg} rounded-lg border ${colors.border} p-5`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Icon className={`w-5 h-5 ${colors.text}`} />
            <span className="text-lg font-medium text-gray-900">{paper.paperName}</span>
            <span className="text-sm text-gray-500">({paper.level})</span>
            {paper.currentGrade && (
              <span className="text-sm font-medium text-gray-700">Grade: {paper.currentGrade}</span>
            )}
          </div>

          {/* Alignment Score */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm text-gray-600">Alignment:</span>
            <div className="flex items-center gap-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    paper.alignmentScore >= 80 ? 'bg-green-500' :
                    paper.alignmentScore >= 60 ? 'bg-amber-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${paper.alignmentScore}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-900">{paper.alignmentScore}%</span>
            </div>
          </div>

          {/* Alignment Status */}
          <div className="flex flex-wrap gap-2 mb-3">
            {paper.alignmentWithGoals.essential && (
              <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                Essential
              </span>
            )}
            {paper.alignmentWithGoals.recommended && (
              <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
                Recommended
              </span>
            )}
            {paper.alignmentWithGoals.beneficial && (
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                Beneficial
              </span>
            )}
            {paper.alignmentWithGoals.notRelevant && (
              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                Not Relevant
              </span>
            )}
          </div>

          <p className="text-sm text-gray-700 mb-3">{paper.reasoning}</p>

          {/* Opportunity Cost */}
          {paper.opportunityCost.ifDropped.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-gray-200 mb-3">
              <div className="text-xs font-medium text-gray-600 mb-2">If dropped:</div>
              <ul className="space-y-1">
                {paper.opportunityCost.ifDropped.slice(0, 3).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-600">
                    <XCircle className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Alternatives */}
          {paper.alternatives.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <div className="text-xs font-medium text-gray-600 mb-2">Alternatives:</div>
              <div className="space-y-2">
                {paper.alternatives.map((alt, idx) => (
                  <div key={idx} className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-700">{alt.paper} ({alt.level})</div>
                      <div className="text-xs text-gray-500 mt-1">{alt.tradeOff}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-semibold ${
                        alt.alignmentImpact > 0 ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        {alt.alignmentImpact > 0 ? '+' : ''}{alt.alignmentImpact}%
                      </div>
                      <div className="text-xs text-gray-500">{alt.effortChange}</div>
                    </div>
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

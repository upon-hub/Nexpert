/**
 * OpportunityCostAnalysis.tsx
 * Visualizes current path vs alternatives with degree availability
 */

import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Target,
  BarChart3,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { StudentProfile } from '../types';
import { opportunityCostService, OpportunityCostResult } from '../services/opportunityCostService';

interface OpportunityCostAnalysisProps {
  studentProfile: StudentProfile;
  targetDegree?: string;
  targetMajor?: string;
}

export const OpportunityCostAnalysis: React.FC<OpportunityCostAnalysisProps> = ({
  studentProfile,
  targetDegree,
  targetMajor
}) => {
  const result = opportunityCostService.analyzeOpportunityCosts(
    studentProfile,
    targetDegree || studentProfile.degreeTarget,
    targetMajor || studentProfile.majorTarget
  );

  const { currentPath, alternativePaths, optimalPath } = result;
  const [expandedPath, setExpandedPath] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-medium text-gray-900">Opportunity Cost Analysis</h2>
        <p className="text-gray-600 mt-1">
          See how different subject combinations affect your degree options
        </p>
      </div>

      {/* Current Path */}
      <div className="bg-white rounded-lg border-2 border-indigo-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Current Path</h3>
            <p className="text-sm text-gray-600 mt-1">
              {currentPath.subjects.length} subject(s)
            </p>
          </div>
          <div className="text-right">
            <div className="text-xl font-medium text-indigo-600">
              {currentPath.availableDegrees.length}
            </div>
            <div className="text-sm text-gray-600">degree options</div>
          </div>
        </div>

        {/* Subjects */}
        <div className="flex flex-wrap gap-2 mb-4">
          {currentPath.subjects.map((subject, idx) => (
            <span
              key={idx}
              className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium"
            >
              {subject}
            </span>
          ))}
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-600 mb-1">Alignment Score</div>
            <div className="text-xl font-semibold text-gray-900">{currentPath.alignmentScore}%</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-600 mb-1">Effort Level</div>
            <div className="text-xl font-semibold text-gray-900">{currentPath.effortLevel}</div>
          </div>
        </div>
      </div>

      {/* Alternative Paths */}
      {alternativePaths.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Alternative Paths</h3>
          {alternativePaths.map((altPath, idx) => (
            <AlternativePathCard
              key={idx}
              path={altPath}
              currentPath={currentPath}
              isExpanded={expandedPath === idx}
              onToggle={() => setExpandedPath(expandedPath === idx ? null : idx)}
            />
          ))}
        </div>
      )}

      {/* Optimal Path Recommendation */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200 p-6">
        <div className="flex items-start gap-4">
          <div className="bg-green-500 rounded-full p-3">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Optimal Path Recommendation</h3>
            <p className="text-sm text-gray-700 mb-4">{optimalPath.reasoning}</p>
            
            {/* Optimal Subjects */}
            <div className="flex flex-wrap gap-2 mb-4">
              {optimalPath.subjects.map((subject, idx) => (
                <span
                  key={idx}
                  className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium"
                >
                  {subject}
                </span>
              ))}
            </div>

            <div className="bg-white rounded-lg p-3 border border-green-200">
              <div className="text-sm text-gray-600">{optimalPath.effortVsReward}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Degree Availability Matrix */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Degree Availability Comparison
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-900">Current Path</span>
            <span className="text-lg font-medium text-indigo-600">
              {currentPath.availableDegrees.length} degrees
            </span>
          </div>
          {alternativePaths.map((altPath, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Alternative {idx + 1}</span>
              <div className="flex items-center gap-3">
                {altPath.tradeOffs.alignmentChange > 0 ? (
                  <TrendingUp className="w-5 h-5 text-green-500" />
                ) : altPath.tradeOffs.alignmentChange < 0 ? (
                  <TrendingDown className="w-5 h-5 text-red-500" />
                ) : null}
                <span className="text-lg font-medium text-gray-900">
                  {altPath.path.availableDegrees.length} degrees
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface AlternativePathCardProps {
  path: OpportunityCostResult['alternativePaths'][0];
  currentPath: OpportunityCostResult['currentPath'];
  isExpanded: boolean;
  onToggle: () => void;
}

const AlternativePathCard: React.FC<AlternativePathCardProps> = ({
  path,
  currentPath,
  isExpanded,
  onToggle
}) => {
  const hasGains = path.tradeOffs.gain.length > 0;
  const hasLosses = path.tradeOffs.lose.length > 0;
  const isBetter = path.path.alignmentScore > currentPath.alignmentScore &&
                  path.path.availableDegrees.length >= currentPath.availableDegrees.length;

  return (
    <div className={`bg-white rounded-lg border-2 ${
      isBetter ? 'border-green-200' : 'border-gray-200'
    } p-5`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div className={`rounded-full p-2 ${
              isBetter ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              {isBetter ? (
                <TrendingUp className={`w-5 h-5 ${isBetter ? 'text-green-600' : 'text-gray-600'}`} />
              ) : (
                <BarChart3 className="w-5 h-5 text-gray-600" />
              )}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Alternative Path</h4>
              <p className="text-sm text-gray-600">
                {path.path.availableDegrees.length} degree options • {path.path.effortLevel} effort
              </p>
            </div>
          </div>

          {/* Subjects */}
          <div className="flex flex-wrap gap-2 mb-3">
            {path.path.subjects.map((subject, idx) => (
              <span
                key={idx}
                className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
              >
                {subject}
              </span>
            ))}
          </div>

          {/* Trade-offs */}
          {isExpanded && (
            <div className="space-y-3 mt-4 pt-4 border-t border-gray-200">
              {hasGains && (
                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                  <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Opens ({path.tradeOffs.gain.length})
                  </div>
                  <ul className="space-y-1">
                    {path.tradeOffs.gain.slice(0, 5).map((item, idx) => (
                      <li key={idx} className="text-sm text-green-700 flex items-start gap-2">
                        <span className="text-green-500">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {hasLosses && (
                <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                  <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
                    <XCircle className="w-4 h-4" />
                    Closes ({path.tradeOffs.lose.length})
                  </div>
                  <ul className="space-y-1">
                    {path.tradeOffs.lose.slice(0, 5).map((item, idx) => (
                      <li key={idx} className="text-sm text-red-700 flex items-start gap-2">
                        <span className="text-red-500">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <div className="text-sm text-blue-700">
                  <Info className="w-4 h-4 inline mr-1" />
                  {path.recommendation}
                </div>
              </div>
            </div>
          )}

          {/* Recommendation */}
          <div className="mt-3 text-sm text-gray-600">
            {path.recommendation}
          </div>
        </div>

        <button
          onClick={onToggle}
          className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* Alignment Change */}
      {path.tradeOffs.alignmentChange !== 0 && (
        <div className={`mt-3 pt-3 border-t border-gray-200 flex items-center gap-2 ${
          path.tradeOffs.alignmentChange > 0 ? 'text-green-600' : 'text-red-600'
        }`}>
          {path.tradeOffs.alignmentChange > 0 ? (
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingDown className="w-4 h-4" />
          )}
          <span className="text-sm font-medium">
            Alignment {path.tradeOffs.alignmentChange > 0 ? '+' : ''}{path.tradeOffs.alignmentChange}%
          </span>
          <span className="text-xs text-gray-500">({path.tradeOffs.effortChange})</span>
        </div>
      )}
    </div>
  );
};

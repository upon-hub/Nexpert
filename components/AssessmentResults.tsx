/**
 * AssessmentResults.tsx
 * Display assessment results and recommendations
 * Can be used standalone or integrated into other views
 */

import React from 'react';
import {
  CheckCircle2,
  Target,
  GraduationCap,
  Briefcase,
  Sparkles,
  TrendingUp,
  Award,
  ArrowRight,
  Info
} from 'lucide-react';
import { AssessmentProfile } from '../types';

interface AssessmentResultsProps {
  assessmentProfile: AssessmentProfile;
  onContinue?: () => void;
  showActions?: boolean;
}

export const AssessmentResults: React.FC<AssessmentResultsProps> = ({
  assessmentProfile,
  onContinue,
  showActions = true
}) => {
  const { riasec, tahatu, aiRecommendations } = assessmentProfile;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-center">
        <div className="w-11 h-11 bg-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-lg font-serif font-semibold text-indigo-950 mb-4">
          Assessment Complete!
        </h2>
        <p className="text-slate-500 text-lg">
          We've analyzed your strategic profile. Here are your personalized recommendations.
        </p>
      </div>

      {/* RIASEC Results */}
      {riasec && (
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
              <Target className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-indigo-950">RIASEC Profile</h3>
              <p className="text-sm text-slate-500">Your Holland Code personality assessment</p>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-lg font-semibold text-indigo-600">Your Holland Code:</span>
              <span className="text-xl font-semibold text-indigo-950">{riasec.topThree}</span>
            </div>

            {/* Top 3 Codes */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {riasec.topThree.split('').map((code, idx) => {
                const codeNames: Record<string, string> = {
                  'R': 'Realistic',
                  'I': 'Investigative',
                  'A': 'Artistic',
                  'S': 'Social',
                  'E': 'Enterprising',
                  'C': 'Conventional'
                };
                const score = riasec.scores[code as keyof typeof riasec.scores];
                return (
                  <div key={idx} className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                    <div className="text-lg font-semibold text-indigo-950 mb-1">{code}</div>
                    <div className="text-sm font-semibold text-indigo-700 mb-2">
                      {codeNames[code]}
                    </div>
                    <div className="text-xs text-slate-500">Score: {score}</div>
                  </div>
                );
              })}
            </div>

            {/* All Scores */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
                Complete Profile Scores
              </div>
              {Object.entries(riasec.scores)
                .sort(([, a], [, b]) => b - a)
                .map(([code, score]) => {
                  const codeNames: Record<string, string> = {
                    'R': 'Realistic',
                    'I': 'Investigative',
                    'A': 'Artistic',
                    'S': 'Social',
                    'E': 'Enterprising',
                    'C': 'Conventional'
                  };
                  const maxScore = Math.max(...Object.values(riasec.scores));
                  const percentage = (score / maxScore) * 100;
                  return (
                    <div key={code} className="flex items-center gap-4">
                      <div className="w-8 text-sm font-medium text-indigo-950">{code}</div>
                      <div className="flex-1 bg-slate-100 rounded-full h-2">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="w-12 text-xs text-slate-600 font-semibold text-right">
                        {score}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Tahatū Results */}
      {tahatu && (
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-indigo-950">Tahatū Interests</h3>
              <p className="text-sm text-slate-500">Your career pathway alignment</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
              Top Interest Areas
            </div>
            <div className="flex flex-wrap gap-2">
              {tahatu.topInterests.map((interest, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold border border-emerald-200"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
              Career Pathways
            </div>
            <div className="flex flex-wrap gap-2">
              {tahatu.careerPathways.map((pathway, idx) => (
                <span
                  key={idx}
                  className="px-4 py-2 bg-slate-50 text-slate-700 rounded-full text-sm font-medium border border-slate-200"
                >
                  {pathway}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AI Recommendations */}
      {aiRecommendations && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 border-2 border-indigo-200 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-indigo-950">AI-Powered Recommendations</h3>
              <p className="text-sm text-slate-600">Personalized suggestions based on your assessment</p>
            </div>
          </div>

          {/* Reasoning */}
          {aiRecommendations.reasoning && (
            <div className="bg-white p-6 rounded-2xl border border-indigo-100 mb-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-medium text-indigo-950 mb-2">Strategic Analysis</div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {aiRecommendations.reasoning}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Suggested Universities */}
          {aiRecommendations.suggestedUniversities.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                <h4 className="font-medium text-indigo-950 text-lg">Suggested Universities</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {aiRecommendations.suggestedUniversities.map((uni, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-4 rounded-xl border border-indigo-100 flex items-center gap-3 hover:border-indigo-300 transition-colors"
                  >
                    <Award className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                    <span className="font-semibold text-indigo-950">{uni}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggested Majors */}
          {aiRecommendations.suggestedMajors.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-indigo-600" />
                <h4 className="font-medium text-indigo-950 text-lg">Suggested Majors</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {aiRecommendations.suggestedMajors.slice(0, 8).map((major, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold"
                  >
                    {major}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Career Matches */}
          {aiRecommendations.careerMatches.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <h4 className="font-medium text-indigo-950 text-lg">Career Matches</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {aiRecommendations.careerMatches.slice(0, 10).map((career, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-white text-slate-700 rounded-lg text-xs font-medium border border-slate-200"
                  >
                    {career}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Button */}
      {showActions && onContinue && (
        <div className="flex justify-center">
          <button
            onClick={onContinue}
            className="px-6 py-5 bg-indigo-600 text-white rounded-xl font-medium text-lg shadow-sm hover:scale-105 transition-all flex items-center gap-3"
          >
            Continue to Profile Setup
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AssessmentResults;

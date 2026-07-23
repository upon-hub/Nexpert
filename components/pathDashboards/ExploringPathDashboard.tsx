import React, { useState } from 'react';
import { StudentProfile, AIResponse } from '../../types';
import { Sparkles, GraduationCap, Zap, Target, BookOpen, Code, TrendingUp, Info, Award } from 'lucide-react';
import { getPathOptions, recommendPath } from '../../services/pathService';
import TraditionalPathDashboard from './TraditionalPathDashboard';
import EmergingPathDashboard from './EmergingPathDashboard';
import HybridPathDashboard from './HybridPathDashboard';
import { filterByCategory } from '../../services/achievementService';

interface ExploringPathDashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const ExploringPathDashboard: React.FC<ExploringPathDashboardProps> = ({ student, plan }) => {
  const [exploreView, setExploreView] = useState<'recommendation' | 'compare' | 'preview'>('recommendation');
  const pathOptions = getPathOptions();
  const recommendation = recommendPath({
    age: student.age,
    interests: student.interests,
    degreeTarget: student.degreeTarget,
    targetUniversities: student.targetUniversities,
    achievements: student.achievements
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-amber-600" />
        </div>
        <div>
          <h2 className="text-lg font-medium tracking-tight text-indigo-950">
            Exploring Mode
          </h2>
          <p className="text-slate-600 mt-1">
            Discover your path - explore all options before committing
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-amber-50 rounded-2xl p-6 border-2 border-amber-200">
        <div className="flex items-start gap-4">
          <Info className="w-6 h-6 text-amber-600 shrink-0 mt-1" />
          <div>
            <h3 className="font-medium text-indigo-950 mb-2">Take Your Time</h3>
            <p className="text-sm text-amber-900 leading-relaxed">
              You're in exploring mode. Use this time to discover your Specific Knowledge,
              compare different paths, and make an informed decision. There's no pressure to choose immediately.
            </p>
            {student.achievements && student.achievements.length > 0 && (
              <div className="mt-4 pt-4 border-t border-amber-200">
                <p className="text-sm text-amber-900">
                  <strong>Your {student.achievements.length} achievement{student.achievements.length !== 1 ? 's' : ''}</strong> can help identify which path aligns best with your strengths.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2 bg-slate-100 p-2 rounded-2xl">
        {[
          { id: 'recommendation', label: 'AI Recommendation', icon: Sparkles },
          { id: 'compare', label: 'Compare Paths', icon: Target },
          { id: 'preview', label: 'Preview Paths', icon: BookOpen }
        ].map((view) => {
          const Icon = view.icon;
          return (
            <button
              key={view.id}
              onClick={() => setExploreView(view.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                exploreView === view.id
                  ? 'bg-white text-amber-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              {view.label}
            </button>
          );
        })}
      </div>

      {/* Recommendation View */}
      {exploreView === 'recommendation' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-5 border-2 border-amber-200">
            <div className="flex items-center gap-4 mb-4">
              <Sparkles className="w-6 h-6 text-amber-600" />
              <h3 className="text-lg font-medium text-indigo-950">AI Path Recommendation</h3>
            </div>
            
              <div className="bg-white rounded-2xl p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-medium text-indigo-950">
                    Recommended: {pathOptions.find(p => p.id === recommendation.recommended)?.title}
                  </h4>
                  <div className="px-4 py-2 bg-amber-100 rounded-full">
                    <span className="text-sm font-medium text-amber-700">
                      {recommendation.confidence}% Match
                    </span>
                  </div>
                </div>
                <p className="text-slate-700 leading-relaxed mb-4">{recommendation.reasoning}</p>
                
                {/* Achievement Impact on Recommendation */}
                {student.achievements && student.achievements.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <h5 className="text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                      <Award className="w-4 h-4" />
                      How Your Achievements Influenced This Recommendation
                    </h5>
                    {(() => {
                      const leadership = filterByCategory(student.achievements, 'leadership');
                      const awards = filterByCategory(student.achievements, 'award');
                      const factors: string[] = [];
                      
                      if (leadership.length > 0) {
                        factors.push(`${leadership.length} leadership role(s) suggest emerging/hybrid paths`);
                      }
                      if (awards.length > 0) {
                        factors.push(`${awards.length} award(s) strengthen traditional path value`);
                      }
                      if (student.achievements.length >= 5) {
                        factors.push('Diverse achievements suggest well-roundedness (hybrid path)');
                      }
                      
                      return factors.length > 0 ? (
                        <ul className="text-xs text-slate-600 space-y-1">
                          {factors.map((f, idx) => (
                            <li key={idx}>• {f}</li>
                          ))}
                        </ul>
                      ) : null;
                    })()}
                  </div>
                )}
              
              {recommendation.alternatives.length > 0 && (
                <div className="pt-4 border-t border-slate-200">
                  <h5 className="text-sm font-medium text-slate-600 mb-2">Alternative Options:</h5>
                  <div className="space-y-2">
                    {recommendation.alternatives.slice(0, 2).map((alt, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <span className="text-sm font-semibold text-slate-700">
                          {pathOptions.find(p => p.id === alt.path)?.title}
                        </span>
                        <span className="text-xs font-medium text-slate-500">{alt.score}% match</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compare Paths View */}
      {exploreView === 'compare' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-indigo-950">Compare All Paths</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {pathOptions.map((path) => {
              const IconMap: Record<string, React.ReactNode> = {
                GraduationCap: <GraduationCap className="w-6 h-6" />,
                Zap: <Zap className="w-6 h-6" />,
                Target: <Target className="w-6 h-6" />,
                Sparkles: <Sparkles className="w-6 h-6" />
              };
              const Icon = IconMap[path.icon] || <Info className="w-6 h-6" />;
              
              return (
                <div
                  key={path.id}
                  className="bg-white rounded-2xl p-6 border-2 border-slate-200 hover:border-amber-300 transition-all"
                >
                  <div className={`w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 mb-4`}>
                    {Icon}
                  </div>
                  <h4 className="font-medium text-indigo-950 mb-2">{path.title}</h4>
                  <p className="text-xs text-slate-600 mb-4">{path.description}</p>
                  
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs font-medium text-slate-400 uppercase mb-1">Key Features</div>
                      <ul className="text-xs text-slate-700 space-y-1">
                        {path.features.slice(0, 3).map((f, idx) => (
                          <li key={idx}>• {f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Preview Paths View */}
      {exploreView === 'preview' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-indigo-950">Preview Each Path</h3>
            <select
              className="px-4 py-2 border-2 border-slate-200 rounded-xl font-medium text-sm"
              onChange={(e) => {
                // This would switch preview - simplified for now
              }}
            >
              <option value="traditional">Traditional Path Preview</option>
              <option value="emerging">Emerging Path Preview</option>
              <option value="hybrid">Hybrid Path Preview</option>
            </select>
          </div>

          {/* Show preview based on selection - default to traditional */}
          <TraditionalPathDashboard student={student} plan={plan} />
        </div>
      )}
    </div>
  );
};

export default ExploringPathDashboard;

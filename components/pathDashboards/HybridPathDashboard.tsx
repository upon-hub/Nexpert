import React, { useState } from 'react';
import { StudentProfile, AIResponse } from '../../types';
import { Target, GraduationCap, Zap, Code, Award, Star } from 'lucide-react';
import TraditionalPathDashboard from './TraditionalPathDashboard';
import EmergingPathDashboard from './EmergingPathDashboard';
import { filterByCategory } from '../../services/achievementService';

interface HybridPathDashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const HybridPathDashboard: React.FC<HybridPathDashboardProps> = ({ student, plan }) => {
  const [activeView, setActiveView] = useState<'overview' | 'university' | 'skills'>('overview');
  const achievementCount = student.achievements?.length || 0;
  const awardCount = student.achievements ? filterByCategory(student.achievements, 'award').length : 0;
  const leadershipCount = student.achievements ? filterByCategory(student.achievements, 'leadership').length : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-purple-100">
          <Target className="h-7 w-7 text-purple-600" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-medium tracking-tight text-indigo-950 md:text-xl">
            Hybrid Path
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600 md:text-base">
            Best of both worlds: University planning + Skills development
          </p>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2 rounded-2xl bg-slate-100 p-2">
        {[
          { id: 'overview', label: 'Overview', icon: Target },
          { id: 'university', label: 'University', icon: GraduationCap },
          { id: 'skills', label: 'Skills', icon: Zap }
        ].map((view) => {
          const Icon = view.icon;
          return (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id as any)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all md:px-6 md:text-base ${
                activeView === view.id
                  ? 'bg-white text-purple-700 shadow-sm ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 md:h-5 md:w-5" />
              {view.label}
            </button>
          );
        })}
      </div>

      {/* Overview View */}
      {activeView === 'overview' && (
        <div className="space-y-5">
          {/* Combined Stats */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50 p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-indigo-600" />
                <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-900">University Goals</h3>
              </div>
              <div className="mb-1 text-lg font-medium text-indigo-950">
                {plan?.universityGoals?.length || 0}
              </div>
              <p className="text-sm text-slate-600">Target universities</p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <Code className="h-5 w-5 text-emerald-600" />
                <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-900">Active Projects</h3>
              </div>
              <div className="mb-1 text-lg font-medium text-indigo-950">2</div>
              <p className="text-sm text-slate-600">In progress</p>
            </div>

            <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <Award className="h-5 w-5 text-purple-600" />
                <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-900">Skills</h3>
              </div>
              <div className="mb-1 text-lg font-medium text-indigo-950">4</div>
              <p className="text-sm text-slate-600">Developing</p>
            </div>

            {achievementCount > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-600" />
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-900">Achievements</h3>
                </div>
                <div className="mb-1 text-lg font-medium text-indigo-950">
                  {achievementCount}
                </div>
                <p className="text-sm text-slate-600">{awardCount} awards</p>
              </div>
            )}
          </div>

          {/* Balanced Approach Info */}
          <div className="rounded-xl border border-purple-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <Target className="h-5 w-5 text-purple-600" />
              <h3 className="text-xl font-medium tracking-tight text-indigo-950 md:text-lg">Balanced Approach</h3>
            </div>
            <p className="mb-5 max-w-3xl text-sm leading-7 text-slate-700 md:text-base">
              You're pursuing both traditional university education and practical skills development.
              This hybrid approach gives you maximum flexibility and competitive advantages.
            </p>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-2xl bg-indigo-50/80 p-5 ring-1 ring-indigo-100">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-indigo-950">
                  <GraduationCap className="h-4 w-4" />
                  University Path
                </h4>
                <ul className="space-y-2 text-sm leading-6 text-slate-700">
                  <li>✓ Traditional credentials</li>
                  <li>✓ Academic achievement</li>
                  <li>✓ Scholarship opportunities</li>
                  <li>✓ Structured learning</li>
                  {awardCount > 0 && (
                    <li>✓ {awardCount} award(s) strengthen application</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl bg-emerald-50/80 p-5 ring-1 ring-emerald-100">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-indigo-950">
                  <Zap className="h-4 w-4" />
                  Skills Path
                </h4>
                <ul className="space-y-2 text-sm leading-6 text-slate-700">
                  <li>✓ Practical experience</li>
                  <li>✓ Project portfolio</li>
                  <li>✓ Competitive edge</li>
                  <li>✓ Real-world skills</li>
                  {leadershipCount > 0 && (
                    <li>✓ {leadershipCount} leadership role(s) demonstrate initiative</li>
                  )}
                </ul>
              </div>
            </div>

            {achievementCount > 0 && (
              <div className="mt-5 border-t border-purple-100 pt-5">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-indigo-950">
                  <Star className="h-4 w-4 text-purple-600" />
                  Achievement Portfolio ({achievementCount} total)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {student.achievements.slice(0, 6).map((ach, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700"
                    >
                      {ach.title}
                    </span>
                  ))}
                  {achievementCount > 6 && (
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      +{achievementCount - 6} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* University View */}
      {activeView === 'university' && (
        <TraditionalPathDashboard student={student} plan={plan} />
      )}

      {/* Skills View */}
      {activeView === 'skills' && (
        <EmergingPathDashboard student={student} plan={plan} />
      )}
    </div>
  );
};

export default HybridPathDashboard;

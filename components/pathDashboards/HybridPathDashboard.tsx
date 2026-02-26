import React, { useState } from 'react';
import { StudentProfile, AIResponse } from '../../types';
import { Target, GraduationCap, Zap, BookOpen, Code, Award, Star } from 'lucide-react';
import TraditionalPathDashboard from './TraditionalPathDashboard';
import EmergingPathDashboard from './EmergingPathDashboard';
import { filterByCategory } from '../../services/achievementService';

interface HybridPathDashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const HybridPathDashboard: React.FC<HybridPathDashboardProps> = ({ student, plan }) => {
  const [activeView, setActiveView] = useState<'overview' | 'university' | 'skills'>('overview');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
          <Target className="w-8 h-8 text-purple-600" />
        </div>
        <div>
          <h2 className="text-3xl font-serif font-bold text-indigo-950">
            Hybrid Path
          </h2>
          <p className="text-slate-600 mt-1">
            Best of both worlds: University planning + Skills development
          </p>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2 bg-slate-100 p-2 rounded-2xl">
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
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                activeView === view.id
                  ? 'bg-white text-purple-600 shadow-lg'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              {view.label}
            </button>
          );
        })}
      </div>

      {/* Overview View */}
      {activeView === 'overview' && (
        <div className="space-y-6">
          {/* Combined Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border-2 border-indigo-200">
              <div className="flex items-center gap-3 mb-4">
                <GraduationCap className="w-6 h-6 text-indigo-600" />
                <h3 className="font-bold text-indigo-950">University Goals</h3>
              </div>
              <div className="text-3xl font-bold text-indigo-950 mb-1">
                {plan?.universityGoals?.length || 0}
              </div>
              <p className="text-sm text-slate-600">Target universities</p>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border-2 border-emerald-200">
              <div className="flex items-center gap-3 mb-4">
                <Code className="w-6 h-6 text-emerald-600" />
                <h3 className="font-bold text-indigo-950">Active Projects</h3>
              </div>
              <div className="text-3xl font-bold text-indigo-950 mb-1">2</div>
              <p className="text-sm text-slate-600">In progress</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200">
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-6 h-6 text-purple-600" />
                <h3 className="font-bold text-indigo-950">Skills</h3>
              </div>
              <div className="text-3xl font-bold text-indigo-950 mb-1">4</div>
              <p className="text-sm text-slate-600">Developing</p>
            </div>

            {student.achievements && student.achievements.length > 0 && (
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-6 border-2 border-amber-200">
                <div className="flex items-center gap-3 mb-4">
                  <Star className="w-6 h-6 text-amber-600" />
                  <h3 className="font-bold text-indigo-950">Achievements</h3>
                </div>
                <div className="text-3xl font-bold text-indigo-950 mb-1">
                  {student.achievements.length}
                </div>
                <p className="text-sm text-slate-600">
                  {filterByCategory(student.achievements, 'award').length} awards
                </p>
              </div>
            )}
          </div>

          {/* Balanced Approach Info */}
          <div className="bg-white rounded-2xl p-8 border-2 border-purple-200">
            <div className="flex items-center gap-4 mb-4">
              <Target className="w-6 h-6 text-purple-600" />
              <h3 className="text-2xl font-bold text-indigo-950">Balanced Approach</h3>
            </div>
            <p className="text-slate-700 leading-relaxed mb-6">
              You're pursuing both traditional university education and practical skills development.
              This hybrid approach gives you maximum flexibility and competitive advantages.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-indigo-50 rounded-xl">
                <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  University Path
                </h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li>✓ Traditional credentials</li>
                  <li>✓ Academic achievement</li>
                  <li>✓ Scholarship opportunities</li>
                  <li>✓ Structured learning</li>
                  {student.achievements && filterByCategory(student.achievements, 'award').length > 0 && (
                    <li>✓ {filterByCategory(student.achievements, 'award').length} award(s) strengthen application</li>
                  )}
                </ul>
              </div>
              
              <div className="p-6 bg-emerald-50 rounded-xl">
                <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Skills Path
                </h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li>✓ Practical experience</li>
                  <li>✓ Project portfolio</li>
                  <li>✓ Competitive edge</li>
                  <li>✓ Real-world skills</li>
                  {student.achievements && filterByCategory(student.achievements, 'leadership').length > 0 && (
                    <li>✓ {filterByCategory(student.achievements, 'leadership').length} leadership role(s) demonstrate initiative</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Achievement Summary */}
            {student.achievements && student.achievements.length > 0 && (
              <div className="mt-6 pt-6 border-t border-purple-200">
                <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-purple-600" />
                  Achievement Portfolio ({student.achievements.length} total)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {student.achievements.slice(0, 6).map((ach, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-full text-xs font-semibold text-purple-700"
                    >
                      {ach.title}
                    </span>
                  ))}
                  {student.achievements.length > 6 && (
                    <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">
                      +{student.achievements.length - 6} more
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

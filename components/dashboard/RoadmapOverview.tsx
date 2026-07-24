import React from 'react';
import { StudentProfile, AIResponse } from '../../types';
import Dashboard from '../Dashboard';
import {
  GraduationCap,
  MapPin,
  Target,
  Calendar,
  Clock,
  BookOpen,
  Sparkles,
  ArrowRight,
  ClipboardList
} from 'lucide-react';

interface RoadmapOverviewProps {
  student: StudentProfile;
  plan: AIResponse | null;
  onRetakeAssessment?: () => void;
}

const formatList = (arr: string[] | undefined, fallback: string) => {
  if (!arr || arr.length === 0) return fallback;
  if (arr.length <= 3) return arr.join(', ');
  return `${arr.slice(0, 3).join(', ')} +${arr.length - 3} more`;
};

export const RoadmapOverview: React.FC<RoadmapOverviewProps> = ({ student, plan, onRetakeAssessment }) => {
  const hasPlan = plan && plan.universityGoals && plan.universityGoals.length > 0;

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            <GraduationCap className="w-7 h-7 text-indigo-300" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
              {student.name ? `${student.name}'s Architect View` : 'Architect View'}
            </h1>
            <p className="text-indigo-200 text-sm mt-1 max-w-2xl">
              A live plan connecting {student.curriculum || 'your curriculum'} to a realistic university outcome. Use the tabs below to switch between roadmap, term focus, weekly routine and the university repository.
            </p>
          </div>
          {onRetakeAssessment ? (
            <button
              onClick={onRetakeAssessment}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all bg-white text-indigo-950 hover:bg-indigo-50"
            >
              <ClipboardList className="w-4 h-4" />
              Retake assessment
            </button>
          ) : (
            <div className="shrink-0 inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-white/10 text-white">
              <ClipboardList className="w-4 h-4" />
              Assessment linked
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <div className="bg-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-1">
              <BookOpen className="w-4 h-4" /> Curriculum
            </div>
            <div className="text-white font-semibold truncate">{student.curriculum || 'Not set'}</div>
            <div className="text-indigo-200 text-xs mt-0.5">Year {student.currentYearLevel || '-'}</div>
          </div>

          <div className="bg-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-1">
              <MapPin className="w-4 h-4" /> Target
            </div>
            <div className="text-white font-semibold truncate">{formatList(student.targetUniversities, 'No university set')}</div>
            <div className="text-indigo-200 text-xs mt-0.5">{student.degreeTarget || 'No degree target'}</div>
          </div>

          <div className="bg-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-1">
              <Target className="w-4 h-4" /> Major
            </div>
            <div className="text-white font-semibold truncate">{student.majorTarget || student.interests?.[0] || 'No major focus'}</div>
            <div className="text-indigo-200 text-xs mt-0.5">{formatList(student.interests, 'No interests recorded')}</div>
          </div>

          <div className="bg-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-1">
              <Clock className="w-4 h-4" /> Path
            </div>
            <div className="text-white font-semibold capitalize truncate">{student.learningPath || 'Exploring'}</div>
            <div className="text-indigo-200 text-xs mt-0.5">
              {student.pathSelectedAt ? 'Path selected' : 'Choose a path to lock focus'}
            </div>
          </div>
        </div>
      </div>

      {!hasPlan ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-950">Plan not ready yet</h3>
                <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                  The AI plan is still loading or temporarily unavailable. You can still build the profile manually: confirm curriculum, target university, degree and major, then come back here.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['Review profile', 'Add achievements', 'Set target university'].map((label) => (
                    <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold">
                      <Calendar className="w-3.5 h-3.5" /> {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-6">
            <h3 className="text-lg font-semibold text-indigo-950 mb-3">What the Architect view does</h3>
            <ul className="space-y-3 text-sm text-indigo-900">
              <li className="flex items-start gap-3">
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>Maps subjects and credits to degree entry requirements.</span>
              </li>
              <li className="flex items-start gap-3">
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>Flags term-by-term priorities and extracurricular gaps.</span>
              </li>
              <li className="flex items-start gap-3">
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>Shows a weekly routine that balances study, sport and rest.</span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <Dashboard student={student} plan={plan} />
      )}
    </div>
  );
};

export default RoadmapOverview;

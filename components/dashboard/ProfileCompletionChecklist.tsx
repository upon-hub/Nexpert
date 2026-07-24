import React from 'react';
import { StudentProfile } from '../../types';
import { CheckCircle2, Circle, ClipboardList, GraduationCap, MapPin, Target, BookOpen, User } from 'lucide-react';

interface ProfileCompletionChecklistProps {
  profile: StudentProfile;
  onEdit: () => void;
  onAssess: () => void;
}

interface Check {
  label: string;
  done: boolean;
  icon: React.ReactNode;
}

export const ProfileCompletionChecklist: React.FC<ProfileCompletionChecklistProps> = ({
  profile,
  onEdit,
  onAssess
}) => {
  const checks: Check[] = [
    {
      label: 'Identity & year level',
      done: !!(profile.name && profile.age && profile.currentYearLevel),
      icon: <User className="w-4 h-4" />
    },
    {
      label: 'Curriculum set',
      done: !!profile.curriculum,
      icon: <BookOpen className="w-4 h-4" />
    },
    {
      label: 'Target university',
      done: !!profile.targetUniversities?.length,
      icon: <MapPin className="w-4 h-4" />
    },
    {
      label: 'Degree & major focus',
      done: !!(profile.degreeTarget && profile.majorTarget),
      icon: <GraduationCap className="w-4 h-4" />
    },
    {
      label: 'Interests / assessment',
      done: !!(profile.interests?.length && profile.assessmentProfile),
      icon: <Target className="w-4 h-4" />
    }
  ];

  const completedCount = checks.filter(c => c.done).length;
  const allDone = completedCount === checks.length;

  return (
    <div className="space-y-3">
      {checks.map((check, i) => (
        <div
          key={i}
          className={`flex items-center justify-between p-3 rounded-xl border ${
            check.done ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              check.done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'
            }`}>
              {check.icon}
            </div>
            <span className={`text-sm font-semibold ${check.done ? 'text-emerald-900' : 'text-slate-700'}`}>
              {check.label}
            </span>
          </div>
          {check.done ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Circle className="w-5 h-5 text-slate-300" />
          )}
        </div>
      ))}

      <div className="pt-2 flex flex-col sm:flex-row gap-2">
        <button
          onClick={onEdit}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all"
        >
          <BookOpen className="w-4 h-4" />
          Edit profile details
        </button>
        <button
          onClick={onAssess}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            allDone
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          {allDone ? 'Retake RIASEC / Tahatū' : 'Complete assessment'}
        </button>
      </div>
    </div>
  );
};

export default ProfileCompletionChecklist;

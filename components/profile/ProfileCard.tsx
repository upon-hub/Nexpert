import React from 'react';
import { GraduationCap, MapPin, Target, ChevronRight } from 'lucide-react';
import type { StudentProfile } from '../../types';

interface ProfileCardProps {
  profile: StudentProfile;
  onClick?: () => void;
  compact?: boolean;
}

const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200 hover:border-blue-400' },
  rose: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200 hover:border-rose-400' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200 hover:border-emerald-400' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200 hover:border-amber-400' },
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-200 hover:border-indigo-400' },
  slate: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200 hover:border-slate-400' },
};

export function ProfileCard({ profile, onClick, compact = false }: ProfileCardProps) {
  const colors = colorClasses[profile.profileColor] || colorClasses.indigo;

  if (compact) {
    return (
      <button
        onClick={onClick}
        className={`flex items-center gap-3 p-3 rounded-lg border ${colors.border} bg-white hover:shadow-md transition-all w-full text-left`}
      >
        <div className={`w-10 h-10 ${colors.bg} rounded-full flex items-center justify-center`}>
          <span className={`text-lg font-medium ${colors.text}`}>
            {profile.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-gray-900 truncate">{profile.name}</div>
          <div className="text-sm text-gray-500 truncate">
            Year {profile.currentYearLevel} • {profile.curriculum}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-xl border-2 ${colors.border} bg-white hover:shadow-sm transition-all text-left w-full`}
    >
      <div className="flex items-start gap-4">
        <div className={`w-9 h-9 ${colors.bg} rounded-full flex items-center justify-center flex-shrink-0`}>
          <span className={`text-lg font-medium ${colors.text}`}>
            {profile.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">{profile.name}</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Year {profile.currentYearLevel} • {profile.curriculum}
          </p>
        </div>
      </div>

      {profile.school && (
        <div className="flex items-center gap-2 mt-4 text-sm text-gray-600">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="truncate">{profile.school}</span>
        </div>
      )}

      {profile.degreeTarget && (
        <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
          <Target className="w-4 h-4 text-gray-400" />
          <span className="truncate">
            {profile.degreeTarget}
            {profile.majorTarget && ` in ${profile.majorTarget}`}
          </span>
        </div>
      )}

      {profile.targetUniversities && profile.targetUniversities.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex flex-wrap gap-2">
            {profile.targetUniversities.slice(0, 2).map((uni, i) => (
              <span
                key={i}
                className={`px-2 py-1 ${colors.bg} ${colors.text} rounded-full text-xs font-medium`}
              >
                {uni}
              </span>
            ))}
            {profile.targetUniversities.length > 2 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                +{profile.targetUniversities.length - 2}
              </span>
            )}
          </div>
        </div>
      )}

      {profile.assessmentCompleted && (
        <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
          <GraduationCap className="w-4 h-4" />
          <span>Assessment completed</span>
        </div>
      )}
    </button>
  );
}

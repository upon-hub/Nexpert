import React from 'react';
import { StudentProfile, AIResponse } from '../../types';
import { GraduationCap, Award, BookOpen, Target, TrendingUp, Star, Users, Music, Trophy } from 'lucide-react';
import { filterByCategory } from '../../services/achievementService';
import { valueAchievement } from '../../services/achievementValuationService';

interface TraditionalPathDashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const TraditionalPathDashboard: React.FC<TraditionalPathDashboardProps> = ({ student, plan }) => {
  if (!plan || !plan.universityGoals || plan.universityGoals.length === 0) {
    return (
      <div className="text-center py-4">
        <GraduationCap className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-indigo-950 mb-2">University Planning</h3>
        <p className="text-slate-600">Complete your profile to see university matching recommendations.</p>
      </div>
    );
  }

  const primaryUni = plan.universityGoals[0];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-100 rounded-2xl flex items-center justify-center">
          <GraduationCap className="w-8 h-8 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-lg font-medium tracking-tight text-indigo-950">
            Traditional University Path
          </h2>
          <p className="text-slate-600 mt-1">
            Focus on university admission and academic achievement
          </p>
        </div>
      </div>

      {/* University Goals Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plan.universityGoals.slice(0, 3).map((uni) => (
          <div
            key={uni.id}
            className="bg-white rounded-2xl p-6 border-2 border-slate-200 hover:border-indigo-300 transition-all shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center font-medium text-indigo-600">
                {uni.logoInitials}
              </div>
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            </div>
            <h3 className="text-lg font-medium text-indigo-950 mb-2">{uni.name}</h3>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                {uni.qsRank || 'Ranked'}
              </span>
              <span className="text-xs text-slate-500">{uni.location}</span>
            </div>
            {uni.pathways[0] && (
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400 uppercase">Confidence</span>
                  <span className="text-lg font-medium text-indigo-600">
                    {uni.pathways[0].suitabilityScore}/10
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Academic Focus Section */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 border-2 border-indigo-200">
        <div className="flex items-center gap-4 mb-6">
          <Award className="w-6 h-6 text-indigo-600" />
          <h3 className="text-lg font-medium text-indigo-950">Academic Strategy</h3>
        </div>
        
        {primaryUni.pathways[0] && (
          <div className="space-y-4">
            <p className="text-indigo-900 leading-relaxed">
              {primaryUni.pathways[0].description}
            </p>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white/60 rounded-xl p-4">
                <div className="text-xs font-medium text-slate-400 uppercase mb-2">Degree Target</div>
                <div className="text-lg font-medium text-indigo-950">
                  {student.degreeTarget || 'Not Set'}
                </div>
              </div>
              <div className="bg-white/60 rounded-xl p-4">
                <div className="text-xs font-medium text-slate-400 uppercase mb-2">Major</div>
                <div className="text-lg font-medium text-indigo-950">
                  {student.majorTarget || 'Not Set'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Requirements Section */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200">
        <div className="flex items-center gap-4 mb-6">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          <h3 className="text-lg font-medium text-indigo-950">Entry Requirements</h3>
        </div>
        
        {primaryUni.requirements && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-xs font-medium text-slate-400 uppercase mb-2">
                {student.curriculum} Requirements
              </div>
              <div className="text-sm text-indigo-950 font-semibold">
                {student.curriculum === 'NCEA' && primaryUni.requirements.nceaText}
                {student.curriculum === 'IB' && primaryUni.requirements.ibText}
                {student.curriculum === 'Cambridge' && primaryUni.requirements.atarText}
              </div>
            </div>
            
            {primaryUni.requirements.prerequisites.length > 0 && (
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="text-xs font-medium text-amber-700 uppercase mb-2">
                  Prerequisites
                </div>
                <div className="flex flex-wrap gap-2">
                  {primaryUni.requirements.prerequisites.map((req, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-white border border-amber-200 rounded-full text-xs font-semibold text-amber-700"
                    >
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Year Plan Preview */}
      {primaryUni.pathways[0]?.years && primaryUni.pathways[0].years.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <div className="flex items-center gap-4 mb-6">
            <Target className="w-6 h-6 text-indigo-600" />
            <h3 className="text-lg font-medium text-indigo-950">Academic Roadmap</h3>
          </div>
          
          <div className="space-y-4">
            {primaryUni.pathways[0].years.slice(0, 2).map((year, idx) => (
              <div key={idx} className="border-l-4 border-indigo-200 pl-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-medium">
                    {year.year}
                  </div>
                  <div>
                    <h4 className="font-medium text-indigo-950">Year {year.year}</h4>
                    <p className="text-xs text-slate-500">{year.qualification}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-700 mt-2">{year.focus}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Achievements Section */}
      {student.achievements && student.achievements.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <div className="flex items-center gap-4 mb-6">
            <Award className="w-6 h-6 text-indigo-600" />
            <h3 className="text-lg font-medium text-indigo-950">Your Achievements</h3>
          </div>
          
          {(() => {
            const awards = filterByCategory(student.achievements, 'award');
            const leadership = filterByCategory(student.achievements, 'leadership');
            const music = filterByCategory(student.achievements, 'music');
            const sports = filterByCategory(student.achievements, 'sports');
            const highValueAchievements = student.achievements.filter(a => 
              a.title.toLowerCase().includes('duke of edinburgh') ||
              a.level === 'gold' ||
              a.level === 'national' ||
              a.level === 'international'
            );

            return (
              <div className="space-y-4">
                {/* High-Value Achievements */}
                {highValueAchievements.length > 0 && (
                  <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-6 border-2 border-amber-200">
                    <h4 className="font-medium text-indigo-950 mb-3 flex items-center gap-2">
                      <Star className="w-5 h-5 text-amber-600" />
                      High-Value Achievements
                    </h4>
                    <div className="space-y-2">
                      {highValueAchievements.slice(0, 3).map((ach, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <span className="font-semibold text-indigo-950">{ach.title}</span>
                          {ach.level && (
                            <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                              {typeof ach.level === 'string' 
                                ? ach.level.charAt(0).toUpperCase() + ach.level.slice(1)
                                : ach.level}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Achievement Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {awards.length > 0 && (
                    <div className="p-4 bg-indigo-50 rounded-xl">
                      <Award className="w-6 h-6 text-indigo-600 mb-2" />
                      <div className="text-lg font-medium text-indigo-950">{awards.length}</div>
                      <div className="text-xs text-slate-600">Awards</div>
                    </div>
                  )}
                  {leadership.length > 0 && (
                    <div className="p-4 bg-purple-50 rounded-xl">
                      <Users className="w-6 h-6 text-purple-600 mb-2" />
                      <div className="text-lg font-medium text-indigo-950">{leadership.length}</div>
                      <div className="text-xs text-slate-600">Leadership</div>
                    </div>
                  )}
                  {music.length > 0 && (
                    <div className="p-4 bg-emerald-50 rounded-xl">
                      <Music className="w-6 h-6 text-emerald-600 mb-2" />
                      <div className="text-lg font-medium text-indigo-950">{music.length}</div>
                      <div className="text-xs text-slate-600">Music</div>
                    </div>
                  )}
                  {sports.length > 0 && (
                    <div className="p-4 bg-blue-50 rounded-xl">
                      <Trophy className="w-6 h-6 text-blue-600 mb-2" />
                      <div className="text-lg font-medium text-indigo-950">{sports.length}</div>
                      <div className="text-xs text-slate-600">Sports</div>
                    </div>
                  )}
                </div>

                {/* Achievement Impact */}
                {student.degreeTarget && (
                  <div className="bg-slate-50 rounded-xl p-6">
                    <h4 className="font-medium text-indigo-950 mb-3">Impact on University Applications</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      Your {student.achievements.length} achievement{student.achievements.length !== 1 ? 's' : ''} strengthen your application to{' '}
                      {student.targetUniversities[0] || 'your target universities'}. 
                      {highValueAchievements.length > 0 && ' High-value achievements like Duke of Edinburgh are particularly valued by universities.'}
                      {leadership.length > 0 && ' Leadership roles demonstrate character and initiative.'}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default TraditionalPathDashboard;

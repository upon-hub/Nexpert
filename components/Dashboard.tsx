
import React, { useState } from 'react';
import { StudentProfile, AIResponse } from '../types';
import { CheckCircle2, Star, MapPin, Shield, TrendingUp, Globe, Award, BookOpen, Target, BarChart3 } from 'lucide-react';
import { subjectRecommendationService } from '../services/subjectRecommendationService';
import { curriculumEffortService } from '../services/curriculumEffortService';
import TraditionalPathDashboard from './pathDashboards/TraditionalPathDashboard';
import EmergingPathDashboard from './pathDashboards/EmergingPathDashboard';
import HybridPathDashboard from './pathDashboards/HybridPathDashboard';
import ExploringPathDashboard from './pathDashboards/ExploringPathDashboard';

interface DashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const Dashboard: React.FC<DashboardProps> = ({ student, plan }) => {
  // Route to path-specific dashboard based on learningPath
  const learningPath = student.learningPath || 'traditional'; // Default to traditional if not set

  // Render path-specific dashboard
  switch (learningPath) {
    case 'traditional':
      return <TraditionalPathDashboard student={student} plan={plan} />;
    case 'emerging':
      return <EmergingPathDashboard student={student} plan={plan} />;
    case 'hybrid':
      return <HybridPathDashboard student={student} plan={plan} />;
    case 'exploring':
      return <ExploringPathDashboard student={student} plan={plan} />;
    default:
      // Fallback to traditional if path is not recognized
      return <TraditionalPathDashboard student={student} plan={plan} />;
  }
};

// Keep the original dashboard implementation for reference/fallback
const OriginalDashboard: React.FC<DashboardProps> = ({ student, plan }) => {
  const hasData = plan && plan.universityGoals && plan.universityGoals.length > 0;
  const [selectedUniId, setSelectedUniId] = useState<string>(hasData ? plan!.universityGoals[0].id : "");
  const [selectedPathwayType, setSelectedPathwayType] = useState<string>("");

  if (!plan || !hasData) return null;

  const activeUni = plan.universityGoals.find(u => u.id === selectedUniId) || plan.universityGoals[0];
  const activePathway = activeUni.pathways.find(p => p.type === (selectedPathwayType || activeUni.pathways[0].type)) || activeUni.pathways[0];

  // Get subject recommendations and alignment
  const subjectRecs = student.degreeTarget && student.majorTarget
    ? subjectRecommendationService.recommendSubjects(student, student.degreeTarget, student.majorTarget)
    : null;

  // Get curriculum effort metrics
  const curriculum = student.curriculum || 'NCEA';
  const effortMetrics = curriculum === 'NCEA'
    ? curriculumEffortService.getNCEAMetrics()
    : curriculum === 'IB'
    ? curriculumEffortService.getIBMetrics()
    : curriculumEffortService.getCambridgeMetrics();

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="relative">
        <h2 className="text-4xl font-serif font-bold text-[#00204E] tracking-tight">University Matching</h2>
        <p className="text-slate-500 mt-2 font-medium">Pathly's Rank-calibrated journey for {student.name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plan.universityGoals.map((uni) => {
          const isSelected = activeUni.id === uni.id;
          return (
            <button
              key={uni.id}
              onClick={() => { setSelectedUniId(uni.id); setSelectedPathwayType(""); }}
              className={`text-left p-8 rounded-[2.5rem] transition-all duration-500 relative overflow-hidden ${
                isSelected 
                  ? 'bg-white shadow-2xl ring-2 ring-[#00204E] -translate-y-2' 
                  : 'bg-white/60 border border-slate-200 hover:bg-white opacity-70 hover:opacity-100'
              }`}
            >
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                   <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center font-serif font-bold text-lg text-[#00204E]">
                      {uni.logoInitials}
                   </div>
                   {isSelected && <CheckCircle2 className={`w-6 h-6 text-${student.profileColor}-600`} />}
                </div>

                <div className="flex items-center gap-2 mb-2">
                   <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{uni.qsRank || 'Unranked'}</span>
                   <span className="text-[10px] font-bold text-slate-400">{uni.location}</span>
                </div>
                <h3 className="text-xl font-bold text-[#00204E] leading-tight mb-6">{uni.name}</h3>

                <div className="space-y-3 pt-6 border-t border-slate-100">
                   <div className="flex justify-between items-center bg-slate-50/50 p-3 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Adm. Conversion</span>
                      <span className="text-xs font-bold text-[#00204E]">{uni.conversionRate || 'Variable'}</span>
                   </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-[#00204E] text-white p-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
           <div className="flex items-center gap-6">
              <div className="p-5 bg-white/10 rounded-3xl backdrop-blur-md">
                 <Shield className="w-10 h-10 text-sky-300" />
              </div>
              <div>
                 <h4 className="text-3xl font-serif font-bold">Pathly Strategy Board</h4>
                 <div className="flex items-center gap-2 mt-1">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <p className="text-blue-200 text-sm font-medium">Strategic alignment for {activeUni.name}.</p>
                 </div>
              </div>
           </div>

           <div className="flex bg-white/10 p-2 rounded-2xl backdrop-blur-md">
              {activeUni.pathways.map(path => (
                <button 
                  key={path.type} 
                  onClick={() => setSelectedPathwayType(path.type)}
                  className={`px-8 py-3 rounded-xl text-xs font-bold transition-all ${activePathway.type === path.type ? 'bg-white text-[#00204E] shadow-xl' : 'text-white/60 hover:text-white'}`}
                >
                  {path.type}
                </button>
              ))}
           </div>
        </div>

        <div className="p-12">
           <div className="grid lg:grid-cols-3 gap-10 mb-16">
              <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 relative overflow-hidden">
                 <Globe className="absolute -right-4 -bottom-4 w-24 h-24 text-slate-100" />
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Admission Confidence</p>
                 <div className="flex items-end gap-2 relative z-10">
                    <span className="text-5xl font-serif font-bold text-[#00204E]">{activePathway.suitabilityScore}</span>
                    <span className="text-slate-300 text-sm mb-1 font-bold">/ 10</span>
                 </div>
                 <div className="flex gap-1.5 mt-4 relative z-10">
                    {[...Array(5)].map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < activePathway.suitabilityScore/2 ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} />)}
                 </div>
              </div>
              
              <div className="lg:col-span-2 p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                 <div className="flex items-center gap-3 mb-4">
                    <Award className="w-5 h-5 text-blue-600" />
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Architectural Summary</p>
                 </div>
                 <p className="text-base text-[#00204E] leading-relaxed font-medium italic">"{activePathway.description}"</p>
                 <div className="mt-6 flex gap-3 flex-wrap">
                    {activeUni.strengths?.map((s, i) => (
                       <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-500">{s}</span>
                    ))}
                 </div>
              </div>
           </div>

           {/* Curriculum & Subject Alignment Section */}
           <div className="grid lg:grid-cols-2 gap-10 mb-16">
              <div className="p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-[2rem] border border-indigo-100">
                 <div className="flex items-center gap-3 mb-4">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Curriculum Effort</p>
                 </div>
                 <div className="mb-4">
                    <div className="text-3xl font-serif font-bold text-[#00204E] mb-1">{curriculum}</div>
                    <div className="text-sm text-slate-600">Effort Level: <span className="font-semibold">{effortMetrics.effortLevel}</span></div>
                 </div>
                 <div className="space-y-2 text-xs text-slate-700">
                    <div className="flex justify-between">
                       <span>Subjects Required:</span>
                       <span className="font-semibold">{effortMetrics.subjectsRequired}</span>
                    </div>
                    <div className="flex justify-between">
                       <span>Workload:</span>
                       <span className="font-semibold">{effortMetrics.workloadEstimate}</span>
                    </div>
                    <div className="flex justify-between">
                       <span>External Exams:</span>
                       <span className="font-semibold">{Math.round(effortMetrics.externalExamRatio * 100)}%</span>
                    </div>
                 </div>
              </div>

              {subjectRecs && (
                 <div className="p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-[2rem] border border-green-100">
                    <div className="flex items-center gap-3 mb-4">
                       <Target className="w-5 h-5 text-green-600" />
                       <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Subject Alignment</p>
                    </div>
                    <div className="mb-4">
                       <div className="flex items-end gap-2">
                          <span className="text-4xl font-serif font-bold text-[#00204E]">{subjectRecs.currentAlignment.score}</span>
                          <span className="text-slate-300 text-sm mb-1 font-bold">%</span>
                       </div>
                       <div className="w-full bg-white/50 rounded-full h-2 mt-3">
                          <div
                             className="bg-green-600 h-2 rounded-full transition-all"
                             style={{ width: `${subjectRecs.currentAlignment.score}%` }}
                          />
                       </div>
                    </div>
                    <div className="space-y-2 text-xs text-slate-700">
                       <div className="flex justify-between">
                          <span>Strengths:</span>
                          <span className="font-semibold text-green-700">{subjectRecs.currentAlignment.strengths.length} subjects</span>
                       </div>
                       <div className="flex justify-between">
                          <span>Missing Essential:</span>
                          <span className="font-semibold text-red-700">{subjectRecs.currentAlignment.missingEssential.length}</span>
                       </div>
                       <div className="flex justify-between">
                          <span>Missing Recommended:</span>
                          <span className="font-semibold text-amber-700">{subjectRecs.currentAlignment.missingRecommended.length}</span>
                       </div>
                    </div>
                 </div>
              )}
           </div>
           </div>

           <div className="space-y-16">
              {activePathway.years.map((year, idx) => (
                <div key={idx} className="relative pl-12 border-l-4 border-slate-50">
                   <div className={`absolute -left-[14px] top-0 w-6 h-6 rounded-full border-4 border-white shadow-xl ${year.year === student.currentYearLevel ? `bg-${student.profileColor}-600 ring-4 ring-${student.profileColor}-50` : 'bg-slate-200'}`}></div>
                   
                   <div className="flex flex-col xl:flex-row gap-12">
                      <div className="w-full xl:w-72 shrink-0">
                         <h5 className="text-4xl font-serif font-bold text-[#00204E]">Year {year.year}</h5>
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 mb-6">{year.qualification}</p>
                         <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100/30 text-xs text-slate-700 leading-relaxed font-medium">
                           {year.focus}
                         </div>
                      </div>

                      <div className="flex-1 grid md:grid-cols-2 gap-6">
                         {year.modules.map((mod, mi) => (
                           <div key={mi} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all group">
                              <div className="flex justify-between items-start mb-4">
                                <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded uppercase">{mod.code}</span>
                                <span className="text-[9px] font-bold text-blue-600 border border-blue-100 px-2 py-0.5 rounded">{mod.level}</span>
                              </div>
                              <h6 className="font-bold text-[#00204E] text-base mb-3 group-hover:text-blue-600 transition-colors">{mod.name}</h6>
                              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{mod.rationale}</p>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
export { OriginalDashboard };

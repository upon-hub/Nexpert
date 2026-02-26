import React, { useState } from 'react';
import { BookOpen, Award, AlertTriangle, Calculator, CheckCircle2, Globe, GraduationCap, MapPin, Zap, Search, ChevronDown, Filter, ExternalLink, Briefcase, Target, TrendingUp, BarChart3 } from 'lucide-react';
import { UNIVERSITY_DB, University, Degree } from '../services/universityData';
import { curriculumEffortService } from '../services/curriculumEffortService';
import { CurriculumEffortComparison } from './CurriculumEffortComparison';

export const SystemGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'NZ' | 'AU' | 'QUAL' | 'DB'>('NZ');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUniId, setSelectedUniId] = useState<string | null>(null);

  const filteredUnis = UNIVERSITY_DB.filter(uni => 
    uni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    uni.strengths.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  ).filter(uni => {
    if (activeTab === 'NZ') return uni.country === 'NZ';
    if (activeTab === 'AU') return uni.country === 'AU';
    return true; // DB tab shows all
  });

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Tab Switcher */}
      <div className="flex bg-white rounded-2xl shadow-xl border border-slate-100 p-2 w-full overflow-x-auto no-scrollbar">
        {[
          { id: 'NZ', label: 'NZ Universities', icon: MapPin },
          { id: 'AU', label: 'AU Universities', icon: Globe },
          { id: 'DB', label: 'Global Repository', icon: Search },
          { id: 'QUAL', label: 'Qualification Systems', icon: Calculator },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id as any); setSelectedUniId(null); }}
            className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id 
                ? 'bg-[#00204E] text-white shadow-lg' 
                : 'text-slate-500 hover:text-[#00204E] hover:bg-slate-50'
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {(activeTab === 'NZ' || activeTab === 'AU' || activeTab === 'DB') && (
        <div className="space-y-8">
           <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                 <input 
                   type="text" 
                   placeholder="Search majors, strengths or university names..." 
                   className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00204E] font-medium"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                 />
              </div>
              <div className="bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                 <Filter className="w-4 h-4 text-slate-400" />
                 <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Active Results: {filteredUnis.length}</span>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredUnis.map((uni) => (
                <button 
                  key={uni.id} 
                  onClick={() => setSelectedUniId(uni.id)}
                  className={`text-left bg-white p-8 rounded-[2rem] border transition-all flex flex-col group relative overflow-hidden ${selectedUniId === uni.id ? 'ring-2 ring-[#00204E] shadow-2xl' : 'border-slate-100 shadow-sm hover:shadow-xl'}`}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-serif font-bold text-xl shadow-lg transition-transform group-hover:scale-110 ${uni.country === 'NZ' ? 'bg-blue-600 text-white' : 'bg-amber-500 text-white'}`}>
                       {uni.logoInitials}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{uni.qsRank}</span>
                  </div>
                  <h3 className="font-serif font-bold text-[#00204E] text-xl mb-2">{uni.name}</h3>
                  <div className="flex items-center gap-2 mb-6">
                     <MapPin className="w-3.5 h-3.5 text-slate-300" />
                     <span className="text-xs font-medium text-slate-400">{uni.location}, {uni.country}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-auto">
                     {uni.strengths.slice(0, 3).map((s, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-full bg-slate-50 text-slate-500 text-[9px] font-bold uppercase tracking-tight">{s}</span>
                     ))}
                  </div>
                </button>
              ))}
           </div>

           {selectedUniId && (
              <div className="animate-in slide-in-from-top-4 duration-500">
                {UNIVERSITY_DB.filter(u => u.id === selectedUniId).map(uni => (
                  <div key={uni.id} className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
                    <div className="bg-[#00204E] text-white p-10 flex flex-col md:flex-row justify-between gap-8">
                       <div className="flex items-center gap-6">
                          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center font-serif font-bold text-3xl shadow-xl ${uni.country === 'NZ' ? 'bg-blue-600' : 'bg-amber-500'}`}>
                             {uni.logoInitials}
                          </div>
                          <div>
                             <h2 className="text-4xl font-serif font-bold">{uni.name}</h2>
                             <p className="text-blue-200 mt-1 font-medium">{uni.location} — QS Global Rank {uni.qsRank}</p>
                          </div>
                       </div>
                       <div className="flex gap-4">
                          <div className="text-right">
                             <div className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mb-1">Entry Standard</div>
                             <div className="font-serif font-bold text-xl text-white">High Competitive</div>
                          </div>
                       </div>
                    </div>
                    
                    <div className="p-10 grid md:grid-cols-2 gap-10">
                       <div className="space-y-8">
                          <h4 className="font-serif font-bold text-[#00204E] text-2xl flex items-center gap-3">
                             <GraduationCap className="w-6 h-6 text-blue-600" />
                             Core Degrees & Requirements
                          </h4>
                          <div className="space-y-4">
                             {uni.degrees.map((deg, i) => (
                               <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                  <div className="flex justify-between items-start mb-4">
                                     <h5 className="font-bold text-[#00204E] text-lg">{deg.name}</h5>
                                     <span className="text-[9px] font-bold bg-white px-2.5 py-1 rounded-full text-slate-500 shadow-sm">{deg.duration}</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-3 mb-6">
                                     <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                                        <div className="text-[8px] font-bold text-slate-400 uppercase mb-1">NCEA</div>
                                        <div className="text-xs font-bold text-[#00204E]">{deg.generalRequirements.ncea.rankScore}</div>
                                     </div>
                                     <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                                        <div className="text-[8px] font-bold text-slate-400 uppercase mb-1">IB</div>
                                        <div className="text-xs font-bold text-[#00204E]">{deg.generalRequirements.ib.points}</div>
                                     </div>
                                     <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                                        <div className="text-[8px] font-bold text-slate-400 uppercase mb-1">Cambridge</div>
                                        <div className="text-xs font-bold text-[#00204E]">{deg.generalRequirements.cambridge.ucasPoints}</div>
                                     </div>
                                  </div>
                                  <div className="space-y-4">
                                     {deg.majors.map((maj, mi) => (
                                       <div key={mi} className="bg-white p-4 rounded-2xl border border-slate-100 group hover:border-blue-400 transition-colors">
                                          <div className="flex items-center gap-3 mb-2">
                                             <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                             <div className="font-bold text-sm text-[#00204E]">{maj.name}</div>
                                          </div>
                                          <p className="text-xs text-slate-500 leading-relaxed font-medium mb-3">{maj.description}</p>
                                          <div className="flex items-center gap-2">
                                             <Briefcase className="w-3 h-3 text-slate-300" />
                                             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Careers: {maj.careerPath.join(' • ')}</span>
                                          </div>
                                       </div>
                                     ))}
                                  </div>
                               </div>
                             ))}
                          </div>
                       </div>

                       <div className="space-y-8">
                          <h4 className="font-serif font-bold text-[#00204E] text-2xl flex items-center gap-3">
                             <Award className="w-6 h-6 text-amber-500" />
                             Prerequisites & Logic
                          </h4>
                          <div className="bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100">
                             <h5 className="font-bold text-amber-900 mb-4">MANDATORY SUBJECTS</h5>
                             <div className="flex flex-wrap gap-2 mb-8">
                                {uni.degrees[0]?.generalRequirements?.ncea?.specificRequirements?.map((p, i) => (
                                   <span key={i} className="px-4 py-2 bg-white rounded-xl text-xs font-bold text-amber-700 shadow-sm border border-amber-200">{p}</span>
                                ))}
                                {uni.degrees[0]?.majors?.[0]?.subjectRecommendations?.essential?.map((p, i) => (
                                   <span key={`essential-${i}`} className="px-4 py-2 bg-white rounded-xl text-xs font-bold text-amber-700 shadow-sm border border-amber-200">{p}</span>
                                ))}
                             </div>
                             <div className="space-y-4">
                                <div className="flex gap-4">
                                   <div className="p-2 bg-white rounded-lg h-fit shadow-sm"><Zap className="w-4 h-4 text-amber-600" /></div>
                                   <p className="text-xs text-amber-800 leading-relaxed font-medium">
                                      {uni.name} utilizes weighted Rank Scores. Excellence credits in STEM subjects are weighted 2.5x more effectively for {uni.degrees[0].name}.
                                   </p>
                                </div>
                                <div className="flex gap-4">
                                   <div className="p-2 bg-white rounded-lg h-fit shadow-sm"><AlertTriangle className="w-4 h-4 text-amber-600" /></div>
                                   <p className="text-xs text-amber-800 leading-relaxed font-medium">
                                      For AU applicants from SKC, IB is generally the preferred pathway for high-tier Go8 entry like {uni.name}.
                                   </p>
                                </div>
                             </div>
                          </div>
                          <button className="w-full flex items-center justify-center gap-3 py-5 bg-slate-900 text-white rounded-2xl font-bold shadow-xl hover:bg-black transition-all">
                             Official Admissions Guide <ExternalLink className="w-4 h-4" />
                          </button>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
           )}
        </div>
      )}

      {/* QUALIFICATION SYSTEMS (Kept from previous version but refined) */}
      {activeTab === 'QUAL' && (
         <div className="space-y-8">
            {/* Curriculum Effort Comparison */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
               <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-indigo-50 rounded-xl"><BarChart3 className="w-6 h-6 text-indigo-600" /></div>
                  <h3 className="font-serif font-bold text-2xl text-[#00204E]">Curriculum Effort Comparison</h3>
               </div>
               <CurriculumEffortComparison />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-4 mb-6">
                     <div className="p-3 bg-emerald-50 rounded-xl"><Calculator className="w-6 h-6 text-emerald-600" /></div>
                     <h3 className="font-serif font-bold text-2xl text-[#00204E]">NCEA UE Threshold</h3>
                  </div>
                  <ul className="space-y-4">
                     <li className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <div>
                           <div className="font-bold text-sm text-[#00204E]">L3 Requirement</div>
                           <p className="text-xs text-slate-500 mt-1">80 total credits at Level 3 including Approved Subjects.</p>
                        </div>
                     </li>
                     <li className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <div>
                           <div className="font-bold text-sm text-[#00204E]">The 3-Subject Rule</div>
                           <p className="text-xs text-slate-500 mt-1">Min 14 credits in EACH of 3 approved subjects (Total 42).</p>
                        </div>
                     </li>
                     <li className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <div>
                           <div className="font-bold text-sm text-[#00204E]">Literacy & Numeracy</div>
                           <p className="text-xs text-slate-500 mt-1">10 Literacy (5R/5W) and 10 Numeracy credits required.</p>
                        </div>
                     </li>
                  </ul>
               </div>
               
               <div className="space-y-6">
                  <div className="bg-[#00204E] text-white p-8 rounded-[2.5rem] shadow-xl">
                     <h4 className="font-serif font-bold text-xl mb-4">Rank Score Calculation</h4>
                     <div className="space-y-3 mb-6">
                        <div className="flex justify-between items-center text-sm border-b border-white/10 pb-2">
                           <span className="opacity-70">Excellence Credits</span>
                           <span className="font-bold text-sky-300">4 Points</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-b border-white/10 pb-2">
                           <span className="opacity-70">Merit Credits</span>
                           <span className="font-bold text-blue-300">3 Points</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                           <span className="opacity-70">Achieved Credits</span>
                           <span className="font-bold text-slate-400">2 Points</span>
                        </div>
                     </div>
                     <p className="text-xs text-blue-200 italic leading-relaxed">
                        Based on best 80 credits at Level 3. Max score: 320. 
                        Medicine/Law targets typically require 280+.
                     </p>
                  </div>

                  {/* Subject Recommendations & Opportunity Costs */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-[2.5rem] border border-green-100 shadow-sm">
                     <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-green-100 rounded-xl"><Target className="w-6 h-6 text-green-600" /></div>
                        <h4 className="font-serif font-bold text-xl text-[#00204E]">Subject Recommendations</h4>
                     </div>
                     <div className="space-y-4">
                        <div className="bg-white p-4 rounded-2xl border border-green-200">
                           <div className="font-bold text-sm text-[#00204E] mb-2">Understanding Opportunity Costs</div>
                           <p className="text-xs text-slate-600 leading-relaxed">
                              Each subject choice opens or closes doors to different degrees and majors. 
                              Our system analyzes what becomes available or unavailable with each subject combination.
                           </p>
                        </div>
                        <div className="bg-white p-4 rounded-2xl border border-green-200">
                           <div className="font-bold text-sm text-[#00204E] mb-2">Effort vs Reward</div>
                           <p className="text-xs text-slate-600 leading-relaxed">
                              Different curricula require different effort levels. Consider the workload 
                              and assessment types when choosing your pathway.
                           </p>
                        </div>
                        <div className="bg-white p-4 rounded-2xl border border-green-200">
                           <div className="font-bold text-sm text-[#00204E] mb-2">Prerequisite Tracking</div>
                           <p className="text-xs text-slate-600 leading-relaxed">
                              Plan your subjects year-by-year to ensure you meet all prerequisites 
                              for your target degree and major.
                           </p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

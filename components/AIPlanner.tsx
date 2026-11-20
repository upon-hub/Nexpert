import React, { useEffect, useState } from 'react';
import { generateStrategicPlan, chatWithCounselor, RATE_LIMIT_SENTINEL } from '../services/geminiService';
import { StudentProfile, AIResponse } from '../types';
import Dashboard from './Dashboard';
import DoorsDashboard from './DoorsDashboard';
import { SystemGuide } from './SystemGuide';
import { Sparkles, Loader2, Calendar, Send, Activity, Clock, Zap, Flag, Award, BookOpen, RefreshCw, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardBody, CardFooter } from './ui/Card';

interface AIPlannerProps {
  student: StudentProfile;
  activeView: 'roadmap' | 'term' | 'weekly' | 'system' | 'doors';
}

const AIPlanner: React.FC<AIPlannerProps> = ({ student, activeView }) => {
  const [plan, setPlan] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  
  const [termViewYear, setTermViewYear] = useState<number>(student.currentYearLevel);

  useEffect(() => {
    setLoading(true);
    setTermViewYear(student.currentYearLevel);

    const fetchPlan = async () => {
      try {
        const data = await generateStrategicPlan(student);
        if (data.strategicAnalysis === RATE_LIMIT_SENTINEL) {
          setRateLimited(true);
          setPlan(null);
        } else {
          setRateLimited(false);
          setPlan(data);
        }
      } catch (e) {
        setPlan(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, [
    student.id, 
    student.currentYearLevel, 
    student.age, 
    student.interests.join(','), 
    student.targetUniversities.join(','),
    student.degreeTarget,
    student.majorTarget
  ]);

  const handleSendMessage = async () => {
      if (!chatInput.trim()) return;
      
      const newMessage = { role: 'user' as const, text: chatInput };
      setChatHistory(prev => [...prev, newMessage]);
      setChatInput("");
      setChatLoading(true);

      const contextAwareMessage = chatHistory.length === 0 
        ? `Context: Student is ${student.name}. Year ${student.currentYearLevel}. Goal: ${student.degreeTarget} in ${student.majorTarget}. Question: ${chatInput}` 
        : chatInput;

      try {
        const responseText = await chatWithCounselor(chatHistory, contextAwareMessage);
        if (responseText === RATE_LIMIT_SENTINEL) {
          setRateLimited(true);
          setChatHistory(prev => [...prev, { role: 'model', text: "You've used all your free AI requests. Upgrade to continue." }]);
        } else {
          setChatHistory(prev => [...prev, { role: 'model', text: responseText }]);
        }
      } catch (e) {
          console.error("Chat Error:", e);
          setChatHistory(prev => [...prev, { role: 'model', text: "Connection issues. Please try again." }]);
      } finally {
          setChatLoading(false);
      }
  };

  if (activeView === 'doors') {
    return <DoorsDashboard student={student} />;
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] animate-in fade-in duration-500">
        <div className="relative">
            <div className={`w-24 h-24 rounded-full border-[6px] border-slate-100 border-t-[#0ea5e9] animate-spin`}></div>
            <div className="absolute inset-0 flex items-center justify-center font-serif font-medium text-[#1F1A17] text-sm">P</div>
        </div>
        <h3 className="text-lg font-serif font-medium text-[#1F1A17] mt-4 mb-3">Analyzing Journey...</h3>
        <p className="text-slate-500 text-sm font-medium">Calibrating for {student.degreeTarget || 'Future Degree'}</p>
        <div className="mt-4 flex gap-2">
           <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
           <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
           <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
        </div>
      </div>
    );
  }

  if (rateLimited) {
    return (
      <div className="flex min-h-[600px] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#0284c7]/40 bg-[#f0f9ff] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0ea5e9] text-white">
            <Sparkles className="h-7 w-7" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-[#1a1613]">You've used your free AI requests</h3>
          <p className="mt-3 text-sm leading-relaxed text-[#6b736d]">
            Your free plan includes a limited number of AI analyses. Your door status is still
            available — upgrade to continue with AI strategic plans, counselling and recommendations.
          </p>
          <button
            onClick={() => { window.location.href = '/pricing'; }}
            className="mt-6 w-full rounded-xl bg-[#0ea5e9] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0284c7]"
          >
            Upgrade to continue
          </button>
        </div>
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5">
       <div className="min-w-0">
          {activeView === 'roadmap' && <Dashboard student={student} plan={plan} />}
          {activeView === 'system' && <SystemGuide />}
          {activeView === 'term' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                   <div className="bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] text-white p-5">
                      <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
                        <div className="flex items-center gap-5">
                           <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                               <Flag className="w-8 h-8 text-sky-300" />
                           </div>
                           <div>
                              <h2 className="text-xl font-serif font-medium">Term Roadmap</h2>
                              <p className="text-blue-200 text-sm mt-1">4-Term performance cycle for Year {termViewYear}.</p>
                           </div>
                        </div>
                        <div className="flex bg-white/10 p-1.5 rounded-2xl backdrop-blur-md">
                           {[student.currentYearLevel, student.currentYearLevel + 1].filter(y => y <= 13).map(yr => (
                             <button 
                               key={yr}
                               onClick={() => setTermViewYear(yr)}
                               className={`px-6 py-2 rounded-xl text-xs font-medium transition-all ${termViewYear === yr ? 'bg-white text-[#1F1A17] shadow-sm' : 'text-blue-200 hover:text-white'}`}
                             >
                                Year {yr}
                             </button>
                           ))}
                        </div>
                      </div>
                   </div>
                   <div className="p-6 grid md:grid-cols-2 2xl:grid-cols-3 gap-4">
                      {(termViewYear === student.currentYearLevel ? plan.termPlan : (plan.year12TermPlan || [])).map((term, idx) => (
                         <Card key={idx} variant="subtle" size="md">
                            <CardHeader
                               eyebrow={`Quarter ${term.term}`}
                               title={`Term ${term.term}`}
                               titleAs="h3"
                            />
                            <CardBody>
                               <div className="relative pl-5 border-l-2 border-blue-600/20">
                                  <h4 className="text-[10px] font-medium text-blue-600 uppercase tracking-widest mb-1.5">Academic Focus</h4>
                                  <p className="text-xs text-slate-700 leading-relaxed font-semibold">{term.academicFocus}</p>
                               </div>
                               <div className="relative pl-5 border-l-2 border-amber-600/20">
                                  <h4 className="text-[10px] font-medium text-amber-600 uppercase tracking-widest mb-1.5">Growth & Routine</h4>
                                  <p className="text-xs text-slate-700 leading-relaxed font-semibold">{term.sportFocus}</p>
                               </div>
                            </CardBody>
                            <CardFooter>
                               <h5 className="text-[9px] font-medium text-slate-400 uppercase tracking-widest mb-3">Key Milestones</h5>
                               <div className="space-y-2">
                                  {term.keyDates.map((date, i) => (
                                     <div key={i} className="flex items-center gap-2 text-[10px] text-slate-600 font-medium">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                        {date}
                                     </div>
                                  ))}
                               </div>
                            </CardFooter>
                         </Card>
                      ))}
                   </div>
                </div>
             </div>
          )}
          {activeView === 'weekly' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                   <div className="bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] text-white p-5">
                       <div className="flex items-center gap-5">
                         <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                             <Calendar className="w-8 h-8 text-emerald-300" />
                         </div>
                         <div>
                            <h2 className="text-xl font-serif font-medium">Performance Sync</h2>
                            <p className="text-blue-200 text-sm mt-1">Full 7-day routine mapping for {student.name}.</p>
                         </div>
                      </div>
                   </div>
                   <div className="p-6 space-y-4">
                      {plan.weeklySchedule.days.map((day, idx) => (
                         <div key={idx} className="bg-slate-50/50 rounded-2xl p-6 border border-slate-100 hover:bg-white hover:shadow-sm transition-all flex flex-col lg:flex-row gap-4">
                            <div className="lg:w-32 shrink-0 flex items-center justify-center lg:justify-start border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0">
                               <span className="font-serif font-medium text-lg text-[#1F1A17]">{day.name}</span>
                            </div>
                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                               {day.items.map((item, i) => (
                                  <Card
                                     key={i}
                                     as="div"
                                     size="sm"
                                     variant="subtle"
                                     className={`justify-between transition-transform hover:scale-[1.03] ${
                                         item.type === 'Sport' ? 'bg-orange-50/50 border-orange-100' :
                                         item.type === 'Academic' ? 'bg-blue-50/50 border-blue-100' :
                                         item.type === 'Recovery' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-slate-100'
                                     }`}
                                  >
                                     <div className="text-[8px] font-medium text-slate-400 uppercase mb-1">{item.time}</div>
                                     <div className="text-[11px] font-medium text-[#1F1A17] mb-2 leading-tight">{item.activity}</div>
                                     <div className={`text-[8px] self-start px-2 py-0.5 rounded-full font-medium uppercase tracking-widest ${
                                         item.intensity === 'High' ? 'bg-red-100 text-red-700' :
                                         item.intensity === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                     }`}>{item.intensity}</div>
                                  </Card>
                               ))}
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
             </div>
          )}
       </div>
       <div className="min-w-0">
           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col xl:h-[calc(100vh-96px)] xl:sticky xl:top-6 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] text-white">
                 <h3 className="font-medium text-sm flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-sky-300" />
                    Pathly Advisor
                 </h3>
                 <p className="text-[10px] text-blue-200 mt-2 font-medium opacity-90 uppercase tracking-widest">Consultancy Mode Active</p>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20 custom-scrollbar">
                 {chatHistory.length === 0 && (
                    <div className="text-center text-slate-400 text-sm mt-6 px-2">
                       <div className={`w-10 h-10 bg-white border border-slate-200 rounded-[1.25rem] flex items-center justify-center mx-auto mb-6 shadow-sm`}>
                          <Zap className={`w-8 h-8 text-${student.profileColor}-600`} />
                       </div>
                       <p className="mb-4 font-serif text-[#1F1A17] font-medium text-lg leading-tight px-4">AI Counselor</p>
                       <div className="space-y-3">
                          <button className="block w-full text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 text-[#1F1A17] text-xs font-medium shadow-sm transition-all hover:translate-x-1" onClick={() => setChatInput(`How does ${student.degreeTarget} change my subject selection?`)}>
                             "Impact of ${student.degreeTarget}?"
                          </button>
                       </div>
                    </div>
                 )}
                 {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                       <div className={`max-w-[90%] rounded-[1.25rem] px-5 py-4 text-sm leading-relaxed shadow-sm font-medium ${
                           msg.role === 'user' 
                             ? `bg-${student.profileColor}-600 text-white rounded-br-none` 
                             : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                       }`}>
                          {msg.text}
                       </div>
                    </div>
                 ))}
                 {chatLoading && (
                    <div className="flex justify-start">
                       <div className="bg-white border border-slate-200 rounded-[1.25rem] rounded-bl-none p-5 shadow-sm">
                          <Loader2 className={`w-6 h-6 animate-spin text-${student.profileColor}-600`} />
                       </div>
                    </div>
                 )}
              </div>
              <div className="p-5 border-t border-slate-100 bg-white">
                 <div className="flex gap-3">
                    <input 
                       type="text" 
                       className="flex-1 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9] bg-slate-50 font-medium"
                       placeholder="Ask about your path..."
                       value={chatInput}
                       onChange={(e) => setChatInput(e.target.value)}
                       onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button 
                       onClick={handleSendMessage}
                       disabled={chatLoading}
                       className={`bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] text-white p-4 rounded-2xl hover:brightness-110 disabled:opacity-50 shadow-sm transition-all active:scale-90`}
                    >
                       <Send className="w-5 h-5" />
                    </button>
                 </div>
              </div>
           </div>
       </div>
    </div>
  );
};

export default AIPlanner;

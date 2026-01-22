
import React, { useState, useEffect } from 'react';
import { StudentProfile, ParentProfile, CurriculumType } from './types';
import { db } from './services/mockDb';
import { UNIVERSITY_DB } from './services/universityData';
import { authService } from './services/authService';
import AIPlanner from './components/AIPlanner';
import Registration from './components/Registration';
import { 
  Menu, X, Calendar, Flag, BookOpen, GraduationCap, ChevronRight, 
  PlusCircle, RefreshCw, Edit2, Trash2, Save, User, Users, LogOut, ShieldCheck,
  Lock, ArrowLeft, Settings, Search, MapPin, Sparkles, Target, Zap, 
  ArrowRight, CheckCircle, Award, BarChart3, Globe, Briefcase, Clock, Mail
} from 'lucide-react';

function App() {
  const [authState, setAuthState] = useState<'landing' | 'login' | 'register' | 'portal-select' | 'active'>('landing');
  const [parents, setParents] = useState<ParentProfile[]>([]);
  const [activeParentId, setActiveParentId] = useState<string | null>(null);
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [currentView, setCurrentView] = useState<'roadmap' | 'term' | 'weekly' | 'system' | 'profiles' | 'review' | 'history'>('roadmap');
  const [portalType, setPortalType] = useState<'parent' | 'student' | null>(null);
  const [wizardStep, setWizardStep] = useState(0); // 0 = assessment, 1-4 = wizard steps
  const [reviewingProfileId, setReviewingProfileId] = useState<string | null>(null);
  const [viewingHistoryFor, setViewingHistoryFor] = useState<string | null>(null);
  const [assessmentResults, setAssessmentResults] = useState<AssessmentProfile | null>(null);
  const [showAssessment, setShowAssessment] = useState(false);
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Form State for Editing/Wizard
  const [editForm, setEditForm] = useState({
    name: '',
    age: 15,
    yearLevel: 11,
    curriculum: 'NCEA' as CurriculumType,
    interests: '',
    degree: '',
    major: '',
    targetUni: ''
  });

  // Initialize assessment results in form if available
  useEffect(() => {
    if (assessmentResults?.aiRecommendations) {
      if (assessmentResults.aiRecommendations.suggestedUniversities.length > 0) {
        setEditForm(prev => ({
          ...prev,
          targetUni: assessmentResults.aiRecommendations!.suggestedUniversities[0]
        }));
      }
      if (assessmentResults.aiRecommendations.suggestedMajors.length > 0) {
        setEditForm(prev => ({
          ...prev,
          major: assessmentResults.aiRecommendations!.suggestedMajors[0]
        }));
      }
    }
  }, [assessmentResults]);

  useEffect(() => {
    setParents(db.getParents());
    
    // Check for existing session on mount
    const session = authService.getCurrentSession();
    if (session) {
      const user = authService.getCurrentUser();
      if (user) {
        if (user.accountType === 'parent') {
          setActiveParentId(user.id);
          setPortalType('parent');
        } else {
          setPortalType('student');
        }
        setAuthState('portal-select');
      }
    }
  }, []);

  const activeParent = parents.find(p => p.id === activeParentId);
  const students = db.getStudents(
    portalType === 'parent' 
      ? (activeParentId || 'NONE') 
      : 'standalone_user'
  );
  const activeStudent = students.find(s => s.id === activeStudentId);
  const selectedUniObj = UNIVERSITY_DB.find(u => u.name === editForm.targetUni);

  const handleSaveStudent = () => {
    const original = students.find(s => s.id === editingStudentId);
    const user = authService.getCurrentUser();
    
    const updated: StudentProfile = {
      ...(original || {
        id: `s${Date.now()}`,
        parentId: portalType === 'parent' ? activeParentId! : 'standalone_user',
        school: "Elite Academy",
        sports: [],
        acceleratedSubjects: [],
        profileColor: 'blue',
        targetYearLevel: 13,
        createdAt: new Date().toISOString()
      }),
      name: editForm.name || "Scholar",
      age: Number(editForm.age),
      currentYearLevel: Number(editForm.yearLevel),
      curriculum: editForm.curriculum,
      interests: editForm.interests.split(',').map(i => i.trim()).filter(i => i),
      degreeTarget: editForm.degree,
      majorTarget: editForm.major,
      targetUniversities: editForm.targetUni ? [editForm.targetUni] : ["Top Tier University"],
      updatedAt: new Date().toISOString(),
      assessmentProfile: assessmentResults || undefined,
      assessmentCompleted: !!assessmentResults
    };

    // Create revision if updating existing profile
    if (original && user) {
      profileHistoryService.createRevision(original.id, original, updated, user.id);
    }

    db.saveStudent(updated);
    setEditingStudentId(null);
    setIsAddingNew(false);
    setWizardStep(0);
    setAssessmentResults(null);
    setCurrentView('profiles');
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError('');
    
    try {
      const session = authService.login(loginEmail, loginPassword, rememberMe);
      const user = authService.getCurrentUser();
      
      if (user) {
        if (user.accountType === 'parent') {
          setActiveParentId(user.id);
          setPortalType('parent');
        } else {
          setPortalType('student');
        }
        setAuthState('portal-select');
      }
    } catch (error: any) {
      setLoginError(error.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleLogout = () => {
    authService.logout();
    setAuthState('landing');
    setActiveParentId(null);
    setActiveStudentId(null);
    setPortalType(null);
    setLoginEmail('');
    setLoginPassword('');
  };

  // 1. LANDING PAGE
  if (authState === 'landing') {
    return (
      <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
        {/* Navigation */}
        <nav className="flex items-center justify-between px-8 md:px-24 py-8 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">N</div>
            <span className="text-2xl font-serif font-bold tracking-tight text-indigo-950">Nexpert.app</span>
          </div>
          <div className="hidden md:flex items-center gap-10 text-sm font-bold text-slate-500 uppercase tracking-widest">
            <a href="#" className="hover:text-indigo-600">Methodology</a>
            <a href="#" className="hover:text-indigo-600">Universities</a>
            <a href="#" className="hover:text-indigo-600">Pricing</a>
          </div>
          <button onClick={() => setAuthState('login')} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:scale-105 transition-all">Get Started</button>
        </nav>

        {/* Hero Section */}
        <section className="px-8 md:px-24 py-20 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4" /> Next-Gen Academic Architect
            </div>
            <h1 className="text-6xl md:text-7xl font-serif font-black text-indigo-950 leading-[1.1]">Architect Your <span className="text-indigo-600">Destiny.</span></h1>
            <p className="text-xl text-slate-500 leading-relaxed max-w-lg">
              Precision mapping for elite students across IB, NCEA, and Cambridge. From subject choice to Go8 acceptance, Nexpert designs the perfect pathway.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button onClick={() => setAuthState('login')} className="px-10 py-5 bg-indigo-950 text-white rounded-3xl font-bold text-lg flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-2xl">Start Free Journey <ArrowRight className="w-5 h-5" /></button>
              <button className="px-10 py-5 bg-white border border-slate-200 text-slate-900 rounded-3xl font-bold text-lg hover:bg-slate-50 transition-all">View Demo</button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-100 rounded-full blur-3xl opacity-60"></div>
            <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 relative z-10 space-y-8 transform rotate-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600"><GraduationCap className="w-6 h-6" /></div>
                <div><h4 className="font-bold text-lg">UoA Engineering</h4><p className="text-xs text-slate-400 font-bold uppercase tracking-tighter">Confidence: 94%</p></div>
              </div>
              <div className="space-y-4">
                 <div className="h-2 bg-slate-50 rounded-full overflow-hidden"><div className="h-full bg-indigo-600 w-3/4"></div></div>
                 <div className="grid grid-cols-2 gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <div className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Calculus HL</div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Physics HL</div>
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="bg-slate-50 py-32 px-8 md:px-24">
           <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
              {[
                { title: "Pathway Precision", icon: BarChart3, desc: "Calibrate your Rank Score or ATAR for global standards." },
                { title: "Subject Architect", icon: Target, desc: "Automatic prerequisite matching for high-tier degrees." },
                { title: "SaaS Multi-Tenant", icon: Users, desc: "Individual profiles for siblings or students under one parent account." }
              ].map((f, i) => (
                <div key={i} className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 space-y-6">
                   <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center"><f.icon className="w-8 h-8" /></div>
                   <h3 className="text-2xl font-serif font-bold text-indigo-950">{f.title}</h3>
                   <p className="text-slate-500 leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
           </div>
        </section>
      </div>
    );
  }

  // 2. REGISTRATION PAGE
  if (authState === 'register') {
    return (
      <Registration
        onSuccess={() => {
          const user = authService.getCurrentUser();
          if (user?.accountType === 'parent') {
            setActiveParentId(user.id);
            setPortalType('parent');
          } else {
            setPortalType('student');
          }
          setAuthState('portal-select');
        }}
        onBack={() => setAuthState('login')}
      />
    );
  }

  // 3. LOGIN PAGE
  if (authState === 'login') {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[3rem] p-12 shadow-2xl border border-white">
          <button onClick={() => setAuthState('landing')} className="mb-10 text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-2 font-bold text-xs uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>
          <div className="text-center mb-10">
             <div className="w-20 h-20 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white font-bold text-3xl shadow-xl mx-auto mb-6">N</div>
             <h2 className="text-4xl font-serif font-bold text-indigo-950">Welcome Back</h2>
             <p className="text-slate-500 mt-2 font-medium">Continue your architectural journey.</p>
          </div>
          
          {loginError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full bg-slate-50 border border-slate-100 px-12 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium"
                  required
                />
              </div>
            </div>
            <div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-slate-50 border border-slate-100 px-12 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium"
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                />
                <span className="text-sm text-slate-600 font-medium">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  // Password reset functionality
                  if (loginEmail) {
                    authService.requestPasswordReset(loginEmail);
                    alert('Password reset instructions sent to your email (mock implementation)');
                  } else {
                    alert('Please enter your email address first');
                  }
                }}
                className="text-sm text-indigo-600 hover:underline font-semibold"
              >
                Forgot password?
              </button>
            </div>
            <button
              type="submit"
              className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:brightness-110 active:scale-95 transition-all text-lg mt-4"
            >
              Sign In
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500">
              Don't have an account?{' '}
              <button
                onClick={() => setAuthState('register')}
                className="text-indigo-600 hover:underline font-semibold"
              >
                Sign Up
              </button>
            </p>
          </div>

          <div className="mt-10 text-center">
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Secure AES-256 Encrypted Session</p>
          </div>
        </div>
      </div>
    );
  }

  // 4. PORTAL SELECTOR
  if (authState === 'portal-select') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-16">
             <h1 className="text-5xl font-serif font-black text-indigo-950 mb-3">Identity Access</h1>
             <p className="text-slate-500 font-medium text-lg">Select your secure workspace to continue.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <button onClick={() => { setPortalType('parent'); setAuthState('active'); }} className="group bg-white p-12 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:border-indigo-300 transition-all flex flex-col items-center gap-8 relative overflow-hidden">
                <div className="w-24 h-24 rounded-3xl bg-indigo-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><Users className="w-12 h-12" /></div>
                <div className="text-center">
                   <h3 className="text-3xl font-bold text-indigo-950">Family Portal</h3>
                   <p className="text-sm text-slate-400 mt-2 leading-relaxed font-medium">Manage multiple students under one account.</p>
                </div>
             </button>
             <button onClick={() => { setPortalType('student'); setAuthState('active'); setActiveStudentId('s-standalone'); }} className="group bg-white p-12 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:border-emerald-300 transition-all flex flex-col items-center gap-8 relative overflow-hidden">
                <div className="w-24 h-24 rounded-3xl bg-indigo-950 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><User className="w-12 h-12" /></div>
                <div className="text-center">
                   <h3 className="text-3xl font-bold text-indigo-950">Independent</h3>
                   <p className="text-sm text-slate-400 mt-2 leading-relaxed font-medium">A personal workspace for scholarly focus.</p>
                </div>
             </button>
          </div>
          <button onClick={() => setAuthState('login')} className="mt-12 mx-auto block text-slate-400 font-bold hover:text-indigo-600 transition-colors uppercase tracking-widest text-xs">Switch User</button>
        </div>
      </div>
    );
  }

  // 5. MAIN APP LOGIC (Wizard/Dashboard)
  if (authState === 'active' && !activeStudentId && currentView !== 'review' && currentView !== 'history') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-16">
            <div>
               <h1 className="text-4xl font-serif font-black text-indigo-950">Student Profiles</h1>
               <p className="text-slate-400 font-medium">Select a journey to continue architecting.</p>
            </div>
            <button onClick={() => { setIsAddingNew(true); setWizardStep(1); }} className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg flex items-center gap-3 hover:scale-105 transition-all"><PlusCircle className="w-5 h-5" /> Add Student</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {students.map(s => (
              <div key={s.id} className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-sm hover:shadow-2xl transition-all flex flex-col group relative overflow-hidden">
                <div className={`w-20 h-20 rounded-2xl bg-${s.profileColor}-600 text-white flex items-center justify-center text-3xl font-serif font-bold shadow-xl mb-10 transform group-hover:-rotate-3 transition-transform`}>{s.name[0]}</div>
                <div className="flex-1 space-y-6 mb-12">
                   <div>
                      <h3 className="text-3xl font-bold text-indigo-950 leading-tight group-hover:text-indigo-600 transition-colors">{s.name}</h3>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">Year {s.currentYearLevel} — {s.curriculum}</p>
                   </div>
                   <div className="space-y-3">
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-600"><Target className="w-4 h-4 text-slate-300" /> {s.degreeTarget || 'Unset Goal'}</div>
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-600"><MapPin className="w-4 h-4 text-slate-300" /> {s.targetUniversities[0]}</div>
                   </div>
                </div>
                <button onClick={() => setActiveStudentId(s.id)} className="w-full bg-indigo-950 text-white py-5 rounded-3xl font-bold hover:scale-[1.02] shadow-2xl transition-all flex items-center justify-center gap-4 text-lg">Open Path <ChevronRight className="w-6 h-6" /></button>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Manager View */}
        {currentView === 'profiles' && (
          <ProfileManager
            onSelectProfile={(profileId) => {
              setActiveStudentId(profileId);
              setCurrentView('roadmap');
            }}
            onEditProfile={(profileId) => {
              setReviewingProfileId(profileId);
              setCurrentView('review');
            }}
            onAddNew={() => {
              setIsAddingNew(true);
              setWizardStep(1);
            }}
          />
        )}

        {/* SMART WIZARD / SURVEY MODAL */}
        {(editingStudentId || isAddingNew) && (
          <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-xl z-[100] flex items-center justify-center p-6 overflow-y-auto">
             <div className="bg-white rounded-[3rem] w-full max-w-4xl p-16 shadow-2xl animate-in zoom-in-95 duration-300 relative my-auto">
                <div className="absolute top-0 left-0 w-full h-3 bg-slate-50 rounded-t-full overflow-hidden">
                   <div className="h-full bg-indigo-600 transition-all duration-700 ease-out" style={{ width: `${(wizardStep === 0 ? 0 : wizardStep / 4) * 100}%` }}></div>
                </div>

                <div className="flex justify-between items-start mb-16">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-indigo-50 rounded-[1.25rem] flex items-center justify-center text-indigo-600">
                      {wizardStep === 1 && <User className="w-8 h-8" />}
                      {wizardStep === 2 && <BookOpen className="w-8 h-8" />}
                      {wizardStep === 3 && <Target className="w-8 h-8" />}
                      {wizardStep === 4 && <Briefcase className="w-8 h-8" />}
                    </div>
                    <div>
                      <h2 className="text-4xl font-serif font-black text-indigo-950">
                        {wizardStep === 1 && "Scholarly Identity"}
                        {wizardStep === 2 && "Academic Framework"}
                        {wizardStep === 3 && "University Goals"}
                        {wizardStep === 4 && "Interests & Routine"}
                      </h2>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Survey Step {wizardStep} of 4</p>
                    </div>
                  </div>
                  <button onClick={() => { setIsAddingNew(false); }} className="p-4 hover:bg-slate-50 rounded-full transition-colors"><X className="w-7 h-7 text-slate-300" /></button>
                </div>

                {/* Wizard Steps Content */}
                <div className="min-h-[350px]">
                  {wizardStep === 0 && (
                    <AssessmentWizard
                      onComplete={(profile) => {
                        setAssessmentResults(profile);
                        setWizardStep(1);
                      }}
                      onSkip={() => setWizardStep(1)}
                    />
                  )}
                  {wizardStep === 1 && (
                    <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                       <div className="grid grid-cols-2 gap-10">
                          <div className="space-y-4">
                             <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Full Scholar Name</label>
                             <input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full bg-slate-50 border border-slate-100 px-8 py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-xl" placeholder="e.g. Leo Robertson" />
                          </div>
                          <div className="space-y-4">
                             <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Current Age</label>
                             <input type="number" value={editForm.age} onChange={e => setEditForm({...editForm, age: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-100 px-8 py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-xl" />
                          </div>
                       </div>
                       <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Current School Year</label>
                          <div className="grid grid-cols-5 gap-4">
                             {[9, 10, 11, 12, 13].map(yr => (
                               <button key={yr} onClick={() => setEditForm({...editForm, yearLevel: yr})} className={`py-6 rounded-[1.5rem] border font-black text-lg transition-all ${editForm.yearLevel === yr ? 'bg-indigo-950 text-white border-indigo-950 shadow-2xl' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-300'}`}>Year {yr}</button>
                             ))}
                          </div>
                       </div>
                    </div>
                  )}

                  {wizardStep === 2 && (
                    <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                       <div className="space-y-6">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Select Active Curriculum</label>
                          <div className="grid grid-cols-3 gap-6">
                             {['NCEA', 'IB', 'Cambridge'].map(sys => (
                               <button key={sys} onClick={() => setEditForm({...editForm, curriculum: sys as CurriculumType})} className={`p-10 rounded-[2.5rem] border flex flex-col items-center gap-6 transition-all ${editForm.curriculum === sys ? 'bg-indigo-50 border-indigo-600 shadow-xl' : 'bg-slate-50 border-slate-100 opacity-60 hover:opacity-100'}`}>
                                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl ${editForm.curriculum === sys ? 'bg-indigo-600 text-white' : 'bg-white text-slate-300'}`}>{sys[0]}</div>
                                  <span className={`font-black text-xl ${editForm.curriculum === sys ? 'text-indigo-950' : 'text-slate-400'}`}>{sys}</span>
                               </button>
                             ))}
                          </div>
                       </div>
                       <div className="p-8 bg-indigo-50 rounded-[2rem] border border-indigo-100 flex items-start gap-6">
                          <ShieldCheck className="w-8 h-8 text-indigo-600 shrink-0" />
                          <p className="text-sm text-indigo-900 leading-relaxed font-semibold">Nexpert automatically calibrates Rank Scores, UCAS Tariffs, and IB Point requirements based on your selection.</p>
                       </div>
                    </div>
                  )}

                  {wizardStep === 3 && (
                    <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                       <div className="grid grid-cols-2 gap-10">
                          <div className="space-y-4">
                             <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global Destination</label>
                             <select value={editForm.targetUni} onChange={e => setEditForm({...editForm, targetUni: e.target.value})} className="w-full bg-slate-50 border border-slate-100 px-8 py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-lg">
                                <option value="">Select University</option>
                                {UNIVERSITY_DB.map(u => <option key={u.id} value={u.name}>{u.name} ({u.qsRank})</option>)}
                             </select>
                          </div>
                          <div className="space-y-4">
                             <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Aspirational Degree</label>
                             <select value={editForm.degree} onChange={e => setEditForm({...editForm, degree: e.target.value})} className="w-full bg-slate-50 border border-slate-100 px-8 py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-lg" disabled={!selectedUniObj}>
                                <option value="">Select Degree</option>
                                {selectedUniObj?.degrees.map((d, i) => <option key={i} value={d.name}>{d.name}</option>)}
                             </select>
                          </div>
                       </div>
                       <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Focus Major / Specialization</label>
                          <select value={editForm.major} onChange={e => setEditForm({...editForm, major: e.target.value})} className="w-full bg-slate-50 border border-slate-100 px-8 py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-lg" disabled={!editForm.degree}>
                             <option value="">Select Major</option>
                             {selectedUniObj?.degrees.find(d => d.name === editForm.degree)?.majors.map((m, i) => <option key={i} value={m.name}>{m.name}</option>)}
                          </select>
                       </div>
                    </div>
                  )}

                  {wizardStep === 4 && (
                    <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                       <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Passions & High-Performance Routine</label>
                          <textarea value={editForm.interests} onChange={e => setEditForm({...editForm, interests: e.target.value})} className="w-full bg-slate-50 border border-slate-100 px-8 py-6 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-lg h-44 resize-none" placeholder="e.g. Competitive Fencing, Machine Learning Research, Sustainability Advocacy..."></textarea>
                       </div>
                       <div className="bg-indigo-950 p-10 rounded-[2.5rem] text-white flex items-center justify-between shadow-2xl">
                          <div><h4 className="text-2xl font-serif font-black mb-1">Architecture Ready</h4><p className="text-indigo-300 text-sm font-medium">Calibrating pathways across {editForm.curriculum} for {editForm.targetUni}.</p></div>
                          <div className="p-5 bg-white/10 rounded-2xl"><Sparkles className="w-8 h-8 text-indigo-300" /></div>
                       </div>
                    </div>
                  )}
                </div>

                {/* Wizard Footer Controls */}
                {wizardStep > 0 && (
                  <div className="flex justify-between items-center mt-16 pt-10 border-t border-slate-50">
                     <button onClick={() => setWizardStep(prev => Math.max(1, prev - 1))} disabled={wizardStep === 1} className="px-10 py-4 font-black text-slate-400 hover:text-indigo-600 disabled:opacity-0 transition-all uppercase tracking-widest text-xs">Previous</button>
                     {wizardStep < 4 ? (
                       <button onClick={() => setWizardStep(prev => prev + 1)} className="bg-indigo-950 text-white px-12 py-5 rounded-3xl font-black text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all">Continue Journey</button>
                     ) : (
                       <button onClick={handleSaveStudent} className="bg-indigo-600 text-white px-16 py-6 rounded-[2rem] font-black text-xl shadow-2xl hover:brightness-110 active:scale-95 transition-all flex items-center gap-4">Finalize & Build <Sparkles className="w-6 h-6" /></button>
                     )}
                  </div>
                )}
             </div>
          </div>
        )}
      </div>
    );
  }

  // Profile Review View
  if (authState === 'active' && currentView === 'review' && reviewingProfileId) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-12">
        <div className="max-w-7xl mx-auto">
          <ProfileReview
            profileId={reviewingProfileId}
            onBack={() => {
              setReviewingProfileId(null);
              setCurrentView('profiles');
            }}
            onSave={() => {
              setReviewingProfileId(null);
              setCurrentView('profiles');
            }}
          />
        </div>
      </div>
    );
  }

  // Profile History View
  if (authState === 'active' && currentView === 'history' && viewingHistoryFor) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-12">
        <div className="max-w-7xl mx-auto">
          <ProfileHistory
            studentId={viewingHistoryFor}
            onBack={() => {
              setViewingHistoryFor(null);
              setCurrentView('profiles');
            }}
            onRestore={(profileId) => {
              setViewingHistoryFor(null);
              setCurrentView('profiles');
            }}
          />
        </div>
      </div>
    );
  }

  // 6. ACTIVE DASHBOARD
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside className="w-80 bg-white border-r border-slate-200 hidden md:flex flex-col sticky top-0 h-screen">
        <div className="p-12 flex items-center gap-4">
           <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-serif font-bold text-2xl shadow-xl">N</div>
           <span className="text-2xl font-serif font-black text-indigo-950 tracking-tighter">Nexpert</span>
        </div>
        <nav className="flex-1 p-6 space-y-3">
           {[
             { id: 'profiles', icon: Users, label: 'Profiles' },
             { id: 'roadmap', icon: GraduationCap, label: 'Architect' },
             { id: 'system', icon: Globe, label: 'University Repo' },
             { id: 'term', icon: Calendar, label: 'Term View' },
             { id: 'weekly', icon: Clock, label: 'Routine Sync' }
           ].map(item => (
             <button key={item.id} onClick={() => {
               if (item.id === 'profiles' && activeStudentId) {
                 setActiveStudentId(null);
               }
               setCurrentView(item.id as any);
             }} className={`w-full flex items-center gap-5 px-8 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${currentView === item.id ? 'bg-indigo-950 text-white shadow-2xl' : 'text-slate-400 hover:bg-slate-50 hover:text-indigo-950'}`}>
               <item.icon className={`w-5 h-5 ${currentView === item.id ? 'text-indigo-400' : 'text-slate-300'}`} /> {item.label}
             </button>
           ))}
        </nav>
        <div className="p-8 border-t border-slate-50">
           {activeStudent && (
             <>
               <button onClick={() => setActiveStudentId(null)} className="w-full flex items-center gap-4 p-5 rounded-3xl bg-slate-50 hover:bg-white border border-transparent hover:border-slate-100 transition-all group mb-3">
                  <div className={`w-14 h-14 rounded-2xl bg-${activeStudent.profileColor}-600 text-white flex items-center justify-center text-xl font-bold`}>{activeStudent.name[0]}</div>
                  <div className="text-left flex-1 min-w-0"><p className="text-sm font-black text-indigo-950 truncate">{activeStudent.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Switch Scholar</p></div>
                  <RefreshCw className="w-4 h-4 text-slate-300 group-hover:rotate-180 transition-all duration-700" />
               </button>
               <button 
                 onClick={() => {
                   setViewingHistoryFor(activeStudent.id);
                   setCurrentView('history');
                 }}
                 className="w-full flex items-center gap-3 p-4 rounded-2xl border border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-widest hover:bg-indigo-50 hover:text-indigo-600 transition-all mb-3"
               >
                 <History className="w-4 h-4" />
                 View History
               </button>
             </>
           )}
           <button onClick={handleLogout} className="w-full py-4 rounded-2xl border border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-all">Sign Out</button>
        </div>
      </aside>
      <main className="flex-1 p-16 overflow-y-auto">
         {activeStudent ? (
           <AIPlanner key={activeStudentId} student={activeStudent} activeView={currentView} />
         ) : currentView === 'profiles' ? (
           <ProfileManager
             onSelectProfile={(profileId) => {
               setActiveStudentId(profileId);
               setCurrentView('roadmap');
             }}
             onEditProfile={(profileId) => {
               setReviewingProfileId(profileId);
               setCurrentView('review');
             }}
             onAddNew={() => {
               setIsAddingNew(true);
               setWizardStep(1);
             }}
           />
         ) : null}
      </main>
    </div>
  );
}

export default App;

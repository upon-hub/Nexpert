
import React, { useState, useEffect } from 'react';
import { StudentProfile, CurriculumType, AssessmentProfile, LearningPath, Achievement } from './types';
import AchievementManager from './components/AchievementManager';
import { UNIVERSITY_DB } from './services/universityData';
import { useAuth } from './context/AuthContext';
import { authApi, profilesApi } from './services/apiClient';
import AIPlanner from './components/AIPlanner';
import Registration from './components/Registration';
import { LandingPage } from './components/landing/LandingPage';
import AssessmentTeaser from './components/landing/AssessmentTeaser';
import ProfileManager from './components/ProfileManager';
import AssessmentWizard from './components/AssessmentWizard';
import ProfileReview from './components/ProfileReview';
import ProfileHistory from './components/ProfileHistory';
import PathSelector from './components/PathSelector';
import {
  Menu, X, Calendar, Flag, BookOpen, GraduationCap, ChevronRight,
  PlusCircle, RefreshCw, Edit2, Trash2, Save, User, Users, LogOut, ShieldCheck,
  Lock, ArrowLeft, Settings, Search, MapPin, Sparkles, Target, Zap,
  ArrowRight, CheckCircle, Award, BarChart3, Globe, Briefcase, Clock, Mail, History, DoorOpen
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './components/LanguageSwitcher';

function App() {
  const { t } = useTranslation();
  const { user, login: authLogin, logout: authLogout } = useAuth();
  const [authState, setAuthState] = useState<'landing' | 'login' | 'register' | 'portal-select' | 'active'>('landing');
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [saveStudentError, setSaveStudentError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'roadmap' | 'term' | 'weekly' | 'system' | 'doors' | 'profiles' | 'review' | 'history'>('roadmap');
  const [portalType, setPortalType] = useState<'parent' | 'student' | null>(null);
  const [wizardStep, setWizardStep] = useState(-1); // -1 = path selection, 0 = assessment, 1-4 = wizard steps
  const [selectedLearningPath, setSelectedLearningPath] = useState<LearningPath | undefined>(undefined);
  const [reviewingProfileId, setReviewingProfileId] = useState<string | null>(null);
  const [viewingHistoryFor, setViewingHistoryFor] = useState<string | null>(null);
  const [assessmentResults, setAssessmentResults] = useState<AssessmentProfile | null>(null);
  const [showAssessment, setShowAssessment] = useState(false);
  // ProfileManager fetches its own list on mount only; bump this to force a
  // remount (and thus a refetch) whenever a profile is created or edited
  // elsewhere (the wizard, ProfileReview) while ProfileManager stays mounted.
  const [profilesRefreshToken, setProfilesRefreshToken] = useState(0);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showTeaser, setShowTeaser] = useState(false);

  // Form State for Editing/Wizard
  const [editForm, setEditForm] = useState({
    name: '',
    age: 15,
    yearLevel: 11,
    curriculum: 'NCEA' as CurriculumType,
    interests: '',
    degree: '',
    major: '',
    targetUni: '',
    achievements: [] as Achievement[]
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
    // AuthProvider restores the existing session automatically via useAuth().
    if (user) {
      if (user.accountType === 'parent') {
        setPortalType('parent');
      } else {
        setPortalType('student');
      }
      setAuthState('portal-select');
      profilesApi.getAll().then(setStudents).catch(err => {
        console.error('Failed to load student profiles:', err);
      });
    }
  }, [user]);

  // The active student is fetched by id (rather than looked up in `students`)
  // so it always reflects the latest saved state, including edits made via
  // ProfileReview, which manages its own profile fetch/save independently.
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(null);
  useEffect(() => {
    if (!activeStudentId) {
      setActiveStudent(null);
      return;
    }
    profilesApi.getById(activeStudentId).then(setActiveStudent).catch(err => {
      console.error('Failed to load student profile:', err);
      setActiveStudent(null);
    });
  }, [activeStudentId]);

  const selectedUniObj = UNIVERSITY_DB.find(u => u.name === editForm.targetUni);

  const handleSaveStudent = async () => {
    setSavingStudent(true);
    setSaveStudentError(null);
    try {
      const created = await profilesApi.create({
        name: editForm.name || 'Scholar',
        age: Number(editForm.age),
        school: 'Elite Academy',
        curriculum: editForm.curriculum,
        currentYearLevel: Number(editForm.yearLevel),
        targetYearLevel: 13,
        sports: [],
        interests: editForm.interests.split(',').map(i => i.trim()).filter(i => i),
        acceleratedSubjects: [],
        degreeTarget: editForm.degree,
        majorTarget: editForm.major,
        targetUniversities: editForm.targetUni ? [editForm.targetUni] : ['Top Tier University'],
        profileColor: 'blue',
      });

      const finalProfile = assessmentResults
        ? await profilesApi.update(created.id, {
            assessmentProfile: assessmentResults,
            assessmentCompleted: true,
          })
        : created;

      setStudents(prev => [finalProfile, ...prev]);
      setProfilesRefreshToken(t => t + 1);
      setIsAddingNew(false);
      setWizardStep(-1);
      setSelectedLearningPath(undefined);
      setAssessmentResults(null);
      setCurrentView('profiles');
    } catch (err: any) {
      setSaveStudentError(err?.message || 'Failed to save profile');
    } finally {
      setSavingStudent(false);
    }
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError('');

    try {
      await authLogin({ email: loginEmail, password: loginPassword, rememberMe });
      // The useEffect watching `user` will transition to portal-select once the
      // AuthProvider state updates and triggers a re-render.
    } catch (error: any) {
      setLoginError(error.message || t('loginFailed'));
    }
  };

  const handleLogout = async () => {
    await authLogout();
    setAuthState('landing');
    setStudents([]);
    setActiveStudentId(null);
    setPortalType(null);
    setLoginEmail('');
    setLoginPassword('');
  };

  // 1. LANDING PAGE
  if (authState === 'landing') {
    if (showTeaser) {
      return (
        <AssessmentTeaser
          onBack={() => setShowTeaser(false)}
          onSignUp={() => {
            window.history.pushState({}, '', '/register');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
          onLogin={() => {
            window.history.pushState({}, '', '/login');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        />
      );
    }
    return (
      <LandingPage
        onGetStarted={() => {
          window.history.pushState({}, '', '/register');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
        onLogin={() => {
          window.history.pushState({}, '', '/login');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
        onTakeAssessment={() => setShowTeaser(true)}
        onViewPricing={() => {
          const element = document.getElementById('pricing');
          if (element) element.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    );
  }

  // 2. REGISTRATION PAGE
  if (authState === 'register') {
    return (
      <Registration
        onSuccess={() => {
          // The useEffect watching `user` will transition to portal-select
          // once the AuthProvider reflects the newly registered/logged-in user.
        }}
        onBack={() => setAuthState('login')}
      />
    );
  }

  // 3. LOGIN PAGE
  if (authState === 'login') {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 md:p-12 shadow-2xl border border-white">
          <div className="flex items-center justify-between mb-10">
            <button onClick={() => setAuthState('landing')} className="text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-2 font-bold text-xs uppercase tracking-widest">
              <ArrowLeft className="w-4 h-4" /> {t('backToHome')}
            </button>
            <LanguageSwitcher />
          </div>
          <div className="text-center mb-10">
            <div className="w-14 h-14 bg-indigo-600 rounded-xl text-white font-bold text-2xl shadow-md mx-auto mb-4">N</div>
            <h2 className="text-2xl font-serif font-semibold text-indigo-950">{t('welcomeBack')}</h2>
            <p className="text-slate-500 mt-2 font-medium">{t('continueJourney')}</p>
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
                  placeholder={t('emailAddress')}
                  className="w-full bg-slate-50 border border-slate-100 px-10 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-600 font-medium"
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
                  placeholder={t('password')}
                  className="w-full bg-slate-50 border border-slate-100 px-10 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-600 font-medium"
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
                <span className="text-sm text-slate-600 font-medium">{t('rememberMe')}</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  // Password reset functionality
                  if (loginEmail) {
                    authApi.forgotPassword(loginEmail).catch(() => {});
                    alert('Password reset instructions sent to your email (mock implementation)');
                  } else {
                    alert('Please enter your email address first');
                  }
                }}
                className="text-sm text-indigo-600 hover:underline font-semibold"
              >
                {t('forgotPassword')}
              </button>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-md hover:brightness-110 active:scale-95 transition-all text-base mt-4"
            >
              {t('signIn')}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500">
              {t('dontHaveAccount')}{' '}
              <button
                onClick={() => setAuthState('register')}
                className="text-indigo-600 hover:underline font-semibold"
              >
                {t('signUp')}
              </button>
            </p>
          </div>

          <div className="mt-10 text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('secureSession')}</p>
          </div>
        </div>
      </div>
    );
  }

  // 4. PORTAL SELECTOR
  if (authState === 'portal-select') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6"><LanguageSwitcher /></div>
        <div className="max-w-3xl w-full">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-blue-700 mb-4">
              Start here
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-950 mb-2">Who is making the next decision?</h1>
            <p className="text-slate-600 font-medium text-base sm:text-lg max-w-2xl mx-auto">
              Parent = protect options and compare universities. Student = find fit and build a plan. You can switch later.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button onClick={() => { setPortalType('parent'); setActiveStudentId(null); setCurrentView('profiles'); setAuthState('active'); }} className="nx-focus group bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-left">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-sm"><Users className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Parent / Family</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-normal">Choose this to manage children, prerequisites, ranked university options, and next actions.</p>
                  <div className="mt-4 text-sm font-bold text-blue-700">Open family workspace →</div>
                </div>
              </div>
            </button>
            <button onClick={() => { setPortalType('student'); setActiveStudentId(null); setCurrentView('profiles'); setAuthState('active'); }} className="nx-focus group bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all text-left">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm"><User className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Student</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-normal">Choose this to explore interests, skills, subjects, and a realistic study routine.</p>
                  <div className="mt-4 text-sm font-bold text-slate-900">Open student workspace →</div>
                </div>
              </div>
            </button>
          </div>
          <button onClick={() => setAuthState('login')} className="mt-8 mx-auto block text-slate-500 font-bold hover:text-blue-700 transition-colors uppercase tracking-widest text-xs">{t('switchUser')}</button>
        </div>
      </div>
    );
  }

  // 5. MAIN APP LOGIC (Wizard/Dashboard)
  if (authState === 'active' && !activeStudentId && currentView !== 'review' && currentView !== 'history') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
        {currentView !== 'profiles' && (
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center mb-10 sm:mb-16">
            <div>
              <h1 className="text-xl sm:text-2xl font-serif font-semibold text-indigo-950">{t('studentProfiles')}</h1>
              <p className="text-slate-400 font-medium">{t('selectJourney')}</p>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <button onClick={() => { setIsAddingNew(true); setWizardStep(-1); }} className="w-full sm:w-auto px-4 sm:px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium shadow-sm flex items-center justify-center gap-2 hover:scale-105 transition-all"><PlusCircle className="w-5 h-5" /> {t('addStudent')}</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {students.map(s => (
              <div key={s.id} className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm hover:shadow-lg transition-all flex flex-col group relative overflow-hidden">
                <div className={`w-12 h-12 rounded-lg bg-${s.profileColor}-600 text-white flex items-center justify-center text-xl font-serif font-semibold shadow-md mb-4 transform group-hover:-rotate-3 transition-transform`}>{s.name[0]}</div>
                <div className="flex-1 space-y-6 mb-12">
                  <div>
                    <h3 className="text-xl font-semibold text-indigo-950 leading-tight group-hover:text-indigo-600 transition-colors">{s.name}</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">{t('year')} {s.currentYearLevel} — {s.curriculum}</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-xs font-bold text-slate-600"><Target className="w-4 h-4 text-slate-300" /> {s.degreeTarget || t('unsetGoal')}</div>
                    <div className="flex items-center gap-3 text-xs font-bold text-slate-600"><MapPin className="w-4 h-4 text-slate-300" /> {s.targetUniversities[0]}</div>
                  </div>
                </div>
                <button onClick={() => setActiveStudentId(s.id)} className="w-full bg-indigo-950 text-white py-2.5 rounded-xl font-medium hover:scale-[1.02] shadow-md transition-all flex items-center justify-center gap-2 text-base">{t('openPath')} <ChevronRight className="w-6 h-6" /></button>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Profile Manager View */}
        {currentView === 'profiles' && (
          <ProfileManager
            key={profilesRefreshToken}
            onSelectProfile={(profileId) => {
              setActiveStudentId(profileId);
              setCurrentView('doors');
            }}
            onEditProfile={(profileId) => {
              setReviewingProfileId(profileId);
              setCurrentView('review');
            }}
            onAddNew={() => {
              setIsAddingNew(true);
              setWizardStep(-1);
            }}
          />
        )}

        {/* SMART WIZARD / SURVEY MODAL */}
        {isAddingNew && (
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[100] flex items-center justify-center p-2 sm:p-4 overflow-hidden">
            <div className="nx-modal-shell bg-white rounded-2xl w-full max-w-3xl shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-3 bg-slate-50 rounded-t-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-700 ease-out" style={{ width: `${wizardStep === -1 ? 0 : wizardStep === 0 ? 0 : ((wizardStep) / 5) * 100}%` }}></div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-start px-4 sm:px-5 pt-4 sm:pt-5 pb-3 border-b border-slate-100">
                <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                    {wizardStep === -1 && <Target className="w-6 h-6 sm:w-8 sm:h-8" />}
                    {wizardStep === 1 && <User className="w-6 h-6 sm:w-8 sm:h-8" />}
                    {wizardStep === 2 && <BookOpen className="w-6 h-6 sm:w-8 sm:h-8" />}
                    {wizardStep === 3 && <Target className="w-6 h-6 sm:w-8 sm:h-8" />}
                    {wizardStep === 4 && <Briefcase className="w-6 h-6 sm:w-8 sm:h-8" />}
                    {wizardStep === 5 && <Award className="w-6 h-6 sm:w-8 sm:h-8" />}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg sm:text-xl leading-tight font-semibold text-slate-950 break-words">
                      {wizardStep === -1 && t('chooseLearningPath')}
                      {wizardStep === 1 && t('scholarlyIdentity')}
                      {wizardStep === 2 && t('academicFramework')}
                      {wizardStep === 3 && t('universityGoals')}
                      {wizardStep === 4 && t('interestsAndRoutine')}
                      {wizardStep === 5 && t('achievementsCompetencies')}
                    </h2>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">
                      {wizardStep === -1 && t('pathSelection')}
                      {wizardStep === 0 && t('assessmentStep')}
                      {wizardStep > 0 && wizardStep < 5 && t('surveyStep', { current: wizardStep })}
                      {wizardStep === 5 && t('achievementsStep')}
                    </p>
                  </div>
                </div>
                <button onClick={() => { setIsAddingNew(false); setWizardStep(-1); setSelectedLearningPath(undefined); }} className="self-end sm:self-auto p-2.5 sm:p-4 hover:bg-slate-50 rounded-full transition-colors"><X className="w-6 h-6 sm:w-7 sm:h-7 text-slate-300" /></button>
              </div>

              {/* Wizard Steps Content */}
              <div className="nx-modal-body px-4 sm:px-5 py-4">
                {wizardStep === -1 && (
                  <PathSelector
                    currentPath={selectedLearningPath}
                    onSelect={(path) => {
                      setSelectedLearningPath(path);
                      setWizardStep(0);
                    }}
                    showBilingual={true}
                  />
                )}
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
                  <div className="space-y-8 sm:space-y-10 animate-in slide-in-from-right-8 duration-500">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-10">
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">{t('fullScholarName')}</label>
                        <input type="text" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full bg-slate-50 border border-slate-100 px-4 sm:px-5 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-600 font-medium text-base" placeholder={t('fullScholarPlaceholder')} />
                      </div>
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">{t('currentAge')}</label>
                        <input type="number" value={editForm.age} onChange={e => setEditForm({ ...editForm, age: Number(e.target.value) })} className="w-full bg-slate-50 border border-slate-100 px-4 sm:px-5 py-2.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-600 font-medium text-base" />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">{t('currentSchoolYear')}</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
                        {[9, 10, 11, 12, 13].map(yr => (
                          <button key={yr} onClick={() => setEditForm({ ...editForm, yearLevel: yr })} className={`py-2.5 rounded-lg border font-semibold text-sm transition-all ${editForm.yearLevel === yr ? 'bg-indigo-950 text-white border-indigo-950 shadow-2xl' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-indigo-300'}`}>{t('year')} {yr}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="space-y-8 sm:space-y-10 animate-in slide-in-from-right-8 duration-500">
                    <div className="space-y-6">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">{t('selectCurriculum')}</label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                        {['NCEA', 'IB', 'Cambridge'].map(sys => (
                          <button key={sys} onClick={() => setEditForm({ ...editForm, curriculum: sys as CurriculumType })} className={`p-4 sm:p-5 rounded-xl border flex flex-col items-center gap-3 transition-all ${editForm.curriculum === sys ? 'bg-indigo-50 border-indigo-600 shadow-xl' : 'bg-slate-50 border-slate-100 opacity-60 hover:opacity-100'}`}>
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-semibold text-lg ${editForm.curriculum === sys ? 'bg-indigo-600 text-white' : 'bg-white text-slate-300'}`}>{sys[0]}</div>
                            <span className={`font-medium text-sm ${editForm.curriculum === sys ? 'text-indigo-950' : 'text-slate-400'}`}>{sys}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="p-5 sm:p-8 bg-indigo-50 rounded-[2rem] border border-indigo-100 flex items-start gap-4 sm:gap-6">
                      <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600 shrink-0" />
                      <p className="text-sm text-indigo-900 leading-relaxed font-semibold">{t('nexpertCalibrate')}</p>
                    </div>
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                    {/* Assessment Recommendations Banner */}
                    {assessmentResults?.aiRecommendations && (
                      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-indigo-950 mb-1.5 text-base">{t('aiRecommendationsTitle')}</h4>
                            <p className="text-sm text-indigo-700 mb-4">{assessmentResults.aiRecommendations.reasoning}</p>
                            {assessmentResults.aiRecommendations.suggestedUniversities.length > 0 && (
                              <div className="mb-3">
                                <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">{t('suggestedUniversities')}</div>
                                <div className="flex flex-wrap gap-2">
                                  {assessmentResults.aiRecommendations.suggestedUniversities.map((uni, idx) => (
                                    <button
                                      key={idx}
                                      onClick={() => {
                                        setEditForm({ ...editForm, targetUni: uni });
                                        const uniObj = UNIVERSITY_DB.find(u => u.name === uni);
                                        if (uniObj && uniObj.degrees.length > 0) {
                                          setEditForm(prev => ({ ...prev, degree: uniObj.degrees[0].name }));
                                        }
                                      }}
                                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                                        editForm.targetUni === uni
                                          ? 'bg-indigo-600 text-white'
                                          : 'bg-white text-indigo-700 border border-indigo-200 hover:border-indigo-400'
                                      }`}
                                    >
                                      {uni}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                            {assessmentResults.aiRecommendations.suggestedMajors.length > 0 && (
                              <div>
                                <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">{t('suggestedMajors')}</div>
                                <div className="flex flex-wrap gap-2">
                                  {assessmentResults.aiRecommendations.suggestedMajors.slice(0, 5).map((major, idx) => (
                                    <button
                                      key={idx}
                                      onClick={() => setEditForm({ ...editForm, major })}
                                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                                        editForm.major === major
                                          ? 'bg-purple-600 text-white'
                                          : 'bg-white text-purple-700 border border-purple-200 hover:border-purple-400'
                                      }`}
                                    >
                                      {major}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-10">
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('globalDestination')}</label>
                        <select value={editForm.targetUni} onChange={e => setEditForm({ ...editForm, targetUni: e.target.value })} className="w-full bg-slate-50 border border-slate-100 px-5 sm:px-8 py-4 sm:py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-base sm:text-lg">
                          <option value="">{t('selectUniversity')}</option>
                          {UNIVERSITY_DB.map(u => <option key={u.id} value={u.name}>{u.name} ({u.qsRank})</option>)}
                        </select>
                      </div>
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('aspirationalDegree')}</label>
                        <select value={editForm.degree} onChange={e => setEditForm({ ...editForm, degree: e.target.value })} className="w-full bg-slate-50 border border-slate-100 px-5 sm:px-8 py-4 sm:py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-base sm:text-lg" disabled={!selectedUniObj}>
                          <option value="">{t('selectDegree')}</option>
                          {selectedUniObj?.degrees.map((d, i) => <option key={i} value={d.name}>{d.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('focusMajor')}</label>
                      <select value={editForm.major} onChange={e => setEditForm({ ...editForm, major: e.target.value })} className="w-full bg-slate-50 border border-slate-100 px-5 sm:px-8 py-4 sm:py-5 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-base sm:text-lg" disabled={!editForm.degree}>
                        <option value="">{t('selectMajor')}</option>
                        {selectedUniObj?.degrees.find(d => d.name === editForm.degree)?.majors.map((m, i) => <option key={i} value={m.name}>{m.name}</option>)}
                      </select>
                    </div>
                  </div>
                )}

                {wizardStep === 4 && (
                  <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
                    {/* Assessment-Derived Interests */}
                    {assessmentResults && (
                      <div className="bg-emerald-50 rounded-[2rem] p-6 border-2 border-emerald-200">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Target className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-emerald-950 mb-2 text-lg">{t('interestsFromAssessment')}</h4>
                            <p className="text-sm text-emerald-700 mb-4">
                              {t('interestsFromAssessmentDesc')}
                            </p>
                            <div className="flex flex-wrap gap-2 mb-4">
                              {assessmentResults.tahatu?.topInterests.map((interest, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    const currentInterests = editForm.interests.split(',').map(i => i.trim()).filter(i => i);
                                    if (!currentInterests.includes(interest)) {
                                      setEditForm({
                                        ...editForm,
                                        interests: [...currentInterests, interest].join(', ')
                                      });
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-white text-emerald-700 rounded-full text-xs font-semibold border border-emerald-300 hover:bg-emerald-100 transition-colors"
                                >
                                  + {interest}
                                </button>
                              ))}
                              {assessmentResults.aiRecommendations?.careerMatches.slice(0, 3).map((career, idx) => (
                                <button
                                  key={`career-${idx}`}
                                  onClick={() => {
                                    const currentInterests = editForm.interests.split(',').map(i => i.trim()).filter(i => i);
                                    if (!currentInterests.includes(career)) {
                                      setEditForm({
                                        ...editForm,
                                        interests: [...currentInterests, career].join(', ')
                                      });
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-white text-emerald-700 rounded-full text-xs font-semibold border border-emerald-300 hover:bg-emerald-100 transition-colors"
                                >
                                  + {career}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('passionsRoutine')}</label>
                      <textarea value={editForm.interests} onChange={e => setEditForm({ ...editForm, interests: e.target.value })} className="w-full bg-slate-50 border border-slate-100 px-5 sm:px-8 py-5 sm:py-6 rounded-3xl outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-base sm:text-lg h-44 resize-none" placeholder={t('passionsPlaceholder')}></textarea>
                    </div>
                    <div className="bg-indigo-950 p-6 sm:p-10 rounded-[2.5rem] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
                      <div><h4 className="text-xl sm:text-2xl font-serif font-black mb-1">{t('architectureReady')}</h4><p className="text-indigo-300 text-sm font-medium break-words">{t('calibratingPathways', { curriculum: editForm.curriculum, university: editForm.targetUni })}</p></div>
                      <div className="p-4 sm:p-5 bg-white/10 rounded-2xl"><Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-300" /></div>
                    </div>
                  </div>
                )}

                {wizardStep === 5 && (
                  <div className="animate-in slide-in-from-right-8 duration-500">
                    <AchievementManager
                      achievements={editForm.achievements}
                      onUpdate={(achievements) => setEditForm({ ...editForm, achievements })}
                      currentYear={new Date().getFullYear()}
                    />
                  </div>
                )}
              </div>

              {/* Wizard Footer Controls */}
              {wizardStep > 0 && (
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 px-4 sm:px-6 py-4 border-t border-slate-200 bg-white">
                  <button onClick={() => setWizardStep(prev => Math.max(0, prev - 1))} disabled={wizardStep === 0} className="w-full sm:w-auto px-6 sm:px-10 py-3 sm:py-4 text-center font-black text-slate-400 hover:text-indigo-600 disabled:opacity-0 transition-all uppercase tracking-widest text-xs">{t('previous')}</button>
                  {wizardStep < 5 ? (
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      {wizardStep === 4 && (
                        <button onClick={() => setWizardStep(5)} className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all">
                          {t('skipAchievements')}
                        </button>
                      )}
                      <button onClick={() => setWizardStep(prev => prev + 1)} className="w-full sm:w-auto bg-indigo-950 text-white px-6 sm:px-12 py-4 sm:py-5 rounded-3xl font-black text-base sm:text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all">
                        {wizardStep === 4 ? t('addAchievements') : t('continueJourneyBtn')}
                      </button>
                    </div>
                  ) : (
                    <div className="w-full sm:w-auto flex flex-col items-end gap-2">
                      <button
                        onClick={handleSaveStudent}
                        disabled={savingStudent}
                        className="w-full sm:w-auto bg-indigo-600 text-white px-8 sm:px-16 py-4 sm:py-6 rounded-[2rem] font-medium text-sm shadow-2xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-3 sm:gap-4 disabled:opacity-60 disabled:hover:brightness-100"
                      >
                        {savingStudent ? 'Saving…' : t('finalizeBuild')} <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                      </button>
                      {saveStudentError && (
                        <p className="text-sm text-red-600">{saveStudentError}</p>
                      )}
                    </div>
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
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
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
              setProfilesRefreshToken(t => t + 1);
              profilesApi.getAll().then(setStudents).catch(err => {
                console.error('Failed to refresh student profiles:', err);
              });
            }}
          />
        </div>
      </div>
    );
  }

  // Profile History View
  if (authState === 'active' && currentView === 'history' && viewingHistoryFor) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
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
  const dashboardNavItems = [
    { id: 'profiles', icon: Users, labelKey: 'profiles' },
    { id: 'doors', icon: DoorOpen, labelKey: 'doors' },
    { id: 'roadmap', icon: GraduationCap, labelKey: 'architect' },
    { id: 'system', icon: Globe, labelKey: 'universityRepo' },
    { id: 'term', icon: Calendar, labelKey: 'termView' },
    { id: 'weekly', icon: Clock, labelKey: 'routineSync' }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
      <div className="md:hidden sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-serif font-bold">N</div>
          <span className="text-sm font-bold text-indigo-950">{t('appName')}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button onClick={handleLogout} className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors">
            {t('signOut')}
          </button>
        </div>
      </div>
      <aside className="w-72 bg-white border-r border-slate-200 hidden md:flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">N</div>
          <span className="text-xl font-extrabold text-slate-950 tracking-tight">{t('appName')}</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {dashboardNavItems.map(item => (
            <button key={item.id} onClick={() => {
              if (item.id === 'profiles' && activeStudentId) {
                setActiveStudentId(null);
              }
              setCurrentView(item.id as any);
            }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wide transition-all ${currentView === item.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-950'}`}>
              <item.icon className={`w-4 h-4 ${currentView === item.id ? 'text-blue-300' : 'text-slate-400'}`} /> {t(item.labelKey)}
            </button>
          ))}
        </nav>
        <div className="p-5 border-t border-slate-100">
          {activeStudent && (
            <>
              <button onClick={() => setActiveStudentId(null)} className="w-full flex items-center gap-4 p-5 rounded-3xl bg-slate-50 hover:bg-white border border-transparent hover:border-slate-100 transition-all group mb-3">
                <div className={`w-11 h-11 rounded-xl bg-${activeStudent.profileColor}-600 text-white flex items-center justify-center text-xl font-bold`}>{activeStudent.name[0]}</div>
                <div className="text-left flex-1 min-w-0"><p className="text-sm font-black text-indigo-950 truncate">{activeStudent.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t('switchScholar')}</p></div>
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
                {t('viewHistory')}
              </button>
            </>
          )}
          <button onClick={handleLogout} className="w-full py-4 rounded-2xl border border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-all">{t('signOut')}</button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 overflow-y-auto">
        {activeStudent ? (
          <AIPlanner key={activeStudentId} student={activeStudent} activeView={currentView} />
        ) : currentView === 'profiles' ? (
          <ProfileManager
            key={profilesRefreshToken}
            onSelectProfile={(profileId) => {
              setActiveStudentId(profileId);
              setCurrentView('doors');
            }}
            onEditProfile={(profileId) => {
              setReviewingProfileId(profileId);
              setCurrentView('review');
            }}
            onAddNew={() => {
              setIsAddingNew(true);
              setWizardStep(-1);
            }}
          />
        ) : null}
      </main>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex overflow-x-auto px-2 py-2 gap-2">
          {dashboardNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'profiles' && activeStudentId) {
                  setActiveStudentId(null);
                }
                setCurrentView(item.id as any);
              }}
              className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-semibold transition-all ${
                currentView === item.id ? 'bg-indigo-950 text-white' : 'text-slate-500 bg-slate-100'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              {t(item.labelKey)}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default App;

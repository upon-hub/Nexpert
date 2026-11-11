import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ChevronRight,
  Brain,
  Shield,
  Lock,
  TrendingUp,
  BookOpen,
  Globe,
  CheckCircle2,
  Quote,
  Calculator,
  Compass,
  FileText,
  Clock,
  Menu,
  X,
  DoorOpen,
} from 'lucide-react';
import { RankScoreCalculator } from './RankScoreCalculator';
import { formatPrice } from '../../utils/currency';
import { LanguageSwitcher } from '../LanguageSwitcher';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onTakeAssessment: () => void;
  onViewPricing: () => void;
}

const STATS_KEYS = ['statsSuccess', 'statsUniversities', 'statsQuestions', 'statsStudents'] as const;
const STATS_VALUES = ['94%', '16', '72', '2,500+'];

const PROCESS_STEP_KEYS = ['diagnose', 'strategize', 'execute'] as const;

const ASSESSMENTS_DATA = [
  { nameKey: 'riasecName', detailKey: 'riasecDetail', questions: 42, duration: '5-7 min' },
  { nameKey: 'tahatuName', detailKey: 'tahatuDetail', questions: 30, duration: '5 min' },
];

const UNIVERSITY_ROWS = [
  { name: 'University of Auckland', regionKey: 'newZealand', qs: '#68' },
  { name: 'University of Otago', regionKey: 'newZealand', qs: '#206' },
  { name: 'University of Melbourne', regionKey: 'australia', qs: '#14' },
  { name: 'University of Sydney', regionKey: 'australia', qs: '#19' },
  { name: 'ANU', regionKey: 'australia', qs: '#34' },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    roleKey: 'year13Student',
    quote: 'I finally understood which subjects mattered most for medicine, and exactly where I was falling short.',
    outcome: 'Accepted to UoA Medicine',
  },
  {
    name: 'Michael Thompson',
    roleKey: 'parent',
    quote: 'The plan removed guesswork. We could see what to do each term instead of reacting too late.',
    outcome: 'Both children accepted to Go8 universities',
  },
  {
    name: 'Emma Wilson',
    roleKey: 'ibStudent',
    quote: 'I used the ranking and career growth data to choose Data Science confidently, not by hype.',
    outcome: 'Scholarship to University of Melbourne',
  },
];

const PRICING_PLAN_KEYS = [
  { nameKey: 'starter', featuresKeys: ['corePreview', 'basicRankTools', 'limitedBrowse'], ctaKey: 'startFree', price: 0, cadenceKey: 'forever' },
  { nameKey: 'premium', featuresKeys: ['fullInsights', 'degreeMapping', 'termGuidance'], ctaKey: 'choosePremium', price: 9, cadenceKey: 'perMonth' },
  { nameKey: 'family', featuresKeys: ['multiProfiles', 'parentDashboard', 'prioritySupport'], ctaKey: 'chooseFamily', price: 15, cadenceKey: 'perMonth' },
];

type DoorStatus = 'OPEN' | 'NARROWING' | 'CLOSED';

const DOOR_PREVIEW: { label: string; status: DoorStatus }[] = [
  { label: 'NZ General University', status: 'OPEN' },
  { label: 'NZ Engineering', status: 'NARROWING' },
  { label: 'Auckland Med (HSFY)', status: 'CLOSED' },
  { label: 'Otago Med (HSFY)', status: 'CLOSED' },
  { label: 'AU Go8 General', status: 'OPEN' },
  { label: 'AU Go8 Engineering', status: 'NARROWING' },
  { label: 'AU Go8 Commerce', status: 'NARROWING' },
  { label: 'AU Med (direct)', status: 'CLOSED' },
  { label: 'AU Med (ISAT)', status: 'CLOSED' },
  { label: 'AU Health Sciences', status: 'OPEN' },
  { label: 'UK Top-tier', status: 'CLOSED' },
  { label: 'UK Russell Group', status: 'OPEN' },
];

const DOOR_STATUS_STYLE: Record<DoorStatus, { dot: string; badge: string; label: string }> = {
  OPEN: { dot: 'bg-emerald-500', badge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30', label: 'OPEN' },
  NARROWING: { dot: 'bg-amber-400', badge: 'bg-amber-400/15 text-amber-300 ring-amber-400/30', label: 'NARROWING' },
  CLOSED: { dot: 'bg-rose-500', badge: 'bg-rose-500/15 text-rose-300 ring-rose-500/30', label: 'CLOSED' },
};

export function LandingPage({
  onGetStarted,
  onLogin,
  onTakeAssessment,
  onViewPricing,
}: LandingPageProps) {
  const { t } = useTranslation();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const featuredTestimonial = TESTIMONIALS[activeTestimonial];
  const openCount = DOOR_PREVIEW.filter((d) => d.status === 'OPEN').length;
  const narrowingCount = DOOR_PREVIEW.filter((d) => d.status === 'NARROWING').length;
  const closedCount = DOOR_PREVIEW.filter((d) => d.status === 'CLOSED').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
      <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-4">
          <a href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#1b61c9] to-[#163b73] text-base font-semibold text-white shadow-sm">
              N
            </div>
            <span className="text-xl font-semibold tracking-tight text-slate-900">Nexpert</span>
          </a>

          {/* Desktop menu */}
          <div className="hidden items-center gap-1 lg:flex">
            <a href="#how-it-works" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.howItWorks')}
            </a>
            <a href="#assessments" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.assessments')}
            </a>
            <a href="#university-coverage" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.universities')}
            </a>
            <a href="#rank-score" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.rankScore')}
            </a>
            <button onClick={onViewPricing} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.pricing')}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button onClick={onLogin} className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-block">
              {t('signIn')}
            </button>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1b61c9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163b73]"
            >
              {t('landing.startNow')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              aria-label={mobileMenuOpen ? t('landing.closeMenu') : t('landing.openMenu')}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              <a href="#how-it-works" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.howItWorks')}
              </a>
              <a href="#assessments" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.assessments')}
              </a>
              <a href="#university-coverage" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.universities')}
              </a>
              <a href="#rank-score" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.rankScore')}
              </a>
              <button onClick={() => { onViewPricing(); setMobileMenuOpen(false); }} className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100">
                {t('landing.pricing')}
              </button>
              <button onClick={() => { onLogin(); setMobileMenuOpen(false); }} className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100">
                {t('signIn')}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60rem 60rem at 80% -10%, rgba(27,97,201,0.45), transparent 60%), radial-gradient(40rem 40rem at -10% 110%, rgba(27,97,201,0.28), transparent 60%)',
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-6 py-16 lg:grid-cols-12 lg:gap-8 lg:py-28 lg:px-4">
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur">
              <Brain className="h-4 w-4 text-sky-300" />
              <span className="text-sm font-medium text-slate-200">{t('landing.academicPlanning')}</span>
            </div>

            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {t('landing.heroTitle')}
              <span className="mt-2 block bg-gradient-to-r from-sky-300 via-blue-300 to-sky-300 bg-clip-text text-transparent">
                {t('landing.heroTitleHighlight')}
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
              {t('landing.heroSubtitle')}
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                onClick={onTakeAssessment}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1b61c9] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:bg-[#163b73]"
              >
                {t('landing.takeAssessment')}
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur transition hover:border-white/50 hover:bg-white/10"
              >
                {t('landing.buildMyPlan')}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-400" /> {t('landing.gdprCompliant')}
              </span>
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-300" /> {t('landing.aesEncrypted')}
              </span>
              <span className="inline-flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-sky-300" /> {t('landing.realRankingData')}
              </span>
            </div>
          </div>

          {/* Doors readiness preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-slate-950/60 backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DoorOpen className="h-4 w-4 text-sky-300" />
                  <p className="text-sm font-semibold text-white">{t('landing.pathwayReadiness')}</p>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                  12 {t('landing.doors')}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-emerald-500/10 p-2.5 text-center ring-1 ring-emerald-500/20">
                  <p className="text-2xl font-semibold text-emerald-300">{openCount}</p>
                  <p className="text-xs font-medium text-emerald-200/70">{t('landing.openDoors')}</p>
                </div>
                <div className="rounded-lg bg-amber-400/10 p-2.5 text-center ring-1 ring-amber-400/20">
                  <p className="text-2xl font-semibold text-amber-300">{narrowingCount}</p>
                  <p className="text-xs font-medium text-amber-200/70">{t('landing.narrowingDoors')}</p>
                </div>
                <div className="rounded-lg bg-rose-500/10 p-2.5 text-center ring-1 ring-rose-500/20">
                  <p className="text-2xl font-semibold text-rose-300">{closedCount}</p>
                  <p className="text-xs font-medium text-rose-200/70">{t('landing.closedDoors')}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-1.5">
                {DOOR_PREVIEW.map((door) => {
                  const s = DOOR_STATUS_STYLE[door.status];
                  return (
                    <div key={door.label} className="flex items-center gap-2 rounded-lg px-2 py-1.5">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} />
                      <span className="truncate text-xs font-medium text-slate-200">{door.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-white/10 pt-4">
                <p className="text-xs text-slate-400">{t('landing.readinessHint')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-800 bg-slate-950 py-10 text-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-6 md:grid-cols-4 lg:px-4">
          {STATS_KEYS.map((key, i) => (
            <div key={key}>
              <p className="text-3xl font-semibold tracking-tight text-white">{STATS_VALUES[i]}</p>
              <p className="mt-1 text-sm text-slate-400">{t(`landing.${key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-b border-slate-200 bg-white py-24">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-4">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#1b61c9]">{t('landing.howItWorksLabel')}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {t('landing.oneDirection')}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PROCESS_STEP_KEYS.map((key, index) => (
              <div key={key} className="rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1b61c9]">{t('landing.step')} {index + 1}</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">{t(`landing.${key}`)}</h3>
                <p className="mt-3 text-slate-600">{t(`landing.${key}Desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="assessments" className="border-b border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-4">
          <div className="mb-8 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-700">{t('landing.assessmentsLabel')}</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                {t('landing.diagnosticsAction')}
              </h2>
            </div>
            <button
              onClick={onTakeAssessment}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              {t('landing.startFreeAssessment')}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {ASSESSMENTS_DATA.map((assessment, index) => (
              <div
                key={assessment.nameKey}
                className={`grid gap-4 px-6 py-6 lg:grid-cols-12 lg:items-center ${index === 0 ? 'border-b border-slate-200' : ''}`}
              >
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    <Compass className="h-3.5 w-3.5" />
                    {t('landing.assessment')}
                  </div>
                  <h3 className="mt-3 text-xl font-semibold text-slate-900">{t(`landing.${assessment.nameKey}`)}</h3>
                  <p className="mt-1 text-slate-600">{t(`landing.${assessment.detailKey}`)}</p>
                </div>
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-3 py-1.5">
                      <FileText className="h-4 w-4" /> {assessment.questions} {t('landing.questions')}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-3 py-1.5">
                      <Clock className="h-4 w-4" /> {assessment.duration}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="university-coverage" className="border-b border-slate-200 bg-white py-24">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-4">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#1b61c9]">{t('landing.universityCoverage')}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {t('landing.rankingsIntegrated')}
            </h2>
            <p className="mt-4 text-slate-600">
              {t('landing.rankingsSubtitle')}
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
            <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-100 px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              <div className="col-span-6">{t('landing.university')}</div>
              <div className="col-span-3">{t('landing.region')}</div>
              <div className="col-span-3">{t('landing.qsRank')}</div>
            </div>
            {UNIVERSITY_ROWS.map((uni) => (
              <div key={uni.name} className="grid grid-cols-12 border-b border-slate-200 px-6 py-4 last:border-b-0">
                <div className="col-span-6 font-semibold text-slate-900">{uni.name}</div>
                <div className="col-span-3 text-slate-600">{t(`landing.${uni.regionKey}`)}</div>
                <div className="col-span-3 font-medium text-[#1b61c9]">{uni.qs}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
              <Globe className="h-4 w-4 text-slate-700" /> {t('landing.qsContext')}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
              <BookOpen className="h-4 w-4 text-slate-700" /> {t('landing.subjectMapping')}
            </span>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-slate-950 py-24 text-white">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 lg:grid-cols-12 lg:px-4">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-sky-300">{t('landing.studentOutcomes')}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t('landing.familiesClear')}</h2>
            <p className="mt-4 text-slate-300">
              {t('landing.outcomesDesc')}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <Quote className="h-8 w-8 text-sky-300" />
              <p className="mt-4 text-xl leading-relaxed text-slate-100">&quot;{featuredTestimonial.quote}&quot;</p>
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="font-semibold">{featuredTestimonial.name}</p>
                <p className="text-sm text-slate-300">{t(`landing.${featuredTestimonial.roleKey}`)}</p>
                <p className="mt-2 text-sm font-semibold text-emerald-300">{featuredTestimonial.outcome}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="rank-score" className="border-b border-slate-200 bg-white py-24">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-4">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5">
              <Calculator className="h-4 w-4 text-[#1b61c9]" />
              <span className="text-sm font-semibold text-slate-700">{t('landing.interactiveTool')}</span>
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t('landing.calculateRankScore')}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              {t('landing.rankScoreSubtitle')}
            </p>
          </div>
          <RankScoreCalculator />
        </div>
      </section>

      <section id="pricing" className="border-b border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-4">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-700">{t('landing.pricingLabel')}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {t('landing.chooseLevel')}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PRICING_PLAN_KEYS.map((plan) => (
              <div key={plan.nameKey} className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">{t(`landing.${plan.nameKey}`)}</p>
                <div className="mt-4 flex items-end gap-1">
                  <span className="text-4xl font-semibold text-slate-950">{plan.price === 0 ? t('landing.free') : formatPrice(plan.price)}</span>
                  <span className="pb-1 text-sm text-slate-500">{t(`landing.${plan.cadenceKey}`)}</span>
                </div>
                <div className="mt-6 space-y-3">
                  {plan.featuresKeys.map((fk) => (
                    <div key={fk} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                      <span className="text-sm text-slate-600">{t(`landing.${fk}`)}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={onGetStarted}
                  className="mt-6 w-full rounded-xl bg-[#1b61c9] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163b73]"
                >
                  {t(`landing.${plan.ctaKey}`)}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-24 text-white">
        <div className="mx-auto w-full max-w-5xl px-6 text-center lg:px-4">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('landing.makeDecisionCount')}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-slate-300">
            {t('landing.ctaSubtitle')}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1b61c9] px-7 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-[#163b73]"
            >
              {t('landing.buildMyPlan')}
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              onClick={onTakeAssessment}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/25 px-7 py-4 text-base font-semibold text-white transition hover:border-white/50"
            >
              {t('landing.takeAssessmentFirst')}
            </button>
          </div>
          <div className="mt-8 border-t border-white/10 pt-6 text-sm text-slate-400">
            <span className="font-medium text-slate-300">Nexpert.co.nz</span>
            <span className="mx-2 sm:mx-3 text-slate-600">|</span>
            <a href="/about" className="hover:text-white transition-colors">{t('landing.about')}</a>
            <span className="mx-2 sm:mx-3 text-slate-600">|</span>
            <a href="/contact" className="hover:text-white transition-colors">{t('landing.contact')}</a>
            <span className="mx-2 sm:mx-3 text-slate-600">|</span>
            <a href="/privacy" className="hover:text-white transition-colors">{t('landing.privacy')}</a>
            <span className="mx-2 sm:mx-3 text-slate-600">|</span>
            <a href="/terms" className="hover:text-white transition-colors">{t('landing.terms')}</a>
          </div>
        </div>
      </section>
    </div>
  );
}

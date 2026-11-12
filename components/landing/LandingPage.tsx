import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Brain,
  Shield,
  Lock,
  TrendingUp,
  CheckCircle2,
  Quote,
  Calculator,
  Compass,
  Menu,
  X,
  DoorOpen,
  Gauge,
  Sparkles,
} from 'lucide-react';
import { RankScoreCalculator } from './RankScoreCalculator';
import { formatPrice } from '../../utils/currency';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { NexpertMark, NexpertLogo } from '../Logo';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onTakeAssessment: () => void;
  onViewPricing: () => void;
}

const PROCESS_STEP_KEYS = ['diagnose', 'strategize', 'execute'] as const;
const PROCESS_STEP_ICONS = [Compass, Gauge, TrendingUp] as const;

const ENGINE_FEATURES = [
  {
    icon: DoorOpen,
    titleKey: 'engineDoorsTitle',
    descKey: 'engineDoorsDesc',
    pointsKeys: ['engineDoorsP1', 'engineDoorsP2', 'engineDoorsP3'],
    accent: 'from-[#4F6CF7] to-[#8B5CF6]',
  },
  {
    icon: Calculator,
    titleKey: 'engineRankTitle',
    descKey: 'engineRankDesc',
    pointsKeys: ['engineRankP1', 'engineRankP2', 'engineRankP3'],
    accent: 'from-[#0EA5E9] to-[#4F6CF7]',
  },
  {
    icon: Sparkles,
    titleKey: 'enginePlanTitle',
    descKey: 'enginePlanDesc',
    pointsKeys: ['enginePlanP1', 'enginePlanP2', 'enginePlanP3'],
    accent: 'from-[#8B5CF6] to-[#D946EF]',
  },
] as const;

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
  { nameKey: 'starter', featuresKeys: ['corePreview', 'basicRankTools', 'limitedBrowse'], ctaKey: 'startFree', price: 0, cadenceKey: 'forever', featured: false },
  { nameKey: 'premium', featuresKeys: ['fullInsights', 'degreeMapping', 'termGuidance'], ctaKey: 'choosePremium', price: 9, cadenceKey: 'perMonth', featured: true },
  { nameKey: 'family', featuresKeys: ['multiProfiles', 'parentDashboard', 'prioritySupport'], ctaKey: 'chooseFamily', price: 15, cadenceKey: 'perMonth', featured: false },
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
  OPEN: { dot: 'bg-emerald-400', badge: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30', label: 'OPEN' },
  NARROWING: { dot: 'bg-amber-400', badge: 'bg-amber-400/15 text-amber-300 ring-amber-400/30', label: 'NARROWING' },
  CLOSED: { dot: 'bg-rose-400', badge: 'bg-rose-400/15 text-rose-300 ring-rose-400/30', label: 'CLOSED' },
};

const STATS_KEYS = ['statsPathways', 'statsCountries', 'statsDeterministic', 'statsAssessments'] as const;
const STATS_VALUES = ['12', '3', '100%', '2'];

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
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const featuredTestimonial = TESTIMONIALS[activeTestimonial];
  const openCount = DOOR_PREVIEW.filter((d) => d.status === 'OPEN').length;
  const narrowingCount = DOOR_PREVIEW.filter((d) => d.status === 'NARROWING').length;
  const closedCount = DOOR_PREVIEW.filter((d) => d.status === 'CLOSED').length;

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-slate-900 overflow-x-hidden antialiased">
      {/* ───────────────── NAV ───────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <a href="/" className="shrink-0">
            <NexpertLogo />
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            <a href="#product" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.navProduct')}
            </a>
            <a href="#how-it-works" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.howItWorks')}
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#4F6CF7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-[#3B4FE0]"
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

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              <a href="#product" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.navProduct')}
              </a>
              <a href="#how-it-works" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.howItWorks')}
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

      {/* ───────────────── HERO ───────────────── */}
      <section className="relative overflow-hidden bg-[#080A12] text-white">
        {/* aurora + dot grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(56rem 44rem at 76% -12%, rgba(79,108,247,0.42), transparent 60%), radial-gradient(42rem 38rem at -8% 108%, rgba(139,92,246,0.34), transparent 60%), radial-gradient(30rem 30rem at 50% 120%, rgba(14,165,233,0.18), transparent 60%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(60rem 40rem at 50% 0%, black, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(60rem 40rem at 50% 0%, black, transparent 70%)',
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:py-28 lg:px-8">
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur">
              <Brain className="h-4 w-4 text-[#8B5CF6]" />
              <span className="text-sm font-medium text-slate-200">{t('landing.heroEyebrow')}</span>
            </div>

            <h1 className="max-w-3xl text-[2.5rem] font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-6xl lg:text-[4rem]">
              {t('landing.heroTitle')}{' '}
              <span className="bg-gradient-to-r from-[#7EA6FF] via-[#9D8CFF] to-[#E18CFF] bg-clip-text text-transparent">
                {t('landing.heroTitleHighlight')}
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
              {t('landing.heroSubtitle')}
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <button
                onClick={onTakeAssessment}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4F6CF7] to-[#8B5CF6] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-900/50 transition hover:brightness-110"
              >
                {t('landing.seeYourDoors')}
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-7 py-4 text-base font-semibold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10"
              >
                {t('landing.buildMyPlan')}
              </button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-400" /> {t('landing.gdprCompliant')}
              </span>
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-400" /> {t('landing.aesEncrypted')}
              </span>
              <span className="inline-flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#7EA6FF]" /> {t('landing.realRankingData')}
              </span>
            </div>
          </div>

          {/* Doors readiness — framed like a real product window */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0D1117]/90 shadow-2xl shadow-black/60 backdrop-blur">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <DoorOpen className="h-3.5 w-3.5" /> {t('landing.pathwayReadiness')}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">{t('landing.readySummary')}</p>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                    12 {t('landing.doors')}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-emerald-400/10 p-3 text-center ring-1 ring-emerald-400/20">
                    <p className="text-2xl font-bold text-emerald-300">{openCount}</p>
                    <p className="text-xs font-medium text-emerald-200/70">{t('landing.openDoors')}</p>
                  </div>
                  <div className="rounded-xl bg-amber-400/10 p-3 text-center ring-1 ring-amber-400/20">
                    <p className="text-2xl font-bold text-amber-300">{narrowingCount}</p>
                    <p className="text-xs font-medium text-amber-200/70">{t('landing.narrowingDoors')}</p>
                  </div>
                  <div className="rounded-xl bg-rose-400/10 p-3 text-center ring-1 ring-rose-400/20">
                    <p className="text-2xl font-bold text-rose-300">{closedCount}</p>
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
        </div>
      </section>

      {/* ───────────────── PROOF STRIP ───────────────── */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-5 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          {STATS_KEYS.map((key, i) => (
            <div key={key} className="flex flex-col">
              <p className="text-3xl font-extrabold tracking-tight text-slate-900">{STATS_VALUES[i]}</p>
              <p className="mt-1 text-sm text-slate-500">{t(`landing.${key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────── PRODUCT / THE ENGINE ───────────────── */}
      <section id="product" className="border-b border-slate-200 bg-[#F7F8FC] py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#4F6CF7]">{t('landing.engineLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 sm:text-4xl">
              {t('landing.engineTitle')}
            </h2>
            <p className="mt-4 text-slate-600">{t('landing.engineSubtitle')}</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {ENGINE_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.titleKey} className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent} text-white shadow-md`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-slate-900">{t(`landing.${feature.titleKey}`)}</h3>
                  <p className="mt-2 text-slate-600">{t(`landing.${feature.descKey}`)}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
                    {feature.pointsKeys.map((pk) => (
                      <li key={pk} className="flex items-start gap-2.5 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6CF7]" />
                        <span>{t(`landing.${pk}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────── HOW IT WORKS ───────────────── */}
      <section id="how-it-works" className="border-b border-slate-200 bg-white py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#4F6CF7]">{t('landing.howItWorksLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 sm:text-4xl">
              {t('landing.oneDirection')}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PROCESS_STEP_KEYS.map((key, index) => {
              const Icon = PROCESS_STEP_ICONS[index];
              return (
                <div key={key} className="relative rounded-2xl border border-slate-200 bg-[#F7F8FC] p-8">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#4F6CF7] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-5xl font-extrabold leading-none text-slate-200">{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-slate-900">{t(`landing.${key}`)}</h3>
                  <p className="mt-3 text-slate-600">{t(`landing.${key}Desc`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────── RANK SCORE (INTERACTIVE) ───────────────── */}
      <section id="rank-score" className="border-b border-slate-200 bg-[#F7F8FC] py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 ring-1 ring-slate-200">
              <Calculator className="h-4 w-4 text-[#4F6CF7]" />
              <span className="text-sm font-semibold text-slate-700">{t('landing.interactiveTool')}</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-slate-950 sm:text-4xl">{t('landing.calculateRankScore')}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              {t('landing.rankScoreSubtitle')}
            </p>
          </div>
          <RankScoreCalculator />
        </div>
      </section>

      {/* ───────────────── TESTIMONIALS ───────────────── */}
      <section className="border-b border-slate-200 bg-[#080A12] py-24 text-white">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9D8CFF]">{t('landing.studentOutcomes')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{t('landing.familiesClear')}</h2>
            <p className="mt-4 text-slate-300">{t('landing.outcomesDesc')}</p>
          </div>

          <div className="lg:col-span-7">
            <div className="relative rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur">
              <Quote className="h-8 w-8 text-[#9D8CFF]" />
              <p className="mt-4 text-xl leading-relaxed text-slate-100">&quot;{featuredTestimonial.quote}&quot;</p>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                <div>
                  <p className="font-semibold">{featuredTestimonial.name}</p>
                  <p className="text-sm text-slate-400">{t(`landing.${featuredTestimonial.roleKey}`)}</p>
                </div>
                <p className="text-sm font-semibold text-emerald-300">{featuredTestimonial.outcome}</p>
              </div>
              <div className="mt-5 flex gap-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTestimonial(i)}
                    aria-label={`Testimonial ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === activeTestimonial ? 'w-8 bg-[#9D8CFF]' : 'w-1.5 bg-white/20 hover:bg-white/40'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── PRICING ───────────────── */}
      <section id="pricing" className="border-b border-slate-200 bg-white py-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#4F6CF7]">{t('landing.pricingLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 sm:text-4xl">
              {t('landing.chooseLevel')}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
            {PRICING_PLAN_KEYS.map((plan) => (
              <div
                key={plan.nameKey}
                className={`relative rounded-2xl p-7 ${
                  plan.featured
                    ? 'border-2 border-[#4F6CF7] bg-white shadow-xl shadow-indigo-100 lg:-my-2 lg:py-9'
                    : 'border border-slate-200 bg-white shadow-sm'
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#4F6CF7] to-[#8B5CF6] px-3 py-1 text-xs font-semibold text-white shadow-md">
                    {t('landing.mostPopular')}
                  </span>
                )}
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">{t(`landing.${plan.nameKey}`)}</p>
                <div className="mt-4 flex items-end gap-1">
                  <span className="text-4xl font-bold text-slate-950">{plan.price === 0 ? t('landing.free') : formatPrice(plan.price)}</span>
                  <span className="pb-1 text-sm text-slate-500">{t(`landing.${plan.cadenceKey}`)}</span>
                </div>
                <div className="mt-6 space-y-3">
                  {plan.featuresKeys.map((fk) => (
                    <div key={fk} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#4F6CF7]" />
                      <span className="text-sm text-slate-600">{t(`landing.${fk}`)}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={onGetStarted}
                  className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    plan.featured
                      ? 'bg-gradient-to-r from-[#4F6CF7] to-[#8B5CF6] text-white shadow-md shadow-indigo-200 hover:brightness-110'
                      : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t(`landing.${plan.ctaKey}`)}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── FINAL CTA ───────────────── */}
      <section className="bg-[#080A12] py-24 text-white">
        <div className="mx-auto w-full max-w-5xl px-5 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{t('landing.makeDecisionCount')}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-slate-300">{t('landing.ctaSubtitle')}</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4F6CF7] to-[#8B5CF6] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-900/50 transition hover:brightness-110"
            >
              {t('landing.buildMyPlan')}
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              onClick={onTakeAssessment}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 px-7 py-4 text-base font-semibold text-white transition hover:border-white/40"
            >
              {t('landing.takeAssessmentFirst')}
            </button>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-400">
            <span className="flex items-center justify-center gap-2 font-medium text-slate-300">
              <NexpertMark className="h-4 w-4" /> Nexpert.co.nz
            </span>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
              <a href="/about" className="hover:text-white transition-colors">{t('landing.about')}</a>
              <span className="text-slate-600">·</span>
              <a href="/contact" className="hover:text-white transition-colors">{t('landing.contact')}</a>
              <span className="text-slate-600">·</span>
              <a href="/privacy" className="hover:text-white transition-colors">{t('landing.privacy')}</a>
              <span className="text-slate-600">·</span>
              <a href="/terms" className="hover:text-white transition-colors">{t('landing.terms')}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

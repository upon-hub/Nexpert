import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Brain,
  Shield,
  Lock,
  TrendingUp,
  Quote,
  Calculator,
  Menu,
  X,
  DoorOpen,
} from 'lucide-react';
import { RankScoreCalculator } from './RankScoreCalculator';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { NexpertMark, NexpertLogo } from '../Logo';
import { QualificationsGuide } from '../guides/QualificationsGuide';
import { MedAdmissionsGuide } from '../guides/MedAdmissionsGuide';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onTakeAssessment: () => void;
}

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
  OPEN: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', label: 'OPEN' },
  NARROWING: { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 ring-amber-200', label: 'NARROWING' },
  CLOSED: { dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 ring-rose-200', label: 'CLOSED' },
};

const STATS_KEYS = ['statsPathways', 'statsCountries', 'statsDeterministic'] as const;
const STATS_VALUES = ['12', '3', '100%'];

export function LandingPage({
  onGetStarted,
  onLogin,
  onTakeAssessment,
}: LandingPageProps) {
  const { t } = useTranslation();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showGuide, setShowGuide] = useState<'qualifications' | 'medicine' | null>(null);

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

  if (showGuide === 'qualifications') {
    return <QualificationsGuide onBack={() => setShowGuide(null)} />;
  }
  if (showGuide === 'medicine') {
    return <MedAdmissionsGuide onBack={() => setShowGuide(null)} />;
  }

  return (
    <div className="min-h-screen bg-[#f0f9ff] text-slate-900 overflow-x-hidden antialiased">
      {/* ───────────────── NAV ───────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <a href="/" className="shrink-0">
            <NexpertLogo />
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            <a href="/how-it-works" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.howItWorks')}
            </a>
            <a href="#rank-score" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {t('landing.rankScore')}
            </a>
            <button onClick={() => setShowGuide('qualifications')} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              Guide
            </button>
            <button onClick={() => setShowGuide('medicine')} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              Medicine
            </button>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button onClick={onLogin} className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-block">
              {t('signIn')}
            </button>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0ea5e9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0284c7]"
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
              <a href="/how-it-works" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.howItWorks')}
              </a>
              <a href="#rank-score" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMobileMenuOpen(false)}>
                {t('landing.rankScore')}
              </a>
              <button onClick={() => { setShowGuide('qualifications'); setMobileMenuOpen(false); }} className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100">
                Guide
              </button>
              <button onClick={() => { setShowGuide('medicine'); setMobileMenuOpen(false); }} className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100">
                Medicine
              </button>
              <button onClick={() => { onLogin(); setMobileMenuOpen(false); }} className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100">
                {t('signIn')}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ───────────────── HERO ───────────────── */}
      <section className="relative overflow-hidden bg-white text-slate-900">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(56rem 44rem at 76% -12%, rgba(14,165,233,0.16), transparent 62%), radial-gradient(44rem 40rem at -10% 110%, rgba(255,176,58,0.20), transparent 60%), radial-gradient(34rem 30rem at 50% 115%, rgba(14,165,233,0.10), transparent 60%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(rgba(14,165,233,0.07) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(60rem 40rem at 50% 0%, black, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(60rem 40rem at 50% 0%, black, transparent 70%)',
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:py-28 lg:px-8">
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5">
              <Brain className="h-4 w-4 text-[#2563eb]" />
              <span className="text-sm font-semibold text-orange-700">{t('landing.heroEyebrow')}</span>
            </div>

            <h1 className="max-w-3xl text-[2.5rem] font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-6xl lg:text-[4rem]">
              {t('landing.heroTitle')}{' '}
              <span className="bg-gradient-to-r from-[#FF9E80] via-[#FFC85C] to-[#FFC85C] bg-clip-text text-transparent">
                {t('landing.heroTitleHighlight')}
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
              {t('landing.heroSubtitle')}
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <button
                onClick={onTakeAssessment}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] px-7 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-110"
              >
                {t('landing.seeYourDoors')}
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-4 text-base font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              >
                {t('landing.buildMyPlan')}
              </button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-500" /> {t('landing.gdprCompliant')}
              </span>
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-400" /> {t('landing.aesEncrypted')}
              </span>
              <span className="inline-flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#FF9E80]" /> {t('landing.realRankingData')}
              </span>
            </div>
          </div>

          {/* Doors readiness — framed like a real product window */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
              <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <DoorOpen className="h-3.5 w-3.5" /> {t('landing.pathwayReadiness')}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">{t('landing.readySummary')}</p>
                  <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                    12 {t('landing.doors')}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-emerald-50 p-3 text-center ring-1 ring-emerald-200">
                    <p className="text-2xl font-bold text-emerald-600">{openCount}</p>
                    <p className="text-xs font-medium text-emerald-700/80">{t('landing.openDoors')}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-3 text-center ring-1 ring-amber-200">
                    <p className="text-2xl font-bold text-amber-600">{narrowingCount}</p>
                    <p className="text-xs font-medium text-amber-700/80">{t('landing.narrowingDoors')}</p>
                  </div>
                  <div className="rounded-xl bg-rose-50 p-3 text-center ring-1 ring-rose-200">
                    <p className="text-2xl font-bold text-rose-600">{closedCount}</p>
                    <p className="text-xs font-medium text-rose-700/80">{t('landing.closedDoors')}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-1.5">
                  {DOOR_PREVIEW.map((door) => {
                    const s = DOOR_STATUS_STYLE[door.status];
                    return (
                      <div key={door.label} className="flex items-center gap-2 rounded-lg px-2 py-1.5">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} />
                        <span className="truncate text-xs font-medium text-slate-600">{door.label}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">{t('landing.readinessHint')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── RANK SCORE (INTERACTIVE HOOK) ───────────────── */}
      <section id="rank-score" className="border-b border-slate-200 bg-[#f0f9ff] py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 ring-1 ring-slate-200">
              <Calculator className="h-4 w-4 text-[#0ea5e9]" />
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

      {/* ───────────────── PROOF STRIP ───────────────── */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-3 gap-6 px-5 py-10 sm:px-6 lg:px-8">
          {STATS_KEYS.map((key, i) => (
            <div key={key} className="flex flex-col items-center text-center">
              <p className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{STATS_VALUES[i]}</p>
              <p className="mt-1 text-sm text-slate-500">{t(`landing.${key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────── TESTIMONIALS ───────────────── */}
      <section className="bg-[#e0f2fe] py-24 text-slate-900">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-orange-600">{t('landing.studentOutcomes')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{t('landing.familiesClear')}</h2>
            <p className="mt-4 text-slate-600">{t('landing.outcomesDesc')}</p>
          </div>

          <div className="lg:col-span-7">
            <div className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-lg">
              <Quote className="h-8 w-8 text-orange-500" />
              <p className="mt-4 text-xl leading-relaxed text-slate-800">&quot;{featuredTestimonial.quote}&quot;</p>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                <div>
                  <p className="font-semibold">{featuredTestimonial.name}</p>
                  <p className="text-sm text-slate-500">{t(`landing.${featuredTestimonial.roleKey}`)}</p>
                </div>
                <p className="text-sm font-semibold text-orange-600">{featuredTestimonial.outcome}</p>
              </div>
              <div className="mt-5 flex gap-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTestimonial(i)}
                    aria-label={`Testimonial ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === activeTestimonial ? 'w-8 bg-orange-500' : 'w-1.5 bg-slate-300 hover:bg-slate-400'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── FINAL CTA ───────────────── */}
      <section className="bg-gradient-to-br from-[#0ea5e9] via-[#2563eb] to-[#38bdf8] py-24 text-white">
        <div className="mx-auto w-full max-w-5xl px-5 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{t('landing.makeDecisionCount')}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-white/90">{t('landing.ctaSubtitle')}</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-base font-semibold text-orange-600 shadow-lg transition hover:bg-orange-50"
            >
              {t('landing.buildMyPlan')}
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              onClick={onTakeAssessment}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10"
            >
              {t('landing.takeAssessmentFirst')}
            </button>
          </div>
          <div className="mt-10 border-t border-white/20 pt-6 text-sm text-white/80">
            <span className="flex items-center justify-center gap-2 font-medium text-white">
              <NexpertMark className="h-4 w-4" /> Nexpert.co.nz
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

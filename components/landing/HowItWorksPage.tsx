import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CheckCircle2,
  Calculator,
  Compass,
  Gauge,
  TrendingUp,
  DoorOpen,
  Sparkles,
} from 'lucide-react';
import { NexpertMark, NexpertLogo } from '../Logo';
import { useSeo } from '../../hooks/useSeo';
import { UniversityShowcase } from './UniversityShowcase';
import {
  WhyItMattersSection,
  DoorsExplainedSection,
  WhatsNextSection,
  QualificationsAtAGlanceSection,
} from './EducationalSections';
import { MedViewComparisonSection } from './MedViewComparisonSection';

const PROCESS_STEP_KEYS = ['diagnose', 'strategize', 'execute'] as const;
const PROCESS_STEP_ICONS = [Compass, Gauge, TrendingUp] as const;

const ENGINE_FEATURES = [
  {
    icon: DoorOpen,
    titleKey: 'engineDoorsTitle',
    descKey: 'engineDoorsDesc',
    pointsKeys: ['engineDoorsP1', 'engineDoorsP2', 'engineDoorsP3'],
    accent: 'from-[#0ea5e9] to-[#2563eb]',
  },
  {
    icon: Calculator,
    titleKey: 'engineRankTitle',
    descKey: 'engineRankDesc',
    pointsKeys: ['engineRankP1', 'engineRankP2', 'engineRankP3'],
    accent: 'from-[#0ea5e9] to-[#0ea5e9]',
  },
  {
    icon: Sparkles,
    titleKey: 'enginePlanTitle',
    descKey: 'enginePlanDesc',
    pointsKeys: ['enginePlanP1', 'enginePlanP2', 'enginePlanP3'],
    accent: 'from-[#a8851e] to-[#2563eb]',
  },
] as const;

export function HowItWorksPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useSeo({
    title: 'How Nexpert works',
    description:
      'See how Nexpert scores 12 university admission pathways, maps your subjects, and turns your grades into a term-by-term plan across NCEA, IB and Cambridge.',
    path: '/how-it-works',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How does Nexpert determine which university doors are open?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'A deterministic engine scores 12 admission pathways against curriculum-specific rank score, IB points or NZ CIE rank score thresholds, plus required subjects and admission test bands. Same inputs always produce the same output.',
          },
        },
      ],
    },
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 antialiased">
      {/* ───────────────── NAV ───────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <a href="/" className="shrink-0">
            <NexpertLogo />
          </a>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/login')}
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-block"
            >
              {t('signIn')}
            </button>
            <button
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0ea5e9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0284c7]"
            >
              {t('landing.startNow')}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* ───────────────── PAGE HEADER ───────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(56rem 44rem at 76% -12%, rgba(47,120,90,0.55), transparent 62%), radial-gradient(44rem 40rem at -10% 110%, rgba(255,255,255,0.45), transparent 60%)',
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#38bdf8]">
            {t('landing.howItWorksLabel')}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-5xl">
            {t('landing.oneDirection')}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            {t('landing.engineSubtitle')}
          </p>
        </div>
      </section>

      {/* ───────────────── PRODUCT / THE ENGINE ───────────────── */}
      <section id="product" className="border-b border-slate-200 bg-[#f8fafc] py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0ea5e9]">{t('landing.engineLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 sm:text-4xl">
              {t('landing.engineTitle')}
            </h2>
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
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0ea5e9]" />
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

      {/* ───────────────── HOW IT WORKS (3 STEPS) ───────────────── */}
      <section id="how-it-works" className="border-b border-slate-200 bg-white py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0ea5e9]">{t('landing.howItWorksLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 sm:text-4xl">
              {t('landing.oneDirection')}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PROCESS_STEP_KEYS.map((key, index) => {
              const Icon = PROCESS_STEP_ICONS[index];
              return (
                <div key={key} className="relative rounded-2xl border border-slate-200 bg-[#f8fafc] p-8">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0ea5e9] text-white">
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

      <WhyItMattersSection />
      <DoorsExplainedSection />
      <WhatsNextSection />
      <UniversityShowcase />
      <MedViewComparisonSection onOpenGuide={() => navigate('/medicine/ucat')} />
      <QualificationsAtAGlanceSection onOpenGuide={() => navigate('/qualifications/ncea')} />

      {/* ───────────────── FINAL CTA ───────────────── */}
      <section className="bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] py-24 text-white">
        <div className="mx-auto w-full max-w-5xl px-5 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{t('landing.makeDecisionCount')}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-slate-300">{t('landing.ctaSubtitle')}</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={() => navigate('/register')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] px-7 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-110"
            >
              {t('landing.buildMyPlan')}
              <ArrowRight className="h-5 w-5" />
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 px-7 py-4 text-base font-semibold text-white transition hover:border-white/40"
            >
              {t('landing.takeAssessmentFirst')}
            </a>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-400">
            <span className="flex items-center justify-center gap-2 font-medium text-slate-300">
              <NexpertMark className="h-4 w-4" /> Nexpert.co.nz
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Calculator,
  Menu,
  X,
  ShieldCheck,
  Lock,
  Scale,
  ListChecks,
  DoorOpen,
  Wrench,
  School,
  Sparkles,
} from 'lucide-react';
import { RankScoreCalculator } from './RankScoreCalculator';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { NexpertMark, NexpertLogo } from '../Logo';
import { DoorWall, DoorGlyph, type DoorStatus } from './DoorWall';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onTakeAssessment: () => void;
}

const NAV_LINKS = [
  { href: '/how-it-works', key: 'howItWorks' },
  { href: '#rank-score', key: 'rankScore' },
  { href: '/qualifications', key: 'navGuides' },
  { href: '/medicine', key: 'navMedicine' },
  { href: '/counsellor', key: 'navSchools' },
] as const;

const WHY_NOW: { key: string; status: DoorStatus }[] = [
  { key: 'whyNow1', status: 'CLOSED' },
  { key: 'whyNow2', status: 'NARROWING' },
  { key: 'whyNow3', status: 'NARROWING' },
];

const STEPS = [
  { key: 'step1', icon: ListChecks },
  { key: 'step2', icon: DoorOpen },
  { key: 'step3', icon: Wrench },
] as const;

const TRUST = [
  { key: 'trust1', icon: Scale },
  { key: 'trust2', icon: ShieldCheck },
  { key: 'trust3', icon: Lock },
] as const;

const FOOTER_LINKS = [
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
  { href: '/privacy', key: 'privacy' },
  { href: '/terms', key: 'terms' },
] as const;

export function LandingPage({ onGetStarted, onLogin, onTakeAssessment }: LandingPageProps) {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItem =
    'rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900';

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f0f9ff] text-slate-900 antialiased">
      {/* ───────────────── NAV ───────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <a href="/" className="shrink-0" aria-label="Nexpert home">
            <NexpertLogo />
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <a key={l.key} href={l.href} className={navItem}>
                {t(`landing.${l.key}`)}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              onClick={onLogin}
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-block"
            >
              {t('signIn')}
            </button>
            <button
              onClick={onGetStarted}
              className="hidden items-center gap-2 rounded-xl bg-[#0ea5e9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0284c7] sm:inline-flex"
            >
              {t('landing.startNow')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              aria-label={mobileMenuOpen ? t('landing.closeMenu') : t('landing.openMenu')}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.key}
                  href={l.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t(`landing.${l.key}`)}
                </a>
              ))}
              <button
                onClick={() => {
                  onLogin();
                  setMobileMenuOpen(false);
                }}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                {t('signIn')}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ───────────────── HERO ───────────────── */}
      <section className="relative overflow-hidden bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(52rem 36rem at 85% -10%, rgba(14,165,233,0.14), transparent 60%), radial-gradient(40rem 26rem at 70% 110%, rgba(251,191,36,0.14), transparent 60%), linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%)',
          }}
        />
        {/* horizon line — echoes the Sunrise Door mark */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sky-300 to-transparent" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-16 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="nx-rise-in lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-700 sm:text-sm">
              <NexpertMark className="h-4 w-4" />
              {t('landing.heroEyebrow')}
            </p>

            <h1 className="mt-6 text-[2.35rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-slate-950 sm:text-6xl lg:text-[3.6rem]">
              {t('landing.heroTitle')}{' '}
              <span className="bg-gradient-to-r from-[#0ea5e9] via-[#2563eb] to-[#0ea5e9] bg-clip-text text-transparent">
                {t('landing.heroTitleHighlight')}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">{t('landing.heroSubtitle')}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
              >
                {t('landing.heroCta')}
                <ArrowRight className="h-5 w-5" />
              </button>
              <a
                href="#rank-score"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-4 text-base font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              >
                <Calculator className="h-5 w-5 text-sky-500" />
                {t('landing.heroCtaSecondary')}
              </a>
            </div>
            <p className="mt-3 text-sm text-slate-500">{t('landing.heroCtaNote')}</p>

            <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 sm:mt-8 sm:gap-x-5 sm:text-sm">
              <li className="inline-flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-sky-500" /> {t('landing.badgeRules')}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> {t('landing.badgePrivacy')}
              </li>
              <li className="hidden items-center gap-1.5 sm:inline-flex">
                <Lock className="h-4 w-4 text-slate-400" /> {t('landing.aesEncrypted')}
              </li>
            </ul>
          </div>

          <div className="nx-rise-in lg:col-span-6 lg:pl-6" style={{ animationDelay: '120ms' }}>
            <DoorWall />
          </div>
        </div>
      </section>

      {/* ───────────────── WHY NOW ───────────────── */}
      <section className="border-b border-slate-200 bg-white py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-sky-600">{t('landing.whyNowLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 [text-wrap:balance] sm:text-4xl">{t('landing.whyNowTitle')}</h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {WHY_NOW.map((item) => (
              <div key={item.key} className="flex gap-4 rounded-2xl border border-slate-200 bg-[#f8fbff] p-5">
                <DoorGlyph status={item.status} className="h-14 w-11 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">{t(`landing.${item.key}Cause`)}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(`landing.${item.key}Effect`)}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm font-medium text-slate-600">{t('landing.whyNowFooter')}</p>
        </div>
      </section>

      {/* ───────────────── HOW IT WORKS ───────────────── */}
      <section className="bg-[#f0f9ff] py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-sky-600">{t('landing.howItWorksLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 [text-wrap:balance] sm:text-4xl">{t('landing.stepsTitle')}</h2>
          </div>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.key} className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#2563eb] text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                      {t('landing.step')} {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">{t(`landing.${s.key}Title`)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(`landing.${s.key}Desc`)}</p>
                </li>
              );
            })}
          </ol>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0ea5e9] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0284c7]"
            >
              {t('landing.heroCta')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onTakeAssessment}
              className="inline-flex min-h-[44px] items-center gap-1.5 py-2 text-left text-sm font-semibold text-sky-700 hover:text-sky-900"
            >
              <Sparkles className="h-4 w-4" />
              {t('landing.quizLink')}
            </button>
          </div>
        </div>
      </section>

      {/* ───────────────── RANK SCORE (INTERACTIVE HOOK) ───────────────── */}
      <section id="rank-score" className="scroll-mt-20 border-y border-slate-200 bg-white py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 ring-1 ring-sky-200">
              <Calculator className="h-4 w-4 text-[#0ea5e9]" />
              <span className="text-sm font-semibold text-sky-700">{t('landing.interactiveTool')}</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-slate-950 [text-wrap:balance] sm:text-4xl">{t('landing.calculateRankScore')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">{t('landing.rankScoreSubtitle')}</p>
          </div>
          <RankScoreCalculator />
        </div>
      </section>

      {/* ───────────────── TRUST ───────────────── */}
      <section className="bg-[#f0f9ff] py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-sky-600">{t('landing.trustLabel')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-slate-950 [text-wrap:balance] sm:text-4xl">{t('landing.trustTitle')}</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {TRUST.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <Icon className="h-6 w-6 text-sky-500" />
                  <h3 className="mt-3 font-semibold text-slate-900">{t(`landing.${item.key}Title`)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(`landing.${item.key}Desc`)}</p>
                </div>
              );
            })}
          </div>

          {/* counsellor band */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-sky-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <School className="mt-0.5 h-6 w-6 shrink-0 text-sky-600" />
              <div>
                <p className="font-semibold text-slate-900">{t('landing.schoolsTitle')}</p>
                <p className="mt-0.5 text-sm text-slate-600">{t('landing.schoolsDesc')}</p>
              </div>
            </div>
            <a
              href="/contact"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-300 px-4 py-2.5 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
            >
              {t('landing.schoolsCta')}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ───────────────── FINAL CTA ───────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0ea5e9] via-[#2563eb] to-[#1d4ed8] py-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-[50%]"
          style={{ background: 'radial-gradient(closest-side, rgba(253,230,138,0.45), transparent)' }}
        />
        <div className="relative mx-auto w-full max-w-3xl px-5 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-[-0.02em] [text-wrap:balance] sm:text-4xl">{t('landing.makeDecisionCount')}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/90">{t('landing.ctaSubtitle')}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-base font-semibold text-sky-700 shadow-lg transition hover:bg-sky-50"
            >
              {t('landing.heroCta')}
              <ArrowRight className="h-5 w-5" />
            </button>
            <a
              href="#rank-score"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10"
            >
              {t('landing.heroCtaSecondary')}
            </a>
          </div>
        </div>
      </section>

      {/* ───────────────── FOOTER ───────────────── */}
      <footer className="bg-slate-950 text-slate-400">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 font-medium text-slate-200">
            <NexpertMark className="h-5 w-5" /> Nexpert · nexpert.co.nz
          </span>
          <div className="flex flex-wrap gap-x-5">
            {FOOTER_LINKS.map((l) => (
              <a key={l.key} href={l.href} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-1 hover:text-white">
                {t(`landing.${l.key}`)}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

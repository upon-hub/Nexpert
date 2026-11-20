import React, { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * DoorWall — the landing hero visual.
 *
 * Twelve arched doorways (same arch as the Sunrise Door brand mark), one per
 * pathway the Doors engine scores. Open doors show the sunrise through the
 * arch, narrowing doors are swinging shut, closed doors are locked.
 *
 * The data is an ILLUSTRATIVE sample student, labelled as such in the UI.
 * It is not computed by the engine and must not be presented as a real result.
 */

export type DoorStatus = 'OPEN' | 'NARROWING' | 'CLOSED';

interface SampleDoor {
  id: string;
  label: string;
  status: DoorStatus;
}

export const SAMPLE_DOORS: SampleDoor[] = [
  { id: 'nzGeneral', label: 'NZ General', status: 'OPEN' },
  { id: 'nzEng', label: 'NZ Engineering', status: 'NARROWING' },
  { id: 'uoaMed', label: 'Auckland Med', status: 'NARROWING' },
  { id: 'otagoMed', label: 'Otago Med', status: 'NARROWING' },
  { id: 'auGeneral', label: 'AU Go8 General', status: 'OPEN' },
  { id: 'auEng', label: 'AU Go8 Eng', status: 'CLOSED' },
  { id: 'auCommerce', label: 'AU Commerce', status: 'CLOSED' },
  { id: 'auMedDirect', label: 'AU Med (direct)', status: 'CLOSED' },
  { id: 'auMedIsat', label: 'AU Med (ISAT)', status: 'NARROWING' },
  { id: 'auHealth', label: 'AU Health Sci', status: 'OPEN' },
  { id: 'ukTop', label: 'UK Top-tier', status: 'CLOSED' },
  { id: 'ukGeneral', label: 'UK Russell Group', status: 'OPEN' },
];

export const STATUS_STYLE: Record<DoorStatus, { frame: string; chip: string; dot: string; key: string }> = {
  OPEN: { frame: '#10b981', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500', key: 'openDoors' },
  NARROWING: { frame: '#f59e0b', chip: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500', key: 'narrowingDoors' },
  CLOSED: { frame: '#f43f5e', chip: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500', key: 'closedDoors' },
};

const ARCH = 'M5 58V22a17 17 0 0 1 34 0v36Z';

/** One arched doorway. Reused by the problem section as a small glyph. */
export function DoorGlyph({
  status,
  className = 'h-14 w-11',
  animate = true,
}: {
  status: DoorStatus;
  className?: string;
  animate?: boolean;
}) {
  // React 19 ids contain characters (e.g. «») that Safari rejects inside url(#…) — keep it alphanumeric.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const sky = `nx-sky-${uid}`;
  const sun = `nx-sun-${uid}`;
  const clip = `nx-clip-${uid}`;
  const frame = STATUS_STYLE[status].frame;

  return (
    <svg viewBox="0 0 44 60" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd" />
          <stop offset="0.62" stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#fff7ed" />
        </linearGradient>
        <radialGradient id={sun} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" />
        </radialGradient>
        <clipPath id={clip}>
          <path d={ARCH} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clip})`}>
        {/* the view through the doorway */}
        <rect x="0" y="0" width="44" height="60" fill={status === 'CLOSED' ? '#e2e8f0' : `url(#${sky})`} />
        {status !== 'CLOSED' && (
          <>
            <circle
              cx="22"
              cy="40"
              r="8"
              fill={`url(#${sun})`}
              className={animate && status === 'OPEN' ? 'nx-sun' : undefined}
            />
            <rect x="0" y="44" width="44" height="16" fill="#e0f2fe" />
            <line x1="9" y1="44" x2="35" y2="44" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}

        {/* narrowing: the door panel is swinging shut, a strip of light remains */}
        {status === 'NARROWING' && (
          <g className={animate ? 'nx-ajar' : undefined}>
            <rect x="5" y="0" width="25" height="60" fill="#fef3c7" />
            <rect x="5" y="0" width="25" height="60" fill="none" stroke="#fbbf24" strokeWidth="1" />
            <circle cx="26" cy="38" r="1.6" fill="#d97706" />
          </g>
        )}

        {/* closed: solid panels + keyhole */}
        {status === 'CLOSED' && (
          <>
            <line x1="22" y1="5" x2="22" y2="58" stroke="#cbd5e1" strokeWidth="1.2" />
            <rect x="9" y="26" width="9" height="12" rx="1.5" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            <rect x="26" y="26" width="9" height="12" rx="1.5" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="22" cy="44" r="2.4" fill="#94a3b8" />
            <path d="M20.8 45.5h2.4l.8 4.5h-4z" fill="#94a3b8" />
          </>
        )}
      </g>

      {/* frame */}
      <path d={ARCH} fill="none" stroke={frame} strokeWidth="3" strokeLinejoin="round" />
      <line x1="2" y1="58.5" x2="42" y2="58.5" stroke={frame} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function DoorWall() {
  const { t } = useTranslation();
  const spotlight = SAMPLE_DOORS.filter((d) => d.status !== 'OPEN').map((d) => d.id);
  const [selected, setSelected] = useState<string>(spotlight[0]);
  const [touched, setTouched] = useState(false);
  const cursor = useRef(0);

  // Gently tour the doors that need attention until the visitor interacts.
  useEffect(() => {
    if (touched || prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      cursor.current = (cursor.current + 1) % spotlight.length;
      setSelected(spotlight[cursor.current]);
    }, 3200);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touched]);

  const pick = (id: string) => {
    setTouched(true);
    setSelected(id);
  };

  const current = SAMPLE_DOORS.find((d) => d.id === selected) ?? SAMPLE_DOORS[0];
  const counts = (s: DoorStatus) => SAMPLE_DOORS.filter((d) => d.status === s).length;
  const style = STATUS_STYLE[current.status];

  return (
    <div className="relative">
      {/* sunrise glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-0 rounded-[3rem] opacity-80 blur-2xl"
        style={{
          background:
            'radial-gradient(60% 50% at 70% 85%, rgba(251,191,36,0.28), transparent 70%), radial-gradient(60% 60% at 30% 10%, rgba(56,189,248,0.25), transparent 70%)',
        }}
      />

      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-2xl shadow-sky-900/10 backdrop-blur">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{t('landing.sampleLabel')}</p>
            <p className="text-sm font-semibold text-slate-800">{t('landing.sampleStudent')}</p>
          </div>
          <div className="flex shrink-0 gap-1.5">
            {(['OPEN', 'NARROWING', 'CLOSED'] as DoorStatus[]).map((s) => (
              <span
                key={s}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${STATUS_STYLE[s].chip}`}
              >
                {counts(s)}
                <span className="hidden sm:inline">{t(`landing.${STATUS_STYLE[s].key}`)}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-x-2 gap-y-3 px-3 pb-2 pt-4 sm:gap-x-3 sm:px-5">
          {SAMPLE_DOORS.map((door) => {
            const active = door.id === selected;
            return (
              <button
                key={door.id}
                type="button"
                onClick={() => pick(door.id)}
                onMouseEnter={() => pick(door.id)}
                aria-pressed={active}
                aria-label={`${door.label}: ${t(`landing.${STATUS_STYLE[door.status].key}`)}`}
                className={`group flex flex-col items-center rounded-xl px-1 pb-1.5 pt-2 transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active ? '-translate-y-0.5 bg-sky-50 ring-1 ring-sky-200' : 'hover:bg-slate-50'
                }`}
              >
                <DoorGlyph status={door.status} className="h-12 w-9 sm:h-14 sm:w-11" />
                <span
                  className={`mt-1.5 line-clamp-2 text-center text-[10px] leading-tight sm:text-[11px] ${
                    active ? 'font-semibold text-slate-900' : 'font-medium text-slate-500'
                  }`}
                >
                  {door.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* why + what to fix */}
        <div className="mx-3 mb-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:mx-5 sm:mb-5" aria-live="polite">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${style.dot}`} />
            <p className="text-sm font-semibold text-slate-900">{current.label}</p>
            <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${style.chip}`}>
              {t(`landing.${style.key}`)}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            <span className="font-medium text-slate-800">{t('landing.why')}</span> {t(`landing.sample.${current.id}.reason`)}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-medium text-slate-800">{t('landing.fix')}</span>{' '}
            {current.status === 'OPEN' ? t('landing.fixNone') : t(`landing.sample.${current.id}.fix`)}
          </p>
        </div>
      </div>
      <p className="relative mt-3 text-center text-xs text-slate-500">{t('landing.tapADoor')}</p>
    </div>
  );
}

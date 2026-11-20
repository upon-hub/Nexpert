import React from 'react';

// MedView vs Nexpert positioning section. Anchors the differentiator:
// "we don't sell tutor hype — we compute deterministically".
// Content drawn from MedView public pricing pages (Shopify) and Nexpert's own
// deterministic doors engine. Figures we could not verify are marked ⚠️.

interface ComparisonRow {
  dimension: string;
  medview: string;
  nexpert: string;
}

const ROWS: ComparisonRow[] = [
  {
    dimension: 'Core value proposition',
    medview:
      'Personalised UCAT tutoring, interview coaching and 1-on-1 mentoring from current medical students and graduates. Packages sold as guided journeys with a "success manager".',
    nexpert:
      'A deterministic 12-Door Engine that takes NCEA / IB / Cambridge grades plus UCAT / ISAT / SAT scores and computes — via pure functions, no AI — the status of each university pathway (OPEN / NARROWING / CLOSED) and its trajectory (STABLE / AT_RISK / BEHIND / IMPROVING).',
  },
  {
    dimension: 'What it sells',
    medview: 'Human expertise — tutor hours, mock interviews, group classes, application review.',
    nexpert: 'Software — a transparent, reproducible computation. No tutor hours to buy.',
  },
  {
    dimension: 'Pricing model',
    medview:
      'Service-priced. UCAT revision classes NZD $1,099; 20 hours private tutoring from NZD $2,000; hourly rates cited at $130+ NZD/hr.',
    nexpert:
      'Software subscription. No per-hour billing — the engine runs the same calculation whether you check once or daily.',
  },
  {
    dimension: 'How "where do I stand?" gets answered',
    medview:
      'A tutor assesses your profile subjectively and advises next steps. Quality depends on which tutor you get.',
    nexpert:
      'A deterministic function maps your inputs to door states. Same inputs → same output, every time. Zero human judgement in the calculation.',
  },
  {
    dimension: 'Scalability',
    medview:
      'Linear in tutor headcount — to serve more students, MedView must recruit, train and schedule more tutors.',
    nexpert:
      'Infinitely scalable — the engine is a pure computation. 10 students or 10,000, same response time and consistency.',
  },
  {
    dimension: 'Target user',
    medview:
      'Students who want hands-on coaching and human accountability — and whose families can afford $1,000–$5,000+ in fees.',
    nexpert:
      'Self-directed students and parents who want to know — instantly and verifiably — whether a given pathway is open, narrowing or closed, without paying for a consultation to find out.',
  },
  {
    dimension: 'Time investment',
    medview:
      'Significant — weekly sessions, homework, mock exams. A typical UCAT package is 20+ hours of scheduled contact time.',
    nexpert:
      'Minutes — enter your scores once, the engine returns the full door-state map instantly. Time saved goes into improving grades, not meetings.',
  },
  {
    dimension: 'Moat',
    medview:
      'Brand (Crimson Education parent), a large tutor network, accumulated testimonials and school relationships.',
    nexpert:
      'The algorithm itself — once each university\u2019s admission rules are encoded and verified, the mapping is reproducible, auditable and impossible for a tutor-led competitor to replicate without building the same software.',
  },
];

export function MedViewComparisonSection({ onOpenGuide }: { onOpenGuide: () => void }) {
  return (
    <section id="medview-vs-nexpert" className="border-b border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#FF5A36]">
          Tutor-led coaching vs data-driven determinism
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-[#1a1613] sm:text-4xl">
          MedView vs Nexpert: the climb vs the map
        </h2>

        <div className="mt-6 rounded-2xl border border-[#C9A227]/40 bg-[#fdf9ee] p-6">
          <p className="text-lg font-medium leading-relaxed text-[#1a1613]">
            We don&rsquo;t sell tutor hype — we compute deterministically. MedView connects you with
            people who can coach you; Nexpert connects you with the data that tells you where you
            actually stand.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-[#FF5A36]">
                <th className="px-3 py-3 text-left font-semibold text-[#1a1613]">Dimension</th>
                <th className="px-3 py-3 text-left font-semibold text-[#1a1613]">
                  MedView (tutoring)
                </th>
                <th className="px-3 py-3 text-left font-semibold text-[#FF5A36]">
                  Nexpert (software)
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.dimension} className="align-top border-b border-slate-100">
                  <td className="px-3 py-4 font-semibold text-[#1a1613]">{row.dimension}</td>
                  <td className="px-3 py-4 leading-relaxed text-[#6b736d]">{row.medview}</td>
                  <td className="px-3 py-4 leading-relaxed text-[#4b554e]">{row.nexpert}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-medium text-[#1a1613]">
            MedView sells the climb. Nexpert shows you the map. Use the map first — then decide
            whether you need a guide.
          </p>
          <button
            onClick={onOpenGuide}
            className="shrink-0 rounded-xl bg-[#FF5A36] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E8432A]"
          >
            Read the medicine admissions guide &rarr;
          </button>
        </div>
      </div>
    </section>
  );
}

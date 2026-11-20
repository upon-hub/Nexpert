import React from 'react';

// Deeper educational landing sections: why choice matters, the 12 doors, what's next,
// and the three qualification systems. Content drawn from an authoritative research pass
// (NZQA / IBO / Cambridge International / UCAS / UAC sources).
//
// NOTE: these sections are intentionally English-only for now; the long-form educational
// prose has not been Te Reo Māori translated. The rest of the landing uses the t() i18n.

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0ea5e9]">
      {children}
    </p>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-[#0f172a] sm:text-4xl">
      {children}
    </h2>
  );
}

export function WhyItMattersSection() {
  return (
    <section id="why-it-matters" className="border-b border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-4xl px-6 lg:px-8">
        <SectionEyebrow>The decision behind the decision</SectionEyebrow>
        <SectionTitle>Why a university choice changes a life</SectionTitle>
        <p className="mt-5 text-lg leading-relaxed text-[#64748b]">
          Choosing a university is not like choosing a phone plan or a car. It is one of the
          few decisions a young person makes that quietly shapes the next forty years — their
          career, their earning power, their friendships, where they live, and how they see
          themselves.
        </p>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <LifeFactor
            title="Career trajectory"
            body="Medicine, law, engineering, veterinary science and architecture all have tightly controlled entry pathways. Meeting the subject and rank-score requirements at eighteen is a straight road into the profession; missing them can mean years of requalifying — or never entering it at all."
          />
          <LifeFactor
            title="Earnings"
            body="This is not about prestige. Graduates from different programmes and institutions earn measurably different incomes over a lifetime, and within a field the university's industry links, internships and alumni network compound over time."
          />
          <LifeFactor
            title="Network"
            body="The people you meet — classmates, lecturers, mentors — become your professional network for decades. That network is one of the most durable returns on a university education, and it is largely fixed at the moment of enrolment."
          />
          <LifeFactor
            title="Geography"
            body="Where you study is often where you start your career. A student who studies in Auckland tends to start working in Auckland; a student who moves to Sydney or Edinburgh for university often stays."
          />
        </div>

        <p className="mt-10 text-lg leading-relaxed text-[#0f172a]">
          None of this is meant to create anxiety — the opposite. When you understand what is
          genuinely at stake, you can plan calmly and early. A well-informed family makes
          better decisions than a stressed one. That is the whole reason Nexpert exists.
        </p>
      </div>
    </section>
  );
}

function LifeFactor({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6">
      <h3 className="text-lg font-semibold text-[#0f172a]">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-[#64748b]">{body}</p>
    </div>
  );
}

export function DoorsExplainedSection() {
  return (
    <section id="doors-explained" className="border-b border-slate-200 bg-[#f8fafc] py-20">
      <div className="mx-auto max-w-4xl px-6 lg:px-8">
        <SectionEyebrow>The 12 doors</SectionEyebrow>
        <SectionTitle>What it means when a door is open, narrowing, or closed</SectionTitle>
        <p className="mt-5 text-lg leading-relaxed text-[#64748b]">
          Nexpert describes university entry as a hallway with twelve doors. Each door is a
          distinct pathway into a programme, and at any point in a student's schooling it is
          open, narrowing, or closed.
        </p>

        <div className="mt-10 space-y-4">
          <DoorStatus
            label="Open"
            color="bg-emerald-500"
            body="The student is on track. Their subject choices, grade trajectory and timeline are consistent with entering the programme through this door. Nothing needs to change — they just need to keep performing."
          />
          <DoorStatus
            label="Narrowing"
            color="bg-amber-500"
            body="The door is still passable but the margin is shrinking — a required subject was not taken, a grade slipped, or a test deadline is approaching. Specific action now can still get them through."
          />
          <DoorStatus
            label="Closed"
            color="bg-rose-600"
            body="This particular route is shut — a required subject was missed, a test window passed, or a threshold fell out of reach. This is not the end of the road: there are other doors."
          />
        </div>

        <div className="mt-10 rounded-2xl bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] p-8 text-white">
          <h3 className="text-xl font-semibold">Why knowing early matters</h3>
          <p className="mt-3 leading-relaxed text-white/85">
            The earlier you know which doors are open, the more options you keep. A student who
            discovers in Year 11 that a door is narrowing still has time to change subjects or
            prepare for an admission test. The same discovery in Year 13 is often too late.
            We would rather tell a family in Year 11 that a door is narrowing — and help them
            act — than tell them in Year 13 that it closed two years ago.
          </p>
        </div>
      </div>
    </section>
  );
}

function DoorStatus({ label, color, body }: { label: string; color: string; body: string }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6">
      <span className={`mt-1 h-3 w-3 flex-shrink-0 rounded-full ${color}`} />
      <div>
        <h3 className="text-lg font-semibold text-[#0f172a]">{label}</h3>
        <p className="mt-1 leading-relaxed text-[#64748b]">{body}</p>
      </div>
    </div>
  );
}

export function WhatsNextSection() {
  const stages = [
    {
      year: 'Year 11',
      sub: 'NCEA Level 1 · IGCSE',
      items: [
        'Choose Year 12 subjects carefully — medicine needs chemistry and biology; engineering needs calculus and physics. Dropping a subject now can close a door permanently.',
        'Begin thinking about admission tests (UCAT, ISAT, SAT) so preparation can start early.',
      ],
    },
    {
      year: 'Year 12',
      sub: 'NCEA Level 2 · AS Levels',
      items: [
        'Confirm subjects align with target programmes — adjustments are still possible.',
        'Register for admission tests: UCAT ANZ booking opens around March, testing July–August.',
        'Start scholarship research — many close early in the final year.',
      ],
    },
    {
      year: 'Year 13',
      sub: 'NCEA Level 3 · A2 Levels',
      items: [
        'Applications open: NZ around July–August; Australia via state admission centres (August); UK via UCAS (mid-October for Oxbridge and medicine).',
        'Sit admission tests and submit scholarship applications (many close September–December).',
      ],
    },
  ];

  return (
    <section id="whats-next" className="border-b border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <SectionEyebrow>After a door opens</SectionEyebrow>
        <SectionTitle>What's next, year by year</SectionTitle>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#64748b]">
          Knowing a door is open is only the first step. The work of walking through it —
          subjects, tests, applications, scholarships and timing — is where most families feel
          uncertain. Here is the roadmap.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stages.map((s) => (
            <div key={s.year} className="flex flex-col rounded-2xl border border-slate-200 bg-[#f8fafc] p-6">
              <h3 className="text-xl font-bold text-[#0f172a]">{s.year}</h3>
              <p className="mt-1 text-sm font-medium text-[#0ea5e9]">{s.sub}</p>
              <ul className="mt-4 space-y-3">
                {s.items.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-[#64748b]">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#0284c7]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function QualificationsAtAGlanceSection({ onOpenGuide }: { onOpenGuide: () => void }) {
  const quals = [
    {
      name: 'NCEA',
      full: 'National Certificate of Educational Achievement',
      body: "New Zealand's national qualification, run by NZQA. Three levels across Years 11–13, assessed by standards and credits. University entry uses a rank score out of 320 (best 80 credits, weighted).",
    },
    {
      name: 'IB Diploma',
      full: 'International Baccalaureate',
      body: 'A two-year programme of six subjects plus a core (Theory of Knowledge, Extended Essay, CAS), scored out of 45. Recognised worldwide and especially valued by UK universities.',
    },
    {
      name: 'Cambridge',
      full: 'Cambridge International AS & A Levels',
      body: 'Deep specialisation in three to four subjects, graded A*–E. The standard currency of UK admissions, mapped to UCAS tariff points and accepted across NZ and Australia.',
    },
  ];

  return (
    <section id="qualifications" className="border-b border-slate-200 bg-[#f8fafc] py-20">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <SectionEyebrow>The three qualification systems</SectionEyebrow>
        <SectionTitle>NCEA, IB and Cambridge — what they actually mean</SectionTitle>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#64748b]">
          Most New Zealand students will meet one of three qualification systems. Each has
          different strengths and interacts differently with NZ, Australian and UK admissions.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {quals.map((q) => (
            <div key={q.name} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold text-[#0f172a]">{q.name}</h3>
              <p className="mt-1 text-sm text-[#0ea5e9]">{q.full}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#64748b]">{q.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={onOpenGuide}
            className="rounded-xl bg-[#0ea5e9] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0284c7]"
          >
            Read the full guide: scores, conversion and thresholds
          </button>
        </div>
      </div>
    </section>
  );
}

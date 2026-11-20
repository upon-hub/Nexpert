import React, { useState } from 'react';

// Full qualification guide: NCEA / IB / Cambridge — structure, scoring, conversion and
// decision framework. Content drawn from NZQA, IBO, Cambridge International, UCAS, UAC and
// University of Auckland published entry requirements (accessed Nov 2026). Numbers that
// could not be verified from a primary source are marked ⚠️.

const SECTIONS = [
  { id: 'ncea', label: 'NCEA' },
  { id: 'ib', label: 'IB Diploma' },
  { id: 'cambridge', label: 'Cambridge' },
  { id: 'comparison', label: 'Compare scores' },
  { id: 'conversion', label: 'Conversion & thresholds' },
  { id: 'choosing', label: 'How to choose' },
];

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} className="border-b border-slate-200 px-3 py-2 text-left font-semibold text-[#1a1613]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className={ri % 2 ? 'bg-[#fbf8f2]' : 'bg-white'}>
              {row.map((cell, ci) => (
                <td key={ci} className="border-b border-slate-100 px-3 py-2 text-[#4b554e]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[#C9A227]/40 bg-[#fdf9ee] p-4 text-sm leading-relaxed text-[#4b554e]">
      {children}
    </div>
  );
}

export function QualificationsGuide({ onBack, initialTab }: { onBack?: () => void; initialTab?: string }) {
  const [active, setActive] = useState(initialTab || 'ncea');

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-slate-200 bg-[#fbf8f2]">
        <div className="mx-auto max-w-5xl px-6 py-10 lg:px-8">
          {onBack && (
            <button onClick={onBack} className="mb-4 text-sm font-medium text-[#FF5A36] hover:underline">
              ← Back
            </button>
          )}
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#FF5A36]">
            The qualification guide
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#1a1613] sm:text-4xl">
            NCEA, IB and Cambridge — scoring, conversion and entry
          </h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-[#6b736d]">
            The three secondary qualifications most commonly studied in New Zealand, and how
            they compare for university entry across New Zealand, Australia and the UK. Every
            number below is drawn from a published source; where we could not verify a figure,
            we say so rather than guess.
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-6 lg:px-8">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
                active === s.id
                  ? 'border-[#FF5A36] text-[#FF5A36]'
                  : 'border-transparent text-[#6b736d] hover:text-[#1a1613]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
        {active === 'ncea' && <NCEASection />}
        {active === 'ib' && <IBSection />}
        {active === 'cambridge' && <CambridgeSection />}
        {active === 'comparison' && <ComparisonSection />}
        {active === 'conversion' && <ConversionSection />}
        {active === 'choosing' && <ChoosingSection />}
      </div>
    </div>
  );
}

function NCEASection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#1a1613]">What is NCEA?</h2>
        <p className="mt-3 leading-relaxed text-[#4b554e]">
          The National Certificate of Educational Achievement is New Zealand's main national
          qualification, administered by NZQA and recognised by universities and employers in
          NZ and overseas. It is standards-based rather than exam-based: each subject is split
          into standards, and achieving a standard earns credits that are permanent.
        </p>
      </div>
      <Table
        head={['Level', 'Typical year', 'Purpose']}
        rows={[
          ['Level 1', 'Year 11', 'Foundation of skills and knowledge'],
          ['Level 2', 'Year 12', 'Minimum for many jobs and tertiary programmes'],
          ['Level 3', 'Year 13', 'Preparation for university-level study'],
        ]}
      />
      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Achievement grades</h3>
        <p className="mt-2 text-sm text-[#4b554e]">
          Each standard is graded Not Achieved (N), Achieved (A), Merit (M) or Excellence (E).
          For rank-score purposes, Excellence is weighted 4, Merit 3, and Achieved 2.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">NCEA Rank Score</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          NZ universities select on a rank score: the 80 best Level 3 credits, multiplied by
          their achievement weighting (E=4, M=3, A=2), for a maximum of 320.
        </p>
      </div>
    </div>
  );
}

function IBSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#1a1613]">What is the IB Diploma?</h2>
        <p className="mt-3 leading-relaxed text-[#4b554e]">
          A two-year programme (typically Years 12–13) of six subjects across language,
          humanities, sciences and mathematics, plus a core of Theory of Knowledge, an
          Extended Essay, and Creativity-Activity-Service. Scored out of 45 points.
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Scoring</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          Six subjects, each graded 1–7 (42 points) plus up to 3 bonus points from the core,
          for a maximum of 45. The minimum to pass is 24, subject to passing conditions (no
          grade 1 in any subject, at least 12 points across three Higher Level subjects, and
          completion of the core).
        </p>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">How universities use it</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          Offers are expressed as total-point requirements with Higher Level grade conditions
          (for example, "36 points with 6,6,6 at Higher Level"). NZ universities convert IB
          points to their own rank score for programme selection.
        </p>
      </div>
    </div>
  );
}

function CambridgeSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#1a1613]">What are Cambridge AS and A Levels?</h2>
        <p className="mt-3 leading-relaxed text-[#4b554e]">
          Cambridge International A Levels allow deep specialisation in three to four subjects,
          typically studied as AS Level in Year 12 and continued to A2 in Year 13. Graded A*–E.
          They are the standard currency of UK university admissions.
        </p>
      </div>
      <Table
        head={['A Level grade', 'UCAS tariff', 'AS Level grade', 'UCAS tariff']}
        rows={[
          ['A*', 56, 'A', 20],
          ['A', 48, 'B', 16],
          ['B', 40, 'C', 12],
          ['C', 32, 'D', 10],
          ['D', 24, 'E', 6],
          ['E', 16, '', ''],
        ]}
      />
      <Callout>
        Cambridge International's own help centre notes that some syllabuses "do not attract
        UCAS Tariff points according to UCAS' scale" — this refers to specific syllabus codes.
        In practice most UK universities apply the standard A Level tariff values above.
      </Callout>
    </div>
  );
}

function ComparisonSection() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-[#1a1613]">NCEA Rank Score vs IB vs UCAS vs ATAR</h2>
      <p className="leading-relaxed text-[#4b554e]">
        These four systems serve different purposes and operate on different scales. There is
        no single official conversion between them — each is used within its own country's
        admission system.
      </p>
      <Table
        head={['System', 'Country', 'Scale', 'Max', 'What it measures']}
        rows={[
          ['NCEA Rank Score', 'New Zealand', '0–320', '320', 'Weighted credit achievement at Level 3'],
          ['IB Diploma', 'International', '24–45', '45', 'Subject grades (1–7 × 6) + core bonus'],
          ['UCAS Tariff', 'UK', 'varies', '—', 'Points per grade, summed across subjects'],
          ['ATAR', 'Australia', '0.00–99.95', '99.95', 'Percentile rank within the age cohort'],
        ]}
      />
      <Callout>
        ATAR is a percentile rank, not a score — an ATAR of 80.00 means the student is in the
        top 20% of their age group. It is calculated from scaled subject marks and is
        nationally equivalent across Australian states.
      </Callout>
    </div>
  );
}

function ConversionSection() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-[#1a1613]">Conversion & entry thresholds</h2>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">NCEA Rank Score — University of Auckland (2027)</h3>
        <Table
          head={['Rank score', 'Representative programmes']}
          rows={[
            ['~150', 'Bachelor of Arts'],
            ['~165', 'Bachelor of Science (general), Bachelor of Education'],
            ['~180', 'Bachelor of Commerce, Design, Communications'],
            ['~200', 'Bachelor of Health Sciences, Biomedical Science, conjoints'],
            ['~260', 'Bachelor of Engineering (Honours)'],
            ['~280', 'Bachelor of Nursing, Architectural Studies'],
          ]}
        />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">IB points — University of Auckland (2027)</h3>
        <Table
          head={['IB points', 'Representative programmes']}
          rows={[
            ['26', 'BA, BSc (general), Fine Arts, Music, Psychology'],
            ['27', 'BCom, Communications, Design, Property'],
            ['28', 'Biomedical Science, Health Sciences, conjoints'],
            ['31', 'Architectural Studies, Nursing'],
            ['32', 'Engineering (Honours)'],
            ['34', 'Engineering (Honours) conjoints'],
          ]}
        />
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">The 12 doors — indicative thresholds</h3>
        <Table
          head={['Door', 'NCEA', 'IB', 'Cambridge / A Levels']}
          rows={[
            ['NZ General Entry', '~150 rank score', '24+ (UE), 26 guaranteed', '120 NZ CI tariff'],
            ['NZ Competitive', '~165–180 ⚠️', '27', 'UE + programme rank score ⚠️'],
            ['NZ Med via HSFY', '~280+ ⚠️', '28+ ⚠️', 'UE + competitive ⚠️'],
            ['AU Go8', '→ ATAR conversion', 'typically 33–38+ ⚠️', '→ ATAR conversion'],
            ['AU Med/Health', '→ ATAR 95+ ⚠️', '→ ATAR 95+ ⚠️', '→ ATAR 95+ ⚠️'],
            ['UK Oxbridge', 'strong L3 + Scholarship ⚠️', 'typically 38–42 ⚠️', 'A*AA / A*A*A ⚠️'],
            ['UK Russell Group', 'recognised ⚠️', 'typically 32–36+ ⚠️', 'ABB–AAA ⚠️'],
          ]}
        />
        <Callout>
          Australian entry for NCEA and Cambridge students involves conversion to an ATAR
          equivalent, handled by UAC and the state admission centres. We could not verify a
          current public NCEA-to-ATAR table at time of writing — consult UAC directly. Oxford,
          Cambridge and Go8 thresholds are typical ranges and vary by college, course and year.
        </Callout>
      </div>
    </div>
  );
}

function ChoosingSection() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-[#1a1613]">Choosing between NCEA, IB and Cambridge</h2>

      <div className="grid gap-6 md:grid-cols-3">
        <ChoiceCard
          title="NCEA"
          tag="The national standard"
          best="Most New Zealand students."
          body="The default in most NZ schools, universally recognised, broadest subject choice, ongoing assessment throughout the year and a direct path to University Entrance and Rank Score."
        />
        <ChoiceCard
          title="IB Diploma"
          tag="The international benchmark"
          best="Students wanting breadth and an international focus."
          body="Recognised in 90+ countries, a broad six-subject curriculum plus a research core, and a single widely understood point score — but only available at IB World Schools."
        />
        <ChoiceCard
          title="Cambridge"
          tag="The specialist pathway"
          best="Students wanting to specialise in 3–4 subjects."
          body="The gold standard for UK admission with clear UCAS tariff points, deep specialisation and flexible assessment — but heavily exam-based."
        />
      </div>

      <Table
        head={['Question', 'Lean toward']}
        rows={[
          ['Likely to attend a NZ university?', 'NCEA'],
          ['Targeting UK (Oxbridge, Russell Group)?', 'Cambridge A Levels or IB'],
          ['Targeting Australia (Go8)?', 'Any — all three convert to ATAR'],
          ['Prefers exams over coursework?', 'Cambridge'],
          ['Prefers ongoing assessment?', 'NCEA'],
          ['Wants broad, international curriculum?', 'IB'],
          ['Wants to specialise deeply?', 'Cambridge'],
        ]}
      />

      <Callout>
        No qualification is inherently better — each leads to university entry in New Zealand
        and internationally. The best choice depends on learning style, subject interests,
        target universities, and what the student's school offers. Thresholds change annually;
        verify directly with target universities.
      </Callout>
    </div>
  );
}

function ChoiceCard({ title, tag, best, body }: { title: string; tag: string; best: string; body: string }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-[#fbf8f2] p-6">
      <h3 className="text-lg font-bold text-[#1a1613]">{title}</h3>
      <p className="mt-1 text-sm text-[#FF5A36]">{tag}</p>
      <p className="mt-3 text-sm font-semibold text-[#1a1613]">Best for:</p>
      <p className="text-sm text-[#6b736d]">{best}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-[#6b736d]">{body}</p>
    </div>
  );
}

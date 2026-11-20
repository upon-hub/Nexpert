import React, { useState } from 'react';

// Medicine admissions guide: UCAT, MMI/interviews, and the Year 11 → offer timeline.
// Content sourced from the UCAT ANZ Consortium, University of Auckland, University of Otago,
// Monash University and UQ (accessed Nov 2026). Figures we could not verify are marked ⚠️.

const TABS = [
  { id: 'ucat', label: 'UCAT' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'timeline', label: 'Timeline' },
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
            <tr key={ri} className={ri % 2 ? 'bg-[#f8fafc]' : 'bg-white'}>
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
    <div className="rounded-xl border border-[#0284c7]/40 bg-[#f0f9ff] p-4 text-sm leading-relaxed text-[#4b554e]">
      {children}
    </div>
  );
}

export function MedAdmissionsGuide({ onBack, initialTab }: { onBack?: () => void; initialTab?: string }) {
  const [active, setActive] = useState(initialTab || 'ucat');

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-slate-200 bg-[#f8fafc]">
        <div className="mx-auto max-w-5xl px-6 py-10 lg:px-8">
          {onBack && (
            <button onClick={onBack} className="mb-4 text-sm font-medium text-[#0ea5e9] hover:underline">
              &larr; Back
            </button>
          )}
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0ea5e9]">
            The medicine admissions guide
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#1a1613] sm:text-4xl">
            UCAT, interviews and the application timeline
          </h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-[#6b736d]">
            Everything a New Zealand or Australian student needs to know to keep the medicine door
            open — the admission test, the interview, and when each milestone opens and closes.
            Every figure below is drawn from a published source; where we could not verify, we say so.
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-6 lg:px-8">
          {TABS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
                active === s.id
                  ? 'border-[#0ea5e9] text-[#0ea5e9]'
                  : 'border-transparent text-[#6b736d] hover:text-[#1a1613]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
        {active === 'ucat' && <UCATSection />}
        {active === 'interviews' && <InterviewsSection />}
        {active === 'timeline' && <TimelineSection />}
      </div>
    </div>
  );
}

function UCATSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#1a1613]">What is the UCAT ANZ?</h2>
        <p className="mt-3 leading-relaxed text-[#4b554e]">
          The UCAT ANZ (University Clinical Aptitude Test for Australia and New Zealand) is a
          two-hour, computer-based admissions test used by Australian and New Zealand universities
          to select applicants for medical, dental and some clinical science programmes. It replaced
          the UMAT in 2019 and is administered through Pearson VUE test centres. If you are applying
          for 2027 entry, you must sit it in 2026 — scores are valid for one application cycle only.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">The four subtests</h3>
        <p className="mt-2 text-sm text-[#4b554e]">
          Four separately timed, multiple-choice subtests. Total test time is roughly two hours and
          cannot be paused once begun.
        </p>
        <div className="mt-4">
          <Table
            head={['Subtest', 'Questions', 'Test time', 'Scale score']}
            rows={[
              ['Verbal Reasoning', 44, '22 min', '300 – 900'],
              ['Decision Making', 35, '37 min', '300 – 900'],
              ['Quantitative Reasoning', 36, '26 min', '300 – 900'],
              ['Situational Judgement', 69, '26 min', '300 – 900'],
            ]}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">How it is scored</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          The three cognitive subtests (Verbal Reasoning, Decision Making, Quantitative Reasoning)
          are each scaled to 300–900 and summed into a Total Scale Score of 900–2700. There is no
          negative marking. The Situational Judgement subtest is reported separately (300–900) and is
          not included in the cognitive total.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Key dates for 2026 (for 2027 entry)</h3>
        <div className="mt-4">
          <Table
            head={['Milestone', 'Date (2026)']}
            rows={[
              ['Concession & Access Arrangements open', '16 February'],
              ['Booking opens', '3 March'],
              ['Booking deadline', '15 May'],
              ['Late booking deadline (+$85 AUD)', '29 May'],
              ['Final late booking (+$185 AUD)', '5 June'],
              ['Testing window', '1 July – 5 August'],
              ['Results delivered to universities', 'Early September'],
            ]}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Test fees (AUD)</h3>
        <div className="mt-4">
          <Table
            head={['Fee type', 'Amount (AUD)']}
            rows={[
              ['Standard test (AU/NZ)', '$335'],
              ['Concession fee (AU only)', '$240'],
              ['Overseas test', '$405'],
              ['Late booking surcharge', '+$85'],
              ['Final late booking surcharge', '+$185'],
            ]}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">How to prepare</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          The UCAT is not a knowledge test — you cannot memorise your way to a high score. It assesses
          cognitive skills that improve with targeted, timed practice. Start 6–9 months early, use the
          free official resources first, build a daily question-bank habit (30–60 min), take 4–6 full
          timed mocks, drill your weakest subtest, and do not neglect the SJT (Otago applies thresholds to it).
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Which universities use it</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4b554e]">
          <li>
            <strong className="text-[#1a1613]">University of Auckland (2027 entry):</strong> UCAT
            contributes 15% of selection, alongside GPA (60%) and MMI (25%). For 2028 entry, Auckland
            replaces UCAT with the Casper test.
          </li>
          <li>
            <strong className="text-[#1a1613]">University of Otago:</strong> HSFY and Graduate applicants
            must meet annual thresholds. For 2026: Verbal Reasoning ≥ 20th percentile and Situational
            Judgement ≥ 10th percentile.
          </li>
          <li>
            <strong className="text-[#1a1613]">Australia:</strong> Monash, UQ, Adelaide, UWA, UNSW,
            Newcastle, Curtin and others use it for direct-entry medicine and dentistry.
          </li>
        </ul>
      </div>

      <Callout>
        If you are a Year 12 student in 2026 targeting Auckland for 2028 entry, check the official UoA
        page before investing in UCAT prep — Auckland is moving to Casper. Other universities may still
        require the UCAT ANZ. Verify per institution.
      </Callout>
    </div>
  );
}

function InterviewsSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#1a1613]">Why the interview matters</h2>
        <p className="mt-3 leading-relaxed text-[#4b554e]">
          The interview is a weighted, scored component, not a formality. At Auckland it contributes
          25% of selection; at Monash and UQ it is a mandatory gate. Grades and UCAT tell universities
          what you know — the interview tells them who you are: communication, empathy, ethical
          reasoning, cultural awareness, resilience and teamwork.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">What is an MMI?</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          The Multiple Mini Interview is the dominant format across Australia and New Zealand. You
          rotate through a series of short, independently scored stations — typically 6–10, each 5–10
          minutes — with a brief reading period before responding.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">University of Auckland MMI (2026)</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4b554e]">
          <li>8 stations — 7 assessed + 1 administrative (ID verification).</li>
          <li>Each assessed station: 30 seconds to read, then 3 minutes to respond.</li>
          <li>Asynchronous and video-recorded via the Kira Talent platform — no live interviewer.</li>
          <li>All applicants complete it at the same time: Tuesday 8 September 2026, 11:00 AM.</li>
          <li>
            Assesses 7 domains including oral fluency, communication, resilience, self-reflection,
            leadership, health-profession awareness, and empathy/social responsibility (with emphasis
            on equity for Māori, Pacific and marginalised communities).
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">University of Otago</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          Otago does not require an MMI for the standard HSFY pathway — selection is based on academic
          performance and UCAT thresholds. Alternative-category and some equity applicants may attend a
          panel interview (typically via Zoom, about eight weeks after the application closes).
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Common question types</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4b554e]">
          <li><strong className="text-[#1a1613]">Ethical dilemmas</strong> — conflicting values, consider perspectives, propose a course of action.</li>
          <li><strong className="text-[#1a1613]">Communication / role-play</strong> — explain a concept, break bad news, resolve a misunderstanding.</li>
          <li><strong className="text-[#1a1613]">Motivation & self-reflection</strong> — why medicine, a time you failed.</li>
          <li><strong className="text-[#1a1613]">Cultural competence & equity</strong> — Te Tiriti o Waitangi, Māori health equity.</li>
          <li><strong className="text-[#1a1613]">Teamwork & leadership</strong> — conflict, leading under pressure.</li>
          <li><strong className="text-[#1a1613]">Problem-solving / task-based</strong> — structured thinking under time.</li>
          <li><strong className="text-[#1a1613]">Current health issues</strong> — reasoned, balanced discussion.</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">How to prepare</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          Understand your target university&rsquo;s exact format, practise out loud on camera, build a
          personal experience bank of 5–7 stories, learn an ethical-reasoning framework, research NZ/AU
          health systems and equity issues, do mock interviews, and time yourself strictly (answer in
          2:30–2:45 for a 3-minute station).
        </p>
      </div>
    </div>
  );
}

function TimelineSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#1a1613]">Year 11 to offer</h2>
        <p className="mt-3 leading-relaxed text-[#4b554e]">
          Getting into medicine is a multi-year sequence of subject choices, tests, applications and
          interviews. Missing a deadline or dropping a subject can close a door permanently. Every
          milestone below is a &ldquo;door&rdquo; — know where each one is and when it opens or closes.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Year 11 — foundation and subject selection</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#4b554e]">
          <li>Choose subjects strategically — medicine needs chemistry and biology; engineering needs calculus and physics.</li>
          <li>Aim for Excellence / high grades across the board.</li>
          <li>Start understanding the UCAT format so verbal and quantitative skills build organically.</li>
          <li>Begin extracurriculars that demonstrate service and leadership.</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Year 12 — academic and UCAT foundation</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#4b554e]">
          <li>Aim for Merit and Excellence (NCEA Level 2 / IB Year 1 / Cambridge AS).</li>
          <li>Begin light UCAT prep with the official tutorials (15–20 min, a few times a week).</li>
          <li>Research target universities — note that UoA and Otago use a first-year pathway (you do not apply to MBChB directly from school).</li>
          <li>Check prerequisite subjects — Australian schools often require Year 12 Chemistry.</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">Year 13 — the critical year, month by month</h3>
        <div className="mt-4">
          <Table
            head={['Month', 'Milestone', 'Detail']}
            rows={[
              ['Mar', 'UCAT booking opens', 'Book your slot at ucat.edu.au — aim for early-to-mid July.'],
              ['15 May', 'UCAT booking deadline', 'Last day to book without late fees.'],
              ['Jul–Aug', 'Sit the UCAT ANZ', 'Testing window 1 July – 5 August.'],
              ['Jul–Aug', 'Applications open', 'NZ around July; AU via state admission centres.'],
              ['Aug', 'Otago HSFY closes', 'Around mid-August (2026: 13 August).'],
              ['Sep', 'UCAT results + UoA MMI', 'Results to universities early Sep; MMI 8 Sep 2026.'],
              ['Sep–Dec', 'AU MMI season', 'Australian interviews, dates vary by university.'],
              ['Oct–Nov', 'External exams', 'NCEA / IB / Cambridge finals.'],
              ['Dec–Jan', 'Offers released', 'UoA late December; Otago December–January ⚠️.'],
            ]}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">NZ pathway: University of Auckland (2027 entry)</h3>
        <div className="mt-4">
          <Table
            head={['Component', 'Weighting / note']}
            rows={[
              ['First-year GPA', '60% — school leavers cannot apply directly to MBChB.'],
              ['MMI', '25% — 8-station online MMI via Kira Talent.'],
              ['UCAT ANZ', '15% — sat in the year of application.'],
              ['Domestic places', '317 per year.'],
              ['2028 change', 'Casper replaces UCAT.'],
            ]}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">NZ pathway: University of Otago (2027 entry)</h3>
        <div className="mt-4">
          <Table
            head={['Component', 'Requirement / note']}
            rows={[
              ['HSFY academic score', 'Pass all 7 HSFY papers with average ≥ 65%.'],
              ['UCAT ANZ', 'Threshold, not weighted — VR ≥ 20th, SJT ≥ 10th percentile (2026).'],
              ['Interview', 'Not required for HSFY category.'],
              ['Domestic places', '~322 for 2027.'],
              ['Application', 'Opens 1 July, closes 13 August 2026.'],
            ]}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">AU direct-entry medicine</h3>
        <div className="mt-4">
          <Table
            head={['University', 'Min ATAR', 'UCAT', 'Interview']}
            rows={[
              ['Monash', '90 (higher in practice)', 'Yes', 'MMI'],
              ['University of Queensland', '95 (adjusted)', 'Yes (not ISAT)', 'MMI'],
              ['Adelaide / UWA / UNSW / Newcastle / Flinders', '⚠️ verify', 'Yes', 'MMI / structured'],
            ]}
          />
        </div>
        <div className="mt-4">
          <Callout>
            Universities without direct Year 12 entry to medicine (e.g. Melbourne, Sydney) require an
            undergraduate degree first, then the GAMSAT + interview pathway — a separate timeline.
          </Callout>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-[#1a1613]">How Nexpert fits in</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b554e]">
          At every stage you are making decisions that open or close doors. The 12-Door Engine takes
          your current inputs and computes, for each target, whether the door is 🟢 OPEN, 🟡 NARROWING
          or 🔴 CLOSED — and your trajectory (STABLE / AT_RISK / BEHIND / IMPROVING). No tutor opinion
          required. No guesswork. Just deterministic computation.
        </p>
      </div>
    </div>
  );
}

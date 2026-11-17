import { Navigate, Route, useNavigate, useParams } from 'react-router-dom';
import { MedAdmissionsGuide } from './MedAdmissionsGuide';
import { QualificationsGuide } from './QualificationsGuide';
import { useSeo } from '../../hooks/useSeo';

const MED_TABS = ['ucat', 'interviews', 'timeline'] as const;
const QUAL_TABS = ['ncea', 'ib', 'cambridge', 'comparison', 'conversion', 'choosing'] as const;

const MED_META: Record<string, { title: string; description: string }> = {
  ucat: {
    title: 'UCAT ANZ — what it is, how it is scored, and how to prepare',
    description:
      'The UCAT ANZ explained for NZ and Australian students: the four subtests, how universities use it (Auckland, Otago, Monash, UQ), scoring, and a practical preparation plan. Includes the 2028 Auckland shift to Casper.',
  },
  interviews: {
    title: 'Medicine interviews & MMI — formats, structure, and preparation',
    description:
      'How medical school interviews work in NZ and Australia: the Multiple Mini Interview (MMI), panel interviews, Auckland and Otago requirements, common stations, and how to prepare.',
  },
  timeline: {
    title: 'Medicine application timeline — Year 11 to offer (NZ & AU)',
    description:
      'The full medicine admissions timeline: when to book and sit the UCAT ANZ, MMI dates, UCAS and Australian application windows, and what to do in Year 11, 12 and 13.',
  },
};

const QUAL_META: Record<string, { title: string; description: string }> = {
  ncea: {
    title: 'NCEA explained — levels, credits, and the rank score',
    description:
      'How NCEA works for university entry: Level 1–3 credits, endorsed grades, and the rank score algorithm (best 80 credits) that Auckland, Otago and other NZ universities use.',
  },
  ib: {
    title: 'IB Diploma explained — scoring, subjects, and university entry',
    description:
      'How the IB Diploma is scored (out of 45), how NZ and Australian universities convert IB points, and the subject choices that keep competitive doors like Medicine open.',
  },
  cambridge: {
    title: 'Cambridge (CAIE) A Levels explained — scoring and entry',
    description:
      'How Cambridge International A Levels convert for NZ and Australian university entry, UCAS tariff points, and the grades needed for Medicine and other competitive pathways.',
  },
  comparison: {
    title: 'NCEA vs IB vs Cambridge — which qualification to choose',
    description:
      'A side-by-side comparison of NCEA, IB Diploma and Cambridge A Levels: workload, scoring, university recognition, and which suits different students and goals.',
  },
  conversion: {
    title: 'NCEA, IB and Cambridge score conversion & entry thresholds',
    description:
      'Score conversion tables between NCEA rank score, IB points and ATAR, plus the entry thresholds for Auckland, Otago, Monash, UQ and the Go8 universities.',
  },
  choosing: {
    title: 'How to choose between NCEA, IB and Cambridge',
    description:
      'A practical framework for choosing the right secondary qualification, based on your goals, university targets, and learning style.',
  },
};

function makeJsonLd(title: string, description: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    mainEntityOfPage: `https://nexpert.co.nz${path}`,
    publisher: {
      '@type': 'Organization',
      name: 'Nexpert',
      logo: { '@type': 'ImageObject', url: 'https://nexpert.co.nz/uni-logos/aut.svg' },
    },
  };
}

function MedGuideRoute() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const active = tab && MED_TABS.includes(tab as (typeof MED_TABS)[number]) ? tab : 'ucat';
  const meta = MED_META[active] ?? MED_META.ucat;
  const path = `/medicine/${active}`;
  useSeo({
    title: meta.title,
    description: meta.description,
    path,
    jsonLd: makeJsonLd(meta.title, meta.description, path),
  });
  return <MedAdmissionsGuide initialTab={active} onBack={() => navigate('/')} />;
}

function QualGuideRoute() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const active = tab && QUAL_TABS.includes(tab as (typeof QUAL_TABS)[number]) ? tab : 'ncea';
  const meta = QUAL_META[active] ?? QUAL_META.ncea;
  const path = `/qualifications/${active}`;
  useSeo({
    title: meta.title,
    description: meta.description,
    path,
    jsonLd: makeJsonLd(meta.title, meta.description, path),
  });
  return <QualificationsGuide initialTab={active} onBack={() => navigate('/')} />;
}

export function GuideRoutes() {
  return (
    <>
      <Route path="/medicine" element={<Navigate to="/medicine/ucat" replace />} />
      <Route path="/medicine/:tab" element={<MedGuideRoute />} />
      <Route path="/qualifications" element={<Navigate to="/qualifications/ncea" replace />} />
      <Route path="/qualifications/:tab" element={<QualGuideRoute />} />
    </>
  );
}

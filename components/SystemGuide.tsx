import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Filter,
  Globe,
  GraduationCap,
  MapPin,
  Search,
  Target,
} from 'lucide-react';
import { UNIVERSITY_DB, University } from '../services/universityData';
import { CurriculumEffortComparison } from './CurriculumEffortComparison';

const rankValue = (rank?: string) => {
  const n = Number(String(rank ?? '').replace(/[^0-9]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 9999;
};

function UniversityRow({ uni, selected, onSelect }: { uni: University; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`nx-focus w-full text-left px-4 py-3 transition-colors ${
        selected ? 'bg-blue-50 border-l-4 border-blue-600' : 'hover:bg-slate-50 border-l-4 border-transparent'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 w-10 h-10 rounded-xl flex items-center justify-center text-sm font-semibold text-white ${uni.country === 'NZ' ? 'bg-blue-600' : 'bg-amber-500'}`}>
          {uni.logoInitials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium text-slate-900 leading-snug">{uni.name}</h3>
            <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              QS {uni.qsRank ?? '—'}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{uni.location}, {uni.country}</span>
            <span>•</span>
            <span>{uni.degrees.length} degree group{uni.degrees.length === 1 ? '' : 's'}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {uni.strengths.slice(0, 3).map((s) => (
              <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{s}</span>
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}

function UniversityDetail({ uni }: { uni: University }) {
  const firstDegree = uni.degrees[0];
  return (
    <section className="nx-panel overflow-hidden">
      <div className="bg-[#0ea5e9] px-5 py-4 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-widest text-blue-200">Selected university</div>
            <h2 className="mt-1 text-lg font-semibold leading-tight">{uni.name}</h2>
            <p className="mt-1 text-sm text-slate-300">{uni.location} · {uni.country}</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
            <div className="text-[10px] font-medium uppercase tracking-widest text-slate-300">Global position</div>
            <div className="nx-kpi-number text-lg font-semibold">{uni.qsRank ?? '—'}</div>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Metric label="NCEA" value={firstDegree?.generalRequirements.ncea.rankScore ?? 'Check guide'} />
          <Metric label="IB" value={firstDegree?.generalRequirements.ib.points ?? 'Check guide'} />
          <Metric label="Cambridge" value={firstDegree?.generalRequirements.cambridge.ucasPoints ?? 'Check guide'} />
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-medium text-slate-900"><GraduationCap className="w-4 h-4 text-blue-600" /> Degrees and majors</h3>
          <div className="mt-3 space-y-3">
            {uni.degrees.map((degree) => (
              <div key={degree.name} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium text-slate-900">{degree.name}</div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 border border-slate-200">{degree.duration}</span>
                </div>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {degree.majors.slice(0, 4).map((major) => (
                    <div key={major.name} className="rounded-xl bg-white border border-slate-200 p-3">
                      <div className="font-semibold text-sm text-slate-900">{major.name}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">{major.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="flex items-center gap-2 text-sm font-medium text-amber-950"><Award className="w-4 h-4 text-amber-600" /> Prerequisite logic</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {(firstDegree?.generalRequirements.ncea.specificRequirements ?? []).concat(firstDegree?.majors?.[0]?.subjectRecommendations?.essential ?? []).slice(0, 7).map((p) => (
              <span key={p} className="rounded-full bg-white border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">{p}</span>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-amber-900">
            Use this as a planning parent: lock prerequisite subjects first, then compare ranking/location. Do not choose by QS rank alone.
          </p>
        </div>

        <button type="button" className="nx-focus w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0ea5e9] px-4 py-3 text-sm font-medium text-white hover:bg-[#0284c7]">
          Official admissions guide <ExternalLink className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <div className="text-[10px] font-medium uppercase tracking-widest text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}

export const SystemGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'NZ' | 'AU' | 'QUAL' | 'DB'>('NZ');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUniId, setSelectedUniId] = useState<string | null>(null);

  const filteredUnis = useMemo(() => UNIVERSITY_DB
    .filter((uni) => (
      uni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      uni.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      uni.strengths.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
    ))
    .filter((uni) => {
      if (activeTab === 'NZ') return uni.country === 'NZ';
      if (activeTab === 'AU') return uni.country === 'AU';
      return activeTab === 'DB';
    })
    .sort((a, b) => rankValue(a.qsRank) - rankValue(b.qsRank)), [activeTab, searchQuery]);

  const selectedUni = filteredUnis.find((u) => u.id === selectedUniId) ?? filteredUnis[0];

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="nx-panel p-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'NZ', label: 'NZ', full: 'New Zealand', icon: MapPin },
            { id: 'AU', label: 'AU', full: 'Australia', icon: Globe },
            { id: 'DB', label: 'All', full: 'Repository', icon: Search },
            { id: 'QUAL', label: 'Rules', full: 'Qualifications', icon: Calculator },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setActiveTab(tab.id as any); setSelectedUniId(null); }}
              className={`nx-focus shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === tab.id ? 'bg-blue-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
              title={tab.full}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {(activeTab === 'NZ' || activeTab === 'AU' || activeTab === 'DB') && (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_440px] gap-5 items-start">
          <section className="nx-panel overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-white">
              <div className="flex flex-col md:flex-row gap-3 md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search university, city, strength..."
                    className="nx-focus w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                  <Filter className="w-4 h-4" /> {filteredUnis.length} results · sorted by QS rank
                </div>
              </div>
            </div>
            <div className="divide-y divide-slate-100 max-h-[68vh] overflow-y-auto">
              {filteredUnis.map((uni) => (
                <UniversityRow
                  key={uni.id}
                  uni={uni}
                  selected={selectedUni?.id === uni.id}
                  onSelect={() => setSelectedUniId(uni.id)}
                />
              ))}
            </div>
          </section>

          <div className="xl:sticky xl:top-6">
            {selectedUni ? <UniversityDetail uni={selectedUni} /> : null}
          </div>
        </div>
      )}

      {activeTab === 'QUAL' && (
        <div className="space-y-5">
          <section className="nx-panel p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-blue-50 rounded-xl"><BarChart3 className="w-5 h-5 text-blue-700" /></div>
              <div>
                <h3 className="font-semibold text-xl text-slate-900">Curriculum effort comparison</h3>
                <p className="text-sm text-slate-500">Use this before arguing NCEA vs IB vs Cambridge.</p>
              </div>
            </div>
            <CurriculumEffortComparison />
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="nx-panel p-5">
              <h3 className="font-semibold text-xl text-slate-900 flex items-center gap-2"><Calculator className="w-5 h-5 text-emerald-600" /> NCEA UE threshold</h3>
              <ul className="mt-4 space-y-3">
                {[
                  ['L3 requirement', '80 total credits at Level 3 including approved subjects.'],
                  ['3-subject rule', 'Minimum 14 credits in each of 3 approved subjects.'],
                  ['Literacy & numeracy', '10 literacy credits and 10 numeracy credits required.'],
                ].map(([title, body]) => (
                  <li key={title} className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div><div className="font-medium text-sm text-slate-900">{title}</div><p className="text-xs text-slate-600 mt-1">{body}</p></div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="nx-panel p-5 bg-[#0ea5e9] text-white">
              <h3 className="font-semibold text-xl flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-300" /> Rank score calculation</h3>
              <div className="mt-4 space-y-3">
                {[
                  ['Excellence credits', '4 points'],
                  ['Merit credits', '3 points'],
                  ['Achieved credits', '2 points'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between border-b border-white/10 pb-2 text-sm"><span className="text-slate-300">{label}</span><span className="font-medium text-blue-200">{value}</span></div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-300">Based on best 80 credits at Level 3. Medicine/Law targets typically need very high rank scores plus prerequisites.</p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

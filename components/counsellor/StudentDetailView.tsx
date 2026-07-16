import React, { useEffect, useMemo, useState } from 'react';
import { counsellorApi, StudentDetail } from '../../services/counsellorApi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import ParentBriefModal from './ParentBriefModal';

interface Props {
  studentId: string;
  onBack: () => void;
}

const STATUS_BADGE: Record<string, string> = {
  OPEN: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  NARROWING: 'bg-amber-100 text-amber-800 border-amber-200',
  CLOSED: 'bg-rose-100 text-rose-800 border-rose-200',
  EFFECTIVELY_CLOSED: 'bg-rose-100 text-rose-800 border-rose-200',
};
const TRAJ_BADGE: Record<string, string> = {
  STABLE: 'text-slate-600',
  IMPROVING: 'text-emerald-700',
  AT_RISK: 'text-amber-700',
  BEHIND: 'text-rose-700',
};

// Numeric encoding for the trajectory line chart (higher = better)
const STATUS_NUM: Record<string, number> = { EFFECTIVELY_CLOSED: 0, CLOSED: 1, NARROWING: 2, OPEN: 3 };

export default function StudentDetailView({ studentId, onBack }: Props) {
  const [detail, setDetail] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBrief, setShowBrief] = useState(false);

  useEffect(() => {
    setLoading(true);
    counsellorApi.studentDetail(studentId)
      .then(setDetail)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [studentId]);

  const historyByDate = useMemo(() => {
    if (!detail) return [];
    const map = new Map<string, any>();
    for (const h of detail.history) {
      if (!map.has(h.snapshot_date)) map.set(h.snapshot_date, { date: h.snapshot_date });
      const row = map.get(h.snapshot_date);
      row[h.door_id] = STATUS_NUM[h.status] ?? 3;
    }
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [detail]);

  // Pick top 3 doors with most variance to show in the chart
  const chartedDoors = useMemo(() => {
    if (!detail) return [];
    return detail.doors.slice(0, 3);
  }, [detail]);

  if (loading) return <div className="p-12 text-center text-slate-500">Loading student…</div>;
  if (error) return <div className="p-12 text-center text-rose-600">Error: {error}</div>;
  if (!detail) return null;

  const s = detail.student;
  const scoreLine = s.curriculum === 'NCEA'
    ? `Projected Rank Score: ${s.projected_ncea_rank_score ?? '?'} / 320`
    : s.curriculum === 'IB'
      ? `Projected IB: ${s.projected_ib_points ?? '?'} / 45`
      : `Projected UCAS: ${s.projected_cie_ucas_points ?? '?'}`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="text-slate-600 hover:text-slate-900 text-sm">← Cohort</button>
            <div>
              <h1 className="text-xl font-semibold text-slate-800">{s.name}</h1>
              <div className="text-xs text-slate-500">
                Year {s.year_level} · {s.curriculum} · {s.school}
              </div>
            </div>
          </div>
          <button onClick={() => setShowBrief(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
            Generate parent meeting brief
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-5 space-y-4">
        {/* Profile summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
            <div className="text-xs font-medium uppercase text-slate-500">Academic projection</div>
            <div className="text-lg font-semibold text-slate-800 mt-1">{scoreLine}</div>
            <div className="text-xs text-slate-500 mt-1">{s.curriculum}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
            <div className="text-xs font-medium uppercase text-slate-500">Subjects ({s.subjects.length})</div>
            <div className="text-sm text-slate-700 mt-1">{s.subjects.join(', ') || 'Not recorded'}</div>
            {s.strong_subjects.length > 0 && (
              <div className="text-xs text-emerald-700 mt-1">Strong: {s.strong_subjects.join(', ')}</div>
            )}
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
            <div className="text-xs font-medium uppercase text-slate-500">Admission tests</div>
            <div className="text-sm text-slate-700 mt-1">
              {s.admission_tests.length === 0
                ? 'None taken yet'
                : s.admission_tests.map(t =>
                    `${t.test_type}: ${t.raw_score ?? '?'} (${t.band ?? 'unrated'})`).join(' · ')}
            </div>
          </div>
        </div>

        {/* Door history chart */}
        {historyByDate.length > 0 && chartedDoors.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">Door status over time (last 26 weeks)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={historyByDate} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval={Math.floor(historyByDate.length / 8)} />
                <YAxis domain={[0, 3]} tick={{ fontSize: 10 }}
                  ticks={[0, 1, 2, 3]}
                  tickFormatter={(v) => ['CLOSED', 'CLOSED', 'NARROW', 'OPEN'][v] || ''} />
                <Tooltip
                  formatter={(value: any) => ['CLOSED', 'CLOSED', 'NARROW', 'OPEN'][value] || value}
                />
                <Legend />
                {chartedDoors.map((d, i) => (
                  <Line key={d.door_id} type="stepAfter" dataKey={d.door_id}
                    name={d.short_label} stroke={['#6366f1', '#f59e0b', '#10b981'][i % 3]}
                    strokeWidth={2} dot={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Doors grid */}
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">All university doors ({detail.doors.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {detail.doors.map(d => (
              <div key={d.door_id} className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-800 truncate">{d.display_name}</div>
                    <div className="text-xs text-slate-500">{d.country} · {d.door_id}</div>
                  </div>
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border whitespace-nowrap ${STATUS_BADGE[d.status]}`}>
                    {d.status.replace('EFFECTIVELY_', '')}
                  </span>
                </div>
                <div className={`text-xs mt-2 font-medium ${TRAJ_BADGE[d.trajectory]}`}>
                  {d.trajectory}
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{d.rationale}</p>
                {d.gap_summary?.subject_gaps?.length > 0 && (
                  <div className="mt-2 text-xs text-rose-700">
                    Missing: {d.gap_summary.subject_gaps.join(', ')}
                  </div>
                )}
                {d.gap_summary?.test_gap && (
                  <div className="mt-1 text-xs text-amber-700">
                    Test needed: {d.gap_summary.test_gap}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      {showBrief && (
        <ParentBriefModal
          studentId={studentId}
          studentName={s.name}
          onClose={() => setShowBrief(false)}
        />
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { counsellorApi, CohortSummary, CohortStudent, SchoolAssignment } from '../../services/counsellorApi';

interface Props {
  school: SchoolAssignment;
  onSelectStudent: (studentId: string) => void;
  onLogout: () => void;
  counsellorName: string;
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

const TRAJ_ICON: Record<string, string> = {
  STABLE: '→',
  IMPROVING: '↗',
  AT_RISK: '⚠',
  BEHIND: '↘',
};

export default function CohortDashboard({ school, onSelectStudent, onLogout, counsellorName }: Props) {
  const [cohort, setCohort] = useState<CohortSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [doorFilter, setDoorFilter] = useState<string>('');
  const [yearFilter, setYearFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    counsellorApi.cohort(school.id)
      .then(setCohort)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [school.id]);

  const allDoorIds = useMemo(() => {
    const ids = new Set<string>();
    cohort?.students.forEach(s => s.doors.forEach(d => ids.add(d.door_id)));
    return Array.from(ids).sort();
  }, [cohort]);

  const filteredStudents = useMemo(() => {
    if (!cohort) return [];
    return cohort.students.filter(s => {
      if (yearFilter && String(s.year_level) !== yearFilter) return false;
      if (search && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (doorFilter) {
        const d = s.doors.find(x => x.door_id === doorFilter);
        if (!d) return false;
        if (statusFilter && d.status !== statusFilter && d.trajectory !== statusFilter) return false;
      } else if (statusFilter) {
        if (s.worst_status !== statusFilter && s.worst_trajectory !== statusFilter) return false;
      }
      return true;
    });
  }, [cohort, doorFilter, yearFilter, statusFilter, search]);

  if (loading) return <div className="p-12 text-center text-slate-500">Loading cohort…</div>;
  if (error) return <div className="p-12 text-center text-rose-600">Error: {error}</div>;
  if (!cohort) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">{cohort.school_name}</h1>
            <div className="text-xs text-slate-500">{counsellorName} · {cohort.total_students} students</div>
          </div>
          <button onClick={onLogout} className="text-sm text-slate-600 hover:text-slate-900">Sign out</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SummaryCard label="AT RISK" count={cohort.by_status.AT_RISK} tone="amber"
            subtitle="meeting this week" onClick={() => setStatusFilter('AT_RISK')} />
          <SummaryCard label="NARROWING" count={cohort.by_status.NARROWING} tone="orange"
            subtitle="flag for term review" onClick={() => setStatusFilter('NARROWING')} />
          <SummaryCard label="STABLE" count={cohort.by_status.STABLE} tone="emerald"
            subtitle="on track" onClick={() => setStatusFilter('STABLE')} />
          <SummaryCard label="CLOSED" count={cohort.by_status.EFFECTIVELY_CLOSED} tone="rose"
            subtitle="redirect pathway" onClick={() => setStatusFilter('EFFECTIVELY_CLOSED')} />
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3 items-center">
          <input
            placeholder="Search student name..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm flex-1 min-w-[200px]"
          />
          <select value={yearFilter} onChange={e => setYearFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm">
            <option value="">All years</option>
            <option value="11">Year 11</option>
            <option value="12">Year 12</option>
            <option value="13">Year 13</option>
          </select>
          <select value={doorFilter} onChange={e => setDoorFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm max-w-[220px]">
            <option value="">All doors</option>
            {allDoorIds.map(id => <option key={id} value={id}>{id}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm">
            <option value="">All statuses</option>
            <option value="AT_RISK">At risk</option>
            <option value="BEHIND">Behind</option>
            <option value="NARROWING">Narrowing</option>
            <option value="STABLE">Stable</option>
            <option value="IMPROVING">Improving</option>
            <option value="EFFECTIVELY_CLOSED">Closed</option>
          </select>
          {(doorFilter || statusFilter || yearFilter || search) && (
            <button onClick={() => { setDoorFilter(''); setStatusFilter(''); setYearFilter(''); setSearch(''); }}
              className="text-xs text-slate-600 hover:text-slate-900">Clear</button>
          )}
          <div className="ml-auto text-xs text-slate-500">Showing {filteredStudents.length} of {cohort.total_students}</div>
        </div>

        {/* Student table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2 font-medium">Name</th>
                <th className="text-left px-4 py-2 font-medium">Year</th>
                <th className="text-left px-4 py-2 font-medium">Curriculum</th>
                <th className="text-left px-4 py-2 font-medium">Score</th>
                <th className="text-left px-4 py-2 font-medium">{doorFilter || 'Worst Status'}</th>
                <th className="text-left px-4 py-2 font-medium">Trajectory</th>
                <th className="text-left px-4 py-2 font-medium">Open / Closed</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map(s => {
                const doorView = doorFilter ? s.doors.find(d => d.door_id === doorFilter) : null;
                const displayStatus = doorView?.status ?? s.worst_status;
                const displayTraj = doorView?.trajectory ?? s.worst_trajectory;
                const score = s.curriculum === 'NCEA' ? `${s.projected_ncea_rank_score ?? '?'}/320`
                  : s.curriculum === 'IB' ? `${s.projected_ib_points ?? '?'}/45`
                    : `${s.projected_cie_ucas_points ?? '?'} UCAS`;
                return (
                  <tr key={s.id} className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => onSelectStudent(s.id)}>
                    <td className="px-4 py-2 font-medium text-slate-800">{s.name}</td>
                    <td className="px-4 py-2 text-slate-600">Y{s.year_level}</td>
                    <td className="px-4 py-2 text-slate-600">{s.curriculum}</td>
                    <td className="px-4 py-2 text-slate-700 tabular-nums">{score}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${STATUS_BADGE[displayStatus]}`}>
                        {displayStatus.replace('EFFECTIVELY_', '')}
                      </span>
                    </td>
                    <td className={`px-4 py-2 text-xs font-medium ${TRAJ_BADGE[displayTraj]}`}>
                      {TRAJ_ICON[displayTraj]} {displayTraj}
                    </td>
                    <td className="px-4 py-2 text-xs text-slate-600">
                      <span className="text-emerald-700">{s.open_count} open</span>
                      {' / '}
                      <span className="text-rose-700">{s.closed_count} closed</span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span className="text-slate-400 text-xs">View →</span>
                    </td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-500">No students match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ label, count, tone, subtitle, onClick }:
  { label: string; count: number; tone: 'amber' | 'orange' | 'emerald' | 'rose'; subtitle: string; onClick: () => void }) {
  const tones = {
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    orange: 'bg-orange-50 border-orange-200 text-orange-900',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    rose: 'bg-rose-50 border-rose-200 text-rose-900',
  };
  return (
    <button onClick={onClick}
      className={`text-left rounded-xl border p-4 hover:shadow-md transition ${tones[tone]}`}>
      <div className="text-xs font-medium uppercase tracking-wide opacity-80">{label}</div>
      <div className="text-3xl font-bold tabular-nums my-1">{count}</div>
      <div className="text-xs opacity-70">{subtitle}</div>
    </button>
  );
}

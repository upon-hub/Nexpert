import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Filter, LockKeyhole, LogOut, Search, TrendingUp, Users } from 'lucide-react';
import { counsellorApi, CohortSummary, SchoolAssignment } from '../../services/counsellorApi';

interface Props {
  school: SchoolAssignment;
  onSelectStudent: (studentId: string) => void;
  onLogout: () => void;
  counsellorName: string;
}

const STATUS_BADGE: Record<string, string> = {
  OPEN: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  NARROWING: 'bg-amber-50 text-amber-800 border-amber-200',
  CLOSED: 'bg-rose-50 text-rose-800 border-rose-200',
  EFFECTIVELY_CLOSED: 'bg-rose-50 text-rose-800 border-rose-200',
};

const TRAJ_BADGE: Record<string, string> = {
  STABLE: 'text-slate-700 bg-slate-100',
  IMPROVING: 'text-emerald-800 bg-emerald-50',
  AT_RISK: 'text-amber-800 bg-amber-50',
  BEHIND: 'text-rose-800 bg-rose-50',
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

  if (loading) return <div className="min-h-screen bg-slate-50 p-6 text-center text-slate-500">Loading cohort…</div>;
  if (error) return <div className="min-h-screen bg-slate-50 p-6 text-center text-rose-600">Error: {error}</div>;
  if (!cohort) return null;

  const clearFilters = () => {
    setDoorFilter('');
    setStatusFilter('');
    setYearFilter('');
    setSearch('');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-medium uppercase tracking-widest text-blue-700">Counsellor cockpit</div>
            <h1 className="mt-1 text-xl font-semibold text-slate-900 truncate">{cohort.school_name}</h1>
            <div className="text-sm text-slate-500">{counsellorName} · {cohort.total_students} students · choose the next intervention</div>
          </div>
          <button onClick={onLogout} className="nx-focus inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <SummaryCard label="At risk" count={cohort.by_status.AT_RISK} tone="amber" icon={<AlertTriangle className="w-5 h-5" />} subtitle="meet this week" onClick={() => setStatusFilter('AT_RISK')} active={statusFilter === 'AT_RISK'} />
          <SummaryCard label="Narrowing" count={cohort.by_status.NARROWING} tone="orange" icon={<TrendingUp className="w-5 h-5" />} subtitle="term review" onClick={() => setStatusFilter('NARROWING')} active={statusFilter === 'NARROWING'} />
          <SummaryCard label="Stable" count={cohort.by_status.STABLE} tone="emerald" icon={<CheckCircle2 className="w-5 h-5" />} subtitle="on track" onClick={() => setStatusFilter('STABLE')} active={statusFilter === 'STABLE'} />
          <SummaryCard label="Closed" count={cohort.by_status.EFFECTIVELY_CLOSED} tone="rose" icon={<LockKeyhole className="w-5 h-5" />} subtitle="redirect now" onClick={() => setStatusFilter('EFFECTIVELY_CLOSED')} active={statusFilter === 'EFFECTIVELY_CLOSED'} />
        </div>

        <section className="nx-panel p-3.5">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                placeholder="Search student name"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="nx-focus w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm font-medium"
              />
            </div>
            <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="nx-focus rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium">
              <option value="">All years</option>
              <option value="11">Year 11</option>
              <option value="12">Year 12</option>
              <option value="13">Year 13</option>
            </select>
            <select value={doorFilter} onChange={e => setDoorFilter(e.target.value)} className="nx-focus max-w-[260px] rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium">
              <option value="">All admission doors</option>
              {allDoorIds.map(id => <option key={id} value={id}>{id}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="nx-focus rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium">
              <option value="">All statuses</option>
              <option value="AT_RISK">At risk</option>
              <option value="BEHIND">Behind</option>
              <option value="NARROWING">Narrowing</option>
              <option value="STABLE">Stable</option>
              <option value="IMPROVING">Improving</option>
              <option value="EFFECTIVELY_CLOSED">Closed</option>
            </select>
            <div className="lg:ml-auto flex items-center gap-3">
              {(doorFilter || statusFilter || yearFilter || search) && (
                <button onClick={clearFilters} className="nx-focus rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Clear</button>
              )}
              <div className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600"><Filter className="w-4 h-4" /> {filteredStudents.length}/{cohort.total_students}</div>
            </div>
          </div>
        </section>

        <section className="nx-table-wrap">
          <table className="nx-table">
            <thead>
              <tr>
                <th className="text-left">Student</th>
                <th className="text-left">Year</th>
                <th className="text-left">Curriculum</th>
                <th className="text-left">Score</th>
                <th className="text-left">{doorFilter || 'Worst status'}</th>
                <th className="text-left">Trajectory</th>
                <th className="text-left">Doors</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map(s => {
                const doorView = doorFilter ? s.doors.find(d => d.door_id === doorFilter) : null;
                const displayStatus = doorView?.status ?? s.worst_status;
                const displayTraj = doorView?.trajectory ?? s.worst_trajectory;
                const score = s.curriculum === 'NCEA' ? `${s.projected_ncea_rank_score ?? '?'}/320`
                  : s.curriculum === 'IB' ? `${s.projected_ib_points ?? '?'}/45`
                    : `${s.projected_cie_ucas_points ?? '?'} NZ CIE`;
                return (
                  <tr key={s.id} className="cursor-pointer" onClick={() => onSelectStudent(s.id)}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center"><Users className="w-4 h-4" /></div>
                        <div><div className="font-medium text-slate-900">{s.name}</div><div className="text-xs text-slate-500">Open profile</div></div>
                      </div>
                    </td>
                    <td className="text-slate-700 font-semibold">Y{s.year_level}</td>
                    <td className="text-slate-600">{s.curriculum}</td>
                    <td className="text-slate-800 font-medium tabular-nums">{score}</td>
                    <td><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium border ${STATUS_BADGE[displayStatus]}`}>{displayStatus.replace('EFFECTIVELY_', '')}</span></td>
                    <td><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${TRAJ_BADGE[displayTraj]}`}>{TRAJ_ICON[displayTraj]} {displayTraj.replace('_', ' ')}</span></td>
                    <td className="text-xs font-semibold"><span className="text-emerald-700">{s.open_count} open</span><span className="text-slate-300"> / </span><span className="text-rose-700">{s.closed_count} closed</span></td>
                    <td className="text-right"><span className="inline-flex rounded-lg bg-[#0ea5e9] px-3 py-1.5 text-xs font-medium text-white">Review →</span></td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-5 text-center text-slate-500">No students match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

function SummaryCard({ label, count, tone, subtitle, icon, onClick, active }:
  { label: string; count: number; tone: 'amber' | 'orange' | 'emerald' | 'rose'; subtitle: string; icon: React.ReactNode; onClick: () => void; active: boolean }) {
  const tones = {
    amber: 'border-amber-200 text-amber-900 bg-amber-50',
    orange: 'border-orange-200 text-orange-900 bg-orange-50',
    emerald: 'border-emerald-200 text-emerald-900 bg-emerald-50',
    rose: 'border-rose-200 text-rose-900 bg-rose-50',
  };
  return (
    <button onClick={onClick} className={`nx-focus text-left rounded-2xl border p-3.5 transition hover:shadow-md ${tones[tone]} ${active ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</div>
        <div className="opacity-80">{icon}</div>
      </div>
      <div className="nx-kpi-number text-xl font-semibold my-1.5">{count}</div>
      <div className="text-xs font-semibold opacity-75">{subtitle}</div>
    </button>
  );
}

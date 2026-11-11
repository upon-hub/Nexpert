import React, { useEffect, useMemo, useState } from 'react';
import { StudentProfile } from '../types';
import { doorsApi } from '../services/apiClient';
import {
  DoorOpen, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
  XCircle, Lock, Edit3, Save, X, Loader2, Sparkles, Target,
} from 'lucide-react';

type DoorStatus = 'OPEN' | 'NARROWING' | 'CLOSED' | 'EFFECTIVELY_CLOSED';
type Trajectory = 'STABLE' | 'AT_RISK' | 'BEHIND' | 'IMPROVING';

interface DoorResult {
  door_id: string;
  display_name: string;
  short_label: string;
  country: 'NZ' | 'AU' | 'UK';
  status: DoorStatus;
  trajectory: Trajectory;
  rationale: string;
  gap_summary: {
    credential_gap: number | null;
    credential_ratio: number | null;
    subject_gaps: string[];
    test_gap: string | null;
  };
}

interface DoorsResponse {
  studentName: string;
  curriculum: string;
  currentYearLevel: number;
  hasReadinessInput: boolean;
  summary: {
    total: number;
    open: number;
    narrowing: number;
    closed: number;
    effectively_closed: number;
    at_risk: number;
  };
  doors: DoorResult[];
}

const SUBJECT_OPTIONS = [
  'Calculus', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
  'Statistics', 'Economics', 'History', 'Geography', 'Psychology',
  'Computer Science', 'Accounting', 'Business Studies', 'Design',
];

const STATUS_STYLE: Record<DoorStatus, { badge: string; ring: string; label: string }> = {
  OPEN: { badge: 'bg-emerald-100 text-emerald-700', ring: 'border-emerald-200', label: 'Open' },
  NARROWING: { badge: 'bg-amber-100 text-amber-700', ring: 'border-amber-200', label: 'Narrowing' },
  CLOSED: { badge: 'bg-rose-100 text-rose-700', ring: 'border-rose-200', label: 'Closed' },
  EFFECTIVELY_CLOSED: { badge: 'bg-slate-100 text-slate-500', ring: 'border-slate-200', label: 'Not on this path' },
};

const TRAJ_STYLE: Record<Trajectory, { icon: React.ReactNode; cls: string; label: string }> = {
  STABLE: { icon: <TrendingUp className="w-3.5 h-3.5" />, cls: 'text-emerald-600', label: 'Stable' },
  AT_RISK: { icon: <AlertTriangle className="w-3.5 h-3.5" />, cls: 'text-amber-600', label: 'At risk' },
  BEHIND: { icon: <TrendingDown className="w-3.5 h-3.5" />, cls: 'text-rose-600', label: 'Behind' },
  IMPROVING: { icon: <TrendingUp className="w-3.5 h-3.5" />, cls: 'text-sky-600', label: 'Improving' },
};

const STATUS_ORDER: Record<DoorStatus, number> = { OPEN: 0, NARROWING: 1, CLOSED: 2, EFFECTIVELY_CLOSED: 3 };

function projectedScoreConfig(curriculum: string): { min: number; max: number; label: string; step: number } {
  if (curriculum === 'IB') return { min: 20, max: 45, label: 'IB Diploma points (24-45)', step: 1 };
  if (curriculum === 'Cambridge') return { min: 0, max: 200, label: 'UCAS tariff points (A-Level)', step: 4 };
  return { min: 0, max: 320, label: 'NCEA Rank Score (0-320)', step: 4 };
}

const DoorsDashboard: React.FC<{ student: StudentProfile }> = ({ student }) => {
  const [data, setData] = useState<DoorsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [projectedScore, setProjectedScore] = useState<number>(0);
  const [currentSubjects, setCurrentSubjects] = useState<string[]>([]);
  const [strongSubjects, setStrongSubjects] = useState<string[]>([]);
  const [ucatBand, setUcatBand] = useState<'none' | 'borderline' | 'competitive'>('none');

  const fetchDoors = async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await doorsApi.get(student.id);
      setData(d);
      if (d) {
        const m = (student.performanceMetrics as any) || {};
        const score = m.projected_ncea_rank_score ?? m.projected_ib_points ?? m.projected_cie_ucas_points ?? m.nceaRankScore ?? m.ibPoints ?? m.ucasPoints;
        setProjectedScore(score != null ? Number(score) : 0);
        setCurrentSubjects(m.current_subjects || m.subjects || []);
        setStrongSubjects(m.strong_subjects || []);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load doors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoors(); /* eslint-disable-next-line */ }, [student.id]);

  const sortedDoors = useMemo(() => {
    if (!data) return [];
    return [...data.doors].sort((a, b) =>
      (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]));
  }, [data]);

  const toggleSubject = (s: string) => {
    setCurrentSubjects((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };
  const toggleStrong = (s: string) => {
    setStrongSubjects((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const admissionTests: any[] = [];
      if (ucatBand !== 'none') admissionTests.push({ test_type: 'UCAT', band: ucatBand });
      const d = await doorsApi.save(student.id, {
        projectedScore,
        currentSubjects,
        strongSubjects,
        admissionTests,
      });
      setData(d);
      setEditing(false);
    } catch (e: any) {
      setError(e?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-sm text-slate-500">Calculating your academic doors...</p>
      </div>
    );
  }

  const scoreConfig = projectedScoreConfig(student.curriculum);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-gradient-to-r from-[#00204E] to-[#0a3a7a] text-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between flex-col md:flex-row gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <DoorOpen className="w-5 h-5 text-sky-300" />
              <h2 className="text-xl font-semibold tracking-tight">Academic Doors</h2>
            </div>
            <p className="text-blue-200 text-sm mt-1">
              {data?.studentName} - Year {data?.currentYearLevel} - {data?.curriculum}
            </p>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-medium transition-all"
          >
            <Edit3 className="w-4 h-4" /> Update readiness
          </button>
        </div>

        {data && data.hasReadinessInput && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl font-bold text-emerald-300">{data.summary.open}</div>
              <div className="text-[11px] uppercase tracking-wider text-blue-200 mt-1">Open</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl font-bold text-amber-300">{data.summary.narrowing}</div>
              <div className="text-[11px] uppercase tracking-wider text-blue-200 mt-1">Narrowing</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl font-bold text-rose-300">{data.summary.closed}</div>
              <div className="text-[11px] uppercase tracking-wider text-blue-200 mt-1">Closed</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-3xl font-bold text-slate-200">{data.summary.at_risk}</div>
              <div className="text-[11px] uppercase tracking-wider text-blue-200 mt-1">At risk</div>
            </div>
          </div>
        )}
      </div>

      {data && !data.hasReadinessInput && !editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Target className="w-7 h-7 text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Which of your 12 doors are open?</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
            Enter your projected results once, and Nexpert instantly computes all 12 university
            doors - open, narrowing, or closed - with the exact subjects and tests closing each one.
          </p>
          <button
            onClick={() => setEditing(true)}
            className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all"
          >
            <Sparkles className="w-4 h-4" /> Enter projected results
          </button>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Update readiness</h3>
            <button onClick={() => setEditing(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{scoreConfig.label}</label>
            <div className="flex items-center gap-4 mt-2">
              <input
                type="range"
                min={scoreConfig.min}
                max={scoreConfig.max}
                step={scoreConfig.step}
                value={projectedScore}
                onChange={(e) => setProjectedScore(parseInt(e.target.value))}
                className="flex-1 h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="w-16 text-center text-lg font-bold text-slate-900">{projectedScore}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current subjects</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {SUBJECT_OPTIONS.map((s) => {
                const on = currentSubjects.includes(s);
                const strong = strongSubjects.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => toggleSubject(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${on ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
                  >
                    {s}
                    {strong && <span className="ml-1">*</span>}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Click a subject to add it. A star marks a strong subject.</p>
          </div>

          {currentSubjects.length > 0 && (
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Strong subjects (on track for Excellence / Merit)</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {currentSubjects.map((s) => (
                  <button
                    key={s}
                    onClick={() => toggleStrong(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${strongSubjects.includes(s) ? 'bg-amber-100 text-amber-700 border-amber-300' : 'bg-slate-50 text-slate-500 border-slate-200'}`}
                  >
                    {s} {strongSubjects.includes(s) ? '*' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">UCAT (medicine / health science doors)</label>
            <div className="flex gap-2 mt-2">
              {(['none', 'borderline', 'competitive'] as const).map((b) => (
                <button
                  key={b}
                  onClick={() => setUcatBand(b)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${ucatBand === b ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}`}
                >
                  {b === 'none' ? 'Not taken' : b}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-all"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save and recalculate
            </button>
            <button onClick={() => setEditing(false)} className="px-4 py-3 text-sm text-slate-500 hover:text-slate-700">Cancel</button>
          </div>
        </div>
      )}

      {data && data.hasReadinessInput && !editing && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedDoors.map((door) => {
            const ss = STATUS_STYLE[door.status];
            const ts = TRAJ_STYLE[door.trajectory];
            const isOpen = door.status === 'OPEN';
            return (
              <div key={door.door_id} className={`bg-white rounded-xl border ${ss.ring} shadow-sm p-5 flex flex-col hover:shadow-md transition-shadow`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">{door.country}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${ss.badge} shrink-0`}>{ss.label}</span>
                  </div>
                  {isOpen ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Lock className="w-4 h-4 text-slate-300 shrink-0" />}
                </div>

                <h4 className="text-sm font-semibold text-slate-900 mt-3 leading-snug">{door.display_name}</h4>

                <div className={`flex items-center gap-1.5 text-xs font-semibold mt-2 ${ts.cls}`}>
                  {ts.icon} {ts.label}
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mt-2 flex-1">{door.rationale}</p>

                {(door.gap_summary.subject_gaps.length > 0 || door.gap_summary.test_gap) && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                    {door.gap_summary.subject_gaps.map((g) => (
                      <div key={g} className="flex items-center gap-1.5 text-[11px] text-rose-600 font-medium">
                        <XCircle className="w-3 h-3 shrink-0" /> Missing: {g}
                      </div>
                    ))}
                    {door.gap_summary.test_gap && (
                      <div className="flex items-center gap-1.5 text-[11px] text-amber-600 font-medium">
                        <AlertTriangle className="w-3 h-3 shrink-0" /> {door.gap_summary.test_gap} required
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoorsDashboard;

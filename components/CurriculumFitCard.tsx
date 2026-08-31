import React, { useEffect, useState } from 'react';
import { CurriculumFitResult, CurriculumType } from '../types';
import { curriculumFitApi } from '../services/apiClient';
import { Scale, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

interface CurriculumFitCardProps {
  profileId: string;
}

const CURRICULUM_COLOR: Record<CurriculumType, string> = {
  NCEA: 'bg-blue-600',
  IB: 'bg-amber-600',
  Cambridge: 'bg-emerald-600',
};

const CONFIDENCE_COLOR: Record<CurriculumFitResult['confidence'], string> = {
  Low: 'text-slate-400 bg-slate-50',
  Medium: 'text-amber-700 bg-amber-50',
  High: 'text-emerald-700 bg-emerald-50',
};

const CurriculumFitCard: React.FC<CurriculumFitCardProps> = ({ profileId }) => {
  const [fit, setFit] = useState<CurriculumFitResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFactors, setShowFactors] = useState(false);

  useEffect(() => {
    curriculumFitApi.get(profileId).then(res => setFit(res.curriculumFit)).catch(err => {
      console.error('Failed to load curriculum fit:', err);
    }).finally(() => setLoading(false));
  }, [profileId]);

  const handleCompute = async () => {
    setComputing(true);
    setError(null);
    try {
      const res = await curriculumFitApi.compute(profileId);
      setFit(res.curriculumFit);
    } catch (err: any) {
      setError(err?.message || 'Failed to compute curriculum fit');
    } finally {
      setComputing(false);
    }
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
            <Scale className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-indigo-950">Curriculum Fit</h2>
            <p className="text-xs text-slate-400">Deterministic NCEA / IB / Cambridge suitability — no AI</p>
          </div>
        </div>
        <button
          onClick={handleCompute}
          disabled={computing}
          className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-medium text-sm flex items-center gap-2 hover:bg-indigo-100 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${computing ? 'animate-spin' : ''}`} />
          {fit ? 'Recalculate' : 'Calculate'}
        </button>
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : !fit ? (
        <p className="text-sm text-slate-500">
          Not yet calculated. Uses the student's saved curriculum, year level, RIASEC results (if taken), performance metrics, sports and accelerated subjects — no new questions to answer.
        </p>
      ) : (
        <div className="space-y-5">
          {/* Score bars */}
          <div className="space-y-3">
            {(Object.keys(fit.scores) as CurriculumType[]).map(c => (
              <div key={c} className="flex items-center gap-3">
                <div className="w-24 text-sm font-semibold text-slate-700 flex items-center gap-2">
                  {c}
                  {c === fit.bestFit && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="flex-1 bg-slate-100 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${CURRICULUM_COLOR[c]}`}
                    style={{ width: `${fit.scores[c]}%` }}
                  />
                </div>
                <div className="w-10 text-xs text-slate-500 font-semibold text-right">{fit.scores[c]}</div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className={`px-3 py-1 rounded-full font-semibold ${CONFIDENCE_COLOR[fit.confidence]}`}>
              {fit.confidence} confidence
            </span>
            {fit.matchesCurrent ? (
              <span className="text-slate-600">
                Best fit (<strong>{fit.bestFit}</strong>) matches the student's current curriculum.
              </span>
            ) : (
              <span className="text-slate-600">
                Best fit is <strong>{fit.bestFit}</strong>, while the student is currently on <strong>{fit.currentCurriculum}</strong>.
              </span>
            )}
          </div>

          {/* Switch feasibility */}
          {!fit.matchesCurrent && (
            <div className={`p-4 rounded-xl border flex items-start gap-3 ${fit.switchFeasibility.feasible ? 'bg-amber-50 border-amber-100' : 'bg-slate-50 border-slate-100'}`}>
              <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${fit.switchFeasibility.feasible ? 'text-amber-600' : 'text-slate-400'}`} />
              <p className="text-sm text-slate-700">{fit.switchFeasibility.rationale}</p>
            </div>
          )}

          {/* Factor breakdown */}
          <div>
            <button
              onClick={() => setShowFactors(v => !v)}
              className="text-xs font-semibold text-indigo-600 uppercase tracking-widest hover:text-indigo-800"
            >
              {showFactors ? 'Hide' : 'Show'} scoring factors
            </button>
            {showFactors && (
              <div className="mt-3 space-y-3">
                {fit.factors.map(f => (
                  <div key={f.factor} className="p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-slate-700">{f.factor}</span>
                      <span className="text-xs text-slate-400">weight {Math.round(f.weight * 100)}%</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{f.rationale}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-400">
            Calculated {new Date(fit.computedAt).toLocaleString('en-NZ')}
          </p>
        </div>
      )}
    </div>
  );
};

export default CurriculumFitCard;

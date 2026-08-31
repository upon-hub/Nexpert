import React, { useState } from 'react';
import RIASECAssessment from './RIASECAssessment';
import TahatuAssessment from './TahatuAssessment';
import { assessmentService } from '../services/assessmentService';
import { recommendationService } from '../services/recommendationService';
import { assessmentsApi } from '../services/apiClient';
import { AssessmentProfile, RIASECResults, TahatuResults } from '../types';
import { Sparkles, CheckCircle, ArrowRight, X } from 'lucide-react';

interface AssessmentWizardProps {
  onComplete: (profile: AssessmentProfile) => void;
  onSkip: () => void;
  /**
   * Optional server-side student profile id. When provided, the wizard will
   * persist assessment results to the API via `assessmentsApi.saveAssessment`
   * instead of keeping them in local state only. When omitted (e.g. during the
   * mock-DB "add new student" flow where no server profile exists yet), the
   * wizard falls back to local-state-only behavior.
   */
  profileId?: string;
}

const AssessmentWizard: React.FC<AssessmentWizardProps> = ({ onComplete, onSkip, profileId }) => {
  const [step, setStep] = useState<'select' | 'riasec' | 'tahatu' | 'computing' | 'results'>('select');
  const [riasecAnswers, setRiasecAnswers] = useState<Record<number, number>>({});
  const [tahatuAnswers, setTahatuAnswers] = useState<Record<number, number>>({});
  const [results, setResults] = useState<AssessmentProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  /**
   * Persist the processed assessment profile to the server when a profileId is
   * available. Non-fatal: failures are surfaced via `saveError` but do not
   * block the user from viewing their results locally.
   */
  const persistAssessment = async (
    profile: AssessmentProfile,
    payload: { riasecAnswers?: Record<number, number>; tahatuAnswers?: Record<number, number>; results: AssessmentProfile },
  ) => {
    if (!profileId) return; // No server profile to persist to (mock-DB flow).
    setSaving(true);
    setSaveError(null);
    try {
      await assessmentsApi.saveAssessment(profileId, payload);
    } catch (err: any) {
      console.error('Failed to persist assessment to server:', err);
      setSaveError(err?.message || 'Failed to save assessment to server');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Shared finish path for both assessments: gets AI-grounded recommendations
   * (services/recommendationService.ts calls the backend, which calls the
   * model with the actual RIASEC/Tahatu results — falling back to static
   * lookup tables if the AI call fails) then shows results and persists.
   */
  const finalizeResults = async (
    riasecResults: RIASECResults | undefined,
    tahatuResults: TahatuResults | undefined,
    answerPayload: { riasecAnswers?: Record<number, number>; tahatuAnswers?: Record<number, number> },
  ) => {
    setStep('computing');
    const aiRecommendations = await recommendationService.generateAIRecommendations(riasecResults, tahatuResults);

    const profile: AssessmentProfile = {
      ...(riasecResults && { riasec: riasecResults }),
      ...(tahatuResults && { tahatu: tahatuResults }),
      aiRecommendations,
    };
    setResults(profile);
    setStep('results');
    void persistAssessment(profile, { ...answerPayload, results: profile });
  };

  const handleRIASECComplete = (answers: Record<number, number>) => {
    setRiasecAnswers(answers);
    const riasecResults = assessmentService.processRIASEC(answers);
    const tahatuTaken = Object.keys(tahatuAnswers).length > 0;
    const tahatuResults = tahatuTaken ? assessmentService.processTahatu(tahatuAnswers) : undefined;
    void finalizeResults(
      riasecResults,
      tahatuResults,
      tahatuTaken ? { riasecAnswers: answers, tahatuAnswers } : { riasecAnswers: answers },
    );
  };

  const handleTahatuComplete = (answers: Record<number, number>) => {
    setTahatuAnswers(answers);
    const tahatuResults = assessmentService.processTahatu(answers);
    const riasecTaken = Object.keys(riasecAnswers).length > 0;
    const riasecResults = riasecTaken ? assessmentService.processRIASEC(riasecAnswers) : undefined;
    void finalizeResults(
      riasecResults,
      tahatuResults,
      riasecTaken ? { riasecAnswers, tahatuAnswers: answers } : { tahatuAnswers: answers },
    );
  };

  if (step === 'select') {
    return (
      <div className="space-y-4 sm:space-y-4">
        <div className="text-center">
          <h2 className="text-xl sm:text-lg font-serif font-semibold text-indigo-950 mb-4">
            Build Your Strategic Profile
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Elite admissions require two things: <span className="font-medium text-indigo-700">Self-Knowledge</span> and <span className="font-medium text-emerald-700">Market Awareness</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-4">
          <button
            onClick={() => setStep('riasec')}
            className="bg-white p-6 sm:p-5 rounded-xl border-2 border-indigo-200 hover:border-indigo-600 shadow-sm hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-medium text-indigo-950 mb-2">Personality Fit</h3>
            <p className="text-slate-500 mb-4">
              <span className="font-medium text-indigo-600">WHO YOU ARE.</span> Discover your Holland Code to find environments where you naturally thrive.
            </p>
            <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">Diagnostic • 5 Mins</p>
          </button>

          <button
            onClick={() => setStep('tahatu')}
            className="bg-white p-6 sm:p-5 rounded-xl border-2 border-emerald-200 hover:border-emerald-600 shadow-sm hover:shadow-md transition-all text-left group"
          >
            <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-medium text-indigo-950 mb-2">Market Fit</h3>
            <p className="text-slate-500 mb-4">
              <span className="font-medium text-emerald-600">WHERE YOU WIN.</span> Align your interests with high-value NZ career pathways.
            </p>
            <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">Strategy • 3 Mins</p>
          </button>
        </div>

        <div className="text-center">
          <button
            onClick={onSkip}
            className="text-slate-400 hover:text-indigo-600 font-semibold transition-colors"
          >
            Skip Assessment
          </button>
        </div>
      </div>
    );
  }

  if (step === 'riasec') {
    return (
      <RIASECAssessment
        onComplete={handleRIASECComplete}
        onBack={() => setStep('select')}
      />
    );
  }

  if (step === 'tahatu') {
    return (
      <TahatuAssessment
        onComplete={handleTahatuComplete}
        onBack={() => setStep('select')}
      />
    );
  }

  if (step === 'computing') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center mb-6 animate-pulse">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-lg font-serif font-semibold text-indigo-950 mb-2">Analyzing your results…</h2>
        <p className="text-slate-500">Matching your RIASEC and interest results to universities, majors, and careers.</p>
      </div>
    );
  }

  if (step === 'results' && results) {
    return (
      <div className="space-y-4 sm:space-y-4">
        <div className="text-center">
          <div className="w-11 h-11 bg-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-xl sm:text-lg font-serif font-semibold text-indigo-950 mb-4">
            Assessment Complete!
          </h2>
          <p className="text-slate-500 text-lg">
            We've analyzed your strategic gap. Here is your initial roadmap.
          </p>
        </div>

        {results.riasec && (
          <div className="bg-white rounded-xl p-5 sm:p-5 border border-slate-100">
            <h3 className="text-lg font-medium text-indigo-950 mb-4">RIASEC Results</h3>
            <p className="text-lg font-semibold text-indigo-600 mb-2">
              Your Holland Code: {results.riasec.topThree}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              {Object.entries(results.riasec.scores)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 3)
                .map(([code, score]) => (
                  <div key={code} className="p-4 bg-indigo-50 rounded-xl">
                    <p className="font-medium text-indigo-950">{code}</p>
                    <p className="text-sm text-slate-500">Score: {score}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {results.aiRecommendations && (
          <div className="bg-white rounded-xl p-5 sm:p-5 border border-slate-100">
            <h3 className="text-lg font-medium text-indigo-950 mb-4">Strategic Recommendations</h3>
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 mb-6">
              <p className="text-amber-800 font-medium text-sm">
                <span className="font-medium">The Gap:</span> {results.aiRecommendations.reasoning}
              </p>
            </div>

            {results.aiRecommendations.suggestedUniversities.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium text-indigo-950 mb-2">Suggested Universities</h4>
                <div className="flex flex-wrap gap-2">
                  {results.aiRecommendations.suggestedUniversities.map((uni, i) => (
                    <span key={i} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-semibold">
                      {uni}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {results.aiRecommendations.suggestedMajors.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium text-indigo-950 mb-2">Suggested Majors</h4>
                <div className="flex flex-wrap gap-2">
                  {results.aiRecommendations.suggestedMajors.slice(0, 5).map((major, i) => (
                    <span key={i} className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold">
                      {major}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-center">
          <button
            onClick={() => onComplete(results)}
            disabled={saving}
            className="w-full sm:w-auto px-4 sm:px-6 py-4 sm:py-5 bg-indigo-600 text-white rounded-xl font-medium text-base sm:text-lg shadow-sm hover:scale-105 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:hover:scale-100"
          >
            {saving ? 'Saving assessment…' : 'Continue to Profile Setup'}
            {!saving && <ArrowRight className="w-6 h-6" />}
          </button>
        </div>
        {saveError && (
          <p className="text-center text-sm text-amber-700">
            {saveError} — your results are saved locally and can be retried later.
          </p>
        )}
      </div>
    );
  }

  return null;
};

export default AssessmentWizard;

import React, { useState } from 'react';
import RIASECAssessment from './RIASECAssessment';
import TahatuAssessment from './TahatuAssessment';
import { assessmentService } from '../services/assessmentService';
import { recommendationService } from '../services/recommendationService';
import { assessmentsApi } from '../services/apiClient';
import { AssessmentProfile } from '../types';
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
  const [step, setStep] = useState<'select' | 'riasec' | 'tahatu' | 'results'>('select');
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

  const handleRIASECComplete = (answers: Record<number, number>) => {
    setRiasecAnswers(answers);
    const riasecResults = assessmentService.processRIASEC(answers);

    // If Tahatu not taken, go to results
    if (Object.keys(tahatuAnswers).length === 0) {
      const profile: AssessmentProfile = {
        riasec: riasecResults,
        aiRecommendations: {
          suggestedUniversities: recommendationService.getRecommendedUniversities(riasecResults),
          suggestedMajors: recommendationService.getRecommendedMajors(riasecResults),
          careerMatches: recommendationService.getCareerMatches(riasecResults),
          reasoning: recommendationService.generateReasoning(riasecResults)
        }
      };
      setResults(profile);
      setStep('results');
      void persistAssessment(profile, { riasecAnswers: answers, results: profile });
    } else {
      // Process both
      const tahatuResults = assessmentService.processTahatu(tahatuAnswers);
      const profile: AssessmentProfile = {
        riasec: riasecResults,
        tahatu: tahatuResults,
        aiRecommendations: {
          suggestedUniversities: recommendationService.getRecommendedUniversities(riasecResults, tahatuResults),
          suggestedMajors: recommendationService.getRecommendedMajors(riasecResults),
          careerMatches: recommendationService.getCareerMatches(riasecResults, tahatuResults),
          reasoning: recommendationService.generateReasoning(riasecResults, tahatuResults)
        }
      };
      setResults(profile);
      setStep('results');
      void persistAssessment(profile, { riasecAnswers: answers, tahatuAnswers, results: profile });
    }
  };

  const handleTahatuComplete = (answers: Record<number, number>) => {
    setTahatuAnswers(answers);
    const tahatuResults = assessmentService.processTahatu(answers);

    // If RIASEC not taken, go to results
    if (Object.keys(riasecAnswers).length === 0) {
      const profile: AssessmentProfile = {
        tahatu: tahatuResults,
        aiRecommendations: {
          suggestedUniversities: recommendationService.getRecommendedUniversities(undefined, tahatuResults),
          suggestedMajors: [],
          careerMatches: recommendationService.getCareerMatches(undefined, tahatuResults),
          reasoning: recommendationService.generateReasoning(undefined, tahatuResults)
        }
      };
      setResults(profile);
      setStep('results');
      void persistAssessment(profile, { tahatuAnswers: answers, results: profile });
    } else {
      // Process both
      const riasecResults = assessmentService.processRIASEC(riasecAnswers);
      const profile: AssessmentProfile = {
        riasec: riasecResults,
        tahatu: tahatuResults,
        aiRecommendations: {
          suggestedUniversities: recommendationService.getRecommendedUniversities(riasecResults, tahatuResults),
          suggestedMajors: recommendationService.getRecommendedMajors(riasecResults),
          careerMatches: recommendationService.getCareerMatches(riasecResults, tahatuResults),
          reasoning: recommendationService.generateReasoning(riasecResults, tahatuResults)
        }
      };
      setResults(profile);
      setStep('results');
      void persistAssessment(profile, { riasecAnswers, tahatuAnswers: answers, results: profile });
    }
  };

  if (step === 'select') {
    return (
      <div className="space-y-6 sm:space-y-8">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-indigo-950 mb-4">
            Build Your Strategic Profile
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Elite admissions require two things: <span className="font-bold text-indigo-700">Self-Knowledge</span> and <span className="font-bold text-emerald-700">Market Awareness</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <button
            onClick={() => setStep('riasec')}
            className="bg-white p-6 sm:p-10 rounded-[2.5rem] border-2 border-indigo-200 hover:border-indigo-600 shadow-lg hover:shadow-2xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-indigo-950 mb-2">Personality Fit</h3>
            <p className="text-slate-500 mb-4">
              <span className="font-bold text-indigo-600">WHO YOU ARE.</span> Discover your Holland Code to find environments where you naturally thrive.
            </p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">Diagnostic • 5 Mins</p>
          </button>

          <button
            onClick={() => setStep('tahatu')}
            className="bg-white p-6 sm:p-10 rounded-[2.5rem] border-2 border-emerald-200 hover:border-emerald-600 shadow-lg hover:shadow-2xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-indigo-950 mb-2">Market Fit</h3>
            <p className="text-slate-500 mb-4">
              <span className="font-bold text-emerald-600">WHERE YOU WIN.</span> Align your interests with high-value NZ career pathways.
            </p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">Strategy • 3 Mins</p>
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

  if (step === 'results' && results) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <div className="text-center">
          <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-indigo-950 mb-4">
            Assessment Complete!
          </h2>
          <p className="text-slate-500 text-lg">
            We've analyzed your strategic gap. Here is your initial roadmap.
          </p>
        </div>

        {results.riasec && (
          <div className="bg-white rounded-[2.5rem] p-5 sm:p-8 border border-slate-100">
            <h3 className="text-2xl font-bold text-indigo-950 mb-4">RIASEC Results</h3>
            <p className="text-lg font-semibold text-indigo-600 mb-2">
              Your Holland Code: {results.riasec.topThree}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              {Object.entries(results.riasec.scores)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 3)
                .map(([code, score]) => (
                  <div key={code} className="p-4 bg-indigo-50 rounded-xl">
                    <p className="font-bold text-indigo-950">{code}</p>
                    <p className="text-sm text-slate-500">Score: {score}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {results.aiRecommendations && (
          <div className="bg-white rounded-[2.5rem] p-5 sm:p-8 border border-slate-100">
            <h3 className="text-2xl font-bold text-indigo-950 mb-4">Strategic Recommendations</h3>
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 mb-6">
              <p className="text-amber-800 font-medium text-sm">
                <span className="font-bold">The Gap:</span> {results.aiRecommendations.reasoning}
              </p>
            </div>

            {results.aiRecommendations.suggestedUniversities.length > 0 && (
              <div className="mb-6">
                <h4 className="font-bold text-indigo-950 mb-2">Suggested Universities</h4>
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
                <h4 className="font-bold text-indigo-950 mb-2">Suggested Majors</h4>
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
            className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 bg-indigo-600 text-white rounded-3xl font-bold text-base sm:text-lg shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:hover:scale-100"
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

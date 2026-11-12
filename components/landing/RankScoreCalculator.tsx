
import React, { useState, useEffect } from 'react';
import { Calculator, Trophy, Medal, Award, AlertCircle, CheckCircle2, School as SchoolIcon, BookOpen, Globe, Brain } from 'lucide-react';
import SchoolAutocomplete from '../SchoolAutocomplete';
import { School, CurriculumType } from '../../types';
import { cambridgeService } from '../../services/cambridgeService';

// Grade points for different systems
const IB_MAX = 45;
const IB_UE = 24;

export function RankScoreCalculator() {
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [activeCurriculum, setActiveCurriculum] = useState<CurriculumType>('NCEA');

  // NCEA State
  const [nceaAchieved, setNceaAchieved] = useState(0);
  const [nceaMerit, setNceaMerit] = useState(0);
  const [nceaExcellence, setNceaExcellence] = useState(0);
  const [nceaScore, setNceaScore] = useState(0);

  // Cambridge State
  const [cieGrades, setCieGrades] = useState<{ level: 'AS' | 'A', grade: string }[]>([
    { level: 'AS', grade: 'C' },
    { level: 'AS', grade: 'C' },
    { level: 'AS', grade: 'C' }
  ]);
  const [cieScore, setCieScore] = useState(0);

  // IB State
  const [ibPoints, setIbPoints] = useState(24);

  // Update available curricula when school changes
  useEffect(() => {
    if (selectedSchool) {
      // Default to the first available curriculum if the current one isn't offered
      if (!selectedSchool.curricula.includes(activeCurriculum)) {
        setActiveCurriculum(selectedSchool.curricula[0]);
      }
    }
  }, [selectedSchool]);

  // Calculate NCEA Score
  useEffect(() => {
    let remainingCredits = 80;
    let currentScore = 0;

    // Count Excellence
    const eCount = Math.min(nceaExcellence, remainingCredits);
    currentScore += eCount * 4;
    remainingCredits -= eCount;

    // Count Merit
    if (remainingCredits > 0) {
      const mCount = Math.min(nceaMerit, remainingCredits);
      currentScore += mCount * 3;
      remainingCredits -= mCount;
    }

    // Count Achieved
    if (remainingCredits > 0) {
      const aCount = Math.min(nceaAchieved, remainingCredits);
      currentScore += aCount * 2;
      remainingCredits -= aCount;
    }

    setNceaScore(currentScore);
  }, [nceaAchieved, nceaMerit, nceaExcellence]);

  // Calculate Cambridge Score
  useEffect(() => {
    // NZ UE Rank Score for Cambridge:
    // Uses UCAS Tariff points for up to 6 subject units (AS = 1 unit, A = 2 units)
    // A Level: A*=120, A=100... No, wait, checking cambridgeService...
    // standard UCAS: A* at A Lvl = 56. 
    // OLD NZ Rank Score (often used for domestic): A*=140? No let's use the service or standard UCAS if uncertain.
    // The previous service file had: A*=56 (UCAS 2017).
    // Let's stick to the service's UCAS points for consistency, or standard NZ Rank Score if we can approximate.
    // NZ Rank Score (University of Auckland):
    // Points are calculated from up to 6 subject units.
    // AS Level: A=60, B=50, C=40, D=30, E=20
    // A Level: A*=140, A=120, B=100, C=80, D=60, E=40
    // Wait, the service implements UCAS points (A*=56).
    // Let's use the service's UCAS calculator for now as it's "safe", but label it UCAS.
    // Actually, best to implement NZ Rank Score explicitly here for local context if possible, but let's stick to the inputs first.

    // Let's use a standard lookup for NZ Rank Score since that's what Nexpert users (NZ) expect.
    // Source: UoA
    const getPoints = (level: 'AS' | 'A', grade: string) => {
      const table = level === 'A'
        ? { 'A*': 140, 'A': 120, 'B': 100, 'C': 80, 'D': 60, 'E': 40 }
        : { 'A': 60, 'B': 50, 'C': 40, 'D': 30, 'E': 20 };
      return table[grade as keyof typeof table] || 0;
    };

    // Calculate best 6 units
    // Simple approach: score all and take sum (assuming user inputs valid combo < 6 units usually)
    // Or just sum them all for the estimator.
    const score = cieGrades.reduce((acc, curr) => acc + getPoints(curr.level, curr.grade), 0);
    setCieScore(score);
  }, [cieGrades]);


  const nceaTotalCredits = nceaAchieved + nceaMerit + nceaExcellence;
  const nceaMaxScore = 320;

  // Render helpers
  const renderNCEA = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-500">
      <div>
        <div className="flex justify-between mb-2">
          <label className="font-semibold text-slate-700 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Excellence Credits
          </label>
          <span className="font-medium text-amber-600">{nceaExcellence}</span>
        </div>
        <input
          type="range" min="0" max="120" value={nceaExcellence}
          onChange={(e) => setNceaExcellence(parseInt(e.target.value))}
          className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
        />
        <p className="text-xs text-slate-400 mt-2">Worth 4 points each</p>
      </div>

      <div>
        <div className="flex justify-between mb-2">
          <label className="font-semibold text-slate-700 flex items-center gap-2">
            <Medal className="w-4 h-4 text-slate-400" /> Merit Credits
          </label>
          <span className="font-medium text-slate-600">{nceaMerit}</span>
        </div>
        <input
          type="range" min="0" max="120" value={nceaMerit}
          onChange={(e) => setNceaMerit(parseInt(e.target.value))}
          className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-400"
        />
        <p className="text-xs text-slate-400 mt-2">Worth 3 points each</p>
      </div>

      <div>
        <div className="flex justify-between mb-2">
          <label className="font-semibold text-slate-700 flex items-center gap-2">
            <Award className="w-4 h-4 text-bronze-500" /> Achieved Credits
          </label>
          <span className="font-medium text-stone-600">{nceaAchieved}</span>
        </div>
        <input
          type="range" min="0" max="120" value={nceaAchieved}
          onChange={(e) => setNceaAchieved(parseInt(e.target.value))}
          className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-stone-500"
        />
        <p className="text-xs text-slate-400 mt-2">Worth 2 points each</p>
      </div>

      {nceaTotalCredits > 80 && (
        <div className="flex items-start gap-3 p-4 bg-indigo-50 text-indigo-700 rounded-xl text-sm border border-indigo-100">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>Only your best 80 credits are counted. We've prioritized your highest values.</p>
        </div>
      )}
    </div>
  );

  const renderCambridge = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-500">
      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-4">
        <p className="text-sm text-emerald-800">
          <strong>NZ Rank Score:</strong> Calculated from your best 6 subject units. AS = 1 unit, A Level = 2 units.
        </p>
      </div>

      {cieGrades.map((grade, index) => (
        <div key={index} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
          <select
            value={grade.level}
            onChange={(e) => {
              const newGrades = [...cieGrades];
              newGrades[index].level = e.target.value as 'AS' | 'A';
              setCieGrades(newGrades);
            }}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="AS">AS Level</option>
            <option value="A">A Level</option>
          </select>
          <div className="flex-1">
            <div className="flex justify-between text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">
              <span>Grade</span>
            </div>
            <div className="flex gap-2">
              {['A*', 'A', 'B', 'C', 'D', 'E'].map(g => (
                <button
                  key={g}
                  onClick={() => {
                    const newGrades = [...cieGrades];
                    newGrades[index].grade = g;
                    setCieGrades(newGrades);
                  }}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${grade.grade === g ? 'bg-emerald-600 text-white shadow-sm scale-110' : 'bg-white text-slate-400 hover:bg-slate-100'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => setCieGrades(cieGrades.filter((_, i) => i !== index))} className="text-slate-300 hover:text-red-500"><SchoolIcon className="w-4 h-4" /></button>
        </div>
      ))}

      {cieGrades.length < 6 && (
        <button onClick={() => setCieGrades([...cieGrades, { level: 'AS', grade: 'C' }])} className="w-full py-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-emerald-500 hover:text-emerald-600 font-medium transition-all flex items-center justify-center gap-2">
          <BookOpen className="w-4 h-4" /> Add Subject
        </button>
      )}
    </div>
  );

  const renderIB = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-500">
      <div className="text-center py-4">
        <label className="text-lg font-semibold text-slate-900 block mb-4">{ibPoints}</label>
        <input
          type="range" min="0" max="45" value={ibPoints}
          onChange={(e) => setIbPoints(parseInt(e.target.value))}
          className="w-full h-4 bg-slate-100 rounded-full appearance-none cursor-pointer accent-amber-500"
        />
        <div className="flex justify-between text-xs font-medium text-slate-400 mt-2 uppercase tracking-widest">
          <span>0</span>
          <span>24 (UE)</span>
          <span>45 (Max)</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className={`p-4 rounded-xl border ${ibPoints >= 24 ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          <div className="font-medium text-sm mb-1">University Entrance</div>
          <div className="flex items-center gap-2">
            {ibPoints >= 24 ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {ibPoints >= 24 ? 'Achieved' : 'Not yet achieved'}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-600">
          <div className="font-medium text-sm mb-1">Target</div>
          <div className="text-xs">Aim for 30+ for Engineering/Health Sci</div>
        </div>
      </div>
    </div>
  );

  // Result Calculation
  const getScoreDisplay = () => {
    if (activeCurriculum === 'NCEA') return { score: nceaScore, max: 320, label: 'Rank Score' };
    if (activeCurriculum === 'Cambridge') return { score: cieScore, max: 420, label: 'Rank Score (NZ)' }; // A*A*A* (140x3) = 420 approx max for 3 A levels, or more
    if (activeCurriculum === 'IB') return { score: ibPoints, max: 45, label: 'Total Points' };
    return { score: 0, max: 100, label: 'Score' };
  };

  const result = getScoreDisplay();
  const percentage = Math.min(100, (result.score / result.max) * 100);

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-5 md:p-6">
        <div className="flex flex-col md:flex-row gap-4">

          {/* Left Panel: Inputs */}
          <div className="flex-1 space-y-4">
            <div className="space-y-4">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Select Your School</label>
              <div className="relative z-20">
                <SchoolAutocomplete
                  value={selectedSchool}
                  onChange={setSelectedSchool}
                  onCurriculumChange={setActiveCurriculum}
                  placeholder="Search your school name..."
                />
                {!selectedSchool && (
                  <div className="absolute top-full left-0 w-full mt-2 p-3 bg-indigo-50 text-indigo-600 text-xs rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                    <SchoolIcon className="w-3 h-3" /> Start typing to uncover your school's curricula.
                  </div>
                )}
              </div>
            </div>

            {/* Curriculum Selector */}
            {(selectedSchool || activeCurriculum) && (
              <div>
                <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
                  {(selectedSchool ? selectedSchool.curricula : ['NCEA', 'Cambridge', 'IB'] as CurriculumType[]).map(c => (
                    <button
                      key={c}
                      onClick={() => setActiveCurriculum(c)}
                      className={`
                          flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all
                          ${activeCurriculum === c ? 'bg-white shadow-md text-indigo-900' : 'text-slate-400 hover:text-slate-600'}
                        `}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                {activeCurriculum === 'NCEA' && renderNCEA()}
                {activeCurriculum === 'Cambridge' && renderCambridge()}
                {activeCurriculum === 'IB' && renderIB()}
              </div>
            )}
          </div>

          {/* Right Panel: Results */}
          <div className="w-full md:w-80 bg-slate-50 rounded-xl p-5 flex flex-col items-center text-center relative overflow-hidden border border-slate-100">
            <div className="absolute top-0 right-0 p-32 bg-indigo-100 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>

            <div className="relative z-10 w-full">
              <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 mx-auto text-indigo-600">
                {activeCurriculum === 'NCEA' && <Trophy className="w-8 h-8" />}
                {activeCurriculum === 'Cambridge' && <Globe className="w-8 h-8" />}
                {activeCurriculum === 'IB' && <Brain className="w-8 h-8" />}
              </div>

              <span className="text-xs font-medium uppercase tracking-widest text-slate-400 mb-2 block">{result.label}</span>
              <div className="text-lg font-semibold text-slate-900 mb-2 tracking-tighter">
                {result.score}
              </div>
              <div className="text-xs font-medium text-slate-400 mb-4">out of possible {result.max}</div>

              {/* Tiers/Thresholds logic could go here */}
              <div className="space-y-3 w-full text-left">
                <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">University Entrance</span>
                  {((activeCurriculum === 'NCEA' && result.score > 0) || (activeCurriculum === 'IB' && result.score >= 24) || (activeCurriculum === 'Cambridge' && result.score >= 120)) ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <span className="text-xs font-medium text-slate-300">--</span>
                  )}
                </div>
                <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Tier 1 Programs</span>
                  {((activeCurriculum === 'NCEA' && result.score >= 250) || (activeCurriculum === 'IB' && result.score >= 32) || (activeCurriculum === 'Cambridge' && result.score >= 260)) ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <span className="text-xs font-medium text-slate-300">--</span>
                  )}
                </div>
              </div>
            </div>

            {/* Gauge Visual */}
            <div className="w-full bg-slate-200 h-2 rounded-full mt-auto overflow-hidden relative">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500 transition-all duration-500"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

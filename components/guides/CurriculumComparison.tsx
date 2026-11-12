/**
 * CurriculumComparison.tsx
 * Side-by-side comparison of NCEA vs IB vs Cambridge curricula
 * Includes visual comparison, preference quiz, and personalized recommendations
 */

import React, { useState, useMemo } from 'react';
import {
  Scale,
  Clock,
  BookOpen,
  GraduationCap,
  FileText,
  CheckCircle2,
  AlertCircle,
  Globe,
  Sparkles,
  ChevronRight,
  BarChart3,
  Users,
  Target,
  Lightbulb
} from 'lucide-react';
import {
  curriculumEffortService,
  CurriculumEffortMetrics,
  EffortLevel
} from '../../services/curriculumEffortService';
import { CurriculumType } from '../../types';

// Color schemes for each curriculum
const CURRICULUM_COLORS = {
  NCEA: {
    primary: '#2f785a', // Blue
    bg: 'bg-blue-50',
    bgDark: 'bg-blue-500',
    text: 'text-blue-600',
    border: 'border-blue-200',
    ring: 'ring-blue-500',
    gradient: 'from-blue-500 to-blue-600'
  },
  IB: {
    primary: '#f59e0b', // Amber
    bg: 'bg-amber-50',
    bgDark: 'bg-amber-500',
    text: 'text-amber-600',
    border: 'border-amber-200',
    ring: 'ring-amber-500',
    gradient: 'from-amber-500 to-amber-600'
  },
  Cambridge: {
    primary: '#10b981', // Emerald
    bg: 'bg-emerald-50',
    bgDark: 'bg-emerald-500',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500',
    gradient: 'from-emerald-500 to-emerald-600'
  }
};

// NCEA 2027 Changes Information
const NCEA_2027_CHANGES = {
  title: 'NCEA Changes 2024-2027',
  description: 'NCEA is undergoing significant changes with new Achievement Standards being introduced progressively.',
  timeline: [
    { year: '2024', change: 'New Level 1 Achievement Standards introduced' },
    { year: '2025', change: 'New Level 2 Achievement Standards roll out' },
    { year: '2026', change: 'New Level 3 Achievement Standards begin' },
    { year: '2027', change: 'Full implementation of new NCEA system' }
  ],
  keyChanges: [
    'Reduced number of standards (from 4 to 3 per subject)',
    'Larger, more comprehensive assessments',
    'New Literacy and Numeracy co-requisite standards',
    'Focus on deeper learning over credit accumulation',
    'Updated assessment practices'
  ]
};

// Detailed comparison data
const COMPARISON_CATEGORIES = [
  {
    category: 'Structure',
    icon: BookOpen,
    ncea: '5-6 subjects at Level 3, credit-based system',
    ib: '6 subjects (3 HL + 3 SL) plus Core',
    cambridge: '3-4 A-Level subjects, linear course'
  },
  {
    category: 'Assessment',
    icon: FileText,
    ncea: '~30% external exams, ~70% internal assessments',
    ib: '~70% external exams, ~30% internal assessments',
    cambridge: '~85% external exams, ~15% coursework'
  },
  {
    category: 'Workload',
    icon: Clock,
    ncea: '20-25 hours/week',
    ib: '35-40 hours/week',
    cambridge: '30-35 hours/week'
  },
  {
    category: 'Research',
    icon: Lightbulb,
    ncea: 'No mandatory research project',
    ib: 'Extended Essay (4000 words)',
    cambridge: 'EPQ optional (not required)'
  },
  {
    category: 'Recognition',
    icon: Globe,
    ncea: 'NZ universities, some international',
    ib: 'Globally recognized (150+ countries)',
    cambridge: 'UK, Commonwealth, international'
  },
  {
    category: 'Flexibility',
    icon: Target,
    ncea: 'High - mix internal/external, choose standards',
    ib: 'Low - fixed structure, all components required',
    cambridge: 'Medium - choose subjects, but all exam-based'
  }
];

// University recognition comparison
const UNIVERSITY_RECOGNITION = {
  NCEA: {
    strong: ['All NZ universities', 'Australian universities (with ATAR conversion)', 'Some UK universities'],
    moderate: ['US universities (with SAT/ACT)', 'Canadian universities'],
    limited: ['European universities (may need additional qualifications)']
  },
  IB: {
    strong: ['All NZ universities', 'All Australian universities', 'UK universities (Russell Group)', 'US Ivy League & top universities', 'Canadian universities', 'European universities'],
    moderate: [],
    limited: []
  },
  Cambridge: {
    strong: ['UK universities (Russell Group, Oxbridge)', 'All NZ universities', 'Australian universities', 'Commonwealth universities'],
    moderate: ['US universities (with SAT/ACT)', 'European universities'],
    limited: []
  }
};

interface PreferenceQuizState {
  workloadPreference: number; // 1-5 scale
  examPreference: number; // 1-5 (1=internal, 5=external)
  flexibilityPreference: number; // 1-5 scale
  internationalGoals: number; // 1-5 scale
  researchInterest: number; // 1-5 scale
}

interface CurriculumComparisonProps {
  initialTab?: 'overview' | 'detailed' | 'quiz' | 'ncea2027';
  onCurriculumSelect?: (curriculum: CurriculumType) => void;
}

export const CurriculumComparison: React.FC<CurriculumComparisonProps> = ({
  initialTab = 'overview',
  onCurriculumSelect
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed' | 'quiz' | 'ncea2027'>(initialTab);
  const [preferences, setPreferences] = useState<PreferenceQuizState>({
    workloadPreference: 3,
    examPreference: 3,
    flexibilityPreference: 3,
    internationalGoals: 3,
    researchInterest: 3
  });
  const [showRecommendation, setShowRecommendation] = useState(false);

  // Get metrics from service
  const comparison = useMemo(() => curriculumEffortService.compareAll(), []);
  const allMetrics = [comparison.ncea, comparison.ib, comparison.cambridge];

  // Calculate recommendation based on preferences
  const calculateRecommendation = useMemo(() => {
    const scores = {
      NCEA: 0,
      IB: 0,
      Cambridge: 0
    };

    // Workload preference (1 = low workload preferred)
    if (preferences.workloadPreference <= 2) {
      scores.NCEA += 3;
      scores.Cambridge += 1;
    } else if (preferences.workloadPreference >= 4) {
      scores.IB += 3;
      scores.Cambridge += 2;
    } else {
      scores.NCEA += 2;
      scores.Cambridge += 2;
      scores.IB += 1;
    }

    // Exam preference (1 = internal, 5 = external)
    if (preferences.examPreference <= 2) {
      scores.NCEA += 3;
    } else if (preferences.examPreference >= 4) {
      scores.Cambridge += 3;
      scores.IB += 2;
    } else {
      scores.NCEA += 1;
      scores.IB += 2;
      scores.Cambridge += 1;
    }

    // Flexibility preference
    if (preferences.flexibilityPreference >= 4) {
      scores.NCEA += 3;
    } else if (preferences.flexibilityPreference <= 2) {
      scores.IB += 2;
      scores.Cambridge += 2;
    } else {
      scores.NCEA += 1;
      scores.Cambridge += 1;
      scores.IB += 1;
    }

    // International goals
    if (preferences.internationalGoals >= 4) {
      scores.IB += 3;
      scores.Cambridge += 2;
    } else if (preferences.internationalGoals <= 2) {
      scores.NCEA += 2;
    } else {
      scores.NCEA += 1;
      scores.IB += 1;
      scores.Cambridge += 1;
    }

    // Research interest
    if (preferences.researchInterest >= 4) {
      scores.IB += 3;
    } else if (preferences.researchInterest <= 2) {
      scores.NCEA += 2;
      scores.Cambridge += 2;
    } else {
      scores.NCEA += 1;
      scores.IB += 1;
      scores.Cambridge += 1;
    }

    const entries = Object.entries(scores) as [CurriculumType, number][];
    const sorted = entries.sort((a, b) => b[1] - a[1]);

    return {
      recommended: sorted[0][0],
      scores: scores,
      maxScore: Math.max(...Object.values(scores)),
      reasoning: getRecommendationReasoning(sorted[0][0], preferences)
    };
  }, [preferences]);

  const getRecommendationReasoning = (curriculum: CurriculumType, prefs: PreferenceQuizState): string => {
    const reasons: string[] = [];

    switch (curriculum) {
      case 'NCEA':
        if (prefs.workloadPreference <= 2) reasons.push('balanced workload suits your preference');
        if (prefs.examPreference <= 2) reasons.push('heavy internal assessment matches your style');
        if (prefs.flexibilityPreference >= 4) reasons.push('flexible structure allows customization');
        if (prefs.internationalGoals <= 2) reasons.push('well-suited for NZ university pathway');
        break;
      case 'IB':
        if (prefs.workloadPreference >= 4) reasons.push('challenging workload matches your ambition');
        if (prefs.internationalGoals >= 4) reasons.push('global recognition supports international goals');
        if (prefs.researchInterest >= 4) reasons.push('Extended Essay develops research skills');
        reasons.push('holistic education with depth and breadth');
        break;
      case 'Cambridge':
        if (prefs.examPreference >= 4) reasons.push('exam-focused assessment suits your strength');
        if (prefs.workloadPreference >= 3 && prefs.workloadPreference <= 4) reasons.push('rigorous but focused workload');
        if (prefs.internationalGoals >= 3) reasons.push('strong UK and Commonwealth recognition');
        reasons.push('deep subject specialization');
        break;
    }

    return reasons.slice(0, 3).join(', ');
  };

  const effortScoreToWidth = (metrics: CurriculumEffortMetrics): number => {
    return curriculumEffortService.getEffortScore(metrics) * 10;
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Scale },
    { id: 'detailed', label: 'Detailed Comparison', icon: BarChart3 },
    { id: 'quiz', label: 'Find Your Fit', icon: Sparkles },
    { id: 'ncea2027', label: 'NCEA 2027', icon: AlertCircle }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
        <h2 className="text-xl font-medium text-white flex items-center gap-2">
          <Scale className="w-6 h-6" />
          Curriculum Comparison
        </h2>
        <p className="text-indigo-100 text-sm mt-1">
          Compare NCEA, IB, and Cambridge to find the best fit for your goals
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex px-4" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors
                ${activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Three Column Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {allMetrics.map((metrics) => {
                const colors = CURRICULUM_COLORS[metrics.curriculum];
                const effortScore = curriculumEffortService.getEffortScore(metrics);

                return (
                  <div
                    key={metrics.curriculum}
                    className={`${colors.bg} ${colors.border} border-2 rounded-xl p-5 transition-all hover:shadow-sm`}
                  >
                    <div className={`${colors.bgDark} text-white rounded-lg px-3 py-2 inline-block mb-4`}>
                      <span className="font-medium text-lg">{metrics.curriculum}</span>
                    </div>

                    {/* Effort Level Badge */}
                    <div className="mb-4">
                      <span className="text-sm text-gray-600">Effort Level</span>
                      <div className={`${colors.text} font-medium text-xl`}>
                        {metrics.effortLevel}
                      </div>
                    </div>

                    {/* Visual Effort Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Effort</span>
                        <span>{effortScore}/10</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full transition-all duration-500`}
                          style={{ width: `${effortScoreToWidth(metrics)}%` }}
                        />
                      </div>
                    </div>

                    {/* Key Stats */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <BookOpen className={`w-4 h-4 ${colors.text}`} />
                        <span>{metrics.subjectsRequired} subjects</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className={`w-4 h-4 ${colors.text}`} />
                        <span>{metrics.workloadEstimate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className={`w-4 h-4 ${colors.text}`} />
                        <span>{Math.round(metrics.externalExamRatio * 100)}% external</span>
                      </div>
                      {metrics.researchProject && (
                        <div className="flex items-center gap-2">
                          <Lightbulb className={`w-4 h-4 ${colors.text}`} />
                          <span>Research project</span>
                        </div>
                      )}
                    </div>

                    {/* Core Requirements */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <span className="text-xs text-gray-500 uppercase tracking-wide">Requirements</span>
                      <ul className="mt-2 space-y-1">
                        {metrics.coreRequirements.slice(0, 3).map((req, idx) => (
                          <li key={idx} className="text-xs text-gray-600 flex items-start gap-1">
                            <CheckCircle2 className={`w-3 h-3 ${colors.text} mt-0.5 flex-shrink-0`} />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Select Button */}
                    {onCurriculumSelect && (
                      <button
                        onClick={() => onCurriculumSelect(metrics.curriculum)}
                        className={`mt-4 w-full py-2 px-4 rounded-lg ${colors.bgDark} text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
                      >
                        Select {metrics.curriculum}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Visual Comparison Chart */}
            <div className="bg-gray-50 rounded-xl p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                Visual Comparison
              </h3>

              <div className="space-y-4">
                {/* External Exam Ratio */}
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>External Exam Focus</span>
                    <span className="text-xs text-gray-400">Higher = more external exams</span>
                  </div>
                  <div className="space-y-2">
                    {allMetrics.map((m) => {
                      const colors = CURRICULUM_COLORS[m.curriculum];
                      return (
                        <div key={m.curriculum} className="flex items-center gap-3">
                          <span className={`w-11 text-sm font-medium ${colors.text}`}>{m.curriculum}</span>
                          <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full`}
                              style={{ width: `${m.externalExamRatio * 100}%` }}
                            />
                          </div>
                          <span className="w-12 text-sm text-gray-500 text-right">
                            {Math.round(m.externalExamRatio * 100)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Subjects Required */}
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Subjects Required</span>
                  </div>
                  <div className="space-y-2">
                    {allMetrics.map((m) => {
                      const colors = CURRICULUM_COLORS[m.curriculum];
                      return (
                        <div key={m.curriculum} className="flex items-center gap-3">
                          <span className={`w-11 text-sm font-medium ${colors.text}`}>{m.curriculum}</span>
                          <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full`}
                              style={{ width: `${(m.subjectsRequired / 7) * 100}%` }}
                            />
                          </div>
                          <span className="w-12 text-sm text-gray-500 text-right">
                            {m.subjectsRequired}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Overall Effort */}
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Overall Effort Score</span>
                  </div>
                  <div className="space-y-2">
                    {allMetrics.map((m) => {
                      const colors = CURRICULUM_COLORS[m.curriculum];
                      const score = curriculumEffortService.getEffortScore(m);
                      return (
                        <div key={m.curriculum} className="flex items-center gap-3">
                          <span className={`w-11 text-sm font-medium ${colors.text}`}>{m.curriculum}</span>
                          <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full`}
                              style={{ width: `${score * 10}%` }}
                            />
                          </div>
                          <span className="w-12 text-sm text-gray-500 text-right">
                            {score}/10
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Comparison Tab */}
        {activeTab === 'detailed' && (
          <div className="space-y-4">
            {/* Category Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                    <th className={`text-left py-3 px-4 font-semibold ${CURRICULUM_COLORS.NCEA.text}`}>NCEA</th>
                    <th className={`text-left py-3 px-4 font-semibold ${CURRICULUM_COLORS.IB.text}`}>IB</th>
                    <th className={`text-left py-3 px-4 font-semibold ${CURRICULUM_COLORS.Cambridge.text}`}>Cambridge</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_CATEGORIES.map((row, idx) => (
                    <tr key={row.category} className={idx % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <row.icon className="w-4 h-4 text-gray-400" />
                          {row.category}
                        </div>
                      </td>
                      <td className={`py-3 px-4 text-sm ${CURRICULUM_COLORS.NCEA.bg} ${CURRICULUM_COLORS.NCEA.border} border-l-2`}>
                        {row.ncea}
                      </td>
                      <td className={`py-3 px-4 text-sm ${CURRICULUM_COLORS.IB.bg} ${CURRICULUM_COLORS.IB.border} border-l-2`}>
                        {row.ib}
                      </td>
                      <td className={`py-3 px-4 text-sm ${CURRICULUM_COLORS.Cambridge.bg} ${CURRICULUM_COLORS.Cambridge.border} border-l-2`}>
                        {row.cambridge}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* University Recognition */}
            <div className="bg-gray-50 rounded-xl p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" />
                University Recognition
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(Object.keys(UNIVERSITY_RECOGNITION) as CurriculumType[]).map((curriculum) => {
                  const colors = CURRICULUM_COLORS[curriculum];
                  const recognition = UNIVERSITY_RECOGNITION[curriculum];

                  return (
                    <div key={curriculum} className={`${colors.bg} rounded-lg p-4`}>
                      <h4 className={`font-semibold ${colors.text} mb-3`}>{curriculum}</h4>

                      {recognition.strong.length > 0 && (
                        <div className="mb-3">
                          <span className="text-xs text-green-600 font-medium uppercase">Strong Recognition</span>
                          <ul className="mt-1 space-y-1">
                            {recognition.strong.map((uni, idx) => (
                              <li key={idx} className="text-xs text-gray-600 flex items-start gap-1">
                                <CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                                {uni}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {recognition.moderate.length > 0 && (
                        <div className="mb-3">
                          <span className="text-xs text-amber-600 font-medium uppercase">Moderate</span>
                          <ul className="mt-1 space-y-1">
                            {recognition.moderate.map((uni, idx) => (
                              <li key={idx} className="text-xs text-gray-600 flex items-start gap-1">
                                <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 flex-shrink-0" />
                                {uni}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {recognition.limited.length > 0 && (
                        <div>
                          <span className="text-xs text-rose-600 font-medium uppercase">Limited</span>
                          <ul className="mt-1 space-y-1">
                            {recognition.limited.map((uni, idx) => (
                              <li key={idx} className="text-xs text-gray-600 flex items-start gap-1">
                                <AlertCircle className="w-3 h-3 text-rose-500 mt-0.5 flex-shrink-0" />
                                {uni}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pros and Cons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* NCEA */}
              <div className={`${CURRICULUM_COLORS.NCEA.bg} rounded-xl p-4`}>
                <h4 className={`font-semibold ${CURRICULUM_COLORS.NCEA.text} mb-3`}>NCEA</h4>
                <div className="mb-3">
                  <span className="text-xs text-green-600 font-medium">PROS</span>
                  <ul className="mt-1 space-y-1 text-xs text-gray-600">
                    <li>+ Flexible assessment options</li>
                    <li>+ Lower workload, more balance</li>
                    <li>+ Can specialize or diversify</li>
                    <li>+ Resit opportunities available</li>
                    <li>+ Recognized by all NZ universities</li>
                  </ul>
                </div>
                <div>
                  <span className="text-xs text-rose-600 font-medium">CONS</span>
                  <ul className="mt-1 space-y-1 text-xs text-gray-600">
                    <li>- Less international recognition</li>
                    <li>- May need additional tests for overseas</li>
                    <li>- Credit-chasing can compromise depth</li>
                  </ul>
                </div>
              </div>

              {/* IB */}
              <div className={`${CURRICULUM_COLORS.IB.bg} rounded-xl p-4`}>
                <h4 className={`font-semibold ${CURRICULUM_COLORS.IB.text} mb-3`}>IB</h4>
                <div className="mb-3">
                  <span className="text-xs text-green-600 font-medium">PROS</span>
                  <ul className="mt-1 space-y-1 text-xs text-gray-600">
                    <li>+ Global recognition (150+ countries)</li>
                    <li>+ Holistic, well-rounded education</li>
                    <li>+ Develops research & critical thinking</li>
                    <li>+ Strong university preparation</li>
                    <li>+ CAS builds character</li>
                  </ul>
                </div>
                <div>
                  <span className="text-xs text-rose-600 font-medium">CONS</span>
                  <ul className="mt-1 space-y-1 text-xs text-gray-600">
                    <li>- Very high workload</li>
                    <li>- Rigid structure, all or nothing</li>
                    <li>- Limited subject flexibility</li>
                    <li>- Stressful exam period</li>
                  </ul>
                </div>
              </div>

              {/* Cambridge */}
              <div className={`${CURRICULUM_COLORS.Cambridge.bg} rounded-xl p-4`}>
                <h4 className={`font-semibold ${CURRICULUM_COLORS.Cambridge.text} mb-3`}>Cambridge</h4>
                <div className="mb-3">
                  <span className="text-xs text-green-600 font-medium">PROS</span>
                  <ul className="mt-1 space-y-1 text-xs text-gray-600">
                    <li>+ Deep subject knowledge</li>
                    <li>+ Strong UK university pathway</li>
                    <li>+ Clear UCAS points system</li>
                    <li>+ Fewer subjects = more focus</li>
                    <li>+ High academic rigor</li>
                  </ul>
                </div>
                <div>
                  <span className="text-xs text-rose-600 font-medium">CONS</span>
                  <ul className="mt-1 space-y-1 text-xs text-gray-600">
                    <li>- Exam-heavy (85% external)</li>
                    <li>- Less breadth than IB</li>
                    <li>- High pressure final exams</li>
                    <li>- Limited resit options</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quiz Tab */}
        {activeTab === 'quiz' && (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Find Your Ideal Curriculum</h3>
              <p className="text-sm text-gray-600">
                Answer these questions to get a personalized recommendation
              </p>
            </div>

            {/* Preference Sliders */}
            <div className="space-y-4 max-w-2xl mx-auto">
              {/* Workload Preference */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-2" />
                  How much workload can you handle?
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 w-24">Balanced</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={preferences.workloadPreference}
                    onChange={(e) => setPreferences(p => ({ ...p, workloadPreference: parseInt(e.target.value) }))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-sm text-gray-500 w-24 text-right">Challenging</span>
                </div>
                <div className="flex justify-between mt-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <span
                      key={n}
                      className={`text-xs ${preferences.workloadPreference === n ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              {/* Exam Preference */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 inline mr-2" />
                  What assessment style suits you?
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 w-24">Internal</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={preferences.examPreference}
                    onChange={(e) => setPreferences(p => ({ ...p, examPreference: parseInt(e.target.value) }))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-sm text-gray-500 w-24 text-right">External</span>
                </div>
                <div className="flex justify-between mt-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <span
                      key={n}
                      className={`text-xs ${preferences.examPreference === n ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              {/* Flexibility Preference */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block font-medium text-gray-700 mb-2">
                  <Target className="w-4 h-4 inline mr-2" />
                  How important is flexibility in subject choice?
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 w-24">Structured</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={preferences.flexibilityPreference}
                    onChange={(e) => setPreferences(p => ({ ...p, flexibilityPreference: parseInt(e.target.value) }))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-sm text-gray-500 w-24 text-right">Flexible</span>
                </div>
                <div className="flex justify-between mt-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <span
                      key={n}
                      className={`text-xs ${preferences.flexibilityPreference === n ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              {/* International Goals */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block font-medium text-gray-700 mb-2">
                  <Globe className="w-4 h-4 inline mr-2" />
                  Are you considering international universities?
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 w-24">NZ Focus</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={preferences.internationalGoals}
                    onChange={(e) => setPreferences(p => ({ ...p, internationalGoals: parseInt(e.target.value) }))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-sm text-gray-500 w-24 text-right">International</span>
                </div>
                <div className="flex justify-between mt-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <span
                      key={n}
                      className={`text-xs ${preferences.internationalGoals === n ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              {/* Research Interest */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="block font-medium text-gray-700 mb-2">
                  <Lightbulb className="w-4 h-4 inline mr-2" />
                  How interested are you in research projects?
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 w-24">Not Much</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={preferences.researchInterest}
                    onChange={(e) => setPreferences(p => ({ ...p, researchInterest: parseInt(e.target.value) }))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-sm text-gray-500 w-24 text-right">Very Much</span>
                </div>
                <div className="flex justify-between mt-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <span
                      key={n}
                      className={`text-xs ${preferences.researchInterest === n ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              {/* Get Recommendation Button */}
              <button
                onClick={() => setShowRecommendation(true)}
                className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Get My Recommendation
              </button>
            </div>

            {/* Recommendation Result */}
            {showRecommendation && (
              <div className="mt-6 p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200">
                <div className="text-center mb-4">
                  <h4 className="text-lg font-medium text-indigo-800">Your Recommended Curriculum</h4>
                </div>

                <div className={`${CURRICULUM_COLORS[calculateRecommendation.recommended].bg} rounded-xl p-6 mb-4`}>
                  <div className="flex items-center justify-center gap-3 mb-3">
                    <GraduationCap className={`w-8 h-8 ${CURRICULUM_COLORS[calculateRecommendation.recommended].text}`} />
                    <span className={`text-xl font-medium ${CURRICULUM_COLORS[calculateRecommendation.recommended].text}`}>
                      {calculateRecommendation.recommended}
                    </span>
                  </div>
                  <p className="text-center text-gray-600 text-sm">
                    Based on your preferences: {calculateRecommendation.reasoning}
                  </p>
                </div>

                {/* Score Breakdown */}
                <div className="bg-white rounded-lg p-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-3">Match Score Breakdown</h5>
                  <div className="space-y-2">
                    {(Object.entries(calculateRecommendation.scores) as [CurriculumType, number][])
                      .sort((a, b) => b[1] - a[1])
                      .map(([curriculum, score]) => {
                        const colors = CURRICULUM_COLORS[curriculum];
                        const percentage = (score / calculateRecommendation.maxScore) * 100;
                        return (
                          <div key={curriculum} className="flex items-center gap-3">
                            <span className={`w-11 text-sm font-medium ${colors.text}`}>{curriculum}</span>
                            <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full transition-all duration-500`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="w-8 text-sm text-gray-500 text-right">{score}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {onCurriculumSelect && (
                  <button
                    onClick={() => onCurriculumSelect(calculateRecommendation.recommended)}
                    className={`mt-4 w-full py-3 px-4 rounded-lg bg-gradient-to-r ${CURRICULUM_COLORS[calculateRecommendation.recommended].gradient} text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
                  >
                    Choose {calculateRecommendation.recommended}
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* NCEA 2027 Tab */}
        {activeTab === 'ncea2027' && (
          <div className="space-y-4">
            {/* Alert Banner */}
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-800">{NCEA_2027_CHANGES.title}</h3>
                <p className="text-sm text-amber-700 mt-1">{NCEA_2027_CHANGES.description}</p>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-blue-50 rounded-xl p-5">
              <h3 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Implementation Timeline
              </h3>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-200" />
                <div className="space-y-4">
                  {NCEA_2027_CHANGES.timeline.map((item, idx) => (
                    <div key={item.year} className="flex items-start gap-4 relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        idx === 0 ? 'bg-green-500 text-white' :
                        idx === NCEA_2027_CHANGES.timeline.length - 1 ? 'bg-blue-600 text-white' :
                        'bg-blue-200 text-blue-800'
                      }`}>
                        {item.year.slice(2)}
                      </div>
                      <div className="flex-1 bg-white rounded-lg p-3 shadow-sm">
                        <span className="font-semibold text-blue-800">{item.year}</span>
                        <p className="text-sm text-gray-600 mt-1">{item.change}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Key Changes */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Key Changes
              </h3>
              <ul className="space-y-3">
                {NCEA_2027_CHANGES.keyChanges.map((change, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium text-indigo-600">{idx + 1}</span>
                    </div>
                    <span className="text-gray-700">{change}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What This Means */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-xl p-5">
                <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Benefits
                </h4>
                <ul className="space-y-2 text-sm text-green-700">
                  <li>+ More meaningful, in-depth assessments</li>
                  <li>+ Less focus on credit-chasing</li>
                  <li>+ Better preparation for tertiary study</li>
                  <li>+ Clearer literacy and numeracy standards</li>
                  <li>+ More aligned with modern learning</li>
                </ul>
              </div>

              <div className="bg-amber-50 rounded-xl p-5">
                <h4 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Considerations
                </h4>
                <ul className="space-y-2 text-sm text-amber-700">
                  <li>! New standards may take time to settle</li>
                  <li>! Teachers adapting to new requirements</li>
                  <li>! Resources still being developed</li>
                  <li>! Some uncertainty during transition</li>
                  <li>! Check school's implementation status</li>
                </ul>
              </div>
            </div>

            {/* Advice */}
            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-5">
              <h4 className="font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Our Advice
              </h4>
              <p className="text-indigo-700 text-sm leading-relaxed">
                If you're starting Year 11 in 2024 or later, you'll experience the new NCEA standards.
                This is generally positive - the new system focuses on deeper learning rather than accumulating credits.
                However, if you value stability and proven systems, IB or Cambridge offer established,
                internationally recognized qualifications that aren't undergoing major changes.
              </p>
              <p className="text-indigo-700 text-sm leading-relaxed mt-3">
                <strong>For students starting in 2024-2025:</strong> You'll be among the first cohorts with new standards.
                Stay informed about changes, communicate with your school, and focus on understanding concepts deeply
                rather than just meeting minimum requirements.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurriculumComparison;

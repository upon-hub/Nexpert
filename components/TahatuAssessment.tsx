import React, { useState, useEffect } from 'react';
import {
  TAHATU_QUESTIONS,
  VOCATIONAL_PATHWAYS,
  calculateTahatuScores,
  interpretTahatuResults,
  getRecommendedSubjects,
  getPathwayOutlook,
  type TahatuAssessmentResult,
  type VocationalPathway,
} from '../data/assessments/tahatu-framework';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Sparkles,
  Target,
  TrendingUp,
  BookOpen,
  Briefcase,
  GraduationCap,
  DollarSign,
  Award,
  ChevronDown,
  ChevronUp,
  Leaf,
  HardHat,
  Cpu,
  Users,
  Heart,
  Palette,
  Info,
  BarChart3,
} from 'lucide-react';

interface TahatuAssessmentProps {
  onComplete: (results: TahatuAssessmentResult) => void;
  onBack: () => void;
}

const PATHWAY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'construction-infrastructure': HardHat,
  'manufacturing-technology': Cpu,
  'primary-industries': Leaf,
  'services-industries': Users,
  'social-community': Heart,
  'creative-industries': Palette,
};

const TahatuAssessment: React.FC<TahatuAssessmentProps> = ({ onComplete, onBack }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isAnimating, setIsAnimating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<TahatuAssessmentResult | null>(null);
  const [expandedPathway, setExpandedPathway] = useState<string | null>(null);

  const handleAnswer = (value: number) => {
    const questionId = TAHATU_QUESTIONS[currentQuestion].id;
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleNext = () => {
    if (currentQuestion < TAHATU_QUESTIONS.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
        setIsAnimating(false);
      }, 300);
    } else {
      // Calculate results
      const scores = calculateTahatuScores(answers);
      const interpretedResults = interpretTahatuResults(scores);
      setResults(interpretedResults);
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuestion(currentQuestion - 1);
        setIsAnimating(false);
      }, 300);
    } else {
      onBack();
    }
  };

  const handleComplete = () => {
    if (results) {
      onComplete(results);
    }
  };

  const progress = ((currentQuestion + 1) / TAHATU_QUESTIONS.length) * 100;
  const currentQ = TAHATU_QUESTIONS[currentQuestion];
  const currentAnswer = answers[currentQ.id];

  // Show results view
  if (showResults && results) {
    return (
      <TahatuResultsView
        results={results}
        onComplete={handleComplete}
        onRetake={() => {
          setShowResults(false);
          setCurrentQuestion(0);
          setAnswers({});
          setResults(null);
        }}
        expandedPathway={expandedPathway}
        setExpandedPathway={setExpandedPathway}
      />
    );
  }

  const answerOptions = [
    { value: 1, label: 'Strongly Disagree', color: 'red' },
    { value: 2, label: 'Disagree', color: 'orange' },
    { value: 3, label: 'Neutral', color: 'gray' },
    { value: 4, label: 'Agree', color: 'emerald' },
    { value: 5, label: 'Strongly Agree', color: 'green' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-medium text-gray-900">Tahatu Career Assessment</h2>
              <p className="text-sm text-gray-500">Discover your ideal NZ career pathway</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-sm font-semibold text-emerald-600">
              Question {currentQuestion + 1} of {TAHATU_QUESTIONS.length}
            </span>
            <p className="text-xs text-gray-400 capitalize">{currentQ.category}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div
        className={`bg-white rounded-xl p-5 md:p-5 border border-gray-100 shadow-sm transition-all duration-300 ${
          isAnimating ? 'opacity-0 transform translate-x-8' : 'opacity-100 transform translate-x-0'
        }`}
      >
        <div className="mb-4">
          <h3 className="text-xl md:text-lg font-medium text-gray-900 mb-2">{currentQ.text}</h3>
          {currentQ.textMaori && (
            <p className="text-sm text-emerald-600 italic">{currentQ.textMaori}</p>
          )}
        </div>

        {/* Answer options */}
        <div className="space-y-3">
          {answerOptions.map((option, index) => (
            <button
              key={option.value}
              onClick={() => handleAnswer(option.value)}
              className={`w-full p-4 md:p-5 rounded-xl border-2 transition-all text-left group ${
                currentAnswer === option.value
                  ? 'border-emerald-500 bg-emerald-50 shadow-md scale-[1.02]'
                  : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                      currentAnswer === option.value
                        ? 'bg-emerald-500 text-white'
                        : 'bg-gray-100 text-gray-500 group-hover:bg-emerald-100 group-hover:text-emerald-600'
                    }`}
                  >
                    {option.value}
                  </div>
                  <span className={`text-lg font-medium ${
                    currentAnswer === option.value ? 'text-emerald-700' : 'text-gray-700'
                  }`}>
                    {option.label}
                  </span>
                </div>
                {currentAnswer === option.value && (
                  <CheckCircle className="w-6 h-6 text-emerald-500 animate-scale-in" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          {currentQuestion === 0 ? 'Back' : 'Previous'}
        </button>
        <button
          onClick={handleNext}
          disabled={!currentAnswer}
          className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold shadow-sm hover:shadow-sm hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center gap-2"
        >
          {currentQuestion === TAHATU_QUESTIONS.length - 1 ? 'See Results' : 'Next'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Styles */}
      <style>{`
        @keyframes scale-in {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

// Results View Component
interface TahatuResultsViewProps {
  results: TahatuAssessmentResult;
  onComplete: () => void;
  onRetake: () => void;
  expandedPathway: string | null;
  setExpandedPathway: (id: string | null) => void;
}

function TahatuResultsView({
  results,
  onComplete,
  onRetake,
  expandedPathway,
  setExpandedPathway,
}: TahatuResultsViewProps) {
  const [activeTab, setActiveTab] = useState<'pathways' | 'careers' | 'education'>('pathways');

  const topPathwayIds = results.topPathways.map((p) => p.id);
  const recommendedSubjects = getRecommendedSubjects(topPathwayIds);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Results Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mb-4 animate-bounce-in">
          <Award className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-xl font-medium text-gray-900 mb-2">Your Tahatu Results</h2>
        <p className="text-gray-600">Based on your responses, here are your best-matched career pathways</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex justify-center gap-2 p-1 bg-gray-100 rounded-xl">
        {[
          { id: 'pathways', label: 'Pathways', icon: Target },
          { id: 'careers', label: 'Careers', icon: Briefcase },
          { id: 'education', label: 'Education', icon: GraduationCap },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-emerald-600 shadow-md'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'pathways' && (
        <div className="space-y-4">
          {/* Top 3 Pathways */}
          {results.topPathways.map((pathway, index) => {
            const Icon = PATHWAY_ICONS[pathway.id] || Target;
            const outlook = getPathwayOutlook(pathway.id);
            const isExpanded = expandedPathway === pathway.id;
            const score = results.pathwayScores[pathway.id];

            return (
              <div
                key={pathway.id}
                className={`bg-white rounded-2xl border transition-all duration-300 ${
                  index === 0
                    ? 'border-emerald-200 shadow-sm ring-2 ring-emerald-100'
                    : 'border-gray-200'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <button
                  onClick={() => setExpandedPathway(isExpanded ? null : pathway.id)}
                  className="w-full p-6 text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: pathway.color + '20' }}
                      >
                        <Icon className="w-7 h-7" style={{ color: pathway.color }} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          {index === 0 && (
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                              Best Match
                            </span>
                          )}
                          <span className="text-sm text-gray-500">#{index + 1}</span>
                        </div>
                        <h3 className="text-xl font-medium text-gray-900">{pathway.name}</h3>
                        <p className="text-sm text-gray-500">{pathway.maoriName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-lg font-medium" style={{ color: pathway.color }}>
                          {score}%
                        </div>
                        <p className="text-xs text-gray-500">Match Score</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-gray-100 pt-4 space-y-4 animate-slide-down">
                    <p className="text-gray-600">{pathway.description}</p>

                    {/* Key Skills */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Key Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {pathway.keySkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Industries */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Industries</h4>
                      <div className="flex flex-wrap gap-2">
                        {pathway.industries.map((industry) => (
                          <span
                            key={industry}
                            className="px-3 py-1 text-sm rounded-full"
                            style={{
                              backgroundColor: pathway.color + '15',
                              color: pathway.color,
                            }}
                          >
                            {industry}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Labor Market Outlook */}
                    {outlook && (
                      <div className="bg-gray-50 rounded-xl p-4">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                          NZ Labor Market Outlook
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-gray-500">Current Demand</p>
                            <p className="font-semibold text-gray-900 capitalize">
                              {outlook.currentDemand.replace('-', ' ')}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Growth to 2034</p>
                            <p className="font-semibold text-emerald-600">+{outlook.growthForecast2034}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Avg Salary 2024</p>
                            <p className="font-semibold text-gray-900">
                              ${outlook.averageSalary2024.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Projected 2034</p>
                            <p className="font-semibold text-emerald-600">
                              ${outlook.projectedSalary2034.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* All Pathway Scores */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-gray-500" />
              All Pathway Scores
            </h4>
            <div className="space-y-3">
              {VOCATIONAL_PATHWAYS.map((pathway) => {
                const score = results.pathwayScores[pathway.id] || 0;
                const Icon = PATHWAY_ICONS[pathway.id] || Target;
                return (
                  <div key={pathway.id} className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: pathway.color + '20' }}
                    >
                      <Icon className="w-4 h-4" style={{ color: pathway.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700">{pathway.name}</span>
                        <span className="text-gray-500">{score}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${score}%`,
                            backgroundColor: pathway.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'careers' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-700">
              These career recommendations are based on your top pathways and current NZ labor market demand.
            </p>
          </div>

          {results.careerRecommendations.map((career, index) => {
            const pathway = VOCATIONAL_PATHWAYS.find((p) => p.id === career.pathway);
            return (
              <div
                key={`${career.title}-${index}`}
                className="bg-white rounded-xl border border-gray-200 p-5"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">{career.title}</h4>
                    {career.maoriTitle && (
                      <p className="text-sm text-emerald-600">{career.maoriTitle}</p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      career.demandLevel === 'critical'
                        ? 'bg-red-100 text-red-700'
                        : career.demandLevel === 'high'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {career.demandLevel} demand
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-4">{career.description}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Salary Range</p>
                    <p className="font-semibold text-gray-900">
                      ${career.salaryRange.min.toLocaleString()} - ${career.salaryRange.max.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">NZQA Level</p>
                    <p className="font-semibold text-gray-900">Level {career.nzqaLevel}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Education</p>
                    <p className="font-semibold text-gray-900 capitalize">{career.educationLevel}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Pathway</p>
                    <p className="font-semibold" style={{ color: pathway?.color }}>
                      {pathway?.name}
                    </p>
                  </div>
                </div>

                {career.registrationRequired && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Registration Required:</span> {career.registrationRequired}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'education' && (
        <div className="space-y-4">
          {/* Recommended NCEA Subjects */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              Recommended NCEA Subjects
            </h4>
            <div className="space-y-3">
              {recommendedSubjects.slice(0, 8).map((subject) => (
                <div key={subject.subject} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="font-medium text-gray-900">{subject.subject}</span>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      subject.importance === 'essential'
                        ? 'bg-emerald-100 text-emerald-700'
                        : subject.importance === 'recommended'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {subject.importance}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Education Pathways */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-600" />
              Education Pathways
            </h4>
            <div className="space-y-4">
              {results.educationRecommendations.map((edu, index) => (
                <div key={edu.level} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-semibold text-gray-900 capitalize">{edu.level}</h5>
                    <span className="text-sm text-gray-500">{edu.duration}</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-500">Qualifications: </span>
                      <span className="text-gray-700">{edu.qualifications.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Providers: </span>
                      <span className="text-gray-700">{edu.providers.join(', ')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strength Areas */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-emerald-50 rounded-xl p-5">
              <h4 className="font-semibold text-emerald-900 mb-3">Your Strengths</h4>
              <ul className="space-y-2">
                {results.strengthAreas.map((strength) => (
                  <li key={strength} className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle className="w-4 h-4" />
                    {strength}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-amber-50 rounded-xl p-5">
              <h4 className="font-semibold text-amber-900 mb-3">Areas to Develop</h4>
              <ul className="space-y-2">
                {results.developmentAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2 text-amber-700">
                    <TrendingUp className="w-4 h-4" />
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <button
          onClick={onRetake}
          className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-all"
        >
          Retake Assessment
        </button>
        <button
          onClick={onComplete}
          className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold shadow-sm hover:shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
        >
          Save Results & Continue
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Styles */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        @keyframes bounce-in {
          0% { transform: scale(0); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out;
        }
        @keyframes slide-down {
          from { opacity: 0; max-height: 0; }
          to { opacity: 1; max-height: 500px; }
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default TahatuAssessment;

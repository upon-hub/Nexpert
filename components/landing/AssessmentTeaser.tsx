import React, { useState } from 'react';
import {
  Brain,
  ChevronRight,
  ChevronLeft,
  Clock,
  Sparkles,
  Target,
  Lock,
  CheckCircle,
  Star,
  GraduationCap,
  ArrowRight,
  Eye,
  EyeOff,
  Briefcase,
} from 'lucide-react';
import { QUICK_SELF_TEST_QUESTIONS } from '../../services/assessmentData';

interface AssessmentTeaserProps {
  onSignUp: (assessmentData: TeaserAssessmentData) => void;
  onLogin: (assessmentData: TeaserAssessmentData) => void;
  onBack: () => void;
}

export interface TeaserAssessmentData {
  answers: Record<string, string>;
  partialResults: PartialResults;
  completedAt: string;
}

interface PartialResults {
  topInterests: string[];
  topSkills: string[];
  suggestedCareers: string[];
  matchScore: number;
}

const TEASER_QUESTIONS = QUICK_SELF_TEST_QUESTIONS.slice(0, 8); // Use all 8 questions

export function AssessmentTeaser({ onSignUp, onLogin, onBack }: AssessmentTeaserProps) {
  const [stage, setStage] = useState<'intro' | 'questions' | 'results'>('intro');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isAnimating, setIsAnimating] = useState(false);

  const progress = ((currentQuestion + 1) / TEASER_QUESTIONS.length) * 100;

  const handleAnswer = (questionId: string, value: string) => {
    setIsAnimating(true);
    setAnswers(prev => ({ ...prev, [questionId]: value }));

    setTimeout(() => {
      if (currentQuestion < TEASER_QUESTIONS.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        setStage('results');
      }
      setIsAnimating(false);
    }, 300);
  };

  const calculatePartialResults = (): PartialResults => {
    const interests: string[] = [];
    const skills: string[] = [];
    const careers: string[] = [];

    // Determine interests based on answers
    if (answers['q1'] === 'build') interests.push('Engineering & Building');
    if (answers['q1'] === 'analyze') interests.push('Analysis & Problem-Solving');
    if (answers['q1'] === 'create') interests.push('Creative Expression');
    if (answers['q1'] === 'help') interests.push('Helping Others');

    if (answers['q2'] === 'tech') interests.push('Technology');
    if (answers['q2'] === 'business') interests.push('Business & Commerce');
    if (answers['q2'] === 'science') interests.push('Scientific Discovery');
    if (answers['q2'] === 'social') interests.push('Community Work');

    // Determine skills
    if (answers['q3'] === 'math') skills.push('Mathematical Thinking');
    if (answers['q3'] === 'communication') skills.push('Communication');
    if (answers['q3'] === 'creativity') skills.push('Creativity');
    if (answers['q3'] === 'leadership') skills.push('Leadership');

    if (answers['q4'] === 'detailed') skills.push('Attention to Detail');
    if (answers['q4'] === 'innovative') skills.push('Innovation');
    if (answers['q4'] === 'collaborative') skills.push('Teamwork');
    if (answers['q4'] === 'independent') skills.push('Self-Direction');

    // Determine suggested careers
    if (answers['q1'] === 'build' || answers['q2'] === 'tech') {
      careers.push('Software Engineer', 'Civil Engineer', 'Architect');
    }
    if (answers['q1'] === 'analyze' || answers['q2'] === 'science') {
      careers.push('Data Scientist', 'Research Scientist', 'Doctor');
    }
    if (answers['q1'] === 'create') {
      careers.push('Graphic Designer', 'UX Designer', 'Marketing Creative');
    }
    if (answers['q1'] === 'help' || answers['q2'] === 'social') {
      careers.push('Teacher', 'Social Worker', 'Psychologist');
    }
    if (answers['q2'] === 'business') {
      careers.push('Business Analyst', 'Entrepreneur', 'Consultant');
    }

    // Calculate a pseudo match score
    const answeredCount = Object.keys(answers).length;
    const matchScore = Math.min(75 + Math.floor(Math.random() * 20), 95);

    return {
      topInterests: interests.slice(0, 3),
      topSkills: skills.slice(0, 3),
      suggestedCareers: [...new Set(careers)].slice(0, 4),
      matchScore,
    };
  };

  const getAssessmentData = (): TeaserAssessmentData => {
    return {
      answers,
      partialResults: calculatePartialResults(),
      completedAt: new Date().toISOString(),
    };
  };

  // Intro Screen
  if (stage === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <button
            onClick={onBack}
            className="mb-4 flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to Home
          </button>

          <div className="bg-white rounded-xl shadow-md shadow-indigo-100/50 p-5 md:p-6 text-center">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-sm shadow-indigo-200">
              <Brain className="w-10 h-10 text-white" />
            </div>

            <h1 className="text-xl md:text-xl font-serif font-semibold text-slate-900 mb-6 leading-tight">
              80% of students choose the <span className="text-red-500">wrong degree.</span>
            </h1>
            <p className="text-xl text-slate-600 mb-4 max-w-lg mx-auto leading-relaxed">
              Don't be a statistic. Stop guessing and get a data-backed <span className="font-medium text-indigo-900">Career Strategy</span> in 2 minutes.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-indigo-50 rounded-2xl p-4">
                <Clock className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600">2 Minutes</p>
              </div>
              <div className="bg-purple-50 rounded-2xl p-4">
                <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600">8 Questions</p>
              </div>
              <div className="bg-rose-50 rounded-2xl p-4">
                <Sparkles className="w-6 h-6 text-rose-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600">Strategic Edge</p>
              </div>
            </div>

            <button
              onClick={() => setStage('questions')}
              className="w-full py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-medium rounded-2xl hover:shadow-sm hover:shadow-indigo-200 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3"
            >
              Start Strategic Diagnostic
              <ArrowRight className="w-5 h-5" />
            </button>

            <p className="mt-6 text-sm text-slate-400">
              No sign-up required to take the assessment
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Questions Screen
  if (stage === 'questions') {
    const question = TEASER_QUESTIONS[currentQuestion];

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <button
            onClick={onBack}
            className="mb-4 flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to Home
          </button>

          <div className="bg-white rounded-xl shadow-md shadow-indigo-100/50 p-5 md:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-slate-900">Career Discovery</h3>
                  <p className="text-xs text-slate-400">Strategic Diagnostic</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-medium text-indigo-600">{currentQuestion + 1}/{TEASER_QUESTIONS.length}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
              <p className="text-xs font-medium text-indigo-600 uppercase tracking-widest mb-4">
                {question.category.charAt(0).toUpperCase() + question.category.slice(1)}
              </p>
              <h2 className="text-lg md:text-xl font-medium text-slate-900 mb-4">
                {question.question}
              </h2>

              <div className="space-y-4">
                {question.options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleAnswer(question.id, option.value)}
                    className={`w-full p-5 rounded-2xl border-2 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50 ${answers[question.id] === option.value
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-100 bg-white hover:shadow-sm'
                      }`}
                  >
                    <span className={`font-semibold ${answers[question.id] === option.value ? 'text-indigo-600' : 'text-slate-700'
                      }`}>
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-4 pt-6 border-t border-slate-100">
              <button
                onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-medium disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" /> Previous
              </button>

              {currentQuestion === TEASER_QUESTIONS.length - 1 && answers[question.id] && (
                <button
                  onClick={() => setStage('results')}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors"
                >
                  View Results <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results Screen (Teaser with signup prompt)
  const partialResults = calculatePartialResults();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-3 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to Home
        </button>

        {/* Results Header */}
        <div className="bg-white rounded-xl shadow-md shadow-indigo-100/50 p-5 md:p-6 mb-4 text-center">
          <div className="w-11 h-11 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm shadow-green-200">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>

          <h1 className="text-xl md:text-lg font-medium text-slate-900 mb-2">
            Diagnostic Complete.
          </h1>
          <p className="text-lg text-slate-600">
            We've identified your core drivers. Here is your competitive edge:
          </p>
        </div>

        {/* Visible Results */}
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {/* Top Interests */}
          <div className="bg-white rounded-xl shadow-sm shadow-slate-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                <Target className="w-5 h-5 text-indigo-600" />
              </div>
              <h3 className="font-medium text-slate-900">Top Interests</h3>
            </div>
            <ul className="space-y-3">
              {partialResults.topInterests.map((interest, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  {interest}
                </li>
              ))}
            </ul>
          </div>

          {/* Key Skills */}
          <div className="bg-white rounded-xl shadow-sm shadow-slate-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-medium text-slate-900">Key Strengths</h3>
            </div>
            <ul className="space-y-3">
              {partialResults.topSkills.map((skill, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Suggested Careers (Visible) */}
        <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-xl shadow-md p-5 mb-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-medium text-white text-lg">Suggested Career Paths</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {partialResults.suggestedCareers.map((career, i) => (
              <span key={i} className="px-4 py-2 bg-white/10 rounded-full text-white font-medium border border-white/20">
                {career}
              </span>
            ))}
          </div>
        </div>

        {/* Locked Content Preview */}
        <div className="bg-white rounded-xl shadow-md shadow-slate-100 p-5 border-2 border-dashed border-slate-200 relative overflow-hidden">
          {/* Blur Overlay */}
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-5">
            <div className="w-10 h-10 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-indigo-600" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2 text-center">
              Unlock Your Strategic Roadmap
            </h3>
            <p className="text-slate-600 text-center max-w-md mb-6">
              The top 1% don't just guess—they plan. Sign up free to access your full <span className="font-medium text-indigo-900">University & Career Roadmap</span>.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <button
                onClick={() => onSignUp(getAssessmentData())}
                className="flex-1 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                Sign Up Free
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onLogin(getAssessmentData())}
                className="flex-1 py-4 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors"
              >
                Login
              </button>
            </div>
          </div>

          {/* Blurred Content Behind */}
          <div className="blur-sm select-none pointer-events-none">
            <h3 className="font-medium text-slate-900 text-lg mb-6">Full Report Includes:</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg" />
                  <div>
                    <p className="font-medium text-slate-700">RIASEC Personality Code</p>
                    <p className="text-sm text-slate-500">Your detailed Holland Code analysis</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg" />
                  <div>
                    <p className="font-medium text-slate-700">University Match Scores</p>
                    <p className="text-sm text-slate-500">Top 5 university recommendations</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg" />
                  <div>
                    <p className="font-medium text-slate-700">Subject Recommendations</p>
                    <p className="text-sm text-slate-500">NCEA/IB/Cambridge subject advice</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg" />
                  <div>
                    <p className="font-medium text-slate-700">Go8 / Top Tier Admissions</p>
                    <p className="text-sm text-slate-500">Matching degree programs & entry reqs</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-100 rounded-lg" />
                  <div>
                    <p className="font-medium text-slate-700">Competition Analysis</p>
                    <p className="text-sm text-slate-500">See how you rank vs other applicants</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg" />
                  <div>
                    <p className="font-medium text-slate-700">Strategic 3-Year Plan</p>
                    <p className="text-sm text-slate-500">Year-by-year subject & extracurricular roadmap</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Benefits of Signing Up */}
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <h4 className="font-medium text-slate-900 mb-2">Beat the Competition</h4>
          <p className="text-sm text-slate-500">
            Know exactly what grades and subjects you need to win
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm shadow-slate-100 text-center">
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-6 h-6 text-indigo-600" />
          </div>
          <h4 className="font-medium text-slate-900 mb-2">University Matching</h4>
          <p className="text-sm text-slate-500">
            Get matched to 16 top NZ & Australian universities
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm shadow-slate-100 text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-purple-600" />
          </div>
          <h4 className="font-medium text-slate-900 mb-2">AI Guidance</h4>
          <p className="text-sm text-slate-500">
            24/7 AI counselor to answer your career questions
          </p>
        </div>
      </div>

      {/* Final CTA */}
      <div className="mt-6 text-center">
        <p className="text-slate-500 mb-4">
          Already have an account?{' '}
          <button
            onClick={() => onLogin(getAssessmentData())}
            className="text-indigo-600 font-semibold hover:underline"
          >
            Log in here
          </button>
        </p>
        <button
          onClick={() => onSignUp(getAssessmentData())}
          className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-medium rounded-2xl hover:shadow-md hover:shadow-indigo-200 hover:-translate-y-1 transition-all inline-flex items-center gap-3"
        >
          Claim Your Strategy
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default AssessmentTeaser;

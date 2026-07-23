import React, { useState } from 'react';
import { CheckCircle, ChevronRight, ChevronLeft, Sparkles, Clock, Target, Brain } from 'lucide-react';
import { QuickSelfTestResults } from '../types';
import { QUICK_SELF_TEST_QUESTIONS } from '../services/assessmentData';

interface QuickSelfTestProps {
  onComplete: (results: QuickSelfTestResults) => void;
  onSkip: () => void;
  userId: string;
}

const QuickSelfTest: React.FC<QuickSelfTestProps> = ({ onComplete, onSkip, userId }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const questions = QUICK_SELF_TEST_QUESTIONS;
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));

    // Auto-advance to next question
    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(prev => prev + 1);
      }, 300);
    } else {
      // All questions answered, show results
      setTimeout(() => {
        setShowResults(true);
      }, 300);
    }
  };

  const processResults = (): QuickSelfTestResults => {
    const categoryScores: Record<string, number> = {
      interests: 0,
      skills: 0,
      values: 0,
      personality: 0
    };

    const responses = questions.map(q => {
      const selectedValue = answers[q.id];
      const selectedOption = q.options.find(o => o.value === selectedValue);
      const score = selectedOption?.score || 0;
      categoryScores[q.category] += score;
      return {
        questionId: q.id,
        selectedValue: selectedValue || '',
        score
      };
    });

    // Determine top traits based on answers
    const topInterests = determineTopInterests(answers);
    const topSkills = determineTopSkills(answers);
    const topValues = determineTopValues(answers);
    const personalityTraits = determinePersonalityTraits(answers);
    const suggestedCareerPaths = determineSuggestedCareers(answers);

    return {
      userId,
      responses,
      summary: {
        topInterests,
        topSkills,
        topValues,
        personalityTraits
      },
      suggestedCareerPaths,
      completedAt: new Date().toISOString()
    };
  };

  const determineTopInterests = (ans: Record<string, string>): string[] => {
    const interests: string[] = [];
    if (ans['q1'] === 'build') interests.push('Engineering & Construction');
    if (ans['q1'] === 'analyze') interests.push('Research & Analysis');
    if (ans['q1'] === 'create') interests.push('Creative Arts');
    if (ans['q1'] === 'help') interests.push('Social Services');
    if (ans['q2'] === 'tech') interests.push('Technology');
    if (ans['q2'] === 'business') interests.push('Business');
    if (ans['q2'] === 'science') interests.push('Science');
    if (ans['q2'] === 'social') interests.push('Community Work');
    return interests.slice(0, 3);
  };

  const determineTopSkills = (ans: Record<string, string>): string[] => {
    const skills: string[] = [];
    if (ans['q3'] === 'math') skills.push('Mathematical Thinking');
    if (ans['q3'] === 'communication') skills.push('Communication');
    if (ans['q3'] === 'creativity') skills.push('Creative Expression');
    if (ans['q3'] === 'leadership') skills.push('Leadership');
    if (ans['q4'] === 'detailed') skills.push('Attention to Detail');
    if (ans['q4'] === 'innovative') skills.push('Innovation');
    if (ans['q4'] === 'collaborative') skills.push('Teamwork');
    if (ans['q4'] === 'independent') skills.push('Self-Direction');
    return skills.slice(0, 3);
  };

  const determineTopValues = (ans: Record<string, string>): string[] => {
    const values: string[] = [];
    if (ans['q5'] === 'money') values.push('Financial Success');
    if (ans['q5'] === 'impact') values.push('Making a Difference');
    if (ans['q5'] === 'creativity') values.push('Creative Freedom');
    if (ans['q5'] === 'growth') values.push('Personal Growth');
    if (ans['q6'] === 'structured') values.push('Stability');
    if (ans['q6'] === 'dynamic') values.push('Challenge');
    if (ans['q6'] === 'flexible') values.push('Autonomy');
    if (ans['q6'] === 'collaborative') values.push('Connection');
    return values.slice(0, 3);
  };

  const determinePersonalityTraits = (ans: Record<string, string>): string[] => {
    const traits: string[] = [];
    if (ans['q7'] === 'outdoor') traits.push('Active');
    if (ans['q7'] === 'reading') traits.push('Curious');
    if (ans['q7'] === 'social') traits.push('Sociable');
    if (ans['q7'] === 'creative') traits.push('Creative');
    if (ans['q8'] === 'analyze') traits.push('Analytical');
    if (ans['q8'] === 'collaborate') traits.push('Collaborative');
    if (ans['q8'] === 'intuition') traits.push('Intuitive');
    if (ans['q8'] === 'research') traits.push('Methodical');
    return traits.slice(0, 3);
  };

  const determineSuggestedCareers = (ans: Record<string, string>): string[] => {
    const careers: string[] = [];

    // Based on interests
    if (ans['q1'] === 'build' || ans['q2'] === 'tech') {
      careers.push('Software Engineer', 'Civil Engineer', 'Architect');
    }
    if (ans['q1'] === 'analyze' || ans['q2'] === 'science') {
      careers.push('Data Scientist', 'Research Scientist', 'Doctor');
    }
    if (ans['q1'] === 'create') {
      careers.push('Graphic Designer', 'UX Designer', 'Marketing Creative');
    }
    if (ans['q1'] === 'help' || ans['q2'] === 'social') {
      careers.push('Teacher', 'Social Worker', 'Psychologist');
    }
    if (ans['q2'] === 'business') {
      careers.push('Business Analyst', 'Entrepreneur', 'Management Consultant');
    }

    // Based on skills
    if (ans['q3'] === 'math') {
      careers.push('Actuary', 'Financial Analyst', 'Economist');
    }
    if (ans['q3'] === 'leadership') {
      careers.push('Project Manager', 'Executive', 'Entrepreneur');
    }

    return [...new Set(careers)].slice(0, 5);
  };

  const handleComplete = () => {
    const results = processResults();
    onComplete(results);
  };

  if (showResults) {
    const results = processResults();

    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        <div className="text-center">
          <div className="w-11 h-11 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-xl font-serif font-medium text-indigo-950 mb-2">Assessment Complete!</h2>
          <p className="text-slate-500">Here's a quick snapshot of your profile</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 p-6 rounded-2xl">
            <h4 className="text-xs font-medium text-blue-600 uppercase tracking-widest mb-3">Top Interests</h4>
            <ul className="space-y-2">
              {results.summary.topInterests.map((interest, i) => (
                <li key={i} className="text-sm text-blue-900 font-medium flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-400" />
                  {interest}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-rose-50 p-6 rounded-2xl">
            <h4 className="text-xs font-medium text-rose-600 uppercase tracking-widest mb-3">Key Skills</h4>
            <ul className="space-y-2">
              {results.summary.topSkills.map((skill, i) => (
                <li key={i} className="text-sm text-rose-900 font-medium flex items-center gap-2">
                  <Brain className="w-4 h-4 text-rose-400" />
                  {skill}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50 p-6 rounded-2xl">
            <h4 className="text-xs font-medium text-amber-600 uppercase tracking-widest mb-3">Core Values</h4>
            <ul className="space-y-2">
              {results.summary.topValues.map((value, i) => (
                <li key={i} className="text-sm text-amber-900 font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {value}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-50 p-6 rounded-2xl">
            <h4 className="text-xs font-medium text-emerald-600 uppercase tracking-widest mb-3">Personality</h4>
            <ul className="space-y-2">
              {results.summary.personalityTraits.map((trait, i) => (
                <li key={i} className="text-sm text-emerald-900 font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  {trait}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-indigo-950 p-5 rounded-xl">
          <h4 className="text-white font-medium mb-4">Suggested Career Paths</h4>
          <div className="flex flex-wrap gap-3">
            {results.suggestedCareerPaths.map((career, i) => (
              <span key={i} className="px-4 py-2 bg-white/10 rounded-full text-sm text-indigo-200 font-medium">
                {career}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={handleComplete}
          className="w-full py-5 bg-indigo-600 text-white rounded-xl font-medium text-lg flex items-center justify-center gap-3 hover:brightness-110 transition-all shadow-sm"
        >
          Continue to Profile Setup <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-xl font-medium text-indigo-950">Quick Self Test</h3>
            <p className="text-xs text-slate-400 font-medium">2-minute career insights</p>
          </div>
        </div>
        <button
          onClick={onSkip}
          className="text-sm text-slate-400 hover:text-indigo-600 font-medium transition-colors"
        >
          Skip for now
        </button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-medium text-slate-400">
          <span>Question {currentQuestion + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="py-4 animate-in slide-in-from-right duration-300" key={question.id}>
        <p className="text-xs font-medium text-indigo-600 uppercase tracking-widest mb-4">
          {question.category.charAt(0).toUpperCase() + question.category.slice(1)}
        </p>
        <h2 className="text-lg font-serif font-medium text-indigo-950 mb-4">
          {question.question}
        </h2>

        <div className="space-y-4">
          {question.options.map((option) => (
            <button
              key={option.value}
              onClick={() => handleAnswer(question.id, option.value)}
              className={`w-full p-6 rounded-2xl border-2 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50 ${
                answers[question.id] === option.value
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-slate-100 bg-white'
              }`}
            >
              <span className={`font-medium ${
                answers[question.id] === option.value ? 'text-indigo-600' : 'text-slate-700'
              }`}>
                {option.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-medium disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" /> Previous
        </button>

        {answers[question.id] && currentQuestion === questions.length - 1 && (
          <button
            onClick={() => setShowResults(true)}
            className="px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium flex items-center gap-2 hover:brightness-110 transition-all"
          >
            View Results <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default QuickSelfTest;

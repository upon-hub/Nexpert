import React, { useState } from 'react';
import { RIASEC_QUESTIONS } from '../services/assessmentService';
import { ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

interface RIASECAssessmentProps {
  onComplete: (results: Record<number, number>) => void;
  onBack: () => void;
}

const RIASECAssessment: React.FC<RIASECAssessmentProps> = ({ onComplete, onBack }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const handleAnswer = (value: number) => {
    setAnswers({ ...answers, [RIASEC_QUESTIONS[currentQuestion].id]: value });
  };

  const handleNext = () => {
    if (currentQuestion < RIASEC_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      onComplete(answers);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    } else {
      onBack();
    }
  };

  const progress = ((currentQuestion + 1) / RIASEC_QUESTIONS.length) * 100;
  const currentQ = RIASEC_QUESTIONS[currentQuestion];
  const currentAnswer = answers[currentQ.id];

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-serif font-medium text-indigo-950">RIASEC Assessment</h2>
          <span className="text-sm font-medium text-slate-400">
            Question {currentQuestion + 1} of {RIASEC_QUESTIONS.length}
          </span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm">
        <h3 className="text-lg font-medium text-indigo-950 mb-4">{currentQ.text}</h3>
        
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(value => (
            <button
              key={value}
              onClick={() => handleAnswer(value)}
              className={`w-full p-6 rounded-2xl border-2 transition-all text-left ${
                currentAnswer === value
                  ? 'border-indigo-600 bg-indigo-50 shadow-sm'
                  : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-indigo-950">
                  {value === 1 && 'Strongly Disagree'}
                  {value === 2 && 'Disagree'}
                  {value === 3 && 'Neutral'}
                  {value === 4 && 'Agree'}
                  {value === 5 && 'Strongly Agree'}
                </span>
                {currentAnswer === value && (
                  <CheckCircle className="w-6 h-6 text-indigo-600" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          className="px-4 py-4 border border-slate-200 text-slate-600 rounded-2xl font-medium hover:bg-slate-50 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          {currentQuestion === 0 ? 'Back' : 'Previous'}
        </button>
        <button
          onClick={handleNext}
          disabled={!currentAnswer}
          className="px-4 py-4 bg-indigo-600 text-white rounded-2xl font-medium shadow-sm hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {currentQuestion === RIASEC_QUESTIONS.length - 1 ? 'Complete' : 'Next'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default RIASECAssessment;

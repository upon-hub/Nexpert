import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  GraduationCap,
  Target,
  Users,
  Brain,
  ChevronRight,
  ChevronLeft,
  Check,
  ArrowRight,
  BookOpen,
  Compass,
  Award,
  Star,
  Loader2,
  X,
} from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  onSkip?: () => void;
  initialStep?: number;
}

export interface OnboardingData {
  userType: 'student' | 'parent';
  studentName: string;
  schoolYear: number;
  curriculum: 'ncea' | 'ib' | 'cambridge';
  interests: string[];
  targetUniversities: string[];
  careerGoals: string[];
  completedAssessment: boolean;
}

const STEPS = [
  { id: 'welcome', title: 'Welcome', icon: Sparkles },
  { id: 'userType', title: 'About You', icon: Users },
  { id: 'profile', title: 'Profile', icon: GraduationCap },
  { id: 'curriculum', title: 'Curriculum', icon: BookOpen },
  { id: 'interests', title: 'Interests', icon: Compass },
  { id: 'goals', title: 'Goals', icon: Target },
  { id: 'assessment', title: 'Assessment', icon: Brain },
  { id: 'complete', title: 'Ready!', icon: Award },
];

const INTERESTS = [
  'Science & Research', 'Technology & Computing', 'Engineering', 'Mathematics',
  'Medicine & Health', 'Business & Finance', 'Law & Politics', 'Arts & Design',
  'Music & Performance', 'Languages & Literature', 'Psychology', 'Environmental Science',
  'Sports Science', 'Architecture', 'Education', 'Journalism & Media',
];

const UNIVERSITIES = [
  { name: 'University of Auckland', group: 'NZ8' },
  { name: 'University of Otago', group: 'NZ8' },
  { name: 'Victoria University of Wellington', group: 'NZ8' },
  { name: 'University of Canterbury', group: 'NZ8' },
  { name: 'University of Melbourne', group: 'Go8' },
  { name: 'Australian National University', group: 'Go8' },
  { name: 'University of Sydney', group: 'Go8' },
  { name: 'University of Queensland', group: 'Go8' },
];

const CAREER_GOALS = [
  'Doctor/Medical Professional', 'Engineer', 'Software Developer', 'Scientist/Researcher',
  'Business Leader/Entrepreneur', 'Lawyer', 'Teacher/Academic', 'Creative Professional',
  'Financial Analyst', 'Psychologist/Counselor', 'Architect', 'Journalist/Writer',
];

export function OnboardingFlow({ onComplete, onSkip, initialStep = 0 }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');
  const [showConfetti, setShowConfetti] = useState(false);

  const [formData, setFormData] = useState<OnboardingData>({
    userType: 'student',
    studentName: '',
    schoolYear: 11,
    curriculum: 'ncea',
    interests: [],
    targetUniversities: [],
    careerGoals: [],
    completedAssessment: false,
  });

  const updateFormData = (updates: Partial<OnboardingData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const animateToStep = useCallback((newStep: number) => {
    setSlideDirection(newStep > currentStep ? 'right' : 'left');
    setIsAnimating(true);

    setTimeout(() => {
      setCurrentStep(newStep);
      setIsAnimating(false);
    }, 300);
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      animateToStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      animateToStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setShowConfetti(true);
    setTimeout(() => {
      onComplete(formData);
    }, 2000);
  };

  const progressPercentage = ((currentStep + 1) / STEPS.length) * 100;

  // Confetti effect
  useEffect(() => {
    if (showConfetti) {
      const colors = ['#2f785a', '#c9a227', '#22c55e', '#f59e0b', '#ec4899'];
      const confettiCount = 50;

      for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = `${Math.random() * 2}s`;
        confetti.style.animationDuration = `${2 + Math.random() * 2}s`;
        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 4000);
      }
    }
  }, [showConfetti]);

  const renderStepContent = () => {
    const animationClass = isAnimating
      ? slideDirection === 'right'
        ? 'animate-slide-out-left'
        : 'animate-slide-out-right'
      : slideDirection === 'right'
        ? 'animate-slide-in-right'
        : 'animate-slide-in-left';

    switch (STEPS[currentStep].id) {
      case 'welcome':
        return (
          <div className={`text-center space-y-4 ${animationClass}`}>
            <div className="relative inline-block">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center animate-float">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center animate-pulse">
                <Star className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-lg font-medium text-gray-900">
                Welcome to Nexpert!
              </h1>
              <p className="text-xl text-gray-600 max-w-md mx-auto">
                Let's set up your personalized academic planning journey in just a few steps.
              </p>
            </div>

            <div className="flex justify-center gap-4 pt-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-full"
                  style={{ animationDelay: `${i * 200}ms` }}
                >
                  <div className={`w-2 h-2 rounded-full ${
                    i === 1 ? 'bg-indigo-500' : i === 2 ? 'bg-purple-500' : 'bg-green-500'
                  }`} />
                  <span className="text-sm text-gray-600">
                    {i === 1 ? 'Quick setup' : i === 2 ? 'Personalized' : 'AI-powered'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'userType':
        return (
          <div className={`space-y-4 ${animationClass}`}>
            <div className="text-center">
              <h2 className="text-xl font-medium text-gray-900 mb-3">
                How will you use Nexpert?
              </h2>
              <p className="text-gray-600">
                This helps us customize your experience
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <UserTypeCard
                type="student"
                title="I'm a Student"
                description="Planning my own academic journey and university pathway"
                icon={GraduationCap}
                selected={formData.userType === 'student'}
                onClick={() => updateFormData({ userType: 'student' })}
              />
              <UserTypeCard
                type="parent"
                title="I'm a Parent"
                description="Helping my child plan their academic future"
                icon={Users}
                selected={formData.userType === 'parent'}
                onClick={() => updateFormData({ userType: 'parent' })}
              />
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className={`space-y-4 ${animationClass}`}>
            <div className="text-center">
              <h2 className="text-xl font-medium text-gray-900 mb-3">
                {formData.userType === 'parent' ? "Tell us about your child" : "Tell us about yourself"}
              </h2>
              <p className="text-gray-600">
                We'll use this to personalize recommendations
              </p>
            </div>

            <div className="max-w-md mx-auto space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  {formData.userType === 'parent' ? "Child's name" : "Your name"}
                </label>
                <input
                  type="text"
                  value={formData.studentName}
                  onChange={(e) => updateFormData({ studentName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Enter name"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Current school year
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[9, 10, 11, 12, 13].map((year) => (
                    <button
                      key={year}
                      type="button"
                      onClick={() => updateFormData({ schoolYear: year })}
                      className={`py-3 rounded-xl font-semibold transition-all ${
                        formData.schoolYear === year
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200 scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Year {year}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'curriculum':
        return (
          <div className={`space-y-4 ${animationClass}`}>
            <div className="text-center">
              <h2 className="text-xl font-medium text-gray-900 mb-3">
                Which curriculum are you following?
              </h2>
              <p className="text-gray-600">
                We'll tailor requirements and recommendations
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                { id: 'ncea', name: 'NCEA', description: 'New Zealand national curriculum', color: 'indigo' },
                { id: 'ib', name: 'IB', description: 'International Baccalaureate', color: 'blue' },
                { id: 'cambridge', name: 'Cambridge', description: 'Cambridge International', color: 'purple' },
              ].map((curriculum, index) => (
                <button
                  key={curriculum.id}
                  type="button"
                  onClick={() => updateFormData({ curriculum: curriculum.id as 'ncea' | 'ib' | 'cambridge' })}
                  className={`p-6 rounded-2xl border-2 transition-all text-left group ${
                    formData.curriculum === curriculum.id
                      ? 'border-indigo-600 bg-indigo-50 shadow-sm shadow-indigo-100'
                      : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center transition-transform group-hover:scale-110 ${
                    formData.curriculum === curriculum.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-medium text-gray-900 mb-1">{curriculum.name}</h3>
                  <p className="text-sm text-gray-600">{curriculum.description}</p>
                </button>
              ))}
            </div>
          </div>
        );

      case 'interests':
        return (
          <div className={`space-y-4 ${animationClass}`}>
            <div className="text-center">
              <h2 className="text-xl font-medium text-gray-900 mb-3">
                What subjects interest you?
              </h2>
              <p className="text-gray-600">
                Select all that apply - we'll use these for recommendations
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
              {INTERESTS.map((interest, index) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => {
                    const updated = formData.interests.includes(interest)
                      ? formData.interests.filter((i) => i !== interest)
                      : [...formData.interests, interest];
                    updateFormData({ interests: updated });
                  }}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    formData.interests.includes(interest)
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  {interest}
                </button>
              ))}
            </div>

            <div className="text-center text-sm text-gray-500">
              {formData.interests.length} selected
            </div>
          </div>
        );

      case 'goals':
        return (
          <div className={`space-y-4 ${animationClass}`}>
            <div className="text-center">
              <h2 className="text-xl font-medium text-gray-900 mb-3">
                Where do you want to go?
              </h2>
              <p className="text-gray-600">
                Select your target universities (you can change this later)
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {UNIVERSITIES.map((uni, index) => (
                <button
                  key={uni.name}
                  type="button"
                  onClick={() => {
                    const updated = formData.targetUniversities.includes(uni.name)
                      ? formData.targetUniversities.filter((u) => u !== uni.name)
                      : [...formData.targetUniversities, uni.name];
                    updateFormData({ targetUniversities: updated });
                  }}
                  className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    formData.targetUniversities.includes(uni.name)
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-medium ${
                    uni.group === 'NZ8' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    {uni.group}
                  </div>
                  <div className="text-left flex-1">
                    <h4 className="font-semibold text-gray-900">{uni.name}</h4>
                  </div>
                  {formData.targetUniversities.includes(uni.name) && (
                    <Check className="w-5 h-5 text-indigo-600" />
                  )}
                </button>
              ))}
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500 mb-4">
                Or tell us about your career aspirations
              </p>
              <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
                {CAREER_GOALS.slice(0, 6).map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => {
                      const updated = formData.careerGoals.includes(goal)
                        ? formData.careerGoals.filter((g) => g !== goal)
                        : [...formData.careerGoals, goal];
                      updateFormData({ careerGoals: updated });
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      formData.careerGoals.includes(goal)
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'assessment':
        return (
          <div className={`space-y-4 ${animationClass}`}>
            <div className="text-center">
              <h2 className="text-xl font-medium text-gray-900 mb-3">
                Discover Your Perfect Path
              </h2>
              <p className="text-gray-600">
                Take a quick career assessment for personalized recommendations
              </p>
            </div>

            <div className="max-w-md mx-auto">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white text-center">
                <div className="w-11 h-11 mx-auto bg-white/20 rounded-2xl flex items-center justify-center mb-6 animate-float">
                  <Brain className="w-10 h-10" />
                </div>

                <h3 className="text-lg font-medium mb-3">RIASEC Assessment</h3>
                <p className="text-indigo-100 mb-6">
                  Based on Holland's Career Theory - takes about 5 minutes
                </p>

                <div className="flex items-center justify-center gap-4 mb-6">
                  {['Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'].map((type, i) => (
                    <div
                      key={type}
                      className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-medium"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      {type[0]}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => updateFormData({ completedAssessment: true })}
                  className="w-full py-4 bg-white text-indigo-600 font-medium rounded-xl hover:shadow-sm transition-all"
                >
                  Take Assessment Now
                </button>
              </div>

              <button
                onClick={handleNext}
                className="w-full mt-4 py-3 text-gray-500 hover:text-gray-700 font-medium"
              >
                Skip for now - I'll do this later
              </button>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className={`text-center space-y-4 ${animationClass}`}>
            <div className="success-checkmark mx-auto">
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            </div>

            <div className="space-y-4">
              <h1 className="text-lg font-medium text-gray-900">
                You're All Set!
              </h1>
              <p className="text-xl text-gray-600 max-w-md mx-auto">
                {formData.studentName ? `Welcome, ${formData.studentName}!` : 'Welcome!'} Your personalized academic planning dashboard is ready.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 max-w-md mx-auto">
              <h3 className="font-semibold text-gray-900 mb-4">Your Profile Summary</h3>
              <div className="space-y-3 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-600">Curriculum</span>
                  <span className="font-medium">{formData.curriculum.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Year Level</span>
                  <span className="font-medium">Year {formData.schoolYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Interests</span>
                  <span className="font-medium">{formData.interests.length} selected</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Target Universities</span>
                  <span className="font-medium">{formData.targetUniversities.length} selected</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleComplete}
              className="px-5 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-lg font-medium rounded-2xl hover:shadow-sm hover:shadow-indigo-200 hover:-translate-y-1 transition-all inline-flex items-center gap-3"
            >
              Go to Dashboard
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (STEPS[currentStep].id) {
      case 'profile':
        return formData.studentName.trim().length > 0;
      case 'interests':
        return formData.interests.length > 0;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-3 px-4">
      {/* Skip button */}
      {onSkip && currentStep > 0 && currentStep < STEPS.length - 1 && (
        <button
          onClick={onSkip}
          className="fixed top-6 right-6 p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">
              Step {currentStep + 1} of {STEPS.length}
            </span>
            <span className="text-sm font-medium text-indigo-600">
              {Math.round(progressPercentage)}% complete
            </span>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Step indicators */}
        <div className="hidden md:flex items-center justify-center mb-6">
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div
                  className={`step-indicator ${
                    index < currentStep
                      ? 'complete'
                      : index === currentStep
                        ? 'active'
                        : ''
                  }`}
                >
                  {index < currentStep ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className={`mt-2 text-xs font-medium ${
                  index <= currentStep ? 'text-indigo-600' : 'text-gray-400'
                }`}>
                  {step.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`step-line ${
                  index < currentStep
                    ? 'complete'
                    : index === currentStep
                      ? 'active'
                      : ''
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step content */}
        <div className="bg-white rounded-xl shadow-sm shadow-slate-200/50 p-5 md:p-6 min-h-[500px] flex flex-col">
          <div className="flex-1">
            {renderStepContent()}
          </div>

          {/* Navigation buttons */}
          {currentStep < STEPS.length - 1 && (
            <div className="flex justify-between mt-4 pt-6 border-t border-gray-100">
              {currentStep > 0 ? (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-sm hover:shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Continue
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Animation styles */}
      <style>{`
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideOutLeft {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(-30px);
          }
        }

        @keyframes slideOutRight {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(30px);
          }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes confetti-fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        .animate-slide-in-right {
          animation: slideInRight 0.4s ease-out forwards;
        }

        .animate-slide-in-left {
          animation: slideInLeft 0.4s ease-out forwards;
        }

        .animate-slide-out-left {
          animation: slideOutLeft 0.3s ease-in forwards;
        }

        .animate-slide-out-right {
          animation: slideOutRight 0.3s ease-in forwards;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .progress-bar {
          height: 8px;
          background-color: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #2f785a, #c9a227);
          border-radius: 4px;
          transition: width 0.5s ease-out;
        }

        .step-indicator {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #e5e7eb;
          color: #9ca3af;
          transition: all 0.3s ease;
        }

        .step-indicator.active {
          background-color: #eef2ff;
          color: #2f785a;
          border: 2px solid #2f785a;
        }

        .step-indicator.complete {
          background-color: #22c55e;
          color: white;
        }

        .step-line {
          width: 60px;
          height: 2px;
          background-color: #e5e7eb;
          margin: 0 8px;
        }

        .step-line.complete {
          background-color: #22c55e;
        }

        .step-line.active {
          background: linear-gradient(90deg, #22c55e 50%, #e5e7eb 50%);
        }

        .success-checkmark {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          animation: bounceIn 0.6s ease-out;
        }

        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            transform: scale(1.1);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .confetti {
          position: fixed;
          width: 10px;
          height: 10px;
          border-radius: 2px;
          z-index: 10000;
          animation: confetti-fall 3s linear forwards;
        }
      `}</style>
    </div>
  );
}

interface UserTypeCardProps {
  type: 'student' | 'parent';
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  selected: boolean;
  onClick: () => void;
}

function UserTypeCard({ type, title, description, icon: Icon, selected, onClick }: UserTypeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`p-5 rounded-2xl border-2 transition-all text-left group ${
        selected
          ? 'border-indigo-600 bg-indigo-50 shadow-sm shadow-indigo-100 scale-105'
          : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
      }`}
    >
      <div className={`w-10 h-10 rounded-2xl mb-6 flex items-center justify-center transition-transform group-hover:scale-110 ${
        selected
          ? 'bg-indigo-600 text-white'
          : 'bg-gray-100 text-gray-500'
      }`}>
        <Icon className="w-8 h-8" />
      </div>

      <h3 className="text-xl font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>

      {selected && (
        <div className="mt-4 flex items-center gap-2 text-indigo-600 font-medium">
          <Check className="w-5 h-5" />
          Selected
        </div>
      )}
    </button>
  );
}

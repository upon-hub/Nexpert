import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Target,
  Brain,
  BarChart3,
  MessageSquare,
  GraduationCap,
  Settings,
  Check,
  Lightbulb,
} from 'lucide-react';

interface TourStep {
  id: string;
  target: string; // CSS selector for the target element
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  position: 'top' | 'bottom' | 'left' | 'right';
  spotlight?: boolean;
}

interface GuidedTourProps {
  steps: TourStep[];
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

const DEFAULT_TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    target: '[data-tour="dashboard"]',
    title: 'Welcome to Your Dashboard',
    description: 'This is your personalized academic planning hub. Here you can track progress, view recommendations, and plan your journey.',
    icon: Sparkles,
    position: 'bottom',
    spotlight: false,
  },
  {
    id: 'profile',
    target: '[data-tour="profile"]',
    title: 'Your Profile',
    description: 'View and update your academic profile, including subjects, grades, and personal information.',
    icon: GraduationCap,
    position: 'right',
    spotlight: true,
  },
  {
    id: 'universities',
    target: '[data-tour="universities"]',
    title: 'University Matches',
    description: 'Explore universities that match your profile and see detailed entry requirements for each program.',
    icon: Target,
    position: 'bottom',
    spotlight: true,
  },
  {
    id: 'assessment',
    target: '[data-tour="assessment"]',
    title: 'Career Assessments',
    description: 'Take RIASEC and Tahatu assessments to discover careers that match your personality and interests.',
    icon: Brain,
    position: 'left',
    spotlight: true,
  },
  {
    id: 'progress',
    target: '[data-tour="progress"]',
    title: 'Track Your Progress',
    description: 'Monitor your academic progress and see how close you are to meeting university requirements.',
    icon: BarChart3,
    position: 'top',
    spotlight: true,
  },
  {
    id: 'ai-chat',
    target: '[data-tour="ai-chat"]',
    title: 'AI Academic Advisor',
    description: 'Get instant answers to any academic or career questions from our AI-powered advisor.',
    icon: MessageSquare,
    position: 'left',
    spotlight: true,
  },
  {
    id: 'settings',
    target: '[data-tour="settings"]',
    title: 'Customize Your Experience',
    description: 'Adjust notifications, privacy settings, and personalization options.',
    icon: Settings,
    position: 'bottom',
    spotlight: true,
  },
];

export function GuidedTour({
  steps = DEFAULT_TOUR_STEPS,
  isActive,
  onComplete,
  onSkip
}: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const currentTourStep = steps[currentStep];

  // Calculate tooltip position based on target element
  const updateTooltipPosition = useCallback(() => {
    if (!currentTourStep) return;

    const targetElement = document.querySelector(currentTourStep.target);
    if (!targetElement) return;

    const rect = targetElement.getBoundingClientRect();
    setTargetRect(rect);

    const tooltipWidth = 320;
    const tooltipHeight = 200;
    const padding = 20;

    let top = 0;
    let left = 0;

    switch (currentTourStep.position) {
      case 'top':
        top = rect.top - tooltipHeight - padding;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case 'bottom':
        top = rect.bottom + padding;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.left - tooltipWidth - padding;
        break;
      case 'right':
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.right + padding;
        break;
    }

    // Ensure tooltip stays within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < padding) left = padding;
    if (left + tooltipWidth > viewportWidth - padding) left = viewportWidth - tooltipWidth - padding;
    if (top < padding) top = padding;
    if (top + tooltipHeight > viewportHeight - padding) top = viewportHeight - tooltipHeight - padding;

    setTooltipPosition({ top, left });
  }, [currentTourStep]);

  useEffect(() => {
    if (isActive) {
      updateTooltipPosition();
      window.addEventListener('resize', updateTooltipPosition);
      window.addEventListener('scroll', updateTooltipPosition);

      return () => {
        window.removeEventListener('resize', updateTooltipPosition);
        window.removeEventListener('scroll', updateTooltipPosition);
      };
    }
  }, [isActive, currentStep, updateTooltipPosition]);

  // Scroll target into view
  useEffect(() => {
    if (isActive && currentTourStep) {
      const targetElement = document.querySelector(currentTourStep.target);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [isActive, currentStep, currentTourStep]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  const handleDotClick = (index: number) => {
    setCurrentStep(index);
  };

  if (!isActive) return null;

  const Icon = currentTourStep.icon;
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <>
      {/* Overlay */}
      <div className="tour-overlay" onClick={handleSkip} />

      {/* Spotlight */}
      {currentTourStep.spotlight && targetRect && (
        <div
          className="tour-spotlight"
          style={{
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="tour-tooltip"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        }}
        data-position={currentTourStep.position}
      >
        {/* Close button */}
        <button
          onClick={handleSkip}
          className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close tour"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon */}
        <div className="tour-icon">
          <Icon className="w-6 h-6 text-white" />
        </div>

        {/* Content */}
        <div className="tour-content">
          <h3 className="tour-title">{currentTourStep.title}</h3>
          <p className="tour-description">{currentTourStep.description}</p>
        </div>

        {/* Progress dots */}
        <div className="tour-dots">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`tour-dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'complete' : ''}`}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="tour-navigation">
          <button onClick={handleSkip} className="tour-skip-btn">
            Skip tour
          </button>

          <div className="tour-nav-buttons">
            {currentStep > 0 && (
              <button onClick={handlePrev} className="tour-prev-btn">
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            )}

            <button onClick={handleNext} className="tour-next-btn">
              {currentStep === steps.length - 1 ? (
                <>
                  Finish
                  <Check className="w-4 h-4" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="tour-progress-bar">
          <div className="tour-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Styles */}
      <style>{`
        .tour-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0, 0, 0, 0.6);
          z-index: 9990;
          animation: fadeIn 0.3s ease-out;
        }

        .tour-spotlight {
          position: fixed;
          z-index: 9991;
          background-color: transparent;
          border-radius: 12px;
          box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.6);
          transition: all 0.3s ease;
          pointer-events: none;
        }

        .tour-tooltip {
          position: fixed;
          z-index: 9999;
          width: 320px;
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
          animation: popIn 0.3s ease-out;
        }

        .tour-tooltip::before {
          content: '';
          position: absolute;
          width: 16px;
          height: 16px;
          background: white;
          transform: rotate(45deg);
        }

        .tour-tooltip[data-position="top"]::before {
          bottom: -8px;
          left: 50%;
          margin-left: -8px;
        }

        .tour-tooltip[data-position="bottom"]::before {
          top: -8px;
          left: 50%;
          margin-left: -8px;
        }

        .tour-tooltip[data-position="left"]::before {
          right: -8px;
          top: 50%;
          margin-top: -8px;
        }

        .tour-tooltip[data-position="right"]::before {
          left: -8px;
          top: 50%;
          margin-top: -8px;
        }

        .tour-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #2f785a, #c9a227);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }

        .tour-content {
          margin-bottom: 20px;
        }

        .tour-title {
          font-size: 18px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 8px;
        }

        .tour-description {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.6;
        }

        .tour-dots {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-bottom: 20px;
        }

        .tour-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #e5e7eb;
          border: none;
          padding: 0;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tour-dot:hover {
          background-color: #d1d5db;
          transform: scale(1.2);
        }

        .tour-dot.active {
          background-color: #2f785a;
          transform: scale(1.3);
        }

        .tour-dot.complete {
          background-color: #22c55e;
        }

        .tour-navigation {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .tour-skip-btn {
          font-size: 14px;
          color: #9ca3af;
          background: none;
          border: none;
          padding: 8px 0;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .tour-skip-btn:hover {
          color: #6b7280;
        }

        .tour-nav-buttons {
          display: flex;
          gap: 8px;
        }

        .tour-prev-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 600;
          color: #6b7280;
          background: #f3f4f6;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tour-prev-btn:hover {
          background: #e5e7eb;
          color: #374151;
        }

        .tour-next-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 20px;
          font-size: 14px;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, #2f785a, #c9a227);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tour-next-btn:hover {
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
          transform: translateY(-1px);
        }

        .tour-progress-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 4px;
          background-color: #e5e7eb;
          border-radius: 0 0 16px 16px;
          overflow: hidden;
        }

        .tour-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #2f785a, #c9a227);
          transition: width 0.3s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes popIn {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </>
  );
}

// Hook to manage guided tour state
export function useGuidedTour(tourKey: string) {
  const [isActive, setIsActive] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem(`tour_completed_${tourKey}`);
    if (completed) {
      setHasCompleted(true);
    }
  }, [tourKey]);

  const startTour = useCallback(() => {
    setIsActive(true);
  }, []);

  const completeTour = useCallback(() => {
    setIsActive(false);
    setHasCompleted(true);
    localStorage.setItem(`tour_completed_${tourKey}`, 'true');
  }, [tourKey]);

  const skipTour = useCallback(() => {
    setIsActive(false);
    setHasCompleted(true);
    localStorage.setItem(`tour_completed_${tourKey}`, 'skipped');
  }, [tourKey]);

  const resetTour = useCallback(() => {
    setHasCompleted(false);
    localStorage.removeItem(`tour_completed_${tourKey}`);
  }, [tourKey]);

  return {
    isActive,
    hasCompleted,
    startTour,
    completeTour,
    skipTour,
    resetTour,
  };
}

// Quick tips component for feature hints
interface QuickTipProps {
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  onDismiss?: () => void;
  variant?: 'default' | 'success' | 'info' | 'warning';
}

export function QuickTip({
  title,
  description,
  icon: Icon = Lightbulb,
  onDismiss,
  variant = 'default',
}: QuickTipProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      onDismiss?.();
    }, 300);
  };

  if (!isVisible) return null;

  const variants = {
    default: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      title: 'text-indigo-900',
      text: 'text-indigo-700',
    },
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      title: 'text-green-900',
      text: 'text-green-700',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      title: 'text-blue-900',
      text: 'text-blue-700',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      title: 'text-amber-900',
      text: 'text-amber-700',
    },
  };

  const v = variants[variant];

  return (
    <div className={`quick-tip ${v.bg} ${v.border}`}>
      <div className={`quick-tip-icon ${v.iconBg}`}>
        <Icon className={`w-5 h-5 ${v.iconColor}`} />
      </div>
      <div className="quick-tip-content">
        <h4 className={`quick-tip-title ${v.title}`}>{title}</h4>
        <p className={`quick-tip-text ${v.text}`}>{description}</p>
      </div>
      {onDismiss && (
        <button onClick={handleDismiss} className="quick-tip-dismiss">
          <X className="w-4 h-4" />
        </button>
      )}

      <style>{`
        .quick-tip {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          border-radius: 12px;
          border: 1px solid;
          animation: slideInUp 0.3s ease-out;
        }

        .quick-tip-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .quick-tip-content {
          flex: 1;
        }

        .quick-tip-title {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .quick-tip-text {
          font-size: 13px;
          line-height: 1.5;
        }

        .quick-tip-dismiss {
          padding: 4px;
          color: #9ca3af;
          background: none;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .quick-tip-dismiss:hover {
          color: #6b7280;
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

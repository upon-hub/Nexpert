import React, { useState, useCallback, createContext, useContext, ReactNode } from 'react';
import { Check, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';

// Context for wizard state management
interface WizardContextType {
  currentStep: number;
  totalSteps: number;
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  isAnimating: boolean;
  direction: 'forward' | 'backward';
}

const WizardContext = createContext<WizardContextType | null>(null);

export function useWizard() {
  const context = useContext(WizardContext);
  if (!context) {
    throw new Error('useWizard must be used within a StepWizard');
  }
  return context;
}

// Main StepWizard component
interface StepWizardProps {
  children: ReactNode;
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
  className?: string;
}

export function StepWizard({
  children,
  initialStep = 0,
  onStepChange,
  onComplete,
  className = '',
}: StepWizardProps) {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  const steps = React.Children.toArray(children).filter(
    (child) => React.isValidElement(child) && child.type === WizardStep
  );
  const totalSteps = steps.length;

  const goToStep = useCallback((step: number) => {
    if (step < 0 || step >= totalSteps || isAnimating) return;

    setDirection(step > currentStep ? 'forward' : 'backward');
    setIsAnimating(true);

    setTimeout(() => {
      setCurrentStep(step);
      setIsAnimating(false);
      onStepChange?.(step);

      if (step === totalSteps - 1) {
        onComplete?.();
      }
    }, 300);
  }, [currentStep, totalSteps, isAnimating, onStepChange, onComplete]);

  const nextStep = useCallback(() => {
    goToStep(currentStep + 1);
  }, [currentStep, goToStep]);

  const prevStep = useCallback(() => {
    goToStep(currentStep - 1);
  }, [currentStep, goToStep]);

  const contextValue: WizardContextType = {
    currentStep,
    totalSteps,
    goToStep,
    nextStep,
    prevStep,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === totalSteps - 1,
    isAnimating,
    direction,
  };

  return (
    <WizardContext.Provider value={contextValue}>
      <div className={`step-wizard ${className}`}>
        {steps[currentStep]}
      </div>

      <style>{`
        .step-wizard {
          position: relative;
          overflow: hidden;
        }

        .wizard-step-enter-forward {
          animation: slideInRight 0.3s ease-out forwards;
        }

        .wizard-step-enter-backward {
          animation: slideInLeft 0.3s ease-out forwards;
        }

        .wizard-step-exit-forward {
          animation: slideOutLeft 0.3s ease-out forwards;
        }

        .wizard-step-exit-backward {
          animation: slideOutRight 0.3s ease-out forwards;
        }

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
      `}</style>
    </WizardContext.Provider>
  );
}

// Individual step component
interface WizardStepProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export function WizardStep({ children, title, description }: WizardStepProps) {
  const { direction, isAnimating } = useWizard();

  const animationClass = isAnimating
    ? direction === 'forward'
      ? 'wizard-step-exit-forward'
      : 'wizard-step-exit-backward'
    : direction === 'forward'
      ? 'wizard-step-enter-forward'
      : 'wizard-step-enter-backward';

  return (
    <div className={`wizard-step ${animationClass}`}>
      {(title || description) && (
        <div className="wizard-step-header mb-6 text-center">
          {title && <h2 className="text-lg font-medium text-gray-900 mb-2">{title}</h2>}
          {description && <p className="text-gray-600">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

// Step indicator component
interface StepIndicatorProps {
  steps: Array<{ title: string; icon?: React.ComponentType<{ className?: string }> }>;
  variant?: 'circles' | 'dots' | 'progress' | 'pills';
  showLabels?: boolean;
  className?: string;
}

export function StepIndicator({
  steps,
  variant = 'circles',
  showLabels = true,
  className = '',
}: StepIndicatorProps) {
  const { currentStep, goToStep } = useWizard();

  if (variant === 'dots') {
    return (
      <div className={`flex justify-center gap-2 ${className}`}>
        {steps.map((_, index) => (
          <button
            key={index}
            onClick={() => goToStep(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              index === currentStep
                ? 'bg-indigo-600 scale-125'
                : index < currentStep
                  ? 'bg-green-500'
                  : 'bg-gray-300 hover:bg-gray-400'
            }`}
            aria-label={`Go to step ${index + 1}`}
          />
        ))}
      </div>
    );
  }

  if (variant === 'progress') {
    const progress = ((currentStep + 1) / steps.length) * 100;
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Step {currentStep + 1} of {steps.length}</span>
          <span className="font-medium text-indigo-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'pills') {
    return (
      <div className={`flex flex-wrap justify-center gap-2 ${className}`}>
        {steps.map((step, index) => (
          <button
            key={index}
            onClick={() => goToStep(index)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
              index === currentStep
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                : index < currentStep
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {index < currentStep && <Check className="w-4 h-4 inline mr-1" />}
            {step.title}
          </button>
        ))}
      </div>
    );
  }

  // Default: circles variant
  return (
    <div className={`flex items-center justify-center ${className}`}>
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div className="flex flex-col items-center">
            <button
              onClick={() => goToStep(index)}
              className={`step-circle ${
                index < currentStep
                  ? 'completed'
                  : index === currentStep
                    ? 'active'
                    : ''
              }`}
            >
              {index < currentStep ? (
                <Check className="w-5 h-5" />
              ) : step.icon ? (
                <step.icon className="w-5 h-5" />
              ) : (
                index + 1
              )}
            </button>
            {showLabels && (
              <span
                className={`mt-2 text-xs font-medium transition-colors ${
                  index <= currentStep ? 'text-indigo-600' : 'text-gray-400'
                }`}
              >
                {step.title}
              </span>
            )}
          </div>
          {index < steps.length - 1 && (
            <div
              className={`step-line ${
                index < currentStep ? 'completed' : ''
              }`}
            />
          )}
        </React.Fragment>
      ))}

      <style>{`
        .step-circle {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          background-color: #e5e7eb;
          color: #9ca3af;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .step-circle:hover {
          transform: scale(1.05);
        }

        .step-circle.active {
          background-color: #eef2ff;
          color: #6366f1;
          border: 2px solid #6366f1;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .step-circle.completed {
          background-color: #22c55e;
          color: white;
        }

        .step-line {
          width: 60px;
          height: 2px;
          background-color: #e5e7eb;
          margin: 0 8px;
          margin-bottom: ${showLabels ? '20px' : '0'};
          transition: background-color 0.3s ease;
        }

        .step-line.completed {
          background-color: #22c55e;
        }
      `}</style>
    </div>
  );
}

// Navigation buttons component
interface WizardNavigationProps {
  onNext?: () => boolean | Promise<boolean>; // Return false to prevent navigation
  onPrev?: () => void;
  onComplete?: () => void;
  nextLabel?: string;
  prevLabel?: string;
  completeLabel?: string;
  showPrev?: boolean;
  isLoading?: boolean;
  canProceed?: boolean;
  className?: string;
}

export function WizardNavigation({
  onNext,
  onPrev,
  onComplete,
  nextLabel = 'Continue',
  prevLabel = 'Back',
  completeLabel = 'Complete',
  showPrev = true,
  isLoading = false,
  canProceed = true,
  className = '',
}: WizardNavigationProps) {
  const { nextStep, prevStep, isFirstStep, isLastStep, isAnimating } = useWizard();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleNext = async () => {
    if (isAnimating || isProcessing) return;

    if (onNext) {
      setIsProcessing(true);
      try {
        const canProceed = await onNext();
        if (canProceed !== false) {
          if (isLastStep) {
            onComplete?.();
          } else {
            nextStep();
          }
        }
      } finally {
        setIsProcessing(false);
      }
    } else {
      if (isLastStep) {
        onComplete?.();
      } else {
        nextStep();
      }
    }
  };

  const handlePrev = () => {
    if (isAnimating) return;
    onPrev?.();
    prevStep();
  };

  const loading = isLoading || isProcessing;

  return (
    <div className={`flex justify-between items-center pt-6 border-t border-gray-100 ${className}`}>
      {showPrev && !isFirstStep ? (
        <button
          onClick={handlePrev}
          disabled={isAnimating || loading}
          className="flex items-center gap-2 px-5 py-2.5 text-gray-600 hover:text-gray-900 font-medium transition-colors disabled:opacity-50"
        >
          <ChevronLeft className="w-5 h-5" />
          {prevLabel}
        </button>
      ) : (
        <div />
      )}

      <button
        onClick={handleNext}
        disabled={!canProceed || isAnimating || loading}
        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-sm hover:shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            {isLastStep ? completeLabel : nextLabel}
            {!isLastStep && <ChevronRight className="w-5 h-5" />}
            {isLastStep && <Check className="w-5 h-5" />}
          </>
        )}
      </button>
    </div>
  );
}

// Animated card container for step content
interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function AnimatedCard({ children, className = '', delay = 0 }: AnimatedCardProps) {
  return (
    <div
      className={`animated-card ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}

      <style>{`
        .animated-card {
          animation: cardFadeIn 0.5s ease-out forwards;
          opacity: 0;
        }

        @keyframes cardFadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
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

// Selection card for choices
interface SelectionCardProps {
  selected: boolean;
  onClick: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  badge?: string;
  className?: string;
}

export function SelectionCard({
  selected,
  onClick,
  icon: Icon,
  title,
  description,
  badge,
  className = '',
}: SelectionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`selection-card ${selected ? 'selected' : ''} ${className}`}
    >
      {badge && (
        <span className="selection-badge">{badge}</span>
      )}

      {Icon && (
        <div className={`selection-icon ${selected ? 'selected' : ''}`}>
          <Icon className="w-6 h-6" />
        </div>
      )}

      <div className="selection-content">
        <h3 className="selection-title">{title}</h3>
        {description && <p className="selection-description">{description}</p>}
      </div>

      {selected && (
        <div className="selection-check">
          <Check className="w-4 h-4" />
        </div>
      )}

      <style>{`
        .selection-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          padding: 20px;
          background: white;
          border: 2px solid #e5e7eb;
          border-radius: 16px;
          text-align: left;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .selection-card:hover {
          border-color: #c7d2fe;
          background-color: #fafafa;
        }

        .selection-card.selected {
          border-color: #6366f1;
          background-color: #eef2ff;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .selection-badge {
          position: absolute;
          top: -10px;
          right: 12px;
          padding: 4px 10px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          font-size: 11px;
          font-weight: 600;
          border-radius: 6px;
        }

        .selection-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #f3f4f6;
          color: #6b7280;
          border-radius: 12px;
          transition: all 0.3s ease;
        }

        .selection-icon.selected {
          background-color: #6366f1;
          color: white;
        }

        .selection-content {
          flex: 1;
        }

        .selection-title {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .selection-description {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.5;
        }

        .selection-check {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #6366f1;
          color: white;
          border-radius: 50%;
          animation: checkPop 0.3s ease-out;
        }

        @keyframes checkPop {
          0% {
            transform: scale(0);
          }
          70% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
          }
        }
      `}</style>
    </button>
  );
}

// Multi-select chip component
interface ChipSelectProps {
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  maxSelect?: number;
  className?: string;
}

export function ChipSelect({
  options,
  selected,
  onChange,
  maxSelect,
  className = '',
}: ChipSelectProps) {
  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter((s) => s !== option));
    } else if (!maxSelect || selected.length < maxSelect) {
      onChange([...selected, option]);
    }
  };

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((option, index) => {
        const isSelected = selected.includes(option);
        const isDisabled = !isSelected && maxSelect !== undefined && selected.length >= maxSelect;

        return (
          <button
            key={option}
            type="button"
            onClick={() => toggleOption(option)}
            disabled={isDisabled}
            className={`chip ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
            style={{ animationDelay: `${index * 30}ms` }}
          >
            {option}
            {isSelected && <Check className="w-3.5 h-3.5 ml-1" />}
          </button>
        );
      })}

      <style>{`
        .chip {
          display: inline-flex;
          align-items: center;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          color: #4b5563;
          background-color: #f3f4f6;
          border: none;
          border-radius: 9999px;
          cursor: pointer;
          transition: all 0.2s ease;
          animation: chipFadeIn 0.3s ease-out forwards;
          opacity: 0;
        }

        .chip:hover:not(.disabled) {
          background-color: #e5e7eb;
        }

        .chip.selected {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);
        }

        .chip.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @keyframes chipFadeIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

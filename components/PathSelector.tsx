import React, { useState } from 'react';
import { LearningPath } from '../types';
import { getPathOptions, getPathDetails, PathOption } from '../services/pathService';
import { 
  GraduationCap, Zap, Target, Sparkles, 
  CheckCircle, AlertCircle, ArrowRight, ArrowLeft,
  Info
} from 'lucide-react';

interface PathSelectorProps {
  currentPath?: LearningPath;
  onSelect: (path: LearningPath) => void;
  onBack?: () => void;
  showBilingual?: boolean;
}

const PathSelector: React.FC<PathSelectorProps> = ({ 
  currentPath, 
  onSelect, 
  onBack,
  showBilingual = true 
}) => {
  const [selectedPath, setSelectedPath] = useState<LearningPath | null>(currentPath || null);
  const [language, setLanguage] = useState<'en' | 'cn'>('en');
  const pathOptions = getPathOptions();

  const getIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      GraduationCap: <GraduationCap className="w-8 h-8" />,
      Zap: <Zap className="w-8 h-8" />,
      Target: <Target className="w-8 h-8" />,
      Sparkles: <Sparkles className="w-8 h-8" />
    };
    return iconMap[iconName] || <Info className="w-8 h-8" />;
  };

  const selectedPathDetails = selectedPath ? getPathDetails(selectedPath) : null;

  const handleConfirm = () => {
    if (selectedPath) {
      onSelect(selectedPath);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-3xl font-serif font-bold text-indigo-950">
            {language === 'en' ? 'Choose Your Learning Path' : '选择您的学习路径'}
          </h2>
          <p className="text-slate-400 text-sm font-semibold mt-2">
            {language === 'en' 
              ? 'Select the path that best aligns with your goals and values'
              : '选择最符合您目标和价值观的路径'}
          </p>
        </div>
        {showBilingual && (
          <div className="flex gap-2">
            <button
              onClick={() => setLanguage('en')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                language === 'en'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('cn')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                language === 'cn'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              中文
            </button>
          </div>
        )}
      </div>

      {/* Path Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {pathOptions.map((path) => {
          const isSelected = selectedPath === path.id;
          
          // Map colors to Tailwind classes
          const colorMap: Record<string, { border: string; bg: string; text: string }> = {
            indigo: { border: 'border-indigo-600', bg: 'bg-indigo-50', text: 'text-indigo-600' },
            emerald: { border: 'border-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-600' },
            purple: { border: 'border-purple-600', bg: 'bg-purple-50', text: 'text-purple-600' },
            amber: { border: 'border-amber-600', bg: 'bg-amber-50', text: 'text-amber-600' }
          };
          
          const colors = colorMap[path.color] || colorMap.indigo;
          
          return (
            <button
              key={path.id}
              onClick={() => setSelectedPath(path.id)}
              className={`p-5 sm:p-6 rounded-2xl border-2 transition-all text-left relative ${
                isSelected
                  ? `${colors.border} ${colors.bg} shadow-lg scale-105`
                  : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
              }`}
            >
              {isSelected && (
                <div className={`absolute top-4 right-4 ${colors.text}`}>
                  <CheckCircle className="w-6 h-6" />
                </div>
              )}
              
              <div className={`w-16 h-16 rounded-2xl ${colors.bg} ${colors.border} border-2 flex items-center justify-center mb-4 ${colors.text}`}>
                {getIcon(path.icon)}
              </div>
              
              <h3 className="text-xl font-bold text-indigo-950 mb-2">
                {language === 'en' ? path.title : path.titleCN}
              </h3>
              
              <p className="text-sm text-slate-600 leading-relaxed">
                {language === 'en' ? path.description : path.descriptionCN}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Path Details */}
      {selectedPathDetails && (() => {
        const colorMap: Record<string, { bg: string; border: string; iconBg: string }> = {
          indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', iconBg: 'bg-indigo-600' },
          emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', iconBg: 'bg-emerald-600' },
          purple: { bg: 'bg-purple-50', border: 'border-purple-200', iconBg: 'bg-purple-600' },
          amber: { bg: 'bg-amber-50', border: 'border-amber-200', iconBg: 'bg-amber-600' }
        };
        const colors = colorMap[selectedPathDetails.color] || colorMap.indigo;
        const textColorMap: Record<string, string> = {
          indigo: 'text-indigo-600',
          emerald: 'text-emerald-600',
          purple: 'text-purple-600',
          amber: 'text-amber-600'
        };
        const textColor = textColorMap[selectedPathDetails.color] || 'text-indigo-600';
        
        return (
        <div className={`${colors.bg} rounded-[2.5rem] p-5 sm:p-8 border-2 ${colors.border} animate-in slide-in-from-bottom-4 duration-500`}>
          <div className="flex items-start gap-4 mb-6">
            <div className={`w-12 h-12 rounded-xl ${colors.iconBg} flex items-center justify-center text-white`}>
              {getIcon(selectedPathDetails.icon)}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-indigo-950 mb-2">
                {language === 'en' ? selectedPathDetails.title : selectedPathDetails.titleCN}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {language === 'en' ? selectedPathDetails.description : selectedPathDetails.descriptionCN}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {/* Features */}
            <div>
              <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                <CheckCircle className={`w-5 h-5 ${textColor}`} />
                {language === 'en' ? 'Features' : '功能'}
              </h4>
              <ul className="space-y-2">
                {(language === 'en' ? selectedPathDetails.features : selectedPathDetails.featuresCN).slice(0, 3).map((feature, idx) => (
                  <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className={`${textColor} mt-1`}>•</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Benefits */}
            <div>
              <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                <Sparkles className={`w-5 h-5 ${textColor}`} />
                {language === 'en' ? 'Benefits' : '优势'}
              </h4>
              <ul className="space-y-2">
                {(language === 'en' ? selectedPathDetails.benefits : selectedPathDetails.benefitsCN).slice(0, 3).map((benefit, idx) => (
                  <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className={`${textColor} mt-1`}>•</span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risks */}
            <div>
              <h4 className="font-bold text-indigo-950 mb-3 flex items-center gap-2">
                <AlertCircle className={`w-5 h-5 ${textColor}`} />
                {language === 'en' ? 'Considerations' : '注意事项'}
              </h4>
              <ul className="space-y-2">
                {(language === 'en' ? selectedPathDetails.risks : selectedPathDetails.risksCN).slice(0, 3).map((risk, idx) => (
                  <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className={`${textColor} mt-1`}>•</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Target Audience */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-sm text-slate-600">
              <span className="font-bold text-indigo-950">
                {language === 'en' ? 'Best for: ' : '最适合: '}
              </span>
              {language === 'en' 
                ? selectedPathDetails.targetAudience 
                : selectedPathDetails.targetAudienceCN}
            </p>
          </div>
        </div>
        );
      })()}

      {/* Footer Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-3 pt-6 border-t border-slate-100">
        {onBack && (
          <button
            onClick={onBack}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            {language === 'en' ? 'Back' : '返回'}
          </button>
        )}
        <div className="hidden sm:block flex-1" />
        <button
          onClick={handleConfirm}
          disabled={!selectedPath}
          className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {language === 'en' ? 'Continue' : '继续'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default PathSelector;

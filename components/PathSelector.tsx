import React, { useState } from 'react';
import { LearningPath } from '../types';
import { getPathOptions, getPathDetails } from '../services/pathService';
import {
  GraduationCap,
  Zap,
  Target,
  Sparkles,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Info,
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
  showBilingual = true,
}) => {
  const [selectedPath, setSelectedPath] = useState<LearningPath | null>(currentPath || null);
  const [language, setLanguage] = useState<'en' | 'cn'>('en');
  const pathOptions = getPathOptions();

  const getIcon = (iconName: string, className = 'w-6 h-6') => {
    const iconMap: Record<string, React.ReactNode> = {
      GraduationCap: <GraduationCap className={className} />,
      Zap: <Zap className={className} />,
      Target: <Target className={className} />,
      Sparkles: <Sparkles className={className} />,
    };
    return iconMap[iconName] || <Info className={className} />;
  };

  const selectedPathDetails = selectedPath ? getPathDetails(selectedPath) : null;
  const isCN = language === 'cn';

  const handleConfirm = () => {
    if (selectedPath) onSelect(selectedPath);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">First choice, not final choice</div>
            <h2 className="mt-1 text-lg font-semibold text-slate-950">
              {isCN ? '先选一个使用场景' : 'Choose the starting use case'}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {isCN
                ? '家长通常先保住大学门，学生通常先看兴趣和技能。后面可以改，不要在这里迷路。'
                : 'Parents usually start by protecting university doors; students usually start by discovering fit. You can change it later.'}
            </p>
          </div>
          {showBilingual && (
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => setLanguage('en')} className={`nx-focus px-3 py-2 rounded-xl font-medium text-sm ${language === 'en' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>EN</button>
              <button type="button" onClick={() => setLanguage('cn')} className={`nx-focus px-3 py-2 rounded-xl font-medium text-sm ${language === 'cn' ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>中文</button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {pathOptions.map((path) => {
          const isSelected = selectedPath === path.id;
          const colorMap: Record<string, { border: string; bg: string; text: string; iconBg: string }> = {
            indigo: { border: 'border-blue-600', bg: 'bg-blue-50', text: 'text-blue-700', iconBg: 'bg-blue-700' },
            emerald: { border: 'border-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-700', iconBg: 'bg-emerald-600' },
            purple: { border: 'border-purple-600', bg: 'bg-purple-50', text: 'text-purple-700', iconBg: 'bg-purple-600' },
            amber: { border: 'border-amber-600', bg: 'bg-amber-50', text: 'text-amber-700', iconBg: 'bg-amber-600' },
          };
          const colors = colorMap[path.color] || colorMap.indigo;
          return (
            <button
              key={path.id}
              type="button"
              onClick={() => setSelectedPath(path.id)}
              className={`nx-focus text-left rounded-2xl border p-4 transition-all ${isSelected ? `${colors.border} ${colors.bg} shadow-md` : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'}`}
            >
              <div className="flex items-start gap-3">
                <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${isSelected ? `${colors.iconBg} text-white` : 'bg-slate-100 text-slate-500'}`}>
                  {getIcon(path.icon)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-slate-950 leading-snug">{isCN ? path.titleCN : path.title}</h3>
                    {isSelected && <CheckCircle className={`w-5 h-5 shrink-0 ${colors.text}`} />}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{isCN ? path.descriptionCN : path.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedPathDetails && (() => {
        const textColorMap: Record<string, string> = {
          indigo: 'text-blue-700',
          emerald: 'text-emerald-700',
          purple: 'text-purple-700',
          amber: 'text-amber-700',
        };
        const textColor = textColorMap[selectedPathDetails.color] || 'text-blue-700';
        const features = (isCN ? selectedPathDetails.featuresCN : selectedPathDetails.features).slice(0, 3);
        const benefits = (isCN ? selectedPathDetails.benefitsCN : selectedPathDetails.benefits).slice(0, 2);
        const risks = (isCN ? selectedPathDetails.risksCN : selectedPathDetails.risks).slice(0, 2);

        return (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-start gap-3">
              <div className={`shrink-0 ${textColor}`}>{getIcon(selectedPathDetails.icon, 'w-6 h-6')}</div>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-950">{isCN ? selectedPathDetails.titleCN : selectedPathDetails.title}</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{isCN ? selectedPathDetails.targetAudienceCN : selectedPathDetails.targetAudience}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <DetailList title={isCN ? '你会得到' : 'What you get'} icon={<CheckCircle className={`w-4 h-4 ${textColor}`} />} items={features} />
              <DetailList title={isCN ? '好处' : 'Benefit'} icon={<Sparkles className={`w-4 h-4 ${textColor}`} />} items={benefits} />
              <DetailList title={isCN ? '注意' : 'Watch'} icon={<AlertCircle className={`w-4 h-4 ${textColor}`} />} items={risks} />
            </div>
          </div>
        );
      })()}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 pt-4 border-t border-slate-200">
        {onBack && (
          <button type="button" onClick={onBack} className="nx-focus w-full sm:w-auto px-5 py-3 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> {isCN ? '返回' : 'Back'}
          </button>
        )}
        <div className="hidden sm:block flex-1" />
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!selectedPath}
          className="nx-focus w-full sm:w-auto px-7 py-3.5 bg-blue-700 text-white rounded-xl font-semibold shadow-sm hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isCN ? '继续填写学生资料' : 'Continue to student profile'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

function DetailList({ title, icon, items }: { title: string; icon: React.ReactNode; items: string[] }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
      <h4 className="font-medium text-slate-900 mb-2 flex items-center gap-2">{icon}{title}</h4>
      <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
        {items.map((item) => <li key={item}>• {item}</li>)}
      </ul>
    </div>
  );
}

export default PathSelector;

/**
 * CurriculumEffortComparison.tsx
 * Visualizes effort differences between NCEA, IB, and Cambridge curricula
 */

import React from 'react';
import {
  BookOpen,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  TrendingUp,
  Target,
  GraduationCap
} from 'lucide-react';
import {
  curriculumEffortService,
  CurriculumEffortMetrics,
  EffortLevel
} from '../services/curriculumEffortService';
import { CurriculumType } from '../types';

interface CurriculumEffortComparisonProps {
  studentCurriculum?: CurriculumType;
  targetDegree?: string;
  onCurriculumSelect?: (curriculum: CurriculumType) => void;
}

const CURRICULUM_COLORS = {
  NCEA: {
    primary: '#2f785a',
    bg: 'bg-blue-50',
    bgDark: 'bg-blue-500',
    text: 'text-blue-600',
    border: 'border-blue-200',
    ring: 'ring-blue-500'
  },
  IB: {
    primary: '#f59e0b',
    bg: 'bg-amber-50',
    bgDark: 'bg-amber-500',
    text: 'text-amber-600',
    border: 'border-amber-200',
    ring: 'ring-amber-500'
  },
  Cambridge: {
    primary: '#10b981',
    bg: 'bg-emerald-50',
    bgDark: 'bg-emerald-500',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500'
  }
};

const EFFORT_LEVEL_COLORS: Record<EffortLevel, string> = {
  'Low': 'text-green-600 bg-green-50',
  'Medium': 'text-blue-600 bg-blue-50',
  'High': 'text-amber-600 bg-amber-50',
  'Very High': 'text-red-600 bg-red-50'
};

const EFFORT_LEVEL_BARS: Record<EffortLevel, number> = {
  'Low': 25,
  'Medium': 50,
  'High': 75,
  'Very High': 100
};

export const CurriculumEffortComparison: React.FC<CurriculumEffortComparisonProps> = ({
  studentCurriculum,
  targetDegree,
  onCurriculumSelect
}) => {
  const comparison = curriculumEffortService.compareAll();
  const { ncea, ib, cambridge, recommendation } = comparison;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-gray-900">Curriculum Effort Comparison</h2>
          <p className="text-gray-600 mt-1">
            Compare effort levels, requirements, and workload across NCEA, IB, and Cambridge
          </p>
        </div>
        {recommendation && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-indigo-700">
              <Target className="w-5 h-5" />
              <span className="font-semibold">Best Fit: {recommendation.bestFit}</span>
            </div>
            <p className="text-sm text-indigo-600 mt-1">{recommendation.reasoning}</p>
          </div>
        )}
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CurriculumCard
          metrics={ncea}
          colors={CURRICULUM_COLORS.NCEA}
          isSelected={studentCurriculum === 'NCEA'}
          onSelect={() => onCurriculumSelect?.('NCEA')}
        />
        <CurriculumCard
          metrics={ib}
          colors={CURRICULUM_COLORS.IB}
          isSelected={studentCurriculum === 'IB'}
          onSelect={() => onCurriculumSelect?.('IB')}
        />
        <CurriculumCard
          metrics={cambridge}
          colors={CURRICULUM_COLORS.Cambridge}
          isSelected={studentCurriculum === 'Cambridge'}
          onSelect={() => onCurriculumSelect?.('Cambridge')}
        />
      </div>

      {/* Detailed Comparison Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Detailed Comparison
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metric
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-blue-600 uppercase tracking-wider">
                  NCEA
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-amber-600 uppercase tracking-wider">
                  IB
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-emerald-600 uppercase tracking-wider">
                  Cambridge
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <ComparisonRow
                label="Effort Level"
                ncea={ncea.effortLevel}
                ib={ib.effortLevel}
                cambridge={cambridge.effortLevel}
                type="effort"
              />
              <ComparisonRow
                label="Subjects Required"
                ncea={ncea.subjectsRequired}
                ib={ib.subjectsRequired}
                cambridge={cambridge.subjectsRequired}
                type="number"
              />
              <ComparisonRow
                label="External Exam Ratio"
                ncea={`${Math.round(ncea.externalExamRatio * 100)}%`}
                ib={`${Math.round(ib.externalExamRatio * 100)}%`}
                cambridge={`${Math.round(cambridge.externalExamRatio * 100)}%`}
                type="text"
              />
              <ComparisonRow
                label="Research Project"
                ncea={ncea.researchProject ? 'Yes' : 'No'}
                ib={ib.researchProject ? 'Yes' : 'No'}
                cambridge={cambridge.researchProject ? 'Yes' : 'No'}
                type="text"
              />
              <ComparisonRow
                label="Workload Estimate"
                ncea={ncea.workloadEstimate}
                ib={ib.workloadEstimate}
                cambridge={cambridge.workloadEstimate}
                type="text"
              />
            </tbody>
          </table>
        </div>
      </div>

      {/* Core Requirements */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <RequirementsCard
          title="NCEA Core Requirements"
          requirements={ncea.coreRequirements}
          colors={CURRICULUM_COLORS.NCEA}
        />
        <RequirementsCard
          title="IB Core Requirements"
          requirements={ib.coreRequirements}
          colors={CURRICULUM_COLORS.IB}
        />
        <RequirementsCard
          title="Cambridge Core Requirements"
          requirements={cambridge.coreRequirements}
          colors={CURRICULUM_COLORS.Cambridge}
        />
      </div>
    </div>
  );
};

interface CurriculumCardProps {
  metrics: CurriculumEffortMetrics;
  colors: typeof CURRICULUM_COLORS.NCEA;
  isSelected?: boolean;
  onSelect?: () => void;
}

const CurriculumCard: React.FC<CurriculumCardProps> = ({
  metrics,
  colors,
  isSelected,
  onSelect
}) => {
  const effortBarWidth = EFFORT_LEVEL_BARS[metrics.effortLevel];

  return (
    <div
      className={`bg-white rounded-lg border-2 ${
        isSelected ? colors.border + ' ' + colors.ring + ' ring-2' : 'border-gray-200'
      } p-6 cursor-pointer transition-all hover:shadow-sm`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-xl font-medium ${colors.text}`}>{metrics.curriculum}</h3>
        {isSelected && <CheckCircle2 className={`w-6 h-6 ${colors.text}`} />}
      </div>

      {/* Effort Level */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Effort Level</span>
          <span className={`text-sm font-semibold px-2 py-1 rounded ${EFFORT_LEVEL_COLORS[metrics.effortLevel]}`}>
            {metrics.effortLevel}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${colors.bgDark}`}
            style={{ width: `${effortBarWidth}%` }}
          />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <BookOpen className="w-4 h-4" />
          <span>{metrics.subjectsRequired} subjects required</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          <span>{metrics.workloadEstimate}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FileText className="w-4 h-4" />
          <span>{Math.round(metrics.externalExamRatio * 100)}% external exams</span>
        </div>
        {metrics.researchProject && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <GraduationCap className="w-4 h-4" />
            <span>Research project required</span>
          </div>
        )}
      </div>

      {/* Typical Pathway */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">{metrics.typicalPathway}</p>
      </div>
    </div>
  );
};

interface ComparisonRowProps {
  label: string;
  ncea: any;
  ib: any;
  cambridge: any;
  type: 'effort' | 'number' | 'text';
}

const ComparisonRow: React.FC<ComparisonRowProps> = ({ label, ncea, ib, cambridge, type }) => {
  const renderValue = (value: any) => {
    if (type === 'effort') {
      return (
        <span className={`px-2 py-1 rounded text-xs font-semibold ${EFFORT_LEVEL_COLORS[value]}`}>
          {value}
        </span>
      );
    }
    return <span className="text-gray-900">{value}</span>;
  };

  return (
    <tr>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {label}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">
        {renderValue(ncea)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">
        {renderValue(ib)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">
        {renderValue(cambridge)}
      </td>
    </tr>
  );
};

interface RequirementsCardProps {
  title: string;
  requirements: string[];
  colors: typeof CURRICULUM_COLORS.NCEA;
}

const RequirementsCard: React.FC<RequirementsCardProps> = ({ title, requirements, colors }) => {
  return (
    <div className={`${colors.bg} rounded-lg border ${colors.border} p-4`}>
      <h4 className={`font-semibold ${colors.text} mb-3`}>{title}</h4>
      <ul className="space-y-2">
        {requirements.map((req, idx) => (
          <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
            <CheckCircle2 className={`w-4 h-4 ${colors.text} mt-0.5 flex-shrink-0`} />
            <span>{req}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

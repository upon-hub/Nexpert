/**
 * Report Analytics Service
 * Computes chart data from parsed school reports for NCEA, IB, and Cambridge
 */

import { SchoolReport, SubjectResult, CurriculumType } from '../types';

export type SubjectCategory = 'Sciences' | 'Humanities' | 'Social Sciences' | 'Arts' | 'Languages' | 'Other';

// Map subject names to categories (fuzzy matching)
const SUBJECT_CATEGORY_MAP: Array<{ patterns: RegExp[]; category: SubjectCategory }> = [
  { patterns: [/math|calculus|calculus|statistics|algebra/i], category: 'Sciences' },
  { patterns: [/physics|chemistry|biology|science|earth/i], category: 'Sciences' },
  { patterns: [/computer|computing|digital/i], category: 'Sciences' },
  { patterns: [/english|literature|writing|english/i], category: 'Humanities' },
  { patterns: [/history|classics|philosophy|religious/i], category: 'Humanities' },
  { patterns: [/economics|geography|psychology|business|accounting|sociology|politics/i], category: 'Social Sciences' },
  { patterns: [/art|music|drama|dance|design|theatre|visual/i], category: 'Arts' },
  { patterns: [/french|spanish|maori|chinese|japanese|german|latin|language/i], category: 'Languages' },
];

function getSubjectCategory(subjectName: string): SubjectCategory {
  const lower = subjectName.toLowerCase();
  for (const { patterns, category } of SUBJECT_CATEGORY_MAP) {
    if (patterns.some(p => p.test(lower))) return category;
  }
  return 'Other';
}

// Grade order for display (best to worst)
const NCEA_GRADE_ORDER = ['Excellence', 'Merit', 'Achieved', 'Not Achieved'];
const IB_GRADE_ORDER = ['7', '6', '5', '4', '3', '2', '1'];
const CAMBRIDGE_GRADE_ORDER = ['A*', 'A', 'B', 'C', 'D', 'E', 'U'];

// Numeric grade for sorting/averaging
const NCEA_GRADE_VALUE: Record<string, number> = { Excellence: 4, Merit: 3, Achieved: 2, 'Not Achieved': 1 };
const IB_GRADE_VALUE: Record<string, number> = { '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2, '1': 1 };
const CAMBRIDGE_GRADE_VALUE: Record<string, number> = { 'A*': 7, 'A': 6, 'B': 5, 'C': 4, 'D': 3, 'E': 2, 'U': 1 };

export interface GradeDistributionItem {
  grade: string;
  count: number;
  percentage: number;
  fill: string;
}

export interface LevelDistributionItem {
  level: string;
  count: number;
  avgGrade: string;
  credits?: number;
  fill: string;
}

export interface CategoryDistributionItem {
  category: SubjectCategory;
  subjectCount: number;
  avgGrade: string;
  avgGradeValue: number;
  credits?: number;
  fill: string;
}

export interface SubjectPerformanceItem {
  subject: string;
  level: string;
  grade: string;
  gradeValue: number;
  credits?: number;
  category: SubjectCategory;
  fill: string;
}

const CHART_COLORS = {
  excellence: '#10b981', // emerald
  merit: '#3b82f6',     // blue
  achieved: '#f59e0b',   // amber
  low: '#6b7280',       // gray
  sciences: '#059669',
  humanities: '#7c3aed',
  socialSciences: '#2563eb',
  arts: '#db2777',
  languages: '#0891b2',
  other: '#4b5563',
};

function getGradeColor(grade: string, curriculum: CurriculumType): string {
  if (curriculum === 'NCEA') {
    if (grade === 'Excellence') return CHART_COLORS.excellence;
    if (grade === 'Merit') return CHART_COLORS.merit;
    if (grade === 'Achieved') return CHART_COLORS.achieved;
    return CHART_COLORS.low;
  }
  if (curriculum === 'IB') {
    const score = parseInt(grade) || 0;
    if (score >= 7) return CHART_COLORS.excellence;
    if (score >= 6) return CHART_COLORS.merit;
    if (score >= 5) return CHART_COLORS.achieved;
    return CHART_COLORS.low;
  }
  if (curriculum === 'Cambridge') {
    if (['A*', 'A'].includes(grade)) return CHART_COLORS.excellence;
    if (grade === 'B') return CHART_COLORS.merit;
    if (['C', 'D'].includes(grade)) return CHART_COLORS.achieved;
    return CHART_COLORS.low;
  }
  return CHART_COLORS.low;
}

function getCategoryColor(cat: SubjectCategory): string {
  const map: Record<SubjectCategory, string> = {
    Sciences: CHART_COLORS.sciences,
    Humanities: CHART_COLORS.humanities,
    'Social Sciences': CHART_COLORS.socialSciences,
    Arts: CHART_COLORS.arts,
    Languages: CHART_COLORS.languages,
    Other: CHART_COLORS.other,
  };
  return map[cat] || CHART_COLORS.other;
}

export function getGradeDistribution(report: SchoolReport): GradeDistributionItem[] {
  const { subjects, curriculum } = report;
  const gradeMap = new Map<string, number>();

  const order = curriculum === 'NCEA' ? NCEA_GRADE_ORDER : curriculum === 'IB' ? IB_GRADE_ORDER : CAMBRIDGE_GRADE_ORDER;

  order.forEach(g => gradeMap.set(g, 0));
  subjects.forEach(s => {
    const g = s.grade || (curriculum === 'NCEA' ? 'Achieved' : curriculum === 'IB' ? '4' : 'C');
    gradeMap.set(g, (gradeMap.get(g) || 0) + 1);
  });

  const total = subjects.length;
  return order.map(grade => ({
    grade,
    count: gradeMap.get(grade) || 0,
    percentage: total > 0 ? ((gradeMap.get(grade) || 0) / total) * 100 : 0,
    fill: getGradeColor(grade, curriculum),
  })).filter(d => d.count > 0);
}

export function getLevelDistribution(report: SchoolReport): LevelDistributionItem[] {
  const { subjects, curriculum } = report;
  const levelMap = new Map<string, { subjects: SubjectResult[] }>();

  subjects.forEach(s => {
    const level = s.level || 'Unknown';
    if (!levelMap.has(level)) levelMap.set(level, { subjects: [] });
    levelMap.get(level)!.subjects.push(s);
  });

  const valueMap = curriculum === 'NCEA' ? NCEA_GRADE_VALUE : curriculum === 'IB' ? IB_GRADE_VALUE : CAMBRIDGE_GRADE_VALUE;
  const gradeOrder = curriculum === 'NCEA' ? NCEA_GRADE_ORDER : curriculum === 'IB' ? IB_GRADE_ORDER : CAMBRIDGE_GRADE_ORDER;

  return Array.from(levelMap.entries()).map(([level, { subjects: subs }]) => {
    const avgVal = subs.length > 0
      ? subs.reduce((sum, s) => sum + (valueMap[s.grade || ''] ?? 0), 0) / subs.length
      : 0;
    const maxVal = curriculum === 'NCEA' ? 4 : 7;
    const idx = Math.min(gradeOrder.length - 1, Math.max(0, Math.round(maxVal - avgVal)));
    const avgGrade = gradeOrder[idx] || subs[0]?.grade || '-';
    const credits = curriculum === 'NCEA' ? subs.reduce((sum, s) => sum + (s.credits || 0), 0) : undefined;
    return {
      level,
      count: subs.length,
      avgGrade,
      credits,
      fill: getCategoryColor(getSubjectCategory(subs[0]?.subjectName || '')),
    };
  }).sort((a, b) => b.count - a.count);
}

export function getCategoryDistribution(report: SchoolReport): CategoryDistributionItem[] {
  const { subjects, curriculum } = report;
  const catMap = new Map<SubjectCategory, SubjectResult[]>();

  subjects.forEach(s => {
    const cat = getSubjectCategory(s.subjectName);
    if (!catMap.has(cat)) catMap.set(cat, []);
    catMap.get(cat)!.push(s);
  });

  const valueMap = curriculum === 'NCEA' ? NCEA_GRADE_VALUE : curriculum === 'IB' ? IB_GRADE_VALUE : CAMBRIDGE_GRADE_VALUE;
  const gradeOrder = curriculum === 'NCEA' ? NCEA_GRADE_ORDER : curriculum === 'IB' ? IB_GRADE_ORDER : CAMBRIDGE_GRADE_ORDER;

  return Array.from(catMap.entries()).map(([category, subs]) => {
    const avgVal = subs.length > 0
      ? subs.reduce((sum, s) => sum + (valueMap[s.grade || ''] ?? 0), 0) / subs.length
      : 0;
    const maxVal = curriculum === 'NCEA' ? 4 : 7;
    const idx = Math.min(gradeOrder.length - 1, Math.max(0, Math.round(maxVal - avgVal)));
    const avgGrade = gradeOrder[idx] || subs[0]?.grade || '-';
    const credits = curriculum === 'NCEA' ? subs.reduce((sum, s) => sum + (s.credits || 0), 0) : undefined;
    return {
      category,
      subjectCount: subs.length,
      avgGrade,
      avgGradeValue: avgVal,
      credits,
      fill: getCategoryColor(category),
    };
  }).sort((a, b) => b.avgGradeValue - a.avgGradeValue);
}

export function getSubjectPerformance(report: SchoolReport): SubjectPerformanceItem[] {
  const { subjects, curriculum } = report;
  const valueMap = curriculum === 'NCEA' ? NCEA_GRADE_VALUE : curriculum === 'IB' ? IB_GRADE_VALUE : CAMBRIDGE_GRADE_VALUE;

  return subjects.map(s => {
    const cat = getSubjectCategory(s.subjectName);
    const gradeVal = valueMap[s.grade || ''] ?? 0;
    return {
      subject: s.subjectName,
      level: s.level || '-',
      grade: s.grade || '-',
      gradeValue: gradeVal,
      credits: s.credits,
      category: cat,
      fill: getGradeColor(s.grade || '', curriculum),
    };
  }).sort((a, b) => b.gradeValue - a.gradeValue);
}

export function getCurriculumSummary(report: SchoolReport): {
  curriculum: CurriculumType;
  label: string;
  value: number;
  max: number;
  unit: string;
  color: 'emerald' | 'amber' | 'rose';
} | null {
  const perf = report.overallPerformance;
  if (!perf) return null;

  if (report.curriculum === 'NCEA' && perf.nceaRankScore !== undefined) {
    return {
      curriculum: 'NCEA',
      label: 'NCEA Rank Score',
      value: perf.nceaRankScore,
      max: 320,
      unit: 'points',
      color: perf.nceaRankScore >= 200 ? 'emerald' : perf.nceaRankScore >= 140 ? 'amber' : 'rose',
    };
  }
  if (report.curriculum === 'IB' && perf.ibPoints !== undefined) {
    return {
      curriculum: 'IB',
      label: 'IB Points',
      value: perf.ibPoints,
      max: 45,
      unit: 'points',
      color: perf.ibPoints >= 36 ? 'emerald' : perf.ibPoints >= 24 ? 'amber' : 'rose',
    };
  }
  if (report.curriculum === 'Cambridge' && perf.ucasPoints !== undefined) {
    return {
      curriculum: 'Cambridge',
      label: 'UCAS Points',
      value: perf.ucasPoints,
      max: 168,
      unit: 'points',
      color: perf.ucasPoints >= 128 ? 'emerald' : perf.ucasPoints >= 80 ? 'amber' : 'rose',
    };
  }
  return null;
}

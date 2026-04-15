/**
 * School Report Parser Service
 * AI parsing is done via backend /api/ai/parse-report only; no client-side API keys.
 */
import { api } from './apiClient';
import type { SchoolReport, CurriculumType } from '../types';

/**
 * Detect curriculum type from report text (pure function; no AI).
 */
export function detectCurriculum(reportText: string): CurriculumType | null {
  const lowerText = reportText.toLowerCase();

  if (
    lowerText.includes('ib') ||
    lowerText.includes('international baccalaureate') ||
    lowerText.includes('theory of knowledge') ||
    lowerText.includes('extended essay') ||
    lowerText.includes('cas') ||
    (lowerText.includes('hl') && lowerText.includes('sl'))
  ) {
    return 'IB';
  }

  if (
    lowerText.includes('cambridge') ||
    lowerText.includes('cie') ||
    lowerText.includes('a-level') ||
    lowerText.includes('as-level') ||
    lowerText.includes('ucas') ||
    lowerText.includes('a*') ||
    lowerText.includes('a grade')
  ) {
    return 'Cambridge';
  }

  if (
    lowerText.includes('ncea') ||
    lowerText.includes('level 1') ||
    lowerText.includes('level 2') ||
    lowerText.includes('level 3') ||
    lowerText.includes('achievement standard') ||
    lowerText.includes('credits') ||
    lowerText.includes('excellence') ||
    lowerText.includes('merit') ||
    lowerText.includes('achieved')
  ) {
    return 'NCEA';
  }

  return null;
}

/**
 * Parse school report using backend AI (no client-side keys).
 */
export async function parseSchoolReport(
  reportText: string,
  schoolId?: string,
  studentId?: string,
  yearLevel?: number
): Promise<SchoolReport> {
  try {
    const data = await api.ai.parseSchoolReport(reportText, schoolId, studentId, yearLevel);
    return {
      ...data,
      reportDate: data.reportDate ?? new Date().toISOString(),
      parsedAt: data.parsedAt ?? new Date().toISOString(),
    } as SchoolReport;
  } catch (error) {
    console.error('Error parsing school report:', error);
    const detectedCurriculum = detectCurriculum(reportText) || 'NCEA';
    return {
      studentId: studentId || 'unknown',
      schoolId: schoolId || 'unknown',
      reportDate: new Date().toISOString(),
      yearLevel: yearLevel || 11,
      curriculum: detectedCurriculum,
      subjects: [],
      rawText: reportText,
      parsedAt: new Date().toISOString(),
    };
  }
}

/**
 * Parse report from file (text extraction is client-side; AI parsing via API).
 */
export async function parseReportFromFile(
  fileText: string,
  schoolId?: string,
  studentId?: string,
  yearLevel?: number
): Promise<SchoolReport> {
  return parseSchoolReport(fileText, schoolId, studentId, yearLevel);
}

/**
 * Validate parsed report (pure function; no API).
 */
export function validateParsedReport(report: SchoolReport): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!report.curriculum) {
    errors.push('Curriculum type is missing');
  }

  if (!report.subjects || report.subjects.length === 0) {
    errors.push('No subjects found in report');
  }

  if (!report.yearLevel || report.yearLevel < 9 || report.yearLevel > 13) {
    errors.push('Invalid year level');
  }

  if (report.curriculum === 'NCEA' && report.subjects) {
    report.subjects.forEach((subject, index) => {
      if (!subject.level?.match(/Level [123]/)) {
        errors.push(`Subject ${index + 1}: Invalid NCEA level`);
      }
      if (!['Excellence', 'Merit', 'Achieved'].includes(subject.grade || '')) {
        errors.push(`Subject ${index + 1}: Invalid NCEA grade`);
      }
    });
  }

  if (report.curriculum === 'IB' && report.subjects) {
    report.subjects.forEach((subject, index) => {
      if (!subject.level?.match(/(HL|SL)/)) {
        errors.push(`Subject ${index + 1}: Invalid IB level (should be HL or SL)`);
      }
      const score = parseInt(subject.grade || '0', 10);
      if (score < 1 || score > 7) {
        errors.push(`Subject ${index + 1}: Invalid IB score (should be 1-7)`);
      }
    });
  }

  if (report.curriculum === 'Cambridge' && report.subjects) {
    report.subjects.forEach((subject, index) => {
      if (!subject.level?.match(/(A-Level|AS-Level)/)) {
        errors.push(`Subject ${index + 1}: Invalid Cambridge level`);
      }
      if (!['A*', 'A', 'B', 'C', 'D', 'E', 'U'].includes(subject.grade || '')) {
        errors.push(`Subject ${index + 1}: Invalid Cambridge grade`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

import { useCallback, useState } from 'react';
import {
  detectCurriculum,
  parseSchoolReport,
  validateParsedReport,
} from '../services/reportParserService';
import type { SchoolReport } from '../types';

/**
 * Encapsulates the state machine + side effects for parsing a school report
 * (upload or paste). Pulled out of SchoolReportUpload.tsx so the component
 * itself can focus on rendering. The hook is also reusable from any other
 * surface that wants to drive the same parser (e.g. a CLI/dev page).
 *
 * Note: the artificial setTimeout delays in the original component existed to
 * give each "step" of the parsing UI a beat of perceived progress; preserved
 * here so the visual experience doesn't change.
 */

export const PARSING_STEPS = [
  { id: 'upload', label: 'Reading document', description: 'Extracting text from your report' },
  { id: 'detect', label: 'Detecting curriculum', description: 'Identifying NCEA, IB, or Cambridge' },
  { id: 'parse', label: 'Parsing subjects', description: 'AI extracting subject results' },
  { id: 'validate', label: 'Validating data', description: 'Checking for errors' },
  { id: 'complete', label: 'Complete', description: 'Ready for review' },
] as const;

const STEP_DELAY_MS = 500;
const SHORT_STEP_DELAY_MS = 300;
const MIN_TEXT_LENGTH = 50;

export interface UseSchoolReportProcessingOptions {
  studentId?: string;
  schoolId?: string;
  yearLevel?: number;
  onReportParsed?: (report: SchoolReport) => void;
}

export interface UseSchoolReportProcessingResult {
  isProcessing: boolean;
  currentStep: number;
  parsedReport: SchoolReport | null;
  validationResult: { isValid: boolean; errors: string[] } | null;
  error: string | null;
  /** Run the parser against pasted/extracted text. */
  processText: (text: string) => Promise<void>;
  /** Convenience: read a File and pass its text to processText. */
  processFile: (file: File) => Promise<void>;
  /** Clear all state so the user can start over. */
  reset: () => void;
  /** Mutate parsedReport in place (used by the editor UI). */
  updateParsedReport: (next: SchoolReport | null) => void;
}

export function useSchoolReportProcessing(
  opts: UseSchoolReportProcessingOptions = {},
): UseSchoolReportProcessingResult {
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [parsedReport, setParsedReport] = useState<SchoolReport | null>(null);
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    errors: string[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processText = useCallback(
    async (text: string) => {
      setError(null);
      setIsProcessing(true);
      setCurrentStep(0);

      try {
        await new Promise((r) => setTimeout(r, STEP_DELAY_MS));
        setCurrentStep(1);

        // Detection result is currently informational; parser also re-detects.
        detectCurriculum(text);
        await new Promise((r) => setTimeout(r, STEP_DELAY_MS));
        setCurrentStep(2);

        const report = await parseSchoolReport(text, opts.schoolId, opts.studentId, opts.yearLevel);
        await new Promise((r) => setTimeout(r, SHORT_STEP_DELAY_MS));
        setCurrentStep(3);

        const validation = validateParsedReport(report);
        setValidationResult(validation);
        await new Promise((r) => setTimeout(r, SHORT_STEP_DELAY_MS));
        setCurrentStep(4);

        setParsedReport(report);
        opts.onReportParsed?.(report);
      } catch (err) {
        console.error('Error parsing report:', err);
        setError(err instanceof Error ? err.message : 'Failed to parse report. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    },
    [opts.studentId, opts.schoolId, opts.yearLevel, opts.onReportParsed],
  );

  const processFile = useCallback(
    async (file: File) => {
      setError(null);

      // PDFs need extraction; ask user to paste plain text.
      if (file.type.includes('pdf')) {
        setError('PDF upload requires text extraction. Please copy and paste the report text instead, or use a plain text file.');
        return;
      }
      if (!file.type.includes('text') && !file.name.endsWith('.txt')) {
        setError('Please upload a text file (.txt) or paste your report text directly.');
        return;
      }

      try {
        const text = await file.text();
        if (text.trim().length < MIN_TEXT_LENGTH) {
          setError('The file appears to be empty or too short. Please check and try again.');
          return;
        }
        await processText(text);
      } catch {
        setError('Failed to read file. Please try pasting the text directly.');
      }
    },
    [processText],
  );

  const reset = useCallback(() => {
    setParsedReport(null);
    setValidationResult(null);
    setError(null);
    setCurrentStep(0);
  }, []);

  return {
    isProcessing,
    currentStep,
    parsedReport,
    validationResult,
    error,
    processText,
    processFile,
    reset,
    updateParsedReport: setParsedReport,
  };
}

export const SCHOOL_REPORT_MIN_TEXT_LENGTH = MIN_TEXT_LENGTH;

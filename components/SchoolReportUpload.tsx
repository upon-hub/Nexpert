/**
 * SchoolReportUpload.tsx
 * School report upload and AI parsing interface
 * Supports PDF/text upload, text paste, with results preview and editing
 */

import React, { useState, useCallback, useRef } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LabelList
} from 'recharts';
import {
  Upload,
  FileText,
  ClipboardPaste,
  Loader2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit3,
  Save,
  Trash2,
  Plus,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BarChart3
} from 'lucide-react';
import {
  parseSchoolReport,
  detectCurriculum,
  validateParsedReport
} from '../services/reportParserService';
import {
  getGradeDistribution,
  getLevelDistribution,
  getCategoryDistribution,
  getSubjectPerformance,
  getCurriculumSummary
} from '../services/reportAnalyticsService';
import { SchoolReport, SubjectResult, CurriculumType } from '../types';

// Parsing steps for progress display
const PARSING_STEPS = [
  { id: 'upload', label: 'Reading document', description: 'Extracting text from your report' },
  { id: 'detect', label: 'Detecting curriculum', description: 'Identifying NCEA, IB, or Cambridge' },
  { id: 'parse', label: 'Parsing subjects', description: 'AI extracting subject results' },
  { id: 'validate', label: 'Validating data', description: 'Checking for errors' },
  { id: 'complete', label: 'Complete', description: 'Ready for review' }
];

// Grade options by curriculum
const GRADE_OPTIONS = {
  NCEA: ['Excellence', 'Merit', 'Achieved', 'Not Achieved'],
  IB: ['7', '6', '5', '4', '3', '2', '1'],
  Cambridge: ['A*', 'A', 'B', 'C', 'D', 'E', 'U']
};

const LEVEL_OPTIONS = {
  NCEA: ['Level 1', 'Level 2', 'Level 3'],
  IB: ['HL', 'SL'],
  Cambridge: ['A-Level', 'AS-Level']
};

interface SchoolReportUploadProps {
  studentId?: string;
  schoolId?: string;
  yearLevel?: number;
  onReportParsed?: (report: SchoolReport) => void;
  onSaveReport?: (report: SchoolReport) => void;
  defaultCurriculum?: CurriculumType;
}

export const SchoolReportUpload: React.FC<SchoolReportUploadProps> = ({
  studentId,
  schoolId,
  yearLevel,
  onReportParsed,
  onSaveReport,
  defaultCurriculum
}) => {
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [pasteText, setPasteText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [parsedReport, setParsedReport] = useState<SchoolReport | null>(null);
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; errors: string[] } | null>(null);
  const [editingSubjectIndex, setEditingSubjectIndex] = useState<number | null>(null);
  const [showRawText, setShowRawText] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Process text through AI parser
  const processText = async (text: string) => {
    setError(null);
    setIsProcessing(true);
    setCurrentStep(0);

    try {
      // Step 1: Reading document
      await new Promise(r => setTimeout(r, 500));
      setCurrentStep(1);

      // Step 2: Detect curriculum
      const detectedCurriculum = detectCurriculum(text);
      await new Promise(r => setTimeout(r, 500));
      setCurrentStep(2);

      // Step 3: Parse with AI
      const report = await parseSchoolReport(text, schoolId, studentId, yearLevel);
      await new Promise(r => setTimeout(r, 300));
      setCurrentStep(3);

      // Step 4: Validate
      const validation = validateParsedReport(report);
      setValidationResult(validation);
      await new Promise(r => setTimeout(r, 300));
      setCurrentStep(4);

      // Step 5: Complete
      setParsedReport(report);
      onReportParsed?.(report);

    } catch (err) {
      console.error('Error parsing report:', err);
      setError(err instanceof Error ? err.message : 'Failed to parse report. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle file drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, []);

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  // Process uploaded file
  const handleFile = async (file: File) => {
    setError(null);

    // Check file type
    if (!file.type.includes('text') && !file.name.endsWith('.txt')) {
      // For PDF, we'd need a PDF parser - for now, just show a message
      if (file.type.includes('pdf')) {
        setError('PDF upload requires text extraction. Please copy and paste the report text instead, or use a plain text file.');
        return;
      }
      setError('Please upload a text file (.txt) or paste your report text directly.');
      return;
    }

    try {
      const text = await file.text();
      if (text.trim().length < 50) {
        setError('The file appears to be empty or too short. Please check and try again.');
        return;
      }
      await processText(text);
    } catch (err) {
      setError('Failed to read file. Please try pasting the text directly.');
    }
  };

  // Handle paste submit
  const handlePasteSubmit = () => {
    if (pasteText.trim().length < 50) {
      setError('Please paste more report content. The text seems too short to parse.');
      return;
    }
    processText(pasteText);
  };

  // Edit subject
  const updateSubject = (index: number, field: keyof SubjectResult, value: any) => {
    if (!parsedReport) return;

    const updatedSubjects = [...parsedReport.subjects];
    updatedSubjects[index] = {
      ...updatedSubjects[index],
      [field]: value
    };

    setParsedReport({
      ...parsedReport,
      subjects: updatedSubjects
    });
  };

  // Add new subject
  const addSubject = () => {
    if (!parsedReport) return;

    const newSubject: SubjectResult = {
      subjectName: 'New Subject',
      level: LEVEL_OPTIONS[parsedReport.curriculum][0],
      grade: GRADE_OPTIONS[parsedReport.curriculum][0],
      credits: parsedReport.curriculum === 'NCEA' ? 0 : undefined
    };

    setParsedReport({
      ...parsedReport,
      subjects: [...parsedReport.subjects, newSubject]
    });
    setEditingSubjectIndex(parsedReport.subjects.length);
  };

  // Remove subject
  const removeSubject = (index: number) => {
    if (!parsedReport) return;

    setParsedReport({
      ...parsedReport,
      subjects: parsedReport.subjects.filter((_, i) => i !== index)
    });
    setEditingSubjectIndex(null);
  };

  // Save report
  const handleSave = () => {
    if (parsedReport) {
      onSaveReport?.(parsedReport);
    }
  };

  // Reset to start over
  const handleReset = () => {
    setParsedReport(null);
    setValidationResult(null);
    setPasteText('');
    setError(null);
    setCurrentStep(0);
  };

  const curriculumSummary = parsedReport ? getCurriculumSummary(parsedReport) : null;

  // Fixed color classes for performance summary (Tailwind needs static classes)
  const summaryColorClasses: Record<string, string> = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-600 [&_.bar]:bg-emerald-500',
    amber: 'bg-amber-50 border-amber-200 text-amber-600 [&_.bar]:bg-amber-500',
    rose: 'bg-rose-50 border-rose-200 text-rose-600 [&_.bar]:bg-rose-500',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
        <h2 className="text-xl font-medium text-white flex items-center gap-2">
          <FileText className="w-6 h-6" />
          School Report Upload
        </h2>
        <p className="text-indigo-100 text-sm mt-1">
          Upload or paste your school report for AI-powered parsing
        </p>
      </div>

      <div className="p-6">
        {/* Input Mode Selector (when no report parsed) */}
        {!parsedReport && !isProcessing && (
          <>
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setInputMode('upload')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                  inputMode === 'upload'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Upload className="w-4 h-4" />
                Upload File
              </button>
              <button
                onClick={() => setInputMode('paste')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                  inputMode === 'paste'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <ClipboardPaste className="w-4 h-4" />
                Paste Text
              </button>
            </div>

            {/* Upload Mode */}
            {inputMode === 'upload' && (
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`
                  border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all
                  ${isDragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
                  }
                `}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.text"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-indigo-500' : 'text-gray-400'}`} />
                <p className="text-gray-600 font-medium">
                  {isDragging ? 'Drop your report here' : 'Drag & drop your report file'}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  or click to browse (supports .txt files)
                </p>
                <p className="text-xs text-gray-400 mt-4">
                  For PDF reports, please copy and paste the text using the "Paste Text" option
                </p>
              </div>
            )}

            {/* Paste Mode */}
            {inputMode === 'paste' && (
              <div className="space-y-4">
                <textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste your school report text here...

Example:
- Subject names and grades
- NCEA credits or IB scores
- Any achievement standards or assessment results

The AI will automatically detect your curriculum type and extract the relevant information."
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none text-sm"
                />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">
                    {pasteText.length} characters
                  </span>
                  <button
                    onClick={handlePasteSubmit}
                    disabled={pasteText.trim().length < 50}
                    className="py-2 px-6 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Parse Report
                  </button>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-700 font-medium">Error</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Processing State */}
        {isProcessing && (
          <div className="py-4">
            <div className="flex justify-center mb-6">
              <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 text-center mb-6">
              Parsing Your Report
            </h3>

            {/* Progress Steps */}
            <div className="max-w-md mx-auto space-y-3">
              {PARSING_STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                    index < currentStep
                      ? 'bg-green-50'
                      : index === currentStep
                      ? 'bg-indigo-50 shimmer'
                      : 'bg-gray-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    index < currentStep
                      ? 'bg-green-500 text-white'
                      : index === currentStep
                      ? 'bg-indigo-500 text-white'
                      : 'bg-gray-300 text-gray-500'
                  }`}>
                    {index < currentStep ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : index === currentStep ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <span className="text-sm">{index + 1}</span>
                    )}
                  </div>
                  <div>
                    <p className={`font-medium ${
                      index <= currentStep ? 'text-gray-800' : 'text-gray-400'
                    }`}>
                      {step.label}
                    </p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Parsed Results */}
        {parsedReport && !isProcessing && (
          <div className="space-y-4">
            {/* Success Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Report Parsed Successfully</h3>
                  <p className="text-sm text-gray-500">
                    Detected: <span className="font-medium text-indigo-600">{parsedReport.curriculum}</span>
                    {parsedReport.yearLevel && ` | Year ${parsedReport.yearLevel}`}
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Parse Another
              </button>
            </div>

            {/* Validation Warnings */}
            {validationResult && !validationResult.isValid && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-amber-700 font-medium">Validation Warnings</p>
                    <ul className="mt-2 space-y-1">
                      {validationResult.errors.map((err, idx) => (
                        <li key={idx} className="text-sm text-amber-600">
                          {err}
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-amber-500 mt-2">
                      You can edit the subjects below to fix any issues.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Performance Summary */}
            {curriculumSummary && (
              <div className={`rounded-xl p-5 border ${summaryColorClasses[curriculumSummary.color] || summaryColorClasses.emerald}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    <span className="font-semibold text-gray-800">{curriculumSummary.label}</span>
                  </div>
                  <span className="text-lg font-medium">
                    {curriculumSummary.value}
                  </span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="bar h-full rounded-full transition-all duration-500"
                    style={{ width: `${(curriculumSummary.value / curriculumSummary.max) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2 text-right">
                  out of {curriculumSummary.max} possible {curriculumSummary.unit}
                </p>
              </div>
            )}

            {/* Performance Analytics Charts */}
            {parsedReport && parsedReport.subjects.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  Performance Analytics
                </h4>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Grade Distribution (Pie) */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">
                      Grade Distribution ({parsedReport.curriculum})
                    </h5>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getGradeDistribution(parsedReport)}
                            dataKey="count"
                            nameKey="grade"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={({ grade, count, percentage }) => `${grade}: ${count} (${percentage.toFixed(0)}%)`}
                          >
                            {getGradeDistribution(parsedReport).map((entry, index) => (
                              <Cell key={index} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number, _name: string, props: { payload: { grade: string; percentage: number } }) =>
                            [`${value} (${props.payload.percentage.toFixed(1)}%)`, props.payload.grade]
                          } />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Performance by Level */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">
                      Performance by Level ({parsedReport.curriculum})
                    </h5>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getLevelDistribution(parsedReport)} layout="vertical" margin={{ left: 20, right: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis type="number" domain={[0, 'auto']} />
                          <YAxis type="category" dataKey="level" width={70} tick={{ fontSize: 12 }} />
                          <Tooltip
                            formatter={(value: number, _name: string, props: { payload: { level: string; count: number; avgGrade: string; credits?: number } }) => {
                              const p = props.payload;
                              return [`${p.count} subjects · Avg: ${p.avgGrade}`, p.credits != null ? `Credits: ${p.credits}` : null].filter(Boolean);
                            }}
                          />
                          <Bar dataKey="count" fill="#2f785a" radius={[0, 4, 4, 0]}>
                            <LabelList dataKey="avgGrade" position="right" />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Performance by Subject Category */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4 lg:col-span-2">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">
                      Performance by Subject Category
                    </h5>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getCategoryDistribution(parsedReport)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip
                            formatter={(value: number, _name: string, props: { payload: { category: string; subjectCount: number; avgGrade: string; credits?: number } }) => {
                              const p = props.payload;
                              return [`${p.subjectCount} subjects`, `Avg: ${p.avgGrade}`, p.credits != null ? `Credits: ${p.credits}` : null].filter(Boolean);
                            }}
                          />
                          <Bar dataKey="subjectCount" fill="#c9a227" radius={[4, 4, 0, 0]} name="Subjects" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Subject Performance Breakdown */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4 lg:col-span-2">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">
                      Subject Performance Breakdown
                    </h5>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getSubjectPerformance(parsedReport)} layout="vertical" margin={{ left: 10, right: 30 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis type="number" domain={[0, 8]} tick={{ fontSize: 10 }} />
                          <YAxis type="category" dataKey="subject" width={120} tick={{ fontSize: 11 }} />
                          <Tooltip
                            formatter={(value: number, _name: string, props: { payload: { subject: string; level: string; grade: string; credits?: number; category: string } }) => {
                              const p = props.payload;
                              return [`${p.level} · ${p.grade}`, p.category, p.credits != null ? `Credits: ${p.credits}` : null].filter(Boolean);
                            }}
                          />
                          <Bar dataKey="gradeValue" radius={[0, 4, 4, 0]}>
                            {getSubjectPerformance(parsedReport).map((entry, index) => (
                              <Cell key={index} fill={entry.fill} />
                            ))}
                            <LabelList dataKey="grade" position="right" fontSize={10} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Subjects Table */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-600" />
                  Subjects ({parsedReport.subjects.length})
                </h4>
                <button
                  onClick={addSubject}
                  className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add Subject
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left py-2 px-4 text-sm font-medium text-gray-600">Subject</th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-gray-600">Level</th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-gray-600">Grade</th>
                      {parsedReport.curriculum === 'NCEA' && (
                        <th className="text-left py-2 px-4 text-sm font-medium text-gray-600">Credits</th>
                      )}
                      <th className="text-center py-2 px-4 text-sm font-medium text-gray-600 w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedReport.subjects.map((subject, index) => (
                      <tr
                        key={index}
                        className={`border-b border-gray-100 ${
                          editingSubjectIndex === index ? 'bg-indigo-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className="py-3 px-4">
                          {editingSubjectIndex === index ? (
                            <input
                              type="text"
                              value={subject.subjectName}
                              onChange={(e) => updateSubject(index, 'subjectName', e.target.value)}
                              className="w-full px-2 py-1 border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500 text-sm"
                            />
                          ) : (
                            <span className="text-sm text-gray-800">{subject.subjectName}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {editingSubjectIndex === index ? (
                            <select
                              value={subject.level}
                              onChange={(e) => updateSubject(index, 'level', e.target.value)}
                              className="px-2 py-1 border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500 text-sm"
                            >
                              {LEVEL_OPTIONS[parsedReport.curriculum].map(level => (
                                <option key={level} value={level}>{level}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-sm text-gray-600">{subject.level}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {editingSubjectIndex === index ? (
                            <select
                              value={subject.grade || ''}
                              onChange={(e) => updateSubject(index, 'grade', e.target.value)}
                              className="px-2 py-1 border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500 text-sm"
                            >
                              {GRADE_OPTIONS[parsedReport.curriculum].map(grade => (
                                <option key={grade} value={grade}>{grade}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`inline-block px-2 py-0.5 rounded text-sm font-medium ${
                              subject.grade === 'Excellence' || subject.grade === '7' || subject.grade === 'A*'
                                ? 'bg-emerald-100 text-emerald-700'
                                : subject.grade === 'Merit' || subject.grade === '6' || subject.grade === 'A'
                                ? 'bg-blue-100 text-blue-700'
                                : subject.grade === 'Achieved' || subject.grade === '5' || subject.grade === 'B'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {subject.grade}
                            </span>
                          )}
                        </td>
                        {parsedReport.curriculum === 'NCEA' && (
                          <td className="py-3 px-4">
                            {editingSubjectIndex === index ? (
                              <input
                                type="number"
                                min="0"
                                max="24"
                                value={subject.credits || 0}
                                onChange={(e) => updateSubject(index, 'credits', parseInt(e.target.value) || 0)}
                                className="w-10 px-2 py-1 border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500 text-sm"
                              />
                            ) : (
                              <span className="text-sm text-gray-600">{subject.credits || 0}</span>
                            )}
                          </td>
                        )}
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            {editingSubjectIndex === index ? (
                              <button
                                onClick={() => setEditingSubjectIndex(null)}
                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                title="Done"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => setEditingSubjectIndex(index)}
                                className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                                title="Edit"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => removeSubject(index)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Remove"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {parsedReport.subjects.length === 0 && (
                      <tr>
                        <td colSpan={parsedReport.curriculum === 'NCEA' ? 5 : 4} className="py-4 text-center text-gray-500">
                          No subjects found. Click "Add Subject" to add manually.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Raw Text Toggle */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowRawText(!showRawText)}
                className="w-full bg-gray-50 px-4 py-3 flex items-center justify-between hover:bg-gray-100 transition-colors"
              >
                <span className="font-medium text-gray-700 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Original Report Text
                </span>
                {showRawText ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>
              {showRawText && (
                <div className="p-4 bg-gray-50 border-t border-gray-200">
                  <pre className="text-xs text-gray-600 whitespace-pre-wrap max-h-64 overflow-y-auto font-mono">
                    {parsedReport.rawText}
                  </pre>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleReset}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Parse Another Report
              </button>
              {onSaveReport && (
                <button
                  onClick={handleSave}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Save to Profile
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchoolReportUpload;

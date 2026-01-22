/**
 * School Report Parser Service
 * Uses AI to parse school reports and extract structured data
 */

import { GoogleGenAI } from "@google/genai";
import { SchoolReport, SubjectResult, CurriculumType } from '../types';
import { cambridgeService } from './cambridgeService';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY || '' });

/**
 * Detect curriculum type from report text
 */
export const detectCurriculum = (reportText: string): CurriculumType | null => {
  const lowerText = reportText.toLowerCase();
  
  // IB indicators
  if (lowerText.includes('ib') || 
      lowerText.includes('international baccalaureate') ||
      lowerText.includes('theory of knowledge') ||
      lowerText.includes('extended essay') ||
      lowerText.includes('cas') ||
      lowerText.includes('hl') && lowerText.includes('sl')) {
    return 'IB';
  }
  
  // Cambridge indicators
  if (lowerText.includes('cambridge') ||
      lowerText.includes('cie') ||
      lowerText.includes('a-level') ||
      lowerText.includes('as-level') ||
      lowerText.includes('ucas') ||
      lowerText.includes('a*') || lowerText.includes('a grade')) {
    return 'Cambridge';
  }
  
  // NCEA indicators
  if (lowerText.includes('ncea') ||
      lowerText.includes('level 1') ||
      lowerText.includes('level 2') ||
      lowerText.includes('level 3') ||
      lowerText.includes('achievement standard') ||
      lowerText.includes('credits') ||
      lowerText.includes('excellence') ||
      lowerText.includes('merit') ||
      lowerText.includes('achieved')) {
    return 'NCEA';
  }
  
  return null;
};

/**
 * Parse school report using Gemini AI
 */
export const parseSchoolReport = async (
  reportText: string,
  schoolId?: string,
  studentId?: string,
  yearLevel?: number
): Promise<SchoolReport> => {
  const detectedCurriculum = detectCurriculum(reportText) || 'NCEA';
  
  const model = ai.getGenerativeModel({ 
    model: "gemini-3-flash-preview" // Using flash for faster parsing
  });

  const prompt = `
You are a school report parser. Extract structured data from the following school report.

REPORT TEXT:
${reportText}

Please extract the following information and return ONLY valid JSON (no markdown, no code blocks):

{
  "curriculum": "${detectedCurriculum}",
  "yearLevel": ${yearLevel || 'null'},
  "subjects": [
    {
      "subjectName": "Subject name",
      "level": "Level 1/2/3 or HL/SL or A-Level/AS-Level",
      "grade": "Grade (Excellence/Merit/Achieved for NCEA, 1-7 for IB, A*-U for Cambridge)",
      "credits": 0 (for NCEA only),
      "assessmentType": "Internal/External/Coursework/Exam"
    }
  ],
  "overallPerformance": {
    "nceaRankScore": 0 (if NCEA),
    "ibPoints": 0 (if IB),
    "cambridgeGrades": [] (if Cambridge),
    "ucasPoints": 0 (if Cambridge)
  }
}

For NCEA reports:
- Extract subject names and levels (Level 1, 2, or 3)
- Extract grades: Excellence, Merit, or Achieved
- Extract credits for each subject
- Calculate Rank Score if possible (Excellence=4, Merit=3, Achieved=2 per credit, max 80 credits)

For IB reports:
- Extract subject names and levels (HL or SL)
- Extract scores (1-7 scale)
- Calculate total IB points (sum of 6 subjects + TOK/EE bonus, max 45)

For Cambridge reports:
- Extract subject names and levels (A-Level or AS-Level)
- Extract grades (A*, A, B, C, D, E, U)
- Calculate UCAS points

Return ONLY the JSON object, no other text.
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean up response (remove markdown code blocks if present)
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const parsed = JSON.parse(text);
    
    // Calculate performance metrics if not provided
    let overallPerformance = parsed.overallPerformance || {};
    
    if (detectedCurriculum === 'NCEA' && parsed.subjects) {
      // Calculate Rank Score from subjects
      let rankScore = 0;
      parsed.subjects.forEach((subject: any) => {
        if (subject.level === 'Level 3' && subject.credits) {
          const gradeMultiplier: Record<string, number> = {
            'Excellence': 4,
            'Merit': 3,
            'Achieved': 2
          };
          const multiplier = gradeMultiplier[subject.grade] || 0;
          rankScore += subject.credits * multiplier;
        }
      });
      overallPerformance.nceaRankScore = Math.min(320, rankScore); // Max Rank Score is 320
    }
    
    if (detectedCurriculum === 'IB' && parsed.subjects) {
      // Calculate IB points
      let ibPoints = 0;
      parsed.subjects.forEach((subject: any) => {
        const score = parseInt(subject.grade) || 0;
        if (score >= 1 && score <= 7) {
          ibPoints += score;
        }
      });
      // Add TOK/EE bonus (typically 0-3 points)
      overallPerformance.ibPoints = Math.min(45, ibPoints);
    }
    
    if (detectedCurriculum === 'Cambridge' && parsed.subjects) {
      // Calculate UCAS points
      const cambridgeGrades = parsed.subjects.map((s: any) => ({
        subject: s.subjectName,
        level: s.level.includes('A-Level') ? 'A-Level' : 'AS-Level',
        grade: s.grade
      }));
      
      const ucasPoints = cambridgeService.calculateTotalUCASPoints(cambridgeGrades);
      overallPerformance.ucasPoints = ucasPoints;
      overallPerformance.cambridgeGrades = parsed.subjects.map((s: any) => s.grade);
    }
    
    const schoolReport: SchoolReport = {
      studentId: studentId || 'unknown',
      schoolId: schoolId || 'unknown',
      reportDate: new Date().toISOString(),
      yearLevel: parsed.yearLevel || yearLevel || 11,
      curriculum: parsed.curriculum || detectedCurriculum,
      subjects: parsed.subjects || [],
      overallPerformance,
      rawText: reportText,
      parsedAt: new Date().toISOString()
    };
    
    return schoolReport;
  } catch (error) {
    console.error('Error parsing school report:', error);
    
    // Return fallback report
    return {
      studentId: studentId || 'unknown',
      schoolId: schoolId || 'unknown',
      reportDate: new Date().toISOString(),
      yearLevel: yearLevel || 11,
      curriculum: detectedCurriculum,
      subjects: [],
      rawText: reportText,
      parsedAt: new Date().toISOString()
    };
  }
};

/**
 * Parse report from file (text extraction would happen client-side)
 */
export const parseReportFromFile = async (
  fileText: string,
  schoolId?: string,
  studentId?: string,
  yearLevel?: number
): Promise<SchoolReport> => {
  return parseSchoolReport(fileText, schoolId, studentId, yearLevel);
};

/**
 * Validate parsed report
 */
export const validateParsedReport = (report: SchoolReport): {
  isValid: boolean;
  errors: string[];
} => {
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
  
  // Validate subjects based on curriculum
  if (report.curriculum === 'NCEA') {
    report.subjects.forEach((subject, index) => {
      if (!subject.level.match(/Level [123]/)) {
        errors.push(`Subject ${index + 1}: Invalid NCEA level`);
      }
      if (!['Excellence', 'Merit', 'Achieved'].includes(subject.grade || '')) {
        errors.push(`Subject ${index + 1}: Invalid NCEA grade`);
      }
    });
  }
  
  if (report.curriculum === 'IB') {
    report.subjects.forEach((subject, index) => {
      if (!subject.level.match(/(HL|SL)/)) {
        errors.push(`Subject ${index + 1}: Invalid IB level (should be HL or SL)`);
      }
      const score = parseInt(subject.grade || '0');
      if (score < 1 || score > 7) {
        errors.push(`Subject ${index + 1}: Invalid IB score (should be 1-7)`);
      }
    });
  }
  
  if (report.curriculum === 'Cambridge') {
    report.subjects.forEach((subject, index) => {
      if (!subject.level.match(/(A-Level|AS-Level)/)) {
        errors.push(`Subject ${index + 1}: Invalid Cambridge level`);
      }
      if (!['A*', 'A', 'B', 'C', 'D', 'E', 'U'].includes(subject.grade || '')) {
        errors.push(`Subject ${index + 1}: Invalid Cambridge grade`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

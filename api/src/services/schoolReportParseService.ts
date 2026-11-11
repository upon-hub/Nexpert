/**
 * Server-side school report parsing. Uses Azure Foundry on the backend; no keys in frontend.
 */
import { callAzureOpenAI } from './ai/providers/azure.js';
import type { ProviderConfig } from './ai/types.js';

export type CurriculumType = 'NCEA' | 'IB' | 'Cambridge';

export interface SubjectResult {
  subjectName: string;
  level: string;
  grade?: string;
  credits?: number;
  assessmentType?: string;
}

export interface SchoolReportPayload {
  studentId: string;
  schoolId: string;
  reportDate: string;
  yearLevel: number;
  curriculum: CurriculumType;
  subjects: SubjectResult[];
  overallPerformance?: {
    nceaRankScore?: number;
    ibPoints?: number;
    cambridgeGrades?: string[];
    ucasPoints?: number;
  };
  rawText?: string;
  parsedAt: string;
}

const NCEA_GRADE_MULT: Record<string, number> = { Excellence: 4, Merit: 3, Achieved: 2 };
const UCAS_A_LEVEL: Record<string, number> = { 'A*': 56, A: 48, B: 40, C: 32, D: 24, E: 16 };
const UCAS_AS_LEVEL: Record<string, number> = { 'A*': 28, A: 24, B: 20, C: 16, D: 12, E: 8 };

const REPORT_MODEL = process.env.AZURE_FOUNDRY_REPORT_MODEL || 'DeepSeek-V4-Pro';
const REPORT_CONFIG: ProviderConfig = {
  name: 'azure_openai',
  model: REPORT_MODEL,
  maxTokens: 2048,
  temperature: 0,
  supportsJson: true,
};

function detectCurriculum(reportText: string): CurriculumType | null {
  const t = reportText.toLowerCase();
  if ((t.includes('ib') || t.includes('international baccalaureate') || t.includes('theory of knowledge') || (t.includes('hl') && t.includes('sl')))) return 'IB';
  if ((t.includes('cambridge') || t.includes('cie') || t.includes('a-level') || t.includes('ucas') || t.includes('a*'))) return 'Cambridge';
  if ((t.includes('ncea') || t.includes('level 1') || t.includes('level 2') || t.includes('level 3') || t.includes('achievement standard') || t.includes('credits'))) return 'NCEA';
  return null;
}

function calculateUCAS(subjects: { level: string; grade: string }[]): number {
  let total = 0;
  for (const s of subjects) {
    const isA = /a-level|a level/i.test(s.level);
    const map = isA ? UCAS_A_LEVEL : UCAS_AS_LEVEL;
    total += map[s.grade] ?? 0;
  }
  return total;
}

function parseJsonBlock(text: string): {
  curriculum: string;
  yearLevel?: number;
  subjects: SubjectResult[];
  overallPerformance?: Record<string, number | string[]>;
} {
  const cleaned = text
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Report parser response did not contain JSON');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function parseSchoolReportServer(
  reportText: string,
  schoolId?: string,
  studentId?: string,
  yearLevel?: number
): Promise<SchoolReportPayload> {
  const apiKey = process.env.AZURE_FOUNDRY_API_KEY || process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_FOUNDRY_BASE_URL || process.env.AZURE_OPENAI_ENDPOINT;
  if (!apiKey || !endpoint) {
    throw new Error('Azure Foundry is not configured');
  }

  const detectedCurriculum = detectCurriculum(reportText) || 'NCEA';

  const prompt = `You are a school report parser. Extract structured data from the following school report.

REPORT TEXT:
${reportText.slice(0, 30000)}

Return ONLY a valid JSON object (no markdown, no code blocks) with this shape:
{
  "curriculum": "${detectedCurriculum}",
  "yearLevel": ${yearLevel ?? 'null'},
  "subjects": [
    {
      "subjectName": "string",
      "level": "Level 1/2/3 or HL/SL or A-Level/AS-Level",
      "grade": "Excellence/Merit/Achieved or 1-7 or A*-U",
      "credits": 0,
      "assessmentType": "Internal/External/Coursework/Exam"
    }
  ],
  "overallPerformance": {
    "nceaRankScore": 0,
    "ibPoints": 0,
    "cambridgeGrades": [],
    "ucasPoints": 0
  }
}

Rules: NCEA use Level 1/2/3 and Excellence/Merit/Achieved. IB use HL/SL and 1-7. Cambridge use A-Level/AS-Level and A*-U. Return only the JSON.`;

  try {
    const response = await callAzureOpenAI(REPORT_CONFIG, prompt, 'Return only the JSON object.');
    const parsed = parseJsonBlock(response.text);

    let overall = parsed.overallPerformance || {};
    const subjects = parsed.subjects || [];

    if (detectedCurriculum === 'NCEA' && subjects.length) {
      let rankScore = 0;
      for (const s of subjects) {
        if (s.level === 'Level 3' && s.credits) {
          const mult = NCEA_GRADE_MULT[s.grade || ''] ?? 0;
          rankScore += s.credits * mult;
        }
      }
      (overall as Record<string, number>).nceaRankScore = Math.min(320, rankScore);
    }
    if (detectedCurriculum === 'IB' && subjects.length) {
      let pts = 0;
      for (const s of subjects) {
        const n = parseInt(String(s.grade), 10);
        if (n >= 1 && n <= 7) pts += n;
      }
      (overall as Record<string, number>).ibPoints = Math.min(45, pts);
    }
    if (detectedCurriculum === 'Cambridge' && subjects.length) {
      (overall as Record<string, number>).ucasPoints = calculateUCAS(
        subjects.map((s) => ({ level: s.level, grade: s.grade || '' }))
      );
      (overall as Record<string, string[]>).cambridgeGrades = subjects.map((s) => s.grade || '');
    }

    return {
      studentId: studentId || 'unknown',
      schoolId: schoolId || 'unknown',
      reportDate: new Date().toISOString(),
      yearLevel: parsed.yearLevel ?? yearLevel ?? 11,
      curriculum: (parsed.curriculum as CurriculumType) || detectedCurriculum,
      subjects,
      overallPerformance: overall as SchoolReportPayload['overallPerformance'],
      rawText: reportText,
      parsedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Report parse error:', err);
    return {
      studentId: studentId || 'unknown',
      schoolId: schoolId || 'unknown',
      reportDate: new Date().toISOString(),
      yearLevel: yearLevel ?? 11,
      curriculum: detectedCurriculum,
      subjects: [],
      rawText: reportText,
      parsedAt: new Date().toISOString(),
    };
  }
}

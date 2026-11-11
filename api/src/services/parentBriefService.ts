/**
 * Parent meeting brief generator — given a student's full door context, calls
 * Azure Foundry GPT-5.4-mini for a counsellor-facing parent meeting brief.
 *
 * Stubbed gracefully: if Azure Foundry is not configured, returns a deterministic
 * structured brief built from the engine output. The demo therefore works
 * end-to-end without any external API key.
 */
import { callAzureOpenAI } from './ai/providers/azure.js';
import type { ProviderConfig } from './ai/types.js';

export interface ParentBriefInput {
  student: {
    name: string;
    year_level: number;
    curriculum: string;
    projected_ncea_rank_score: number | null;
    projected_ib_points: number | null;
    projected_cie_ucas_points: number | null;
    subjects: string[];
    strong_subjects: string[];
  };
  doors: Array<{
    display_name: string;
    short_label: string;
    country?: string;
    status: string;
    trajectory: string;
    rationale: string;
    gap_summary: any;
  }>;
}

export interface ParentBriefOutput {
  key_points: string[];
  recommendation: string;
  generated_by: 'azure' | 'fallback';
  generated_at: string;
}

const PARENT_BRIEF_MODEL = process.env.AZURE_FOUNDRY_PARENT_BRIEF_MODEL || 'DeepSeek-V4-Pro';

const PARENT_BRIEF_CONFIG: ProviderConfig = {
  name: 'azure_openai',
  model: PARENT_BRIEF_MODEL,
  maxTokens: 1024,
  temperature: 0.4,
  supportsJson: true,
};

function buildPrompt(input: ParentBriefInput): string {
  const s = input.student;
  const scoreLine = s.curriculum === 'NCEA'
    ? `Projected NCEA Rank Score: ${s.projected_ncea_rank_score ?? 'unknown'} / 320`
    : s.curriculum === 'IB'
      ? `Projected IB points: ${s.projected_ib_points ?? 'unknown'} / 45`
      : `Projected UCAS tariff: ${s.projected_cie_ucas_points ?? 'unknown'}`;

  const doorsBlock = input.doors
    .map(d => `- ${d.display_name} (${d.country ?? ''}): ${d.status} / ${d.trajectory} — ${d.rationale}`)
    .join('\n');

  return `You are an experienced NZ school careers counsellor preparing a 5-minute parent meeting brief.

STUDENT
Name: ${s.name}
Year level: ${s.year_level}
Curriculum: ${s.curriculum}
${scoreLine}
Current subjects: ${s.subjects.join(', ')}
Strong subjects: ${s.strong_subjects.join(', ') || 'not yet identified'}

UNIVERSITY DOOR STATUS (auto-computed)
${doorsBlock}

TASK
Produce a parent meeting brief with EXACTLY this JSON structure:
{
  "key_points": ["5 numbered bullet points covering: where the student stands, the single biggest risk, one strong opportunity, what action to take this term, backup pathway if applicable. Each <= 30 words. Plain English. No jargon."],
  "recommendation": "One sentence: the specific action the parents should agree to in the meeting."
}

Be specific. Reference the student by first name. Quote scores precisely. Do NOT invent facts not in the data above. Output JSON only.`;
}

function parseJsonBlock(text: string): any {
  const cleaned = text
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Parent brief response did not contain JSON');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function fallbackBrief(input: ParentBriefInput): ParentBriefOutput {
  const s = input.student;
  const firstName = s.name.split(' ')[0];
  const atRisk = input.doors.filter(d => d.trajectory === 'AT_RISK' || d.trajectory === 'BEHIND');
  const open = input.doors.filter(d => d.status === 'OPEN');
  const closed = input.doors.filter(d => d.status === 'CLOSED' || d.status === 'EFFECTIVELY_CLOSED');
  const topRisk = atRisk[0];

  const scoreSummary = s.curriculum === 'NCEA'
    ? `Rank Score projection: ${s.projected_ncea_rank_score ?? '?'}/320`
    : s.curriculum === 'IB'
      ? `IB projection: ${s.projected_ib_points ?? '?'}/45`
      : `UCAS projection: ${s.projected_cie_ucas_points ?? '?'}`;

  const points: string[] = [];
  points.push(`${firstName} is currently in Year ${s.year_level} on ${s.curriculum}. ${scoreSummary}.`);
  if (open.length) points.push(`${open.length} university pathway${open.length > 1 ? 's are' : ' is'} currently OPEN — strongest fit: ${open[0].display_name}.`);
  if (topRisk) points.push(`Biggest risk: ${topRisk.display_name} is ${topRisk.trajectory}. ${topRisk.rationale}`);
  if (closed.length) points.push(`${closed.length} pathway${closed.length > 1 ? 's have' : ' has'} effectively closed — recommend redirecting attention.`);
  points.push(`Strong subjects identified: ${s.strong_subjects.join(', ') || 'none yet — assessment needed'}.`);

  const recommendation = topRisk
    ? `Address the ${topRisk.short_label} gap this term by reviewing ${topRisk.gap_summary?.subject_gaps?.join(', ') || 'projected score progress'}.`
    : `${firstName} is on track — focus this term on consolidating strong subjects and confirming target university.`;

  return {
    key_points: points,
    recommendation,
    generated_by: 'fallback',
    generated_at: new Date().toISOString(),
  };
}

export async function generateParentBrief(input: ParentBriefInput): Promise<ParentBriefOutput> {
  const apiKey = process.env.AZURE_FOUNDRY_API_KEY || process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_FOUNDRY_BASE_URL || process.env.AZURE_OPENAI_ENDPOINT;
  if (!apiKey || !endpoint) {
    console.log('[parentBrief] Azure Foundry not configured — using deterministic fallback');
    return fallbackBrief(input);
  }

  try {
    const response = await callAzureOpenAI(
      PARENT_BRIEF_CONFIG,
      buildPrompt(input),
      'Return only the JSON object. No markdown, no commentary.'
    );

    const parsed = parseJsonBlock(response.text);

    return {
      key_points: Array.isArray(parsed.key_points) ? parsed.key_points.slice(0, 7) : [],
      recommendation: typeof parsed.recommendation === 'string' ? parsed.recommendation : '',
      generated_by: 'azure',
      generated_at: new Date().toISOString(),
    };
  } catch (e) {
    console.error('[parentBrief] Azure call failed, using fallback:', e);
    return fallbackBrief(input);
  }
}

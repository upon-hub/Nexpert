/**
 * Pre-model filtering: No request reaches the AI model without verification.
 * Validates intent, content, and scope before forwarding to the model.
 */

export type FilterResult =
  | { allowed: true }
  | { allowed: false; reason: string };

// Academic/career planning keywords - requests should relate to these
const ALLOWED_TOPICS = [
  'ncea', 'ib', 'cambridge', 'atar', 'ucas', 'rank score',
  'university', 'degree', 'major', 'subject', 'curriculum',
  'career', 'pathway', 'scholarship', 'application',
  'assessment', 'riasec', 'tahatu', 'plan', 'strategy',
  'year 11', 'year 12', 'year 13', 'level 1', 'level 2', 'level 3',
  'hl', 'sl', 'achievement standard', 'prerequisite',
  'nz', 'australia', 'au', 'go8', 'nz8',
  'study', 'academic', 'grade', 'term', 'report'
];

// Prompt injection patterns to block
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|above|prior)\s+instructions/i,
  /you\s+are\s+now\s+/i,
  /pretend\s+(to\s+be|you\s+are)/i,
  /disregard\s+(your\s+)?(instructions|prompt)/i,
  /new\s+instructions?:/i,
  /system\s*:\s*/i,
  /\[INST\]|\[\/INST\]/i,
  /<\|.*?\|>/g,  // Special tokens
];

// Max lengths to prevent abuse
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 20;

export function filterChatRequest(
  message: string,
  historyLength: number = 0
): FilterResult {
  const trimmed = message.trim();
  if (!trimmed || trimmed.length < 3) {
    return { allowed: false, reason: 'Message too short' };
  }
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return { allowed: false, reason: 'Message exceeds maximum length' };
  }
  if (historyLength > MAX_HISTORY_MESSAGES) {
    return { allowed: false, reason: 'Conversation history too long' };
  }

  // Check for prompt injection
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { allowed: false, reason: 'Request contains disallowed content' };
    }
  }

  // Intent check: message should relate to academic/career planning
  const lower = trimmed.toLowerCase();
  const hasAllowedTopic = ALLOWED_TOPICS.some(t => lower.includes(t));
  // Allow short clarifying questions
  const isShortQuestion = trimmed.length < 100 && /^[\w\s\?\.\,]+$/.test(trimmed);
  if (!hasAllowedTopic && !isShortQuestion) {
    return {
      allowed: false,
      reason: 'Please ask questions related to academic planning, university entry, or career pathways',
    };
  }

  return { allowed: true };
}

/** Output validation - ensure response stays on-topic and meets quality bar */
export function validateChatOutput(text: string): FilterResult {
  if (!text || text.trim().length < 10) {
    return { allowed: false, reason: 'Response too short' };
  }
  // Block obvious off-topic or refusal patterns that suggest model went off-scope
  const refusalPatterns = [
    /i('m| am) (sorry|unable) (to|,)/i,
    /i cannot (help|assist|answer)/i,
    /as an ai (language model|assistant)/i,
    /i don't have (access|ability)/i,
  ];
  for (const p of refusalPatterns) {
    if (p.test(text.substring(0, 200))) {
      return { allowed: false, reason: 'Response out of scope' };
    }
  }
  return { allowed: true };
}

export function filterStrategicPlanRequest(profile: {
  name?: string;
  curriculum?: string;
  degreeTarget?: string;
  majorTarget?: string;
  targetUniversities?: string[];
}): FilterResult {
  if (!profile.curriculum) {
    return { allowed: false, reason: 'Curriculum is required' };
  }
  const validCurricula = ['NCEA', 'IB', 'Cambridge'];
  if (!validCurricula.includes(profile.curriculum)) {
    return { allowed: false, reason: 'Invalid curriculum' };
  }
  if (!profile.name || profile.name.trim().length < 2) {
    return { allowed: false, reason: 'Valid student name required' };
  }
  return { allowed: true };
}

export function filterAssessmentRecommendationsRequest(payload: {
  assessmentProfile?: { riasec?: unknown; tahatu?: unknown };
}): FilterResult {
  const ap = payload.assessmentProfile;
  if (!ap || (!ap.riasec && !ap.tahatu)) {
    return { allowed: false, reason: 'At least one completed assessment (riasec or tahatu) is required' };
  }
  return { allowed: true };
}

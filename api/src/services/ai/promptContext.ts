import type { StudentContext } from './types.js';

const RIASEC_CODE_NAMES: Record<string, string> = {
  R: 'Realistic',
  I: 'Investigative',
  A: 'Artistic',
  S: 'Social',
  E: 'Enterprising',
  C: 'Conventional',
};

/**
 * Formats the student's RIASEC / Tahatū (Vocational Pathways) / Curriculum
 * Fit results, plus a light achievements summary, into a prompt snippet.
 * Shared by strategic-plan and assessment-recommendations requests so the
 * AI-generated future/career path is actually informed by measured signals
 * instead of just curriculum + free-text interests.
 */
export function buildAssessmentContextSnippet(profile: Record<string, any>): string {
  const parts: string[] = [];
  const assessmentProfile = profile?.assessmentProfile;

  const riasec = assessmentProfile?.riasec;
  if (riasec?.topThree) {
    const names = riasec.topThree
      .split('')
      .map((c: string) => RIASEC_CODE_NAMES[c] || c)
      .join(', ');
    parts.push(`RIASEC Holland Code: ${riasec.topThree} (${names})`);
  }

  const tahatu = assessmentProfile?.tahatu;
  if (tahatu?.topInterests?.length) {
    parts.push(`Vocational interest areas: ${tahatu.topInterests.join(', ')}`);
  }
  if (tahatu?.careerPathways?.length) {
    parts.push(`Suggested career pathways: ${tahatu.careerPathways.join(', ')}`);
  }

  const fit = assessmentProfile?.curriculumFit;
  if (fit?.scores) {
    const mismatch = fit.matchesCurrent ? '' : `, though the student is currently on ${fit.currentCurriculum}`;
    parts.push(
      `Curriculum fit (deterministic scoring, not opinion): NCEA ${fit.scores.NCEA}/100, IB ${fit.scores.IB}/100, Cambridge ${fit.scores.Cambridge}/100 — best fit ${fit.bestFit} (${fit.confidence} confidence)${mismatch}`,
    );
  }

  const achievements = profile?.achievements;
  if (Array.isArray(achievements) && achievements.length > 0) {
    const byCategory: Record<string, number> = {};
    for (const a of achievements) {
      if (a?.category) byCategory[a.category] = (byCategory[a.category] || 0) + 1;
    }
    const summary = Object.entries(byCategory)
      .map(([cat, n]) => `${n} ${cat}`)
      .join(', ');
    if (summary) parts.push(`Achievements on file: ${summary}`);
  }

  if (!parts.length) return '';
  return `\n\nASSESSMENT SIGNALS (measured signals to ground subject/career guidance in — not a substitute for the student's stated goals; if none are present, say so rather than guessing):\n- ${parts.join(
    '\n- ',
  )}`;
}

export function buildStudentContextSnippet(ctx?: StudentContext): string {
  if (!ctx) return '';
  const parts: string[] = [];
  if (ctx.age !== undefined) parts.push(`Age: ${ctx.age}`);
  if (ctx.school) parts.push(`School: ${ctx.school}`);
  if (ctx.schoolType) parts.push(`School type: ${ctx.schoolType}`);
  if (ctx.yearLevel !== undefined) parts.push(`Year level: ${ctx.yearLevel}`);
  if (ctx.curriculum) parts.push(`Curriculum: ${ctx.curriculum}`);
  if (ctx.language) parts.push(`Primary language: ${ctx.language}`);
  if (ctx.profileSummary) parts.push(`Learning profile: ${ctx.profileSummary}`);

  if (!parts.length) return '';
  return `\n\nSTUDENT CONTEXT (use for age-appropriate, curriculum-aligned answers only):\n- ${parts.join(
    '\n- ',
  )}`;
}

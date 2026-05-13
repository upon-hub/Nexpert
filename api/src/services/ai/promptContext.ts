import type { StudentContext } from './types.js';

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

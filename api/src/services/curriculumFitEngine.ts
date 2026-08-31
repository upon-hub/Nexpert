/**
 * Curriculum fit engine — deterministic scoring of how well a student's actual
 * profile data (assessment results, performance metrics, subject load, current
 * year level) matches each of NCEA / IB / Cambridge.
 *
 * This is a companion to doorsStatusEngine.ts and follows the same rules:
 * no AI calls, pure functions, every score traceable to a stated factor and
 * rationale so a counsellor or parent can audit *why* a curriculum scored the
 * way it did.
 *
 * Every input here maps to a column that actually exists on `student_profiles`
 * / `assessment_profile` today (see api/src/db/schema.sql and
 * STUDENT_PROFILES_FIELD_MAP). Fields that only exist in the frontend's
 * aspirational StudentProfile type (achievements, skillLevels, etc.) are
 * deliberately not used until they are persisted — this engine only scores on
 * data that is actually captured, so its confidence rating stays honest.
 */

export type Curriculum = 'NCEA' | 'IB' | 'Cambridge';

export interface RiasecScores {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface CurriculumFitInput {
  current_curriculum: Curriculum;
  /** 9..13 */
  current_year_level: number;
  /** From assessment_profile.riasec.scores, if the RIASEC assessment has been completed. */
  riasec_scores: RiasecScores | null;
  performance: {
    /** 0-320 */
    ncea_rank_score: number | null;
    /** 24-45 */
    ib_points: number | null;
    /** UCAS tariff, roughly 0-168 for 3 A-Levels */
    ucas_points: number | null;
  };
  /** sports.length — the one real persisted proxy for extracurricular commitment load. */
  extracurricular_commitment_count: number;
  /** accelerated_subjects.length — extra subject load, and a signal of appetite for rigor. */
  accelerated_subjects_count: number;
}

export interface CurriculumFitFactorScore {
  factor: string;
  weight: number;
  scores: Record<Curriculum, number>;
  rationale: string;
}

export interface CurriculumFitResult {
  scores: Record<Curriculum, number>;
  bestFit: Curriculum;
  currentCurriculum: Curriculum;
  matchesCurrent: boolean;
  confidence: 'Low' | 'Medium' | 'High';
  switchFeasibility: {
    feasible: boolean;
    rationale: string;
  };
  factors: CurriculumFitFactorScore[];
  computedAt: string;
}

const CURRICULA: Curriculum[] = ['NCEA', 'IB', 'Cambridge'];

/** Mid-band weekly workload hours per curriculum — matches services/curriculumEffortService.ts bands. */
const REQUIRED_WEEKLY_HOURS: Record<Curriculum, number> = {
  NCEA: 22.5,
  IB: 37.5,
  Cambridge: 32.5,
};

const FACTOR_WEIGHTS = {
  workload: 0.35,
  academicRigor: 0.30,
  researchAptitude: 0.20,
  breadthDepth: 0.15,
} as const;

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

function round(n: number): number {
  return Math.round(n);
}

// ---------------------------------------------------------------------------
// Factor 1: Workload capacity fit
// ---------------------------------------------------------------------------
function scoreWorkloadCapacity(input: CurriculumFitInput): CurriculumFitFactorScore {
  const loadUnits = input.extracurricular_commitment_count + input.accelerated_subjects_count;
  const availableHours = clamp(45 - loadUnits * 3, 10, 45);

  const scores = {} as Record<Curriculum, number>;
  for (const c of CURRICULA) {
    const required = REQUIRED_WEEKLY_HOURS[c];
    scores[c] = round(clamp(100 - (Math.abs(availableHours - required) / required) * 100));
  }

  return {
    factor: 'Workload capacity',
    weight: FACTOR_WEIGHTS.workload,
    scores,
    rationale: `Estimated ${availableHours}h/week available for study after ${loadUnits} outside commitment${loadUnits === 1 ? '' : 's'} (sports + accelerated subjects), against typical workloads of NCEA ${REQUIRED_WEEKLY_HOURS.NCEA}h, Cambridge ${REQUIRED_WEEKLY_HOURS.Cambridge}h, IB ${REQUIRED_WEEKLY_HOURS.IB}h.`,
  };
}

// ---------------------------------------------------------------------------
// Factor 2: Academic rigor readiness
// ---------------------------------------------------------------------------
function normalizeAcademicStrength(performance: CurriculumFitInput['performance']): { strength: number; source: string } {
  if (performance.ncea_rank_score !== null) {
    return { strength: clamp((performance.ncea_rank_score / 320) * 100), source: `NCEA Rank Score ${performance.ncea_rank_score}/320` };
  }
  if (performance.ib_points !== null) {
    return { strength: clamp((performance.ib_points / 45) * 100), source: `IB points ${performance.ib_points}/45` };
  }
  if (performance.ucas_points !== null) {
    return { strength: clamp((performance.ucas_points / 168) * 100), source: `UCAS tariff ${performance.ucas_points}/168` };
  }
  return { strength: 50, source: 'no performance metric on file — neutral baseline used' };
}

function scoreAcademicRigorReadiness(input: CurriculumFitInput): CurriculumFitFactorScore {
  const { strength: baseStrength, source } = normalizeAcademicStrength(input.performance);
  const acceleratedBonus = Math.min(15, input.accelerated_subjects_count * 5);
  const strength = clamp(baseStrength + acceleratedBonus);

  const scores: Record<Curriculum, number> = {
    IB: round(strength),
    Cambridge: round(clamp(100 - Math.abs(strength - 65) * 1.2)),
    NCEA: round(clamp(70 + (100 - strength) * 0.3)),
  };

  return {
    factor: 'Academic rigor readiness',
    weight: FACTOR_WEIGHTS.academicRigor,
    scores,
    rationale: `Academic strength index ${round(strength)}/100 (${source}${acceleratedBonus > 0 ? `, +${acceleratedBonus} for ${input.accelerated_subjects_count} accelerated subject${input.accelerated_subjects_count === 1 ? '' : 's'}` : ''}). Higher strength favours IB's fully-external rigor; NCEA's internal-assessment mix stays the most accessible regardless of starting strength.`,
  };
}

// ---------------------------------------------------------------------------
// Factor 3: Research & independent-inquiry aptitude (from RIASEC)
// ---------------------------------------------------------------------------
function scoreResearchAptitude(riasec: RiasecScores | null): CurriculumFitFactorScore {
  if (!riasec) {
    return {
      factor: 'Research & independent-inquiry aptitude',
      weight: FACTOR_WEIGHTS.researchAptitude,
      scores: { NCEA: 50, IB: 50, Cambridge: 50 },
      rationale: 'No RIASEC assessment on file — neutral baseline used for all three curricula.',
    };
  }

  const total = riasec.R + riasec.I + riasec.A + riasec.S + riasec.E + riasec.C;
  const researchShare = total > 0 ? (riasec.I + riasec.A) / total : 0;

  const scores: Record<Curriculum, number> = {
    IB: round(clamp(researchShare * 100)),
    Cambridge: round(clamp(100 - researchShare * 60)),
    NCEA: round(clamp(60 + researchShare * 20)),
  };

  return {
    factor: 'Research & independent-inquiry aptitude',
    weight: FACTOR_WEIGHTS.researchAptitude,
    scores,
    rationale: `Investigative + Artistic RIASEC share ${round(researchShare * 100)}% — a proxy for appetite for IB's Extended Essay and Theory of Knowledge versus Cambridge's exam-content focus.`,
  };
}

// ---------------------------------------------------------------------------
// Factor 4: Breadth vs depth preference (from RIASEC score spread)
// ---------------------------------------------------------------------------
function scoreBreadthVsDepth(riasec: RiasecScores | null): CurriculumFitFactorScore {
  if (!riasec) {
    return {
      factor: 'Breadth vs depth preference',
      weight: FACTOR_WEIGHTS.breadthDepth,
      scores: { NCEA: 50, IB: 50, Cambridge: 50 },
      rationale: 'No RIASEC assessment on file — neutral baseline used for all three curricula.',
    };
  }

  const values = [riasec.R, riasec.I, riasec.A, riasec.S, riasec.E, riasec.C].sort((a, b) => b - a);
  const [top, ...rest] = values;
  const restAvg = rest.reduce((s, v) => s + v, 0) / rest.length;
  const dominance = top > 0 ? clamp((top - restAvg) / top, 0, 1) : 0;
  const breadth = 1 - dominance; // 1 = interests spread evenly, 0 = one dominant interest

  const scores: Record<Curriculum, number> = {
    NCEA: round(breadth * 100),
    Cambridge: round((1 - breadth) * 100),
    IB: round(clamp(100 - Math.abs(breadth - 0.5) * 160)),
  };

  return {
    factor: 'Breadth vs depth preference',
    weight: FACTOR_WEIGHTS.breadthDepth,
    scores,
    rationale: `Interest breadth score ${round(breadth * 100)}/100 from RIASEC spread — wide, even interests favour NCEA's 5-6 subject flexibility; one dominant interest favours Cambridge's 3-4 subject specialization; IB (6 subjects, mixed HL/SL) sits in between.`,
  };
}

// ---------------------------------------------------------------------------
// Switch feasibility (not a scored factor — an operational flag)
// ---------------------------------------------------------------------------
function computeSwitchFeasibility(yearLevel: number): { feasible: boolean; rationale: string } {
  if (yearLevel <= 10) {
    return { feasible: true, rationale: 'No qualification credits banked yet — a curriculum change now has no academic cost.' };
  }
  if (yearLevel === 11) {
    return {
      feasible: true,
      rationale: 'Some Year 11 / Level 1-equivalent credits may already be banked. A change is still workable with school support, ideally before Term 3.',
    };
  }
  return {
    feasible: false,
    rationale: 'Student is mid-qualification (Year 12+). Switching now risks losing banked credits — treat this as insight for subject/university strategy on the current curriculum, or for a younger sibling, not as a switch recommendation.',
  };
}

/**
 * Compute curriculum fit for a single student. Pure function — no I/O.
 */
export function computeCurriculumFit(input: CurriculumFitInput): CurriculumFitResult {
  const factors = [
    scoreWorkloadCapacity(input),
    scoreAcademicRigorReadiness(input),
    scoreResearchAptitude(input.riasec_scores),
    scoreBreadthVsDepth(input.riasec_scores),
  ];

  const scores = {} as Record<Curriculum, number>;
  for (const c of CURRICULA) {
    const weighted = factors.reduce((sum, f) => sum + f.weight * f.scores[c], 0);
    scores[c] = round(clamp(weighted));
  }

  const bestFit = CURRICULA.reduce((best, c) => {
    if (scores[c] > scores[best]) return c;
    if (scores[c] === scores[best] && c === input.current_curriculum) return c;
    return best;
  }, CURRICULA[0]);

  const hasRiasec = input.riasec_scores !== null;
  const hasPerformance =
    input.performance.ncea_rank_score !== null ||
    input.performance.ib_points !== null ||
    input.performance.ucas_points !== null;
  const richSignalCount = Number(hasRiasec) + Number(hasPerformance);
  const confidence: CurriculumFitResult['confidence'] = richSignalCount === 2 ? 'High' : richSignalCount === 1 ? 'Medium' : 'Low';

  return {
    scores,
    bestFit,
    currentCurriculum: input.current_curriculum,
    matchesCurrent: bestFit === input.current_curriculum,
    confidence,
    switchFeasibility: computeSwitchFeasibility(input.current_year_level),
    factors,
    computedAt: new Date().toISOString(),
  };
}

/**
 * Consumer doors service — surfaces the deterministic doors engine to the
 * family/consumer product. Previously the engine was wired ONLY into the B2B
 * counsellor cohort (cohortService.ts); this exposes it to the consumer API.
 */
import { pool } from '../config/database.js';
import {
  computeAllDoorStatuses,
  type DoorDefinition,
  type StudentInput,
  type Curriculum,
} from './doorsStatusEngine.js';

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function mapDoorRow(r: Record<string, unknown>): DoorDefinition {
  return {
    id: r.id as string,
    display_name: r.display_name as string,
    short_label: r.short_label as string,
    country: r.country as 'NZ' | 'AU' | 'UK',
    eligible_credentials: (r.eligible_credentials as Curriculum[]) || [],
    admission_test: (r.admission_test as 'UCAT' | 'ISAT' | 'SAT' | null) ?? null,
    destinations: (r.destinations as string[]) || [],
    threshold_ncea_rank_score: r.threshold_ncea_rank_score as number | null,
    threshold_ib_points: r.threshold_ib_points as number | null,
    threshold_cie_ucas_points: r.threshold_cie_ucas_points as number | null,
    threshold_atar_equivalent: r.threshold_atar_equivalent
      ? parseFloat(String(r.threshold_atar_equivalent))
      : null,
    required_subjects: (r.required_subjects as string[]) || [],
    sort_order: r.sort_order as number,
  };
}

async function loadDoors(): Promise<DoorDefinition[]> {
  const doorRows = await pool.query(`SELECT * FROM door_definitions ORDER BY sort_order`);
  return doorRows.rows.map(mapDoorRow);
}

function buildStudentInput(profile: Record<string, any>, tests: any[]): StudentInput {
  const m = profile.performance_metrics || {};
  return {
    current_year_level: profile.current_year_level ?? 13,
    curriculum: (profile.curriculum as Curriculum) ?? 'NCEA',
    projected_ncea_rank_score: num(m.projected_ncea_rank_score ?? m.ncea_rank_score ?? m.nceaRankScore),
    projected_ib_points: num(m.projected_ib_points ?? m.ib_points ?? m.ibPoints),
    projected_cie_ucas_points: num(m.projected_cie_ucas_points ?? m.cie_ucas_points ?? m.ucasPoints),
    current_subjects: m.current_subjects || m.subjects || [],
    strong_subjects: m.strong_subjects || [],
    admission_tests: (tests || []).map((t) => ({
      test_type: t.test_type,
      raw_score: num(t.raw_score),
      percentile: num(t.percentile),
      band: t.band,
    })),
    excluded_doors: profile.excluded_doors || [],
  };
}

export interface ConsumerDoorsResponse {
  profileId: string;
  studentName: string;
  curriculum: Curriculum;
  currentYearLevel: number;
  hasReadinessInput: boolean;
  summary: {
    total: number;
    open: number;
    narrowing: number;
    closed: number;
    effectively_closed: number;
    at_risk: number;
  };
  doors: Array<{
    door_id: string;
    display_name: string;
    short_label: string;
    country: 'NZ' | 'AU' | 'UK';
    status: string;
    trajectory: string;
    rationale: string;
    gap_summary: {
      credential_gap: number | null;
      credential_ratio: number | null;
      subject_gaps: string[];
      test_gap: string | null;
    };
  }>;
}

export async function getConsumerDoors(
  profileId: string,
  userId: string,
): Promise<ConsumerDoorsResponse> {
  const profRes = await pool.query(
    `SELECT id, name, current_year_level, curriculum, performance_metrics, excluded_doors, target_doors
     FROM student_profiles WHERE id = $1 AND (user_id = $2 OR parent_id = $2)`,
    [profileId, userId],
  );
  if (profRes.rows.length === 0) throw new Error('Profile not found');
  const profile = profRes.rows[0];

  const doors = await loadDoors();
  const testsRes = await pool.query(
    `SELECT test_type, raw_score, percentile, band FROM admission_tests WHERE student_profile_id = $1`,
    [profileId],
  );

  const input = buildStudentInput(profile, testsRes.rows);
  const results = computeAllDoorStatuses(doors, input);

  const summary = {
    total: results.length,
    open: 0,
    narrowing: 0,
    closed: 0,
    effectively_closed: 0,
    at_risk: 0,
  };
  for (const r of results) {
    if (r.status === 'OPEN') summary.open++;
    else if (r.status === 'NARROWING') summary.narrowing++;
    else if (r.status === 'CLOSED') summary.closed++;
    else summary.effectively_closed++;
    if (r.trajectory === 'AT_RISK' || r.trajectory === 'BEHIND') summary.at_risk++;
  }

  const hasReadinessInput = !!(input.projected_ncea_rank_score ?? input.projected_ib_points ?? input.projected_cie_ucas_points);

  return {
    profileId,
    studentName: profile.name,
    curriculum: input.curriculum,
    currentYearLevel: input.current_year_level,
    hasReadinessInput,
    summary,
    doors: results.map((d) => {
      const def = doors.find((x) => x.id === d.door_id)!;
      return {
        door_id: d.door_id,
        display_name: def.display_name,
        short_label: def.short_label,
        country: def.country,
        status: d.status,
        trajectory: d.trajectory,
        rationale: d.rationale,
        gap_summary: d.gap_summary,
      };
    }),
  };
}

export async function saveDoorsInput(
  profileId: string,
  userId: string,
  body: Record<string, any>,
): Promise<ConsumerDoorsResponse> {
  const profRes = await pool.query(
    `SELECT curriculum FROM student_profiles WHERE id = $1 AND (user_id = $2 OR parent_id = $2)`,
    [profileId, userId],
  );
  if (profRes.rows.length === 0) throw new Error('Profile not found');
  const curriculum = (profRes.rows[0].curriculum as Curriculum) ?? 'NCEA';

  const cur = await pool.query(
    `SELECT performance_metrics, excluded_doors FROM student_profiles WHERE id = $1`,
    [profileId],
  );
  const existing = cur.rows[0].performance_metrics || {};
  const existingExcluded = cur.rows[0].excluded_doors || [];

  const nextMetrics: Record<string, any> = { ...existing };

  const projectedScore = num(body.projectedScore);
  if (projectedScore !== null) {
    if (curriculum === 'NCEA') nextMetrics.projected_ncea_rank_score = projectedScore;
    else if (curriculum === 'IB') nextMetrics.projected_ib_points = projectedScore;
    else nextMetrics.projected_cie_ucas_points = projectedScore;
  }
  if (Array.isArray(body.currentSubjects)) nextMetrics.current_subjects = body.currentSubjects;
  if (Array.isArray(body.strongSubjects)) nextMetrics.strong_subjects = body.strongSubjects;

  const excludedDoors = Array.isArray(body.excludedDoors) ? body.excludedDoors : existingExcluded;

  await pool.query(
    `UPDATE student_profiles SET performance_metrics = $1, excluded_doors = $2, updated_at = NOW() WHERE id = $3`,
    [JSON.stringify(nextMetrics), excludedDoors, profileId],
  );

  if (Array.isArray(body.admissionTests)) {
    await pool.query(`DELETE FROM admission_tests WHERE student_profile_id = $1`, [profileId]);
    for (const t of body.admissionTests) {
      if (!t || !t.test_type) continue;
      await pool.query(
        `INSERT INTO admission_tests (student_profile_id, test_type, raw_score, percentile, band)
         VALUES ($1, $2, $3, $4, $5)`,
        [profileId, t.test_type, num(t.raw_score), num(t.percentile), t.band || null],
      );
    }
  }

  return getConsumerDoors(profileId, userId);
}

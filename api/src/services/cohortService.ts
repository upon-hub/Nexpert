/**
 * Cohort service — pulls all students for a school, runs the (already deterministic)
 * doors engine across them, and returns an aggregated view tailored for the
 * counsellor dashboard.
 *
 * Optimized for the demo size (~200 students × 12 doors). For 10k+ students we
 * would batch / cache; not needed for MVP.
 */
import { pool } from '../config/database.js';
import {
  computeAllDoorStatuses,
  type DoorDefinition,
  type StudentInput,
  type DoorStatusResult,
  type Curriculum,
} from './doorsStatusEngine.js';

export interface CohortStudent {
  id: string;
  name: string;
  year_level: number;
  curriculum: Curriculum;
  projected_ncea_rank_score: number | null;
  projected_ib_points: number | null;
  projected_cie_ucas_points: number | null;
  doors: DoorStatusResult[];
  worst_status: 'OPEN' | 'NARROWING' | 'CLOSED' | 'EFFECTIVELY_CLOSED';
  worst_trajectory: 'STABLE' | 'AT_RISK' | 'BEHIND' | 'IMPROVING';
  open_count: number;
  at_risk_count: number;
  closed_count: number;
  relevant_count: number;
}

export interface CohortSummary {
  school_id: string;
  school_name: string;
  total_students: number;
  by_status: {
    AT_RISK: number;       // OPEN + AT_RISK or NARROWING
    NARROWING: number;
    STABLE: number;
    EFFECTIVELY_CLOSED: number;
  };
  students: CohortStudent[];
}

function statusRank(s: string): number {
  return { OPEN: 0, NARROWING: 1, CLOSED: 2, EFFECTIVELY_CLOSED: 3 }[s] ?? 0;
}
function trajRank(t: string): number {
  return { IMPROVING: 0, STABLE: 1, AT_RISK: 2, BEHIND: 3 }[t] ?? 1;
}

export async function getCohortForSchool(schoolId: string): Promise<CohortSummary> {
  // 1. School
  const schoolRes = await pool.query(`SELECT id, name FROM schools WHERE id = $1`, [schoolId]);
  if (schoolRes.rows.length === 0) throw new Error('School not found');
  const school = schoolRes.rows[0];

  // 2. Door definitions
  const doorRows = await pool.query(`SELECT * FROM door_definitions ORDER BY sort_order`);
  const doors: DoorDefinition[] = doorRows.rows.map(r => ({
    id: r.id,
    display_name: r.display_name,
    short_label: r.short_label,
    country: r.country,
    eligible_credentials: r.eligible_credentials,
    admission_test: r.admission_test,
    destinations: r.destinations || [],
    threshold_ncea_rank_score: r.threshold_ncea_rank_score,
    threshold_ib_points: r.threshold_ib_points,
    threshold_cie_ucas_points: r.threshold_cie_ucas_points,
    threshold_atar_equivalent: r.threshold_atar_equivalent ? parseFloat(r.threshold_atar_equivalent) : null,
    required_subjects: r.required_subjects || [],
    sort_order: r.sort_order,
  }));

  // 3. Students + their admission tests
  const studentRows = await pool.query(
    `SELECT id, name, current_year_level, curriculum, performance_metrics, excluded_doors
     FROM student_profiles
     WHERE demo_school_id = $1 OR school = (SELECT name FROM schools WHERE id = $1)
     ORDER BY current_year_level DESC, name ASC`,
    [schoolId]
  );

  const studentIds = studentRows.rows.map(r => r.id);
  const testsRes = studentIds.length === 0
    ? { rows: [] as any[] }
    : await pool.query(
        `SELECT student_profile_id, test_type, raw_score, percentile, band
         FROM admission_tests
         WHERE student_profile_id = ANY($1::uuid[])`,
        [studentIds]
      );
  const testsByStudent = new Map<string, any[]>();
  for (const t of testsRes.rows) {
    if (!testsByStudent.has(t.student_profile_id)) testsByStudent.set(t.student_profile_id, []);
    testsByStudent.get(t.student_profile_id)!.push({
      test_type: t.test_type,
      raw_score: t.raw_score,
      percentile: t.percentile ? parseFloat(t.percentile) : null,
      band: t.band,
    });
  }

  // 4. Subjects come from performance_metrics JSONB
  const cohortStudents: CohortStudent[] = studentRows.rows.map(r => {
    const metrics = r.performance_metrics || {};
    const studentInput: StudentInput = {
      current_year_level: r.current_year_level,
      curriculum: r.curriculum,
      projected_ncea_rank_score: metrics.projected_ncea_rank_score ?? null,
      projected_ib_points: metrics.projected_ib_points ?? null,
      projected_cie_ucas_points: metrics.projected_cie_ucas_points ?? null,
      current_subjects: metrics.current_subjects || metrics.strong_subjects || [],
      strong_subjects: metrics.strong_subjects || [],
      admission_tests: testsByStudent.get(r.id) || [],
      excluded_doors: r.excluded_doors || [],
    };

    const doorResults = computeAllDoorStatuses(doors, studentInput);

    // For cohort aggregation, only consider doors that are:
    //   (a) eligible by curriculum, and
    //   (b) realistically reachable (within 80% of threshold) — otherwise a
    //       generic-uni-bound student appears AT_RISK against Medicine, which
    //       isn't actionable counsellor information.
    const relevantResults = doorResults.filter(d => {
      const def = doors.find(x => x.id === d.door_id);
      if (!def || !def.eligible_credentials.includes(studentInput.curriculum)) return false;
      const ratio = d.gap_summary?.credential_ratio;
      // Include if door is OPEN/STABLE (track success), or close enough to reach
      // (ratio >= 0.8) so the at-risk signal is actionable.
      if (d.status === 'OPEN') return true;
      if (ratio !== null && ratio !== undefined && ratio >= 0.8) return true;
      return false;
    });

    let worstStatus: any = 'OPEN';
    let worstTraj: any = 'STABLE';
    let openCount = 0, atRiskCount = 0, closedCount = 0;
    for (const d of relevantResults) {
      if (statusRank(d.status) > statusRank(worstStatus)) worstStatus = d.status;
      if (trajRank(d.trajectory) > trajRank(worstTraj)) worstTraj = d.trajectory;
      if (d.status === 'OPEN') openCount++;
      else if (d.status === 'CLOSED' || d.status === 'EFFECTIVELY_CLOSED') closedCount++;
      if (d.trajectory === 'AT_RISK' || d.trajectory === 'BEHIND') atRiskCount++;
    }

    return {
      id: r.id,
      name: r.name,
      year_level: r.current_year_level,
      curriculum: r.curriculum,
      projected_ncea_rank_score: studentInput.projected_ncea_rank_score,
      projected_ib_points: studentInput.projected_ib_points,
      projected_cie_ucas_points: studentInput.projected_cie_ucas_points,
      doors: doorResults,
      worst_status: worstStatus,
      worst_trajectory: worstTraj,
      open_count: openCount,
      at_risk_count: atRiskCount,
      closed_count: closedCount,
      relevant_count: relevantResults.length,
    };
  });

  // 5. Aggregate counts. Use the ratio of at-risk doors to total relevant doors
  // so a "good" student with one weak door is STABLE, not AT_RISK.
  const by_status = { AT_RISK: 0, NARROWING: 0, STABLE: 0, EFFECTIVELY_CLOSED: 0 };
  for (const s of cohortStudents) {
    if (s.open_count === 0) {
      by_status.EFFECTIVELY_CLOSED++;
    } else if (s.open_count >= 3 && s.open_count > s.at_risk_count) {
      // Has multiple solid OPEN pathways and isn't dominated by at-risk: STABLE.
      by_status.STABLE++;
    } else if (s.open_count >= 1 && s.at_risk_count >= 2 && s.worst_trajectory === 'BEHIND') {
      by_status.AT_RISK++;
    } else {
      by_status.NARROWING++;
    }
  }

  return {
    school_id: school.id,
    school_name: school.name,
    total_students: cohortStudents.length,
    by_status,
    students: cohortStudents,
  };
}

export async function getStudentDetail(studentId: string) {
  const studentRes = await pool.query(
    `SELECT id, name, current_year_level, curriculum, performance_metrics,
            excluded_doors, school, demo_school_id, interests, age
     FROM student_profiles WHERE id = $1`,
    [studentId]
  );
  if (studentRes.rows.length === 0) throw new Error('Student not found');
  const student = studentRes.rows[0];

  const doorRows = await pool.query(`SELECT * FROM door_definitions ORDER BY sort_order`);
  const doors: DoorDefinition[] = doorRows.rows.map(r => ({
    id: r.id,
    display_name: r.display_name,
    short_label: r.short_label,
    country: r.country,
    eligible_credentials: r.eligible_credentials,
    admission_test: r.admission_test,
    destinations: r.destinations || [],
    threshold_ncea_rank_score: r.threshold_ncea_rank_score,
    threshold_ib_points: r.threshold_ib_points,
    threshold_cie_ucas_points: r.threshold_cie_ucas_points,
    threshold_atar_equivalent: r.threshold_atar_equivalent ? parseFloat(r.threshold_atar_equivalent) : null,
    required_subjects: r.required_subjects || [],
    sort_order: r.sort_order,
  }));

  const testsRes = await pool.query(
    `SELECT test_type, raw_score, percentile, band FROM admission_tests WHERE student_profile_id = $1`,
    [studentId]
  );
  const tests = testsRes.rows.map(t => ({
    test_type: t.test_type,
    raw_score: t.raw_score,
    percentile: t.percentile ? parseFloat(t.percentile) : null,
    band: t.band,
  }));

  const metrics = student.performance_metrics || {};
  const studentInput: StudentInput = {
    current_year_level: student.current_year_level,
    curriculum: student.curriculum,
    projected_ncea_rank_score: metrics.projected_ncea_rank_score ?? null,
    projected_ib_points: metrics.projected_ib_points ?? null,
    projected_cie_ucas_points: metrics.projected_cie_ucas_points ?? null,
    current_subjects: metrics.current_subjects || metrics.strong_subjects || [],
    strong_subjects: metrics.strong_subjects || [],
    admission_tests: tests,
    excluded_doors: student.excluded_doors || [],
  };

  const doorResults = computeAllDoorStatuses(doors, studentInput);

  // Door history (last 26 weeks)
  const historyRes = await pool.query(
    `SELECT door_id, status, trajectory, snapshot_date
     FROM door_status_snapshots
     WHERE student_profile_id = $1
     ORDER BY snapshot_date ASC, door_id`,
    [studentId]
  );

  return {
    student: {
      id: student.id,
      name: student.name,
      age: student.age,
      year_level: student.current_year_level,
      curriculum: student.curriculum,
      school: student.school,
      interests: student.interests || [],
      projected_ncea_rank_score: studentInput.projected_ncea_rank_score,
      projected_ib_points: studentInput.projected_ib_points,
      projected_cie_ucas_points: studentInput.projected_cie_ucas_points,
      subjects: studentInput.current_subjects,
      strong_subjects: studentInput.strong_subjects,
      admission_tests: tests,
    },
    doors: doorResults.map(d => {
      const def = doors.find(x => x.id === d.door_id)!;
      return {
        ...d,
        display_name: def.display_name,
        short_label: def.short_label,
        country: def.country,
      };
    }),
    history: historyRes.rows,
  };
}

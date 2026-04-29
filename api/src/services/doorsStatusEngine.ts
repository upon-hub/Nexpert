/**
 * Doors status engine — deterministic computation of OPEN / NARROWING / CLOSED / EFFECTIVELY_CLOSED
 * and STABLE / AT_RISK / BEHIND / IMPROVING for each of the 12 academic doors.
 *
 * No AI calls. Pure logic so it is fast, cheap, reproducible, and unit-testable.
 *
 * Inputs are normalized shapes (the caller maps DB rows to these), so the engine itself has no
 * database dependency.
 */

export type Curriculum = 'NCEA' | 'IB' | 'Cambridge';
export type DoorStatus = 'OPEN' | 'NARROWING' | 'CLOSED' | 'EFFECTIVELY_CLOSED';
export type DoorTrajectory = 'STABLE' | 'AT_RISK' | 'BEHIND' | 'IMPROVING';
export type AdmissionTestType = 'UCAT' | 'ISAT' | 'SAT';

export interface DoorDefinition {
  id: string;
  display_name: string;
  short_label: string;
  country: 'NZ' | 'AU' | 'UK';
  eligible_credentials: Curriculum[];
  admission_test: AdmissionTestType | null;
  destinations: string[];
  threshold_ncea_rank_score: number | null;
  threshold_ib_points: number | null;
  threshold_cie_ucas_points: number | null;
  threshold_atar_equivalent: number | null;
  required_subjects: string[];
  sort_order: number;
}

export interface AdmissionTestRecord {
  test_type: AdmissionTestType;
  raw_score: number | null;
  percentile: number | null;
  band: string | null;
}

export interface StudentInput {
  current_year_level: number; // 9..13
  curriculum: Curriculum;
  /** Best estimate of NCEA Rank Score (0-320). For Y11/Y12 students this is a projection. */
  projected_ncea_rank_score: number | null;
  /** Best estimate of IB Diploma total points (24-45). Projection for Y11/Y12. */
  projected_ib_points: number | null;
  /** Best estimate of UCAS tariff points (CIE A-Level). Projection for Y11/Y12. */
  projected_cie_ucas_points: number | null;
  /** Subjects the student is taking at L3 / HL / A-Level (case-insensitive match). */
  current_subjects: string[];
  /** Subjects on track for Excellence / Merit / strong grade. */
  strong_subjects: string[];
  admission_tests: AdmissionTestRecord[];
  excluded_doors: string[];
}

export interface DoorStatusResult {
  door_id: string;
  status: DoorStatus;
  trajectory: DoorTrajectory;
  rationale: string;
  gap_summary: {
    credential_gap: number | null; // negative = below threshold, positive = at/above
    credential_ratio: number | null; // projected / threshold (1.0 = exactly at threshold)
    subject_gaps: string[]; // required subjects the student is not taking
    test_gap: AdmissionTestType | null; // test required but not taken
  };
}

/** Y12 onward is when admission-test prep should be live for Med doors. */
const TEST_PREP_YEAR_TRIGGER = 12;

/** Trajectory thresholds, expressed as ratio of projected score to door threshold. */
const STABLE_RATIO = 1.0;
const AT_RISK_RATIO = 0.9;
const BEHIND_RATIO = 0.75;

function normalizeSubject(s: string): string {
  return s.trim().toLowerCase();
}

function studentHasSubject(student: StudentInput, required: string): boolean {
  const target = normalizeSubject(required);
  return student.current_subjects.some(s => normalizeSubject(s).includes(target) || target.includes(normalizeSubject(s)));
}

function getProjectedScoreForCredential(
  student: StudentInput,
  credential: Curriculum
): number | null {
  switch (credential) {
    case 'NCEA': return student.projected_ncea_rank_score;
    case 'IB': return student.projected_ib_points;
    case 'Cambridge': return student.projected_cie_ucas_points;
  }
}

function getThresholdForCredential(door: DoorDefinition, credential: Curriculum): number | null {
  switch (credential) {
    case 'NCEA': return door.threshold_ncea_rank_score;
    case 'IB': return door.threshold_ib_points;
    case 'Cambridge': return door.threshold_cie_ucas_points;
  }
}

function trajectoryFromRatio(ratio: number): DoorTrajectory {
  if (ratio >= STABLE_RATIO) return 'STABLE';
  if (ratio >= AT_RISK_RATIO) return 'AT_RISK';
  return 'BEHIND';
}

/**
 * Compute door status for a single door given a student input.
 * Pure function — no I/O.
 */
export function computeDoorStatus(door: DoorDefinition, student: StudentInput): DoorStatusResult {
  const result: DoorStatusResult = {
    door_id: door.id,
    status: 'OPEN',
    trajectory: 'STABLE',
    rationale: '',
    gap_summary: {
      credential_gap: null,
      credential_ratio: null,
      subject_gaps: [],
      test_gap: null,
    },
  };

  // 1. Excluded by parent / student
  if (student.excluded_doors.includes(door.id)) {
    result.status = 'CLOSED';
    result.trajectory = 'STABLE';
    result.rationale = 'Door explicitly excluded.';
    return result;
  }

  // 2. Credential eligibility
  if (!door.eligible_credentials.includes(student.curriculum)) {
    result.status = 'EFFECTIVELY_CLOSED';
    result.trajectory = 'BEHIND';
    result.rationale = `${door.display_name} requires ${door.eligible_credentials.join(' / ')}; student is on ${student.curriculum}.`;
    return result;
  }

  // 3. Credential score vs threshold
  const projected = getProjectedScoreForCredential(student, student.curriculum);
  const threshold = getThresholdForCredential(door, student.curriculum);
  let credentialTrajectory: DoorTrajectory = 'STABLE';
  if (threshold !== null && projected !== null) {
    const ratio = projected / threshold;
    result.gap_summary.credential_gap = projected - threshold;
    result.gap_summary.credential_ratio = ratio;
    credentialTrajectory = trajectoryFromRatio(ratio);
  } else if (threshold !== null && projected === null) {
    // Threshold set but we have no projection yet → treat as AT_RISK (insufficient data)
    credentialTrajectory = 'AT_RISK';
  }

  // 4. Required subjects
  const missingSubjects = door.required_subjects.filter(req => !studentHasSubject(student, req));
  result.gap_summary.subject_gaps = missingSubjects;

  // 5. Admission test gate
  let testTrajectory: DoorTrajectory = 'STABLE';
  if (door.admission_test) {
    const taken = student.admission_tests.find(t => t.test_type === door.admission_test);
    if (!taken) {
      result.gap_summary.test_gap = door.admission_test;
      // Below test-prep trigger year: it is fine not to have taken it yet → AT_RISK only
      // From Y12 onward: if Med-class door + no test, that is a meaningful gap → BEHIND
      testTrajectory = student.current_year_level >= TEST_PREP_YEAR_TRIGGER ? 'BEHIND' : 'AT_RISK';
    } else if (taken.band === 'competitive') {
      testTrajectory = 'STABLE';
    } else if (taken.band === 'borderline') {
      testTrajectory = 'AT_RISK';
    } else {
      testTrajectory = 'BEHIND';
    }
  }

  // 6. Combined trajectory = worst of (credential, subject coverage, test)
  const subjectTrajectory: DoorTrajectory =
    missingSubjects.length === 0
      ? 'STABLE'
      : missingSubjects.length === 1
      ? 'AT_RISK'
      : 'BEHIND';

  const combined = worstTrajectory([credentialTrajectory, subjectTrajectory, testTrajectory]);
  result.trajectory = combined;

  // 7. Status mapping
  if (combined === 'STABLE') {
    result.status = 'OPEN';
  } else if (combined === 'AT_RISK') {
    result.status = 'OPEN';
  } else {
    // BEHIND -> NARROWING for academic doors
    result.status = 'NARROWING';
  }

  result.rationale = buildRationale(door, student, result, missingSubjects, projected, threshold);
  return result;
}

function worstTrajectory(ts: DoorTrajectory[]): DoorTrajectory {
  if (ts.includes('BEHIND')) return 'BEHIND';
  if (ts.includes('AT_RISK')) return 'AT_RISK';
  if (ts.includes('IMPROVING')) return 'IMPROVING';
  return 'STABLE';
}

function buildRationale(
  door: DoorDefinition,
  student: StudentInput,
  result: DoorStatusResult,
  missingSubjects: string[],
  projected: number | null,
  threshold: number | null
): string {
  const parts: string[] = [];
  if (threshold !== null && projected !== null) {
    const verb = projected >= threshold ? 'meets' : 'is below';
    parts.push(`Projected ${student.curriculum} score ${projected} ${verb} threshold ${threshold}.`);
  }
  if (missingSubjects.length) {
    parts.push(`Missing required subject${missingSubjects.length > 1 ? 's' : ''}: ${missingSubjects.join(', ')}.`);
  }
  if (result.gap_summary.test_gap) {
    parts.push(
      student.current_year_level >= TEST_PREP_YEAR_TRIGGER
        ? `${result.gap_summary.test_gap} not taken — should be in prep window now.`
        : `${result.gap_summary.test_gap} required for this door (Y12+ trigger).`
    );
  }
  return parts.join(' ') || 'Comfortably on track.';
}

/**
 * Convenience: compute status for all doors in the input set.
 */
export function computeAllDoorStatuses(
  doors: DoorDefinition[],
  student: StudentInput
): DoorStatusResult[] {
  return doors
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(d => computeDoorStatus(d, student));
}

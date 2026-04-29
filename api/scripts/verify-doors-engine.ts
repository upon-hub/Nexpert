/**
 * Smoke test for the deterministic doors status engine.
 *
 * Runs the Y11 NCEA M5-average test profile from the doors v1 plan and asserts that
 * the engine produces the expected status / trajectory for each of the 12 doors.
 *
 * Run: tsx scripts/verify-doors-engine.ts
 *
 * No DB needed — uses the in-process seed data so this can run pre-migration.
 */
import {
  computeAllDoorStatuses,
  type DoorDefinition,
  type StudentInput,
} from '../src/services/doorsStatusEngine.js';
import { DOOR_DEFINITIONS } from '../src/db/seed/door_definitions.js';

const doors: DoorDefinition[] = DOOR_DEFINITIONS.map(d => ({
  id: d.id,
  display_name: d.display_name,
  short_label: d.short_label,
  country: d.country,
  eligible_credentials: d.eligible_credentials,
  admission_test: d.admission_test,
  destinations: d.destinations,
  threshold_ncea_rank_score: d.threshold_ncea_rank_score,
  threshold_ib_points: d.threshold_ib_points,
  threshold_cie_ucas_points: d.threshold_cie_ucas_points,
  threshold_atar_equivalent: d.threshold_atar_equivalent,
  required_subjects: d.required_subjects,
  sort_order: d.sort_order,
}));

// Y11 NCEA test profile: M5 average ≈ Merit-heavy, projected Rank Score ≈ 240
const y11_m5: StudentInput = {
  current_year_level: 11,
  curriculum: 'NCEA',
  projected_ncea_rank_score: 240,
  projected_ib_points: null,
  projected_cie_ucas_points: null,
  current_subjects: ['English', 'Mathematics with Calculus', 'Physics', 'Chemistry', 'Biology'],
  strong_subjects: [],
  admission_tests: [],
  excluded_doors: [],
};

type Expectation = {
  door_id: string;
  status: string;
  trajectory: string;
};

const expectations: Expectation[] = [
  { door_id: 'nz_general',         status: 'OPEN',                trajectory: 'STABLE' },
  { door_id: 'nz_engineering',     status: 'OPEN',                trajectory: 'AT_RISK' },
  { door_id: 'nz_med_uoa_hsfy',    status: 'NARROWING',           trajectory: 'BEHIND' },
  { door_id: 'nz_med_otago_hsfy',  status: 'NARROWING',           trajectory: 'BEHIND' },
  { door_id: 'au_go8_general',     status: 'OPEN',                trajectory: 'STABLE' },
  { door_id: 'au_go8_engineering', status: 'OPEN',                trajectory: 'AT_RISK' },
  { door_id: 'au_go8_commerce_top',status: 'NARROWING',           trajectory: 'BEHIND' },
  { door_id: 'au_med_direct',      status: 'NARROWING',           trajectory: 'BEHIND' },
  // Credential at/above threshold but admission test (ISAT/UCAT) not yet taken at Y11 -> AT_RISK
  { door_id: 'au_med_isat',        status: 'OPEN',                trajectory: 'AT_RISK' },
  { door_id: 'au_health_sci',      status: 'OPEN',                trajectory: 'AT_RISK' },
  { door_id: 'uk_top_tier',        status: 'EFFECTIVELY_CLOSED',  trajectory: 'BEHIND' },
  { door_id: 'uk_general',         status: 'EFFECTIVELY_CLOSED',  trajectory: 'BEHIND' },
];

const results = computeAllDoorStatuses(doors, y11_m5);
const byId = new Map(results.map(r => [r.door_id, r]));

let pass = 0;
let fail = 0;

console.log('='.repeat(100));
console.log(`Profile: Y${y11_m5.current_year_level} ${y11_m5.curriculum}, projected Rank Score ${y11_m5.projected_ncea_rank_score}`);
console.log(`Subjects: ${y11_m5.current_subjects.join(', ')}`);
console.log('='.repeat(100));

for (const exp of expectations) {
  const got = byId.get(exp.door_id);
  if (!got) {
    console.log(`FAIL   ${exp.door_id} — no result returned`);
    fail++;
    continue;
  }
  const ok = got.status === exp.status && got.trajectory === exp.trajectory;
  const tag = ok ? 'PASS  ' : 'FAIL  ';
  if (ok) pass++; else fail++;
  console.log(
    `${tag} ${exp.door_id.padEnd(22)} expected=${exp.status}/${exp.trajectory.padEnd(8)} got=${got.status}/${got.trajectory.padEnd(8)} | ${got.rationale}`
  );
}

console.log('='.repeat(100));
console.log(`${pass} pass / ${fail} fail`);
process.exit(fail === 0 ? 0 : 1);

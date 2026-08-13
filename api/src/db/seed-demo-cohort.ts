/**
 * Demo cohort seeder — generates a realistic NZ secondary school cohort for the
 * counsellor MVP demo.
 *
 * - 1 demo school (configurable name via env DEMO_SCHOOL_NAME)
 * - 187 students across Y11/Y12/Y13 with realistic NCEA/IB/Cambridge mixes
 * - Realistic curriculum-score distributions (~normal around real means)
 * - Subject mixes appropriate to each curriculum/year-level
 * - 26 weeks of door_status_snapshots backfilled (so the timeline chart is populated)
 * - 1 demo counsellor account (demo@nexpert.nz / password from DEMO_COUNSELLOR_PASSWORD, default "demo")
 *
 * Idempotent: wipes prior demo data before seeding.
 *
 * Refuses to run against a production database unless ALLOW_DEMO_SEED=true is
 * set explicitly — this script creates an account with a guessable, publicly
 * documented password, which must never land in the customer-facing database.
 * The demo Docker stack sets ALLOW_DEMO_SEED=true itself; deploy/live does not.
 *
 * Usage: npm run db:seed:demo
 */
import { pool } from '../config/database.js';
import {
  computeAllDoorStatuses,
  type DoorDefinition,
  type StudentInput,
  type Curriculum,
} from '../services/doorsStatusEngine.js';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

// ---------- realistic NZ-name pools ----------
const FIRST_NAMES_M = [
  'James', 'Liam', 'Oliver', 'Noah', 'William', 'Lucas', 'Ethan', 'Mason',
  'Jack', 'Benjamin', 'Daniel', 'Henry', 'Alexander', 'Sebastian', 'Aiden',
  'Tane', 'Manaia', 'Kahu', 'Rangi', 'Wiremu', 'Hemi', 'Kauri', 'Nikau',
  'Aroha', 'Hone', 'Te Ariki', 'Min-jun', 'Aarav', 'Arjun', 'Zhi Hao',
];
const FIRST_NAMES_F = [
  'Sophia', 'Olivia', 'Emma', 'Charlotte', 'Amelia', 'Mia', 'Isla', 'Ava',
  'Grace', 'Ella', 'Sophie', 'Lily', 'Chloe', 'Ruby', 'Harper',
  'Aroha', 'Maia', 'Kiri', 'Tui', 'Mere', 'Hine', 'Anahera', 'Marama',
  'Aaliyah', 'Priya', 'Yui', 'Mei Lin', 'Soo-jin', 'Ananya',
];
const LAST_NAMES = [
  'Smith', 'Wilson', 'Williams', 'Brown', 'Taylor', 'Jones', 'Anderson',
  'Thompson', 'Walker', 'Mitchell', 'Robinson', 'Martin',
  'Te Wahine', 'Ngata', 'Mahuta', 'Kahukura', 'Rangihaeata', 'Tipene', 'Te Wiata',
  'Aroha', 'Kingi', 'Pou', 'Henare', 'Manawatu',
  'Patel', 'Kumar', 'Singh', 'Wong', 'Chen', 'Wang', 'Liu', 'Kim', 'Park',
  'Lee', 'Tanaka', 'Suzuki', 'Nguyen', 'Tran',
];

// ---------- curriculum/subject pools (realistic NCEA/IB/Cambridge L3/Y13) ----------
const NCEA_L3_CORE = ['English', 'Mathematics with Calculus', 'Statistics'];
const NCEA_L3_SCI = ['Physics', 'Chemistry', 'Biology'];
const NCEA_L3_OPT = ['History', 'Geography', 'Economics', 'Accounting', 'Media Studies', 'Art', 'Music', 'PE'];

const IB_HL_OPTIONS = ['Mathematics AA', 'English Literature', 'Physics', 'Chemistry', 'Biology', 'Economics', 'History', 'Visual Arts'];
const CIE_A_LEVEL = ['Mathematics', 'Further Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics', 'English Literature', 'Geography'];

// ---------- helpers ----------
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN<T>(arr: T[], n: number): T[] {
  const copy = arr.slice();
  const out: T[] = [];
  while (out.length < n && copy.length) {
    const i = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(i, 1)[0]);
  }
  return out;
}
function normalSample(mean: number, sd: number): number {
  // Box-Muller
  const u1 = Math.random() || 1e-9;
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + sd * z;
}
function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

function generateName(gender: 'M' | 'F'): string {
  const first = gender === 'M' ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F);
  return `${first} ${pick(LAST_NAMES)}`;
}

function generateSubjects(curriculum: Curriculum, yearLevel: number): { current: string[], strong: string[] } {
  if (curriculum === 'NCEA') {
    const current = [
      ...NCEA_L3_CORE.slice(0, 2),                 // Eng + Maths
      ...pickN(NCEA_L3_SCI, 1 + Math.floor(Math.random() * 2)),
      ...pickN(NCEA_L3_OPT, 1 + Math.floor(Math.random() * 2)),
    ];
    const strong = pickN(current, Math.floor(Math.random() * current.length));
    return { current, strong };
  }
  if (curriculum === 'IB') {
    const current = pickN(IB_HL_OPTIONS, 3 + Math.floor(Math.random() * 2));
    const strong = pickN(current, Math.floor(Math.random() * current.length));
    return { current, strong };
  }
  // Cambridge
  const current = pickN(CIE_A_LEVEL, 3 + Math.floor(Math.random() * 2));
  const strong = pickN(current, Math.floor(Math.random() * current.length));
  return { current, strong };
}

function generateProjectedScores(curriculum: Curriculum, yearLevel: number) {
  // Means tuned for a decile-9 school. Distribution gives a realistic mix of
  // STABLE / NARROWING / AT_RISK in the cohort summary.
  const yearProgress = Math.min((yearLevel - 10) / 3, 1);
  if (curriculum === 'NCEA') {
    const base = 215 + 50 * yearProgress; // Y11≈232, Y13≈265
    return {
      ncea: clamp(Math.round(normalSample(base, 38)), 0, 320),
      ib: null, cie: null,
    };
  }
  if (curriculum === 'IB') {
    const base = 32 + 5 * yearProgress;
    return {
      ncea: null,
      ib: clamp(Math.round(normalSample(base, 4)), 24, 45),
      cie: null,
    };
  }
  const base = 110 + 25 * yearProgress;
  return {
    ncea: null, ib: null,
    cie: clamp(Math.round(normalSample(base, 22)), 0, 168),
  };
}

function generateAdmissionTests(yearLevel: number): { test_type: 'UCAT' | 'ISAT' | 'SAT'; raw_score: number | null; percentile: number | null; band: string | null }[] {
  // ~15% of Y12+ have taken UCAT, ~5% SAT
  const tests: any[] = [];
  if (yearLevel >= 12 && Math.random() < 0.15) {
    const pct = clamp(Math.round(normalSample(60, 20)), 1, 99);
    tests.push({
      test_type: 'UCAT',
      raw_score: clamp(Math.round(normalSample(2500, 300)), 1200, 3600),
      percentile: pct,
      band: pct >= 80 ? 'competitive' : pct >= 60 ? 'borderline' : 'below',
    });
  }
  if (yearLevel >= 12 && Math.random() < 0.05) {
    const score = clamp(Math.round(normalSample(1300, 150)), 400, 1600);
    tests.push({
      test_type: 'SAT',
      raw_score: score,
      percentile: null,
      band: score >= 1450 ? 'competitive' : score >= 1300 ? 'borderline' : 'below',
    });
  }
  return tests;
}

// ---------- main seed ----------
function assertSafeToSeedDemoData(): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const allowed = process.env.ALLOW_DEMO_SEED === 'true';

  if (isProduction && !allowed) {
    console.error(
      'Refusing to seed demo data: NODE_ENV=production and ALLOW_DEMO_SEED is not "true".\n' +
        'This script creates a counsellor account with a guessable, publicly documented password ' +
        '(demo@nexpert.nz). If this really is the throwaway demo stack, set ALLOW_DEMO_SEED=true.',
    );
    process.exit(1);
  }
}

async function seedDemoCohort() {
  assertSafeToSeedDemoData();

  const schoolName = process.env.DEMO_SCHOOL_NAME || 'Westlake Demo High School';
  const COHORT_SIZE = parseInt(process.env.DEMO_COHORT_SIZE || '187', 10);
  const WEEKS_HISTORY = parseInt(process.env.DEMO_WEEKS_HISTORY || '26', 10);

  console.log(`Seeding demo cohort: school="${schoolName}", students=${COHORT_SIZE}, weeks=${WEEKS_HISTORY}`);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // --- 1. Wipe prior demo data
    console.log('Wiping prior demo data...');
    await client.query(`
      DELETE FROM door_status_snapshots
      WHERE student_profile_id IN (SELECT id FROM student_profiles WHERE is_demo = true)
    `);
    await client.query(`
      DELETE FROM admission_tests
      WHERE student_profile_id IN (SELECT id FROM student_profiles WHERE is_demo = true)
    `);
    await client.query(`DELETE FROM student_profiles WHERE is_demo = true`);
    await client.query(`DELETE FROM counsellor_school_assignments WHERE school_id IN (SELECT id FROM schools WHERE is_demo = true)`);
    await client.query(`DELETE FROM counsellor_sessions WHERE counsellor_id IN (SELECT id FROM counsellor_users WHERE is_demo = true)`);
    await client.query(`DELETE FROM counsellor_users WHERE is_demo = true`);
    await client.query(`DELETE FROM schools WHERE is_demo = true`);

    // --- 2. Create demo school
    const schoolRes = await client.query(
      `INSERT INTO schools (name, country, region, decile, student_count, is_demo)
       VALUES ($1, 'NZ', 'Auckland', 9, $2, true)
       RETURNING id`,
      [schoolName, COHORT_SIZE]
    );
    const schoolId = schoolRes.rows[0].id;
    console.log(`Created school ${schoolId}`);

    // --- 3. Create demo counsellor
    // Defaults to "demo" for the screenshare/local-dev experience the demo
    // stack is built for; override with DEMO_COUNSELLOR_PASSWORD for anything
    // reachable from the internet (a pilot URL — see CLAUDE.md deployment table).
    const demoPassword = process.env.DEMO_COUNSELLOR_PASSWORD || 'demo';
    const passwordHash = await bcrypt.hash(demoPassword, 10);
    const counsellorRes = await client.query(
      `INSERT INTO counsellor_users (email, password_hash, name, title, is_demo)
       VALUES ('demo@nexpert.nz', $1, 'Sarah Henderson', 'Head of Careers', true)
       RETURNING id`,
      [passwordHash]
    );
    const counsellorId = counsellorRes.rows[0].id;
    await client.query(
      `INSERT INTO counsellor_school_assignments (counsellor_id, school_id, role)
       VALUES ($1, $2, 'head_counsellor')`,
      [counsellorId, schoolId]
    );
    console.log(`Created counsellor ${counsellorId} (demo@nexpert.nz / ${demoPassword === 'demo' ? 'demo' : '[custom password]'})`);

    // --- 4. Load door definitions (need them for snapshot generation)
    const doorRows = await client.query(`SELECT * FROM door_definitions ORDER BY sort_order`);
    if (doorRows.rows.length === 0) {
      throw new Error('No door_definitions found. Run npm run db:seed:doors first.');
    }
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
    console.log(`Loaded ${doors.length} door definitions`);

    // --- 5. Generate students
    const yearLevels = [11, 12, 13];
    const curriculumWeights: { c: Curriculum; w: number }[] = [
      { c: 'NCEA', w: 0.82 },
      { c: 'IB', w: 0.13 },
      { c: 'Cambridge', w: 0.05 },
    ];
    function pickCurriculum(): Curriculum {
      const r = Math.random();
      let acc = 0;
      for (const { c, w } of curriculumWeights) { acc += w; if (r <= acc) return c; }
      return 'NCEA';
    }

    let createdStudents = 0;
    let createdSnapshots = 0;

    for (let i = 0; i < COHORT_SIZE; i++) {
      const yearLevel = pick(yearLevels);
      const curriculum = pickCurriculum();
      const gender: 'M' | 'F' = Math.random() < 0.5 ? 'M' : 'F';
      const name = generateName(gender);
      const subjects = generateSubjects(curriculum, yearLevel);
      const scores = generateProjectedScores(curriculum, yearLevel);
      const tests = generateAdmissionTests(yearLevel);

      const studentRes = await client.query(
        `INSERT INTO student_profiles (
            name, age, school, curriculum, current_year_level, target_year_level,
            interests, performance_metrics, is_demo, demo_school_id
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, $9)
         RETURNING id`,
        [
          name,
          14 + yearLevel - 9,
          schoolName,
          curriculum,
          yearLevel,
          13,
          pickN(['Music', 'Sport', 'Robotics', 'Debate', 'Volunteering', 'Art', 'Coding'], 2),
          JSON.stringify({
            projected_ncea_rank_score: scores.ncea,
            projected_ib_points: scores.ib,
            projected_cie_ucas_points: scores.cie,
            strong_subjects: subjects.strong,
          }),
          schoolId,
        ]
      );
      const studentId = studentRes.rows[0].id;

      // Insert admission tests
      for (const t of tests) {
        await client.query(
          `INSERT INTO admission_tests (student_profile_id, test_type, raw_score, percentile, band)
           VALUES ($1, $2, $3, $4, $5)`,
          [studentId, t.test_type, t.raw_score, t.percentile, t.band]
        );
      }

      // Build StudentInput for engine
      const studentInput: StudentInput = {
        current_year_level: yearLevel,
        curriculum,
        projected_ncea_rank_score: scores.ncea,
        projected_ib_points: scores.ib,
        projected_cie_ucas_points: scores.cie,
        current_subjects: subjects.current,
        strong_subjects: subjects.strong,
        admission_tests: tests.map(t => ({
          test_type: t.test_type,
          raw_score: t.raw_score,
          percentile: t.percentile,
          band: t.band,
        })),
        excluded_doors: [],
      };

      // Backfill door_status_snapshots for the past WEEKS_HISTORY weeks
      // Trend: scores trend upward slightly toward present (so AT_RISK -> STABLE for some)
      const today = new Date();
      for (let w = WEEKS_HISTORY; w >= 0; w--) {
        const snapshotDate = new Date(today);
        snapshotDate.setDate(snapshotDate.getDate() - w * 7);
        const dateStr = snapshotDate.toISOString().split('T')[0];

        // Perturb projected scores for that historical week (drift older = lower)
        const drift = -w * 0.005; // mild monotonic improvement toward present
        const noise = (Math.random() - 0.5) * 0.04;
        const factor = 1 + drift + noise;

        const histInput: StudentInput = {
          ...studentInput,
          projected_ncea_rank_score: scores.ncea !== null ? Math.round(scores.ncea * factor) : null,
          projected_ib_points: scores.ib !== null ? Math.round(scores.ib * factor * 100) / 100 : null,
          projected_cie_ucas_points: scores.cie !== null ? Math.round(scores.cie * factor) : null,
        };

        const results = computeAllDoorStatuses(doors, histInput);
        for (const r of results) {
          // Compare to prior snapshot to set IMPROVING trajectory if score went up week-over-week
          // (simple heuristic: if w < WEEKS_HISTORY and the trajectory was previously BEHIND/AT_RISK, mark IMPROVING)
          let trajectory = r.trajectory;
          if (w < WEEKS_HISTORY && Math.random() < 0.15 && r.status === 'OPEN' && trajectory === 'STABLE') {
            trajectory = 'IMPROVING';
          }

          await client.query(
            `INSERT INTO door_status_snapshots (
               student_profile_id, door_id, status, trajectory, rationale, gap_summary, snapshot_date
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (student_profile_id, door_id, snapshot_date) DO NOTHING`,
            [
              studentId, r.door_id, r.status, trajectory,
              r.rationale, JSON.stringify(r.gap_summary), dateStr,
            ]
          );
          createdSnapshots++;
        }
      }

      createdStudents++;
      if (createdStudents % 25 === 0) {
        console.log(`  ${createdStudents}/${COHORT_SIZE} students seeded (${createdSnapshots} snapshots)...`);
      }
    }

    await client.query('COMMIT');
    console.log(`\n✓ Seed complete:`);
    console.log(`  School: ${schoolName} (${schoolId})`);
    console.log(`  Counsellor login: demo@nexpert.nz / ${demoPassword === 'demo' ? 'demo' : '[custom password]'}`);
    console.log(`  Students: ${createdStudents}`);
    console.log(`  Snapshots: ${createdSnapshots}`);
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', e);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seedDemoCohort();

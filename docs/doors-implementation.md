# Doors v1 — Implementation Guide

The **"doors open"** model reframes Nexpert from "pick a path, get a plan" to
"track readiness across all viable doors until forced commitment in Y12-13."

A **door** is a credential pathway × admission test × destination combination
(e.g. `nz_med_uoa_hsfy` = NCEA/IB/CIE → UCAT → University of Auckland Medicine
via Health Sciences First Year). The system tracks 12 academic doors per student
and surfaces an `OPEN / NARROWING / CLOSED / EFFECTIVELY_CLOSED` status with a
`STABLE / AT_RISK / BEHIND` trajectory for each, recomputed from current scores,
projected Y13 credentials, subject prerequisites, and admission tests.

## Why this exists

Most parents don't know what their kid will study. The earlier product rewarded
them for pretending they did. The doors model surfaces trade-offs early enough
that a parent can act before Term 4 of Y13 rather than discovering a closed
door retroactively.

## The 12 doors

Authoritative list seeded from `api/src/db/seed/door_definitions.ts`:

| # | Door ID | Country | Test | Threshold (NCEA / IB / CIE) |
|---|---|---|---|---|
| 1 | `nz_general` | NZ | — | Rank 180 / IB 24 / UCAS 80 |
| 2 | `nz_engineering` | NZ | — | Rank 260 / IB 32 / UCAS 128, Calc + Phys |
| 3 | `nz_med_uoa_hsfy` | NZ | UCAT | Rank 280 / IB 38 / UCAS 144, Bio + Chem |
| 4 | `nz_med_otago_hsfy` | NZ | UCAT | Rank 280 / IB 38 / UCAS 144, Bio + Chem |
| 5 | `au_go8_general` | AU | — | Rank 200 / IB 30 / UCAS 96 (~ATAR 80) |
| 6 | `au_go8_engineering` | AU | — | Rank 260 / IB 36 / UCAS 128, Math + Phys |
| 7 | `au_go8_commerce_top` | AU | — | Rank 280 / IB 38 / UCAS 144 (Melb/UNSW) |
| 8 | `au_med_direct` | AU | UCAT | Rank 280 / IB 38 / UCAS 144 + UCAT |
| 9 | `au_med_isat` | AU | ISAT | Rank 240 / IB 35 / UCAS 120 + ISAT |
| 10 | `au_health_sci` | AU | UCAT | Rank 230 / IB 33 / UCAS 112 |
| 11 | `uk_top_tier` | UK | — | CIE only (A*A*A); EFFECTIVELY_CLOSED for NCEA/IB |
| 12 | `uk_general` | UK | — | CIE only (AAB+); EFFECTIVELY_CLOSED for NCEA/IB |

## Architecture

```
[Path Selector: Traditional / Emerging / Hybrid / Exploring]   ← unchanged
              ↓
[Doors Dashboard: 12 academic doors]                           ← Stage B
              ↓
[Backward Path Generator: per-door Y11/Y12/Y13 requirements]   ← Stage C
              ↓
[Status Engine: deterministic OPEN/NARROWING/CLOSED]           ← Stage A ✅
```

Status engine is **deterministic logic** — no AI calls. Cheaper, faster,
reproducible. AI is reserved for narrative coaching and the backward path
generator's coverage recommendations.

## Stage A — Data foundation (DONE, local only)

### Schema

Migration `api/src/db/migrations/0002_doors.sql` adds:

- Enums: `door_status`, `door_trajectory`, `admission_test_type`
- Tables: `door_definitions`, `atar_conversion`, `admission_tests`,
  `concept_coverage`, `door_status_snapshots`
- `student_profiles` columns: `target_doors TEXT[]`, `excluded_doors TEXT[]`

Mirrored into `api/src/db/schema.sql` for fresh installs.

### Seeds

- `api/src/db/seed/door_definitions.ts` — 12 doors with thresholds and required subjects
- `api/src/db/seed/atar_conversion.ts` — credential → ATAR bands (NCEA, IB, CIE)

### Engine

`api/src/services/doorsStatusEngine.ts` exports:

- `computeDoorStatus(door, student) -> DoorStatusResult` — pure function
- `computeAllDoorStatuses(doors, student) -> DoorStatusResult[]` — orchestrator

Inputs are normalized (`StudentInput`) so the engine has zero DB or framework
dependency. The route handler in Stage B is responsible for mapping DB rows
into `StudentInput`.

Status logic:

1. If door is in `student.excluded_doors` → `CLOSED / STABLE`
2. If `student.curriculum` not in `door.eligible_credentials` → `EFFECTIVELY_CLOSED`
3. Compute credential trajectory: `projected / threshold` ratio
   - `>= 1.00` → `STABLE`
   - `>= 0.90` → `AT_RISK`
   - `< 0.90` → `BEHIND`
4. Subject gaps: 0 missing → `STABLE`, 1 → `AT_RISK`, 2+ → `BEHIND`
5. Admission test: untaken from Y12+ → `BEHIND`; from Y9-11 → `AT_RISK`
6. Combined trajectory = worst-of credential / subject / test
7. Status: `STABLE`/`AT_RISK` → `OPEN`; `BEHIND` → `NARROWING`

### Verify

```bash
cd api
npm run verify:doors
```

The smoke test runs a Y11 NCEA M5-average profile (projected Rank Score 240)
and asserts 12/12 doors return the expected status.

### Run migration locally (when ready)

```bash
cd api
npm run db:migrate:doors    # apply 0002_doors.sql
npm run db:seed:doors       # populate door_definitions + atar_conversion
```

## Stage B — Doors dashboard (TODO)

1. Add route `GET /api/ai/doors-status/:studentId` in `api/src/routes/ai.ts`:
   - Fetch `student_profiles` row
   - Fetch `admission_tests` for the student
   - Fetch all rows from `door_definitions`
   - Build `StudentInput` from the profile (curriculum, projected scores from
     `performance_metrics`, current_subjects from school report data, excluded
     doors)
   - Call `computeAllDoorStatuses()`
   - Optionally upsert results into `door_status_snapshots` for trajectory
     deltas
   - Return `DoorStatusResult[]`
2. Add a frontend client in `services/apiClient.ts` (or a new
   `services/doorsClient.ts`) with `fetchDoorsStatus(studentId)`.
3. Build `components/Dashboard/DoorsDashboard.tsx` — render 12-row table:
   - Status pill: green for `OPEN`, amber for `NARROWING`, red for `CLOSED`,
     grey for `EFFECTIVELY_CLOSED`
   - Trajectory icon: ↑ stable, → at risk, ↓ behind
   - Click row → drilldown panel (Stage C)
4. Embed `DoorsDashboard` inside `TraditionalPathDashboard.tsx` and
   `HybridPathDashboard.tsx`.

The status engine input shape (`StudentInput` in `doorsStatusEngine.ts`) is
the contract — the route handler must produce that shape from the DB.

## Stage C — Backward path generator (TODO)

For each `OPEN` or `NARROWING` door, run an AI flow that produces concept-level
coverage required by end of Y11, Y12, Y13 (per credential). Cache in
`concept_coverage`. Deduplicate across doors so shared concepts (e.g.
Calculus) appear once with a "supports doors 2, 6, 7" tag.

Drilldown UI: per-door panel showing required concepts vs current coverage,
with current-vs-target gap.

## Stage D — UCAT/ISAT activator + Phase 9 doors (post-v1)

- UCAT/ISAT activator banner: visible only when student is Y12+ AND a
  UCAT/ISAT door is `OPEN` or `NARROWING`
- Phase 9 non-academic doors (apprenticeship, AI iteration, knowledge scaling)
  slot in under the same status engine with `credential: null, test: null`
  and a different destination type

## Out of scope for v1

- Building UCAT prep content (only the activation trigger ships)
- US universities / SAT pathway
- Phase 9 non-academic doors (data model admits them; UI deferred)
- Multi-student family aggregation views
- Historical trajectory beyond last-week delta

## Files reference

- Migration: `api/src/db/migrations/0002_doors.sql`
- Schema: `api/src/db/schema.sql` (mirrored definitions)
- Migration runner: `api/src/db/migrate-doors.ts`
- Seed runner: `api/src/db/seed-doors.ts`
- Door seed data: `api/src/db/seed/door_definitions.ts`
- ATAR seed data: `api/src/db/seed/atar_conversion.ts`
- Status engine: `api/src/services/doorsStatusEngine.ts`
- Smoke test: `api/scripts/verify-doors-engine.ts`
- npm scripts: `db:migrate:doors`, `db:seed:doors`, `verify:doors`

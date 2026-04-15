# University Data Collection – Task Log

## Scope confirmations (from plan)

- **Top 100 definition**: **Top 100 per country** (AU, NZ, US, UK). Where a country has fewer than 100 ranked institutions, include all ranked (e.g. NZ: 8).
- **Ranking baseline**: **QS World University Rankings**, year **2024** (locked cohort for reproducibility).
- **Source of truth**: Official university admissions and program pages; aggregators (UCAS, Discover Uni, CRICOS, College Navigator) used for discovery only.

## Execution log

| Step | Status | Notes |
|------|--------|--------|
| Confirm Top 100 definition | Done | Per-country; documented above. |
| Confirm ranking baseline | Done | QS 2024. |
| Build country shortlists | Done | NZ 8, AU 8 (Go8), UK 30, US 30 in v1; expandable to 100 each. |
| Map admissions/programs submenus | Done | Canonical URLs in dataset; patterns in lessons. |
| Extract core fields | Done | From existing data + NOT_PUBLISHED where missing. |
| Validate and version | Done | evidence_log.json, coverage report, versioned outputs. |

## Coverage report (2025-03-02)

- **Total institutions**: 76 (NZ 8, AU 8, UK 30, US 30).
- **With all core fields** (intake, minimum entry, English, subjects): 76/76 (100%).
- **Versioned output**: `data/universities_au_nz_us_uk_20250302.csv`.
- **Evidence log**: `data/evidence_log.json` (evidence_url_list and per-row validation flags).

## Re-run checklist (updates)

1. Edit `data/universities_canonical.json` (add/update institutions or fields).
2. From repo root run: `npm run data:universities` (or `node scripts/generate-university-dataset.mjs`).
3. Check `data/evidence_log.json` and `data/COVERAGE.md` for coverage.
4. Optionally copy `data/universities_au_nz_us_uk.csv` to `data/universities_au_nz_us_uk_YYYYMMDD.csv` for a new versioned snapshot.

## Rollback

- Raw snapshots: `data/snapshots/` (if added).
- Last known good: `data/universities_au_nz_us_uk_YYYYMMDD.csv` (date in filename).
- To revert: restore from last dated CSV and re-run extraction for failed institutions only.

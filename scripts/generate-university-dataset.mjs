/**
 * Generates universities_au_nz_us_uk.csv, universities_au_nz_us_uk.json,
 * and evidence_log.json from data/universities_canonical.json.
 * Run from repo root: node scripts/generate-university-dataset.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const INPUT = path.join(ROOT, 'data', 'universities_canonical.json');
const OUT_CSV = path.join(ROOT, 'data', 'universities_au_nz_us_uk.csv');
const OUT_JSON = path.join(ROOT, 'data', 'universities_au_nz_us_uk.json');
const OUT_EVIDENCE = path.join(ROOT, 'data', 'evidence_log.json');

const CSV_HEADERS = [
  'country',
  'university_name',
  'ranking_source',
  'ranking_position',
  'official_university_url',
  'admissions_menu_url',
  'programs_or_subjects_url',
  'intake_or_open_dates',
  'minimum_entry_requirements',
  'english_language_requirements',
  'subjects_available_summary',
  'last_verified_date',
  'evidence_url_list',
];

function escapeCsvCell(value) {
  if (value == null || value === '') return '""';
  const s = String(value);
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return '"' + s + '"';
}

function toCsvRow(record) {
  return CSV_HEADERS.map((h) => escapeCsvCell(record[h] ?? '')).join(',');
}

const raw = fs.readFileSync(INPUT, 'utf8');
const data = JSON.parse(raw);

const csvLines = [CSV_HEADERS.join(','), ...data.map(toCsvRow)];
fs.writeFileSync(OUT_CSV, csvLines.join('\n'), 'utf8');

fs.writeFileSync(OUT_JSON, JSON.stringify(data, null, 2), 'utf8');

const evidenceLog = {
  generated_at: new Date().toISOString(),
  total_institutions: data.length,
  by_country: {},
  entries: data.map((r) => ({
    country: r.country,
    university_name: r.university_name,
    official_university_url: r.official_university_url,
    admissions_menu_url: r.admissions_menu_url,
    programs_or_subjects_url: r.programs_or_subjects_url,
    evidence_url_list: Array.isArray(r.evidence_url_list)
      ? r.evidence_url_list
      : (r.evidence_url_list || '').split('|').filter(Boolean),
    last_verified_date: r.last_verified_date,
    has_intake: (r.intake_or_open_dates || '').trim() !== '' && r.intake_or_open_dates !== 'NOT_PUBLISHED',
    has_minimum_requirements: (r.minimum_entry_requirements || '').trim() !== '' && r.minimum_entry_requirements !== 'NOT_PUBLISHED',
    has_english_requirements: (r.english_language_requirements || '').trim() !== '' && r.english_language_requirements !== 'NOT_PUBLISHED',
    has_subjects: (r.subjects_available_summary || '').trim() !== '' && r.subjects_available_summary !== 'NOT_PUBLISHED',
  })),
};

for (const r of data) {
  evidenceLog.by_country[r.country] = (evidenceLog.by_country[r.country] || 0) + 1;
}

const complete = evidenceLog.entries.filter(
  (e) => e.has_intake && e.has_minimum_requirements && e.has_english_requirements && e.has_subjects
);
evidenceLog.coverage = {
  with_all_core_fields: complete.length,
  total: data.length,
  pct: data.length ? Math.round((complete.length / data.length) * 100) : 0,
};

fs.writeFileSync(OUT_EVIDENCE, JSON.stringify(evidenceLog, null, 2), 'utf8');

console.log('Wrote:', OUT_CSV);
console.log('Wrote:', OUT_JSON);
console.log('Wrote:', OUT_EVIDENCE);
console.log('Coverage: %d/%d (%d%%) with all core fields', evidenceLog.coverage.with_all_core_fields, evidenceLog.coverage.total, evidenceLog.coverage.pct);

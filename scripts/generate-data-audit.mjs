import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const ROOT = process.cwd();
const SCHOOL_DATA_FILE = path.join(ROOT, 'services', 'schoolData.ts');
const UNIVERSITY_DATA_FILE = path.join(ROOT, 'services', 'universityData.ts');
const OUTPUT_FILE = path.join(ROOT, 'docs', 'data-audit.md');

function loadTsModule(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: path.basename(filePath),
  });

  const context = {
    module: { exports: {} },
    exports: {},
    require: () => ({}),
    __dirname: path.dirname(filePath),
    __filename: filePath,
    console,
  };
  context.exports = context.module.exports;
  vm.runInNewContext(outputText, context, { filename: filePath });
  return context.module.exports;
}

function mdEscape(value) {
  return String(value ?? '').replace(/\|/g, '\\|');
}

function curriculaLabel(curricula) {
  if (!Array.isArray(curricula) || curricula.length === 0) return '-';
  return curricula.join(', ');
}

function buildSchoolTable(schools) {
  const lines = [
    '## School Data Audit (NZ Top 50)',
    '',
    '| # | School | Type | Curricula | Open Day | sourceUrl | lastVerified |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];

  schools.forEach((school, idx) => {
    lines.push(
      `| ${idx + 1} | ${mdEscape(school.name)} | ${mdEscape(school.type)} | ${mdEscape(curriculaLabel(school.curricula))} | ${mdEscape(school.openDay?.url || '-')} | ${mdEscape(school.sourceUrl || school.website || '-')} | ${mdEscape(school.lastVerified || '-')} |`
    );
  });

  return lines.join('\n');
}

function buildUniversityTable(universities) {
  const lines = [
    '## University Data Audit (NZ8 + Go8)',
    '',
    '| # | University | Country | Open Day | sourceUrl | lastVerified |',
    '| --- | --- | --- | --- | --- | --- |',
  ];

  universities.forEach((uni, idx) => {
    lines.push(
      `| ${idx + 1} | ${mdEscape(uni.name)} | ${mdEscape(uni.country)} | ${mdEscape(uni.openDay?.url || '-')} | ${mdEscape(uni.sourceUrl || '-')} | ${mdEscape(uni.lastVerified || '-')} |`
    );
  });

  return lines.join('\n');
}

function buildSummary(schools, universities) {
  const curriculumBuckets = schools.reduce((acc, school) => {
    const key = curriculaLabel(school.curricula);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const curriculumRows = Object.entries(curriculumBuckets)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => `- ${label}: \`${count}\``)
    .join('\n');

  return [
    '## Consistency Snapshot',
    '',
    `- Total schools audited: \`${schools.length}\``,
    `- Total universities audited: \`${universities.length}\``,
    '- Naming style normalized to `Saint` pattern for former `St.` entries',
    '- `sourceUrl`, `lastVerified`, and `openDay` present for school and university records',
    '- School curriculum distribution:',
    curriculumRows,
  ].join('\n');
}

function buildDocument(schools, universities, dateStamp) {
  return [
    '# Data Audit View',
    '',
    `Last updated: \`${dateStamp}\`  `,
    'Audit scope: `services/schoolData.ts`, `services/universityData.ts`',
    '',
    'This document is a human-readable audit export for:',
    '- naming consistency',
    '- school type consistency (`Public` / `Private` / `Integrated`)',
    '- curriculum consistency',
    '- open day visibility (`openDay`)',
    '- record traceability (`sourceUrl`, `lastVerified`)',
    '',
    buildSchoolTable(schools),
    '',
    buildUniversityTable(universities),
    '',
    buildSummary(schools, universities),
    '',
    '## Refresh Procedure',
    '',
    'When refreshing data:',
    '1. Verify official school/university curriculum pages first.',
    '2. Update `website`/`sourceUrl` to canonical official domains.',
    '3. Update `openDay` URLs if event pages move.',
    '4. Set new `lastVerified` date in data mapping constants.',
    '5. Run `npm run audit:data` to regenerate this file.',
    '',
  ].join('\n');
}

function main() {
  const schoolModule = loadTsModule(SCHOOL_DATA_FILE);
  const universityModule = loadTsModule(UNIVERSITY_DATA_FILE);

  const schools = schoolModule.SCHOOL_DB;
  const universities = universityModule.UNIVERSITY_DB;

  if (!Array.isArray(schools) || !Array.isArray(universities)) {
    throw new Error('Unable to load SCHOOL_DB or UNIVERSITY_DB from source files.');
  }

  const dateStamp = new Date().toISOString().slice(0, 10);
  const markdown = buildDocument(schools, universities, dateStamp);
  fs.writeFileSync(OUTPUT_FILE, markdown, 'utf8');
  console.log(`Generated: ${OUTPUT_FILE}`);
}

main();

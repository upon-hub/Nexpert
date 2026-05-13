/**
 * Run incremental doors-model migration (door_definitions, atar_conversion, admission_tests,
 * concept_coverage, door_status_snapshots; extends student_profiles with target_doors / excluded_doors).
 * Use on existing DBs that already have the main schema: npm run db:migrate:doors
 * Then run db:seed:doors to populate door_definitions and atar_conversion.
 */
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function migrateDoors() {
  console.log('Running doors-model migration (0002_doors.sql)...');

  try {
    const migrationPath = join(__dirname, 'migrations', '0002_doors.sql');
    const sql = readFileSync(migrationPath, 'utf-8');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log('Doors migration completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Doors migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrateDoors();

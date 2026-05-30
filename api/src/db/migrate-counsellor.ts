/**
 * Counsellor MVP migration runner.
 * Adds schools, counsellor_users, counsellor_school_assignments, counsellor_sessions
 * and demo-cohort columns on student_profiles.
 *
 * Usage: npm run db:migrate:counsellor
 */
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function migrateCounsellor() {
  console.log('Running counsellor MVP migration (0003_counsellor_mvp.sql)...');

  try {
    const migrationPath = join(__dirname, 'migrations', '0003_counsellor_mvp.sql');
    const sql = readFileSync(migrationPath, 'utf-8');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log('Counsellor migration completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Counsellor migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrateCounsellor();

/**
 * Run incremental AI config migration (ai_providers, ai_models, ai_routing_policies, smtp_settings, ai_usage_records).
 * Use for existing DBs that already have the main schema: npm run db:migrate:ai
 * Then run db:seed to populate ai_providers.
 */
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function migrateAi() {
  console.log('Running AI config migration (0001_ai_config.sql)...');

  try {
    const migrationPath = join(__dirname, 'migrations', '0001_ai_config.sql');
    const sql = readFileSync(migrationPath, 'utf-8');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log('AI config migration completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('AI config migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrateAi();

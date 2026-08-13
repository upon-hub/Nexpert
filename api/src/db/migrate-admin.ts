/**
 * Run the admin-management migration (0004_admin_mgmt.sql): roles, MFA, audit
 * log, encrypted SMTP credentials, AI quotas.
 *
 *   npm run db:migrate:admin
 *
 * After the SQL runs, every address listed in ADMIN_EMAILS is promoted to the
 * `admin` role. That env var is only a bootstrap — authorization itself reads
 * users.role, so removing an address here does not silently keep access.
 */
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function migrateAdmin() {
  console.log('Running admin management migration (0004_admin_mgmt.sql)...');

  try {
    const sql = readFileSync(join(__dirname, 'migrations', '0004_admin_mgmt.sql'), 'utf-8');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);

      const bootstrapEmails = (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);

      if (bootstrapEmails.length > 0) {
        const promoted = await client.query(
          `UPDATE users SET role = 'admin', updated_at = NOW()
            WHERE LOWER(email) = ANY($1::text[]) AND role = 'user'
            RETURNING id`,
          [bootstrapEmails],
        );
        console.log(`Promoted ${promoted.rowCount} user(s) from ADMIN_EMAILS to the admin role.`);
      } else {
        console.log('ADMIN_EMAILS is empty — no admin bootstrapped. Set a role manually before using /api/admin.');
      }

      await client.query('COMMIT');
      console.log('Admin management migration completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Admin management migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrateAdmin();

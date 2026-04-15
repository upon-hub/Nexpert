import bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import { pool, query } from '../config/database.js';

async function seed() {
  console.log('Starting database seeding...');

  try {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Create test users
      const passwordHash = await bcrypt.hash('TestPassword123', 10);

      // Admin/test user
      const adminResult = await client.query(
        `INSERT INTO users (email, password_hash, name, account_type, email_verified)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO NOTHING
         RETURNING id`,
        ['admin@nexpert.co.nz', passwordHash, 'Admin User', 'parent', true]
      );

      if (adminResult.rows.length > 0) {
        const adminId = adminResult.rows[0].id;
        console.log('Created admin user:', adminId);

        // Create user settings
        await client.query(
          `INSERT INTO user_settings (user_id)
           VALUES ($1)
           ON CONFLICT (user_id) DO NOTHING`,
          [adminId]
        );

        // Create referral profile
        await client.query(
          `INSERT INTO user_referrals (user_id, referral_code)
           VALUES ($1, $2)
           ON CONFLICT (user_id) DO NOTHING`,
          [adminId, 'ADMIN2025']
        );

        // Create a test student profile
        await client.query(
          `INSERT INTO student_profiles (user_id, parent_id, name, age, school, curriculum, current_year_level, target_year_level, interests, target_universities)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            adminId,
            adminId,
            'Test Student',
            16,
            'Auckland Grammar School',
            'NCEA',
            12,
            13,
            ['Mathematics', 'Science', 'Technology'],
            ['University of Auckland', 'University of Otago']
          ]
        );
      }

      // Create some test coupons
      await client.query(
        `INSERT INTO coupons (code, description, discount_type, discount_value, valid_for_products, max_redemptions, valid_from, valid_until)
         VALUES
           ('LAUNCH25', 'Launch promotion - 25% off', 'percentage', 25, ARRAY['premium_yearly', 'family_yearly'], 100, NOW(), NOW() + INTERVAL '90 days'),
           ('WELCOME10', 'Welcome discount - 10% off', 'percentage', 10, ARRAY['premium_yearly', 'family_yearly'], NULL, NOW(), NOW() + INTERVAL '365 days'),
           ('FAMILY50', 'Family plan discount - $50 off', 'fixed', 5000, ARRAY['family_yearly'], 50, NOW(), NOW() + INTERVAL '60 days')
         ON CONFLICT (code) DO NOTHING`
      );

      console.log('Created test coupons');

      // Seed AI providers (for admin UI and optional DB-driven routing)
      await client.query(
        `INSERT INTO ai_providers (name, display_name, enabled, default_model)
         VALUES
           ('gemini', 'Google Gemini', true, 'gemini-2.0-flash'),
           ('openai', 'OpenAI (GPT)', true, 'gpt-4o-mini'),
           ('azure_openai', 'Azure OpenAI', true, 'gpt-4o-mini'),
           ('claude', 'Anthropic Claude', true, 'claude-3-haiku-20240307')
         ON CONFLICT (name) DO UPDATE SET
           display_name = EXCLUDED.display_name,
           default_model = EXCLUDED.default_model,
           updated_at = NOW()`
      );

      console.log('Seeded AI providers');

      await client.query('COMMIT');
      console.log('Database seeding completed successfully!');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();

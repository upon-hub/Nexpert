import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import { pool, query } from '../config/database.js';

async function seed() {
  console.log('Starting database seeding...');

  try {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Admin user password: from SEED_ADMIN_PASSWORD, or a random one shown once.
      // Never a fixed value: this repo is public and live:reset runs this seed.
      const providedPassword = process.env.SEED_ADMIN_PASSWORD || undefined; // empty counts as unset
      if (providedPassword !== undefined && providedPassword.length < 12) {
        throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters.');
      }
      const adminPassword = providedPassword ?? randomBytes(18).toString('base64url');
      const passwordHash = await bcrypt.hash(adminPassword, 10);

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
        if (providedPassword === undefined) {
          console.log(`Generated admin password (shown once, store it now): ${adminPassword}`);
        }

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

      // Seed AI providers (for admin UI and DB-driven routing)
      await client.query(
        `INSERT INTO ai_providers (name, display_name, enabled, default_model)
         VALUES
           ('gemini', 'Google Gemini', false, 'gemini-2.0-flash'),
           ('openai', 'OpenAI (GPT)', false, 'gpt-4o-mini'),
           ('azure_openai', 'Azure AI Foundry (AU East)', true, 'DeepSeek-V4-Pro'),
           ('claude', 'Anthropic Claude', false, 'claude-3-haiku-20240307')
         ON CONFLICT (name) DO UPDATE SET
           display_name = EXCLUDED.display_name,
           enabled = EXCLUDED.enabled,
           default_model = EXCLUDED.default_model,
           updated_at = NOW()`
      );

      await client.query(
        `INSERT INTO ai_models (provider_name, model_name, cost_tier, max_context_tokens, enabled, capabilities)
         VALUES
           ('azure_openai', 'DeepSeek-V4-Pro', 'BASIC', 128000, true, '{"chat": true, "json": true}'::jsonb),
           ('azure_openai', 'Kimi-K2.6', 'BASIC', 128000, true, '{"chat": true, "json": true}'::jsonb)
         ON CONFLICT (provider_name, model_name) DO UPDATE SET
           cost_tier = EXCLUDED.cost_tier,
           max_context_tokens = EXCLUDED.max_context_tokens,
           enabled = EXCLUDED.enabled,
           capabilities = EXCLUDED.capabilities,
           updated_at = NOW()`
      );

      await client.query(
        `INSERT INTO ai_routing_policies
           (feature, primary_provider, primary_model, fallback_providers, max_tokens, temperature, cost_tier, enabled)
         VALUES
           ('chat', 'azure_openai', 'DeepSeek-V4-Pro', ARRAY[]::TEXT[], 1024, 0.7, 'BASIC', true),
           ('strategic_plan', 'azure_openai', 'DeepSeek-V4-Pro', ARRAY[]::TEXT[], 2048, 0.3, 'BASIC', true)
         ON CONFLICT (feature) DO UPDATE SET
           primary_provider = EXCLUDED.primary_provider,
           primary_model = EXCLUDED.primary_model,
           fallback_providers = EXCLUDED.fallback_providers,
           max_tokens = EXCLUDED.max_tokens,
           temperature = EXCLUDED.temperature,
           cost_tier = EXCLUDED.cost_tier,
           enabled = EXCLUDED.enabled,
           updated_at = NOW()`
      );

      console.log('Seeded AI providers, models and routing policies');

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

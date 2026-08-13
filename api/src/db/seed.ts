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
      // Seeded as superadmin so a fresh install has exactly one account that
      // can reach /api/admin. Change the password before exposing the instance.
      const adminResult = await client.query(
        `INSERT INTO users (email, password_hash, name, account_type, email_verified, role)
         VALUES ($1, $2, $3, $4, $5, 'superadmin')
         ON CONFLICT (email) DO UPDATE SET role = 'superadmin'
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

        // Create a test student profile. The admin upsert above always returns a
        // row, so this has to be idempotent or re-seeding duplicates the student.
        await client.query(
          `INSERT INTO student_profiles (user_id, parent_id, name, age, school, curriculum, current_year_level, target_year_level, interests, target_universities)
           SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
            WHERE NOT EXISTS (
              SELECT 1 FROM student_profiles WHERE user_id = $1 AND name = $3
            )`,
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
           ('azure_openai', 'Azure AI Foundry (AU East)', true, 'gpt-5.4-mini'),
           ('claude', 'Anthropic Claude', false, 'claude-3-haiku-20240307')
         ON CONFLICT (name) DO UPDATE SET
           display_name = EXCLUDED.display_name,
           enabled = EXCLUDED.enabled,
           default_model = EXCLUDED.default_model,
           updated_at = NOW()`
      );

      await client.query(
        `INSERT INTO ai_models (provider_name, model_name, display_name, cost_tier, max_context_tokens,
                                enabled, capabilities, input_cost_per_1k, output_cost_per_1k)
         VALUES
           ('azure_openai', 'gpt-5.4-nano', 'GPT-5.4 nano', 'BASIC', 128000, true, '{"responses_api": true, "json": true}'::jsonb, NULL, NULL),
           ('azure_openai', 'gpt-5.4-mini', 'GPT-5.4 mini', 'BASIC', 128000, true, '{"responses_api": true, "json": true, "chat": true}'::jsonb, NULL, NULL),
           ('gemini', 'gemini-2.0-flash', 'Gemini 2.0 Flash', 'BASIC', 1000000, true, '{"json": true, "chat": true}'::jsonb, 0.000075, 0.0003),
           ('openai', 'gpt-4o-mini', 'GPT-4o mini', 'BASIC', 128000, true, '{"json": true, "chat": true}'::jsonb, 0.00015, 0.0006),
           ('claude', 'claude-3-haiku-20240307', 'Claude 3 Haiku', 'BASIC', 200000, true, '{"chat": true}'::jsonb, 0.00025, 0.00125)
         ON CONFLICT (provider_name, model_name) DO UPDATE SET
           display_name = EXCLUDED.display_name,
           cost_tier = EXCLUDED.cost_tier,
           max_context_tokens = EXCLUDED.max_context_tokens,
           enabled = EXCLUDED.enabled,
           capabilities = EXCLUDED.capabilities,
           input_cost_per_1k = EXCLUDED.input_cost_per_1k,
           output_cost_per_1k = EXCLUDED.output_cost_per_1k,
           updated_at = NOW()`
      );

      await client.query(
        `INSERT INTO ai_routing_policies
           (feature, primary_provider, primary_model, fallback_providers, max_tokens, temperature, cost_tier, enabled)
         VALUES
           ('chat', 'azure_openai', 'gpt-5.4-mini', ARRAY[]::TEXT[], 1024, 0.7, 'BASIC', true),
           ('strategic_plan', 'azure_openai', 'gpt-5.4-mini', ARRAY[]::TEXT[], 2048, 0.3, 'BASIC', true)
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

      await client.query(
        `INSERT INTO system_settings (key, value, description)
         VALUES
           ('ai.default_provider', '"azure_openai"'::jsonb, 'Provider used when a feature has no routing policy'),
           ('ai.default_model', '"gpt-5.4-mini"'::jsonb, 'Model used when a feature has no routing policy'),
           ('ai.monthly_budget_usd', '500'::jsonb, 'Soft platform-wide monthly AI budget, surfaced in the admin console')
         ON CONFLICT (key) DO NOTHING`
      );

      console.log('Seeded AI providers, models, routing policies and system settings');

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

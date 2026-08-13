-- Incremental migration 0004: system administration, MFA, audit and AI governance.
--
-- Adds:
--   * users.role / token_version / mfa_enabled / lockout columns
--   * user_mfa + user_mfa_backup_codes (TOTP, secret encrypted at rest)
--   * admin_audit_log (who did what to whom, PII-masked labels)
--   * smtp_settings envelope-encrypted password columns + test results
--   * ai_models pricing/display metadata, ai_user_quotas, system_settings
--
-- Safe to re-run. New installs get all of this from schema.sql.

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('user', 'support', 'admin', 'superadmin');
    END IF;
END
$$;

ALTER TABLE users ADD COLUMN IF NOT EXISTS role user_role NOT NULL DEFAULT 'user';
-- Bumped on password change / forced logout: every JWT carrying an older value is rejected.
ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_login_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deactivated_reason TEXT;

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Reset / verification tokens are stored as SHA-256 hashes from now on, so a
-- database read can no longer be replayed into an account takeover. Any token
-- issued before this migration stops working (they are short-lived by design).
UPDATE users
   SET password_reset_token = NULL,
       password_reset_expires = NULL
 WHERE password_reset_token IS NOT NULL;

COMMENT ON COLUMN users.password_reset_token IS 'SHA-256 hex of the emailed reset token, never the token itself';
COMMENT ON COLUMN users.email_verification_token IS 'SHA-256 hex of the emailed verification token, never the token itself';

-- ---------------------------------------------------------------------------
-- MFA (TOTP)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_mfa (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    secret_ciphertext TEXT NOT NULL,
    secret_iv TEXT NOT NULL,
    secret_tag TEXT NOT NULL,
    confirmed_at TIMESTAMPTZ,
    -- Last accepted TOTP step counter; blocks replay of a code inside its window.
    last_used_step BIGINT,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_mfa_backup_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash VARCHAR(255) NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_mfa_backup_codes_user ON user_mfa_backup_codes(user_id);

-- ---------------------------------------------------------------------------
-- Admin audit log
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255),
    actor_role VARCHAR(32),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50),
    target_id VARCHAR(128),
    -- Human-readable target, PII-masked (e.g. "a***@***.nz") so the log itself
    -- is not a second copy of the user table.
    target_label VARCHAR(255),
    outcome VARCHAR(20) NOT NULL DEFAULT 'success',
    ip_address VARCHAR(45),
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_actor ON admin_audit_log(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_action ON admin_audit_log(action);
CREATE INDEX IF NOT EXISTS idx_admin_audit_target ON admin_audit_log(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at DESC);

-- ---------------------------------------------------------------------------
-- SMTP settings: envelope-encrypted credentials + delivery test results
-- ---------------------------------------------------------------------------
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS name VARCHAR(100);
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS from_name VARCHAR(255);
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS password_ciphertext TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS password_iv TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS password_tag TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS api_key_ciphertext TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS api_key_iv TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS api_key_tag TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS last_tested_at TIMESTAMPTZ;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS last_test_ok BOOLEAN;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS last_test_error TEXT;
ALTER TABLE smtp_settings ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id) ON DELETE SET NULL;

-- The legacy column accepted whatever the client sent under the name
-- "encryptedPassword" and stored it verbatim. Nothing is written to it now.
COMMENT ON COLUMN smtp_settings.encrypted_password IS
    'DEPRECATED — never written since 0004. Use password_ciphertext/iv/tag (AES-256-GCM).';

-- Only one default SMTP profile may be active at a time.
CREATE UNIQUE INDEX IF NOT EXISTS unique_default_smtp
    ON smtp_settings(is_default) WHERE is_default = true;

-- ---------------------------------------------------------------------------
-- Counsellor sessions now store a SHA-256 hash of the bearer token rather than
-- the token itself. Existing rows hold raw tokens and cannot be converted, so
-- they are cleared — counsellors simply sign in again.
-- ---------------------------------------------------------------------------
-- Guarded: the counsellor tables come from 0003, which a consumer-only install
-- may not have run.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
         WHERE table_schema = current_schema() AND table_name = 'counsellor_sessions'
    ) THEN
        DELETE FROM counsellor_sessions;
        EXECUTE 'COMMENT ON COLUMN counsellor_sessions.token IS ''SHA-256 hex of the bearer token, never the token itself''';
    END IF;
END
$$;

-- ---------------------------------------------------------------------------
-- AI governance: model metadata, per-user quotas, global settings
-- ---------------------------------------------------------------------------
ALTER TABLE ai_models ADD COLUMN IF NOT EXISTS display_name VARCHAR(150);
ALTER TABLE ai_models ADD COLUMN IF NOT EXISTS input_cost_per_1k NUMERIC(12,6);
ALTER TABLE ai_models ADD COLUMN IF NOT EXISTS output_cost_per_1k NUMERIC(12,6);
ALTER TABLE ai_models ADD COLUMN IF NOT EXISTS max_output_tokens INTEGER;
ALTER TABLE ai_models ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE ai_models ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE ai_providers ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE ai_providers ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE ai_routing_policies ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id) ON DELETE SET NULL;

-- Per-user overrides on top of the tier defaults.
CREATE TABLE IF NOT EXISTS ai_user_quotas (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    daily_request_limit INTEGER,
    monthly_token_limit BIGINT,
    monthly_cost_limit_usd NUMERIC(10,2),
    preferred_provider VARCHAR(50),
    preferred_model VARCHAR(100),
    ai_disabled BOOLEAN NOT NULL DEFAULT false,
    notes TEXT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Global, admin-maintained key/value settings (default model, budget caps, …).
CREATE TABLE IF NOT EXISTS system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usage reporting reads (user, time) and (model, time) ranges constantly.
CREATE INDEX IF NOT EXISTS idx_ai_usage_user_created ON ai_usage(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_usage_model ON ai_usage(model);

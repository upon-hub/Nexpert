-- nexpert.co.nz Database Schema
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types
CREATE TYPE account_type AS ENUM ('parent', 'student');
CREATE TYPE user_role AS ENUM ('user', 'support', 'admin', 'superadmin');
CREATE TYPE subscription_tier AS ENUM ('free', 'premium', 'family');
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'expired', 'trial', 'past_due');
CREATE TYPE referral_tier AS ENUM ('starter', 'advocate', 'champion', 'ambassador');
CREATE TYPE referral_status AS ENUM ('clicked', 'signed_up', 'subscribed', 'rewarded');
CREATE TYPE curriculum_type AS ENUM ('NCEA', 'IB', 'Cambridge');
CREATE TYPE profile_color AS ENUM ('blue', 'rose', 'emerald', 'amber', 'indigo', 'slate');
CREATE TYPE door_status AS ENUM ('OPEN', 'NARROWING', 'CLOSED', 'EFFECTIVELY_CLOSED');
CREATE TYPE door_trajectory AS ENUM ('STABLE', 'AT_RISK', 'BEHIND', 'IMPROVING');
CREATE TYPE admission_test_type AS ENUM ('UCAT', 'ISAT', 'SAT');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    account_type account_type NOT NULL DEFAULT 'student',
    role user_role NOT NULL DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    -- Both token columns hold a SHA-256 hash of the emailed token, never the token.
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMPTZ,
    -- Bumped on password change / forced logout; older JWTs stop verifying.
    token_version INTEGER NOT NULL DEFAULT 0,
    mfa_enabled BOOLEAN NOT NULL DEFAULT false,
    failed_login_count INTEGER NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    deactivated_at TIMESTAMPTZ,
    deactivated_reason TEXT,
    stripe_customer_id VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_stripe_customer ON users(stripe_customer_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- Subscriptions table
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    tier subscription_tier NOT NULL DEFAULT 'free',
    status subscription_status NOT NULL DEFAULT 'active',
    stripe_subscription_id VARCHAR(255),
    stripe_price_id VARCHAR(255),
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN DEFAULT false,
    canceled_at TIMESTAMPTZ,
    trial_start TIMESTAMPTZ,
    trial_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX unique_active_subscription ON subscriptions(user_id) WHERE status = 'active';
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);

-- User Referrals (referrer profile)
CREATE TABLE user_referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    referral_code VARCHAR(20) UNIQUE NOT NULL,
    current_tier referral_tier DEFAULT 'starter',
    total_clicks INTEGER DEFAULT 0,
    total_signups INTEGER DEFAULT 0,
    total_conversions INTEGER DEFAULT 0,
    total_rewards_earned DECIMAL(10,2) DEFAULT 0,
    free_months_earned INTEGER DEFAULT 0,
    is_ambassador BOOLEAN DEFAULT false,
    ambassador_since TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_referrals_code ON user_referrals(referral_code);
CREATE INDEX idx_user_referrals_user ON user_referrals(user_id);

-- Individual Referral Tracking
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    referred_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    referral_code VARCHAR(20) NOT NULL,
    tier_at_referral referral_tier,
    discount_percentage INTEGER, -- e.g., 15, 20, 25, 30
    discount_amount DECIMAL(10,2),
    reward_type VARCHAR(50), -- e.g., '1_month_free', '2_months_free', 'free_year'
    reward_months INTEGER,
    status referral_status DEFAULT 'clicked',
    ip_address VARCHAR(45),
    user_agent TEXT,
    clicked_at TIMESTAMPTZ,
    signed_up_at TIMESTAMPTZ,
    subscribed_at TIMESTAMPTZ,
    rewarded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_referrals_referrer ON referrals(referrer_id);
CREATE INDEX idx_referrals_referred ON referrals(referred_user_id);
CREATE INDEX idx_referrals_code ON referrals(referral_code);

-- Coupon Codes
CREATE TABLE coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL, -- 'percentage' or 'fixed'
    discount_value INTEGER NOT NULL, -- percentage or cents
    valid_for_products TEXT[], -- ['premium_yearly', 'family_yearly']
    max_redemptions INTEGER,
    current_redemptions INTEGER DEFAULT 0,
    valid_from TIMESTAMPTZ,
    valid_until TIMESTAMPTZ,
    stripe_coupon_id VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_coupons_code ON coupons(code);

-- Coupon Redemptions
CREATE TABLE coupon_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id UUID REFERENCES coupons(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    discount_applied DECIMAL(10,2),
    redeemed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Student Profiles
CREATE TABLE student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    age INTEGER,
    school VARCHAR(255),
    school_id VARCHAR(255),
    curriculum curriculum_type DEFAULT 'NCEA',
    current_year_level INTEGER,
    target_year_level INTEGER,
    sports TEXT[],
    interests TEXT[],
    degree_target VARCHAR(255),
    major_target VARCHAR(255),
    accelerated_subjects TEXT[],
    profile_color profile_color DEFAULT 'blue',
    school_report_summary TEXT,
    school_report JSONB,
    detected_curriculum curriculum_type,
    performance_metrics JSONB,
    target_universities TEXT[],
    target_doors TEXT[],
    excluded_doors TEXT[],
    assessment_profile JSONB,
    assessment_completed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_student_profiles_user ON student_profiles(user_id);
CREATE INDEX idx_student_profiles_parent ON student_profiles(parent_id);

-- Profile Revisions (History)
CREATE TABLE profile_revisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES student_profiles(id) ON DELETE CASCADE,
    revision_number INTEGER NOT NULL,
    changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    changes JSONB NOT NULL,
    snapshot JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profile_revisions_student ON profile_revisions(student_id);

-- User Settings
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,

    -- Notification Preferences
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    weekly_digest BOOLEAN DEFAULT true,

    -- Privacy Settings
    profile_visibility VARCHAR(20) DEFAULT 'private', -- 'private', 'family', 'public'
    share_assessment_results BOOLEAN DEFAULT false,

    -- AI Preferences
    ai_chat_enabled BOOLEAN DEFAULT true,
    preferred_ai_model VARCHAR(20) DEFAULT 'gemini', -- 'gemini', 'chatgpt', 'auto'

    -- Display Settings
    theme VARCHAR(20) DEFAULT 'light', -- 'light', 'dark', 'system'
    language VARCHAR(10) DEFAULT 'en', -- 'en', 'mi'

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_settings_user ON user_settings(user_id);

-- Chat Sessions
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    student_profile_id UUID REFERENCES student_profiles(id) ON DELETE SET NULL,
    model VARCHAR(20) NOT NULL DEFAULT 'gemini',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chat_sessions_user ON chat_sessions(user_id);

-- Chat Messages
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- 'user', 'assistant', 'system'
    content TEXT NOT NULL,
    model VARCHAR(20),
    tokens_used INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);

-- AI Usage Tracking
CREATE TABLE ai_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    request_type VARCHAR(50) NOT NULL, -- 'chat', 'planning', 'assessment'
    model VARCHAR(100) NOT NULL,
    tokens_input INTEGER,
    tokens_output INTEGER,
    cost_estimate DECIMAL(10,6),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_usage_user ON ai_usage(user_id);
CREATE INDEX idx_ai_usage_date ON ai_usage(created_at);
CREATE INDEX idx_ai_usage_user_created ON ai_usage(user_id, created_at DESC);
CREATE INDEX idx_ai_usage_model ON ai_usage(model);

-- Aggregated AI usage by subscription period
CREATE TABLE ai_usage_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    tokens_used INTEGER DEFAULT 0,
    cost_estimate DECIMAL(10,6),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_usage_records_subscription ON ai_usage_records(subscription_id);
CREATE INDEX idx_ai_usage_records_period ON ai_usage_records(period_start, period_end);

-- AI Providers configuration (keys remain in environment variables — controls routing)
CREATE TABLE ai_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL, -- 'gemini', 'openai', 'azure_openai', 'claude'
    display_name VARCHAR(100) NOT NULL,
    enabled BOOLEAN DEFAULT true,
    default_model VARCHAR(100),
    notes TEXT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_providers_enabled ON ai_providers(enabled);

-- AI models metadata
CREATE TABLE ai_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_name VARCHAR(50) NOT NULL REFERENCES ai_providers(name) ON DELETE CASCADE,
    model_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(150),
    cost_tier VARCHAR(20) NOT NULL DEFAULT 'BASIC', -- 'BASIC', 'PREMIUM'
    max_context_tokens INTEGER,
    max_output_tokens INTEGER,
    input_cost_per_1k NUMERIC(12,6),
    output_cost_per_1k NUMERIC(12,6),
    notes TEXT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    enabled BOOLEAN DEFAULT true,
    capabilities JSONB, -- e.g. { "supportsJson": true, "supportsVision": false }
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_provider_model UNIQUE (provider_name, model_name)
);

CREATE INDEX idx_ai_models_provider ON ai_models(provider_name);
CREATE INDEX idx_ai_models_enabled ON ai_models(enabled);
CREATE INDEX idx_ai_models_cost_tier ON ai_models(cost_tier);

-- AI routing policies per feature
CREATE TABLE ai_routing_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feature VARCHAR(100) NOT NULL, -- e.g. 'chat', 'strategic_plan'
    primary_provider VARCHAR(50) NOT NULL, -- references ai_providers(name)
    primary_model VARCHAR(100) NOT NULL,
    fallback_providers TEXT[],
    max_tokens INTEGER,
    temperature NUMERIC(3,2),
    cost_tier VARCHAR(20) NOT NULL DEFAULT 'BASIC',
    enabled BOOLEAN DEFAULT true,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_feature_policy UNIQUE (feature)
);

CREATE INDEX idx_ai_routing_policies_enabled ON ai_routing_policies(enabled);

-- SMTP configuration (for future migration from Resend)
CREATE TABLE smtp_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100),
    provider VARCHAR(50) NOT NULL, -- e.g. 'resend', 'custom_smtp'
    host VARCHAR(255),
    port INTEGER,
    use_tls BOOLEAN DEFAULT true,
    username VARCHAR(255),
    encrypted_password TEXT, -- DEPRECATED, never written; see password_ciphertext
    -- AES-256-GCM envelope; the key lives in ENCRYPTION_KEY, never in the database.
    password_ciphertext TEXT,
    password_iv TEXT,
    password_tag TEXT,
    api_key_ciphertext TEXT,
    api_key_iv TEXT,
    api_key_tag TEXT,
    from_email VARCHAR(255),
    from_name VARCHAR(255),
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    last_tested_at TIMESTAMPTZ,
    last_test_ok BOOLEAN,
    last_test_error TEXT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_smtp_settings_active ON smtp_settings(is_active);
CREATE UNIQUE INDEX unique_default_smtp ON smtp_settings(is_default) WHERE is_default = true;

-- Webhook Events (for Stripe event processing)
CREATE TABLE webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(255) UNIQUE NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMPTZ,
    error TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_webhook_events_type ON webhook_events(event_type);
CREATE INDEX idx_webhook_events_processed ON webhook_events(processed);

-- Email Queue
CREATE TABLE email_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    to_email VARCHAR(255) NOT NULL,
    to_name VARCHAR(255),
    subject VARCHAR(500) NOT NULL,
    template VARCHAR(100) NOT NULL,
    template_data JSONB,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'sent', 'failed'
    attempts INTEGER DEFAULT 0,
    last_attempt_at TIMESTAMPTZ,
    error TEXT,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_email_queue_status ON email_queue(status);

-- ============================================================================
-- Doors model: academic readiness across credentials x admission tests x destinations
-- ============================================================================

-- The 12 authoritative doors (seeded via api/src/db/seed/door_definitions.ts)
CREATE TABLE door_definitions (
    id VARCHAR(64) PRIMARY KEY,
    display_name VARCHAR(255) NOT NULL,
    short_label VARCHAR(100) NOT NULL,
    country VARCHAR(8) NOT NULL,
    eligible_credentials TEXT[] NOT NULL,
    admission_test admission_test_type,
    destinations TEXT[] NOT NULL,
    threshold_ncea_rank_score INTEGER,
    threshold_ib_points INTEGER,
    threshold_cie_ucas_points INTEGER,
    threshold_atar_equivalent NUMERIC(5,2),
    required_subjects TEXT[],
    sort_order INTEGER NOT NULL DEFAULT 100,
    description TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_door_definitions_country ON door_definitions(country);
CREATE INDEX idx_door_definitions_test ON door_definitions(admission_test);

-- ATAR conversion tables (per AU university — NULL target_university = generic Go8 average)
CREATE TABLE atar_conversion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_university VARCHAR(64),
    source_credential curriculum_type NOT NULL,
    source_min NUMERIC(6,2) NOT NULL,
    source_max NUMERIC(6,2) NOT NULL,
    atar_min NUMERIC(5,2) NOT NULL,
    atar_max NUMERIC(5,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT atar_source_range CHECK (source_min <= source_max),
    CONSTRAINT atar_output_range CHECK (atar_min <= atar_max)
);

CREATE INDEX idx_atar_conversion_uni ON atar_conversion(target_university);
CREATE INDEX idx_atar_conversion_credential ON atar_conversion(source_credential);

-- Admission tests taken by students
CREATE TABLE admission_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    test_type admission_test_type NOT NULL,
    test_date DATE,
    raw_score INTEGER,
    percentile NUMERIC(5,2),
    band VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admission_tests_student ON admission_tests(student_profile_id);

-- Concept coverage (per door, what's required by year-end Y11/Y12/Y13)
CREATE TABLE concept_coverage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    door_id VARCHAR(64) NOT NULL REFERENCES door_definitions(id) ON DELETE CASCADE,
    credential curriculum_type NOT NULL,
    year_level INTEGER NOT NULL,
    concept_name VARCHAR(255) NOT NULL,
    subject VARCHAR(100),
    required_mastery VARCHAR(20),
    rationale TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_coverage UNIQUE (door_id, credential, year_level, concept_name)
);

CREATE INDEX idx_concept_coverage_door ON concept_coverage(door_id);
CREATE INDEX idx_concept_coverage_year ON concept_coverage(credential, year_level);

-- Per-student per-door status snapshots (for trajectory deltas)
CREATE TABLE door_status_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    door_id VARCHAR(64) NOT NULL REFERENCES door_definitions(id) ON DELETE CASCADE,
    status door_status NOT NULL,
    trajectory door_trajectory NOT NULL,
    rationale TEXT,
    gap_summary JSONB,
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_daily_snapshot UNIQUE (student_profile_id, door_id, snapshot_date)
);

CREATE INDEX idx_door_status_student ON door_status_snapshots(student_profile_id, snapshot_date);
CREATE INDEX idx_door_status_door ON door_status_snapshots(door_id);

-- Updated At Trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
    BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_referrals_updated_at
    BEFORE UPDATE ON user_referrals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_profiles_updated_at
    BEFORE UPDATE ON student_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_sessions_updated_at
    BEFORE UPDATE ON chat_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Referral tier calculation function
CREATE OR REPLACE FUNCTION calculate_referral_tier(conversions INTEGER)
RETURNS referral_tier AS $$
BEGIN
    IF conversions >= 10 THEN
        RETURN 'ambassador';
    ELSIF conversions >= 6 THEN
        RETURN 'champion';
    ELSIF conversions >= 3 THEN
        RETURN 'advocate';
    ELSE
        RETURN 'starter';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Referral rewards function
CREATE OR REPLACE FUNCTION get_referral_reward(tier referral_tier)
RETURNS TABLE(discount_percentage INTEGER, reward_months INTEGER, reward_type VARCHAR) AS $$
BEGIN
    CASE tier
        WHEN 'ambassador' THEN
            RETURN QUERY SELECT 30, 12, 'free_year'::VARCHAR;
        WHEN 'champion' THEN
            RETURN QUERY SELECT 25, 3, '3_months_free'::VARCHAR;
        WHEN 'advocate' THEN
            RETURN QUERY SELECT 20, 2, '2_months_free'::VARCHAR;
        ELSE -- starter
            RETURN QUERY SELECT 15, 1, '1_month_free'::VARCHAR;
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- System administration: MFA, audit trail, AI governance
-- (mirrors migrations/0004_admin_mgmt.sql for fresh installs)
-- ============================================================================

-- TOTP enrolment. The seed is encrypted with ENCRYPTION_KEY, never stored raw.
CREATE TABLE user_mfa (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    secret_ciphertext TEXT NOT NULL,
    secret_iv TEXT NOT NULL,
    secret_tag TEXT NOT NULL,
    confirmed_at TIMESTAMPTZ,
    -- Last accepted TOTP step; blocks replay of a code inside its window.
    last_used_step BIGINT,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_mfa_backup_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash VARCHAR(255) NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_mfa_backup_codes_user ON user_mfa_backup_codes(user_id);

-- Every admin action and every deliberate PII reveal.
CREATE TABLE admin_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255),
    actor_role VARCHAR(32),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50),
    target_id VARCHAR(128),
    target_label VARCHAR(255), -- PII-masked
    outcome VARCHAR(20) NOT NULL DEFAULT 'success',
    ip_address VARCHAR(45),
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_audit_actor ON admin_audit_log(actor_user_id);
CREATE INDEX idx_admin_audit_action ON admin_audit_log(action);
CREATE INDEX idx_admin_audit_target ON admin_audit_log(target_type, target_id);
CREATE INDEX idx_admin_audit_created ON admin_audit_log(created_at DESC);

-- Per-user AI overrides on top of the tier defaults.
CREATE TABLE ai_user_quotas (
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

-- Global, admin-maintained settings (default model, budget caps, ...).
CREATE TABLE system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

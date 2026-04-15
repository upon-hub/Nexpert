-- Nexpert D1 (SQLite) schema – mirrors Postgres for Phase 3/4 migration
-- Run: wrangler d1 execute nexpert-db --remote --file=./migrations/0000_initial.sql

-- Users
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    account_type TEXT NOT NULL DEFAULT 'student' CHECK (account_type IN ('parent', 'student')),
    is_active INTEGER DEFAULT 1,
    email_verified INTEGER DEFAULT 0,
    email_verification_token TEXT,
    password_reset_token TEXT,
    password_reset_expires TEXT,
    stripe_customer_id TEXT,
    avatar_url TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    last_login_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON users(stripe_customer_id);

-- Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium', 'family')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'trial', 'past_due')),
    stripe_subscription_id TEXT,
    stripe_price_id TEXT,
    current_period_start TEXT,
    current_period_end TEXT,
    cancel_at_period_end INTEGER DEFAULT 0,
    canceled_at TEXT,
    trial_start TEXT,
    trial_end TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_sub ON subscriptions(user_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);

-- User Referrals
CREATE TABLE IF NOT EXISTS user_referrals (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    referral_code TEXT UNIQUE NOT NULL,
    current_tier TEXT DEFAULT 'starter' CHECK (current_tier IN ('starter', 'advocate', 'champion', 'ambassador')),
    total_clicks INTEGER DEFAULT 0,
    total_signups INTEGER DEFAULT 0,
    total_conversions INTEGER DEFAULT 0,
    total_rewards_earned REAL DEFAULT 0,
    free_months_earned INTEGER DEFAULT 0,
    is_ambassador INTEGER DEFAULT 0,
    ambassador_since TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_user_referrals_code ON user_referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_user_referrals_user ON user_referrals(user_id);

-- Referrals (individual tracking)
CREATE TABLE IF NOT EXISTS referrals (
    id TEXT PRIMARY KEY,
    referrer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    referred_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    referral_code TEXT NOT NULL,
    tier_at_referral TEXT,
    discount_percentage INTEGER,
    discount_amount REAL,
    reward_type TEXT,
    reward_months INTEGER,
    status TEXT DEFAULT 'clicked' CHECK (status IN ('clicked', 'signed_up', 'subscribed', 'rewarded')),
    ip_address TEXT,
    user_agent TEXT,
    clicked_at TEXT,
    signed_up_at TEXT,
    subscribed_at TEXT,
    rewarded_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred ON referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_code ON referrals(referral_code);

-- Coupons
CREATE TABLE IF NOT EXISTS coupons (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    discount_type TEXT NOT NULL,
    discount_value INTEGER NOT NULL,
    valid_for_products TEXT,
    max_redemptions INTEGER,
    current_redemptions INTEGER DEFAULT 0,
    valid_from TEXT,
    valid_until TEXT,
    stripe_coupon_id TEXT,
    is_active INTEGER DEFAULT 1,
    created_by TEXT REFERENCES users(id),
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);

-- Coupon Redemptions
CREATE TABLE IF NOT EXISTS coupon_redemptions (
    id TEXT PRIMARY KEY,
    coupon_id TEXT NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    subscription_id TEXT REFERENCES subscriptions(id) ON DELETE SET NULL,
    discount_applied REAL,
    redeemed_at TEXT DEFAULT (datetime('now'))
);

-- Student Profiles (arrays/JSON as TEXT)
CREATE TABLE IF NOT EXISTS student_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    age INTEGER,
    school TEXT,
    school_id TEXT,
    curriculum TEXT DEFAULT 'NCEA' CHECK (curriculum IN ('NCEA', 'IB', 'Cambridge')),
    current_year_level INTEGER,
    target_year_level INTEGER,
    sports TEXT,
    interests TEXT,
    degree_target TEXT,
    major_target TEXT,
    accelerated_subjects TEXT,
    profile_color TEXT DEFAULT 'blue' CHECK (profile_color IN ('blue', 'rose', 'emerald', 'amber', 'indigo', 'slate')),
    school_report_summary TEXT,
    school_report TEXT,
    detected_curriculum TEXT,
    performance_metrics TEXT,
    target_universities TEXT,
    assessment_profile TEXT,
    assessment_completed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    last_reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_student_profiles_user ON student_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_parent ON student_profiles(parent_id);

-- Profile Revisions
CREATE TABLE IF NOT EXISTS profile_revisions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    revision_number INTEGER NOT NULL,
    changed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    changes TEXT NOT NULL,
    snapshot TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_profile_revisions_student ON profile_revisions(student_id);

-- User Settings
CREATE TABLE IF NOT EXISTS user_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email_notifications INTEGER DEFAULT 1,
    push_notifications INTEGER DEFAULT 1,
    weekly_digest INTEGER DEFAULT 1,
    profile_visibility TEXT DEFAULT 'private',
    share_assessment_results INTEGER DEFAULT 0,
    ai_chat_enabled INTEGER DEFAULT 1,
    preferred_ai_model TEXT DEFAULT 'gemini',
    theme TEXT DEFAULT 'light',
    language TEXT DEFAULT 'en',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_user_settings_user ON user_settings(user_id);

-- Chat Sessions
CREATE TABLE IF NOT EXISTS chat_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_profile_id TEXT REFERENCES student_profiles(id) ON DELETE SET NULL,
    model TEXT NOT NULL DEFAULT 'gemini',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON chat_sessions(user_id);

-- Chat Messages
CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    model TEXT,
    tokens_used INTEGER,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);

-- AI Usage
CREATE TABLE IF NOT EXISTS ai_usage (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    request_type TEXT NOT NULL,
    model TEXT NOT NULL,
    tokens_input INTEGER,
    tokens_output INTEGER,
    cost_estimate REAL,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_usage_user ON ai_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_date ON ai_usage(created_at);

-- Webhook Events
CREATE TABLE IF NOT EXISTS webhook_events (
    id TEXT PRIMARY KEY,
    event_id TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    payload TEXT NOT NULL,
    processed INTEGER DEFAULT 0,
    processed_at TEXT,
    error TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_webhook_events_type ON webhook_events(event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed ON webhook_events(processed);

-- Email Queue
CREATE TABLE IF NOT EXISTS email_queue (
    id TEXT PRIMARY KEY,
    to_email TEXT NOT NULL,
    to_name TEXT,
    subject TEXT NOT NULL,
    template TEXT NOT NULL,
    template_data TEXT,
    status TEXT DEFAULT 'pending',
    attempts INTEGER DEFAULT 0,
    last_attempt_at TEXT,
    error TEXT,
    sent_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_email_queue_status ON email_queue(status);

-- Note: SQLite does not support updating the same row from an AFTER UPDATE trigger.
-- Workers must set updated_at = datetime('now') in application code on every UPDATE.

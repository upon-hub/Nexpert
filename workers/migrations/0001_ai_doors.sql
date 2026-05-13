-- Nexpert D1 migration 0001 — AI config, AI usage records, doors model.
-- Mirrors api/src/db/migrations/0001_ai_config.sql and 0002_doors.sql but
-- translated for SQLite (D1):
--   * UUID -> TEXT PRIMARY KEY (caller generates uuid v4)
--   * JSONB / TEXT[] -> TEXT (JSON-stringified)
--   * TIMESTAMPTZ -> TEXT (datetime('now'))
--   * ENUM types -> CHECK constraints inline
--   * DECIMAL/NUMERIC -> REAL
--   * SQLite has no AFTER UPDATE trigger that can update the same row, so
--     application code MUST set updated_at = datetime('now') on every UPDATE.
--
-- Run: wrangler d1 execute nexpert-db --remote --file=./migrations/0001_ai_doors.sql

-- ========== AI USAGE RECORDS (period-aggregated) ==========
CREATE TABLE IF NOT EXISTS ai_usage_records (
    id TEXT PRIMARY KEY,
    subscription_id TEXT REFERENCES subscriptions(id) ON DELETE CASCADE,
    period_start TEXT NOT NULL,
    period_end TEXT NOT NULL,
    tokens_used INTEGER DEFAULT 0,
    cost_estimate REAL,
    created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_usage_records_subscription ON ai_usage_records(subscription_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_records_period ON ai_usage_records(period_start, period_end);

-- ========== AI PROVIDERS / MODELS / ROUTING POLICIES ==========
CREATE TABLE IF NOT EXISTS ai_providers (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    enabled INTEGER DEFAULT 1,
    default_model TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_providers_enabled ON ai_providers(enabled);

CREATE TABLE IF NOT EXISTS ai_models (
    id TEXT PRIMARY KEY,
    provider_name TEXT NOT NULL REFERENCES ai_providers(name) ON DELETE CASCADE,
    model_name TEXT NOT NULL,
    cost_tier TEXT NOT NULL DEFAULT 'BASIC' CHECK (cost_tier IN ('BASIC', 'PREMIUM')),
    max_context_tokens INTEGER,
    enabled INTEGER DEFAULT 1,
    -- capabilities stored as JSON-encoded TEXT
    capabilities TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE (provider_name, model_name)
);
CREATE INDEX IF NOT EXISTS idx_ai_models_provider ON ai_models(provider_name);
CREATE INDEX IF NOT EXISTS idx_ai_models_enabled ON ai_models(enabled);
CREATE INDEX IF NOT EXISTS idx_ai_models_cost_tier ON ai_models(cost_tier);

CREATE TABLE IF NOT EXISTS ai_routing_policies (
    id TEXT PRIMARY KEY,
    feature TEXT NOT NULL UNIQUE,
    primary_provider TEXT NOT NULL,
    primary_model TEXT NOT NULL,
    -- fallback_providers stored as JSON-encoded TEXT array
    fallback_providers TEXT,
    max_tokens INTEGER,
    temperature REAL,
    cost_tier TEXT NOT NULL DEFAULT 'BASIC' CHECK (cost_tier IN ('BASIC', 'PREMIUM')),
    enabled INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_routing_policies_enabled ON ai_routing_policies(enabled);

-- ========== SMTP SETTINGS ==========
CREATE TABLE IF NOT EXISTS smtp_settings (
    id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    host TEXT,
    port INTEGER,
    use_tls INTEGER DEFAULT 1,
    username TEXT,
    encrypted_password TEXT,
    from_email TEXT,
    is_default INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_smtp_settings_active ON smtp_settings(is_active);

-- ========== DOORS MODEL ==========

-- The 12 authoritative doors
CREATE TABLE IF NOT EXISTS door_definitions (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    short_label TEXT NOT NULL,
    country TEXT NOT NULL,
    -- eligible_credentials, destinations, required_subjects: JSON-encoded TEXT arrays
    eligible_credentials TEXT NOT NULL,
    admission_test TEXT CHECK (admission_test IS NULL OR admission_test IN ('UCAT', 'ISAT', 'SAT')),
    destinations TEXT NOT NULL,
    threshold_ncea_rank_score INTEGER,
    threshold_ib_points INTEGER,
    threshold_cie_ucas_points INTEGER,
    threshold_atar_equivalent REAL,
    required_subjects TEXT,
    sort_order INTEGER NOT NULL DEFAULT 100,
    description TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_door_definitions_country ON door_definitions(country);
CREATE INDEX IF NOT EXISTS idx_door_definitions_test ON door_definitions(admission_test);

-- ATAR conversion tables
CREATE TABLE IF NOT EXISTS atar_conversion (
    id TEXT PRIMARY KEY,
    target_university TEXT,
    source_credential TEXT NOT NULL CHECK (source_credential IN ('NCEA', 'IB', 'Cambridge')),
    source_min REAL NOT NULL,
    source_max REAL NOT NULL,
    atar_min REAL NOT NULL,
    atar_max REAL NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    CHECK (source_min <= source_max),
    CHECK (atar_min <= atar_max)
);
CREATE INDEX IF NOT EXISTS idx_atar_conversion_uni ON atar_conversion(target_university);
CREATE INDEX IF NOT EXISTS idx_atar_conversion_credential ON atar_conversion(source_credential);

-- Admission tests taken by students
CREATE TABLE IF NOT EXISTS admission_tests (
    id TEXT PRIMARY KEY,
    student_profile_id TEXT NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    test_type TEXT NOT NULL CHECK (test_type IN ('UCAT', 'ISAT', 'SAT')),
    test_date TEXT,
    raw_score INTEGER,
    percentile REAL,
    band TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_admission_tests_student ON admission_tests(student_profile_id);

-- Concept coverage (per door, year-level requirements)
CREATE TABLE IF NOT EXISTS concept_coverage (
    id TEXT PRIMARY KEY,
    door_id TEXT NOT NULL REFERENCES door_definitions(id) ON DELETE CASCADE,
    credential TEXT NOT NULL CHECK (credential IN ('NCEA', 'IB', 'Cambridge')),
    year_level INTEGER NOT NULL,
    concept_name TEXT NOT NULL,
    subject TEXT,
    required_mastery TEXT,
    rationale TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE (door_id, credential, year_level, concept_name)
);
CREATE INDEX IF NOT EXISTS idx_concept_coverage_door ON concept_coverage(door_id);
CREATE INDEX IF NOT EXISTS idx_concept_coverage_year ON concept_coverage(credential, year_level);

-- Per-student per-door status snapshots (gap_summary stored as JSON TEXT)
CREATE TABLE IF NOT EXISTS door_status_snapshots (
    id TEXT PRIMARY KEY,
    student_profile_id TEXT NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    door_id TEXT NOT NULL REFERENCES door_definitions(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('OPEN', 'NARROWING', 'CLOSED', 'EFFECTIVELY_CLOSED')),
    trajectory TEXT NOT NULL CHECK (trajectory IN ('STABLE', 'AT_RISK', 'BEHIND', 'IMPROVING')),
    rationale TEXT,
    gap_summary TEXT,
    snapshot_date TEXT NOT NULL DEFAULT (date('now')),
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE (student_profile_id, door_id, snapshot_date)
);
CREATE INDEX IF NOT EXISTS idx_door_status_student ON door_status_snapshots(student_profile_id, snapshot_date);
CREATE INDEX IF NOT EXISTS idx_door_status_door ON door_status_snapshots(door_id);

-- Extend student_profiles with door preferences (JSON TEXT arrays).
-- SQLite ALTER TABLE has no IF NOT EXISTS; rely on D1 migration tracking
-- to apply this exactly once. If you re-run manually you must drop these
-- columns first or skip these statements.
ALTER TABLE student_profiles ADD COLUMN target_doors TEXT;
ALTER TABLE student_profiles ADD COLUMN excluded_doors TEXT;

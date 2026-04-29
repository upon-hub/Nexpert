-- Migration 0002: Doors model (academic readiness across NCEA/IB/CIE x UCAT/ISAT/none x NZ/AU/UK destinations)
-- Run this on existing DBs that already have the main schema.
-- New installs use schema.sql which mirrors these definitions.

-- Enum types for doors
DO $$ BEGIN
    CREATE TYPE door_status AS ENUM ('OPEN', 'NARROWING', 'CLOSED', 'EFFECTIVELY_CLOSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE door_trajectory AS ENUM ('STABLE', 'AT_RISK', 'BEHIND', 'IMPROVING');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE admission_test_type AS ENUM ('UCAT', 'ISAT', 'SAT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- The 12 authoritative doors
CREATE TABLE IF NOT EXISTS door_definitions (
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

CREATE INDEX IF NOT EXISTS idx_door_definitions_country ON door_definitions(country);
CREATE INDEX IF NOT EXISTS idx_door_definitions_test ON door_definitions(admission_test);

-- ATAR conversion tables (per AU university; NULL target_university = generic Go8 average)
CREATE TABLE IF NOT EXISTS atar_conversion (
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

CREATE INDEX IF NOT EXISTS idx_atar_conversion_uni ON atar_conversion(target_university);
CREATE INDEX IF NOT EXISTS idx_atar_conversion_credential ON atar_conversion(source_credential);

-- Admission tests taken by students
CREATE TABLE IF NOT EXISTS admission_tests (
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

CREATE INDEX IF NOT EXISTS idx_admission_tests_student ON admission_tests(student_profile_id);

-- Concept coverage (per door, what's required by year-end Y11/Y12/Y13)
-- Populated by the AI backward path generator and cached
CREATE TABLE IF NOT EXISTS concept_coverage (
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

CREATE INDEX IF NOT EXISTS idx_concept_coverage_door ON concept_coverage(door_id);
CREATE INDEX IF NOT EXISTS idx_concept_coverage_year ON concept_coverage(credential, year_level);

-- Per-student per-door status snapshots (for trajectory deltas)
CREATE TABLE IF NOT EXISTS door_status_snapshots (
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

CREATE INDEX IF NOT EXISTS idx_door_status_student ON door_status_snapshots(student_profile_id, snapshot_date);
CREATE INDEX IF NOT EXISTS idx_door_status_door ON door_status_snapshots(door_id);

-- Extend student_profiles with door preferences
ALTER TABLE student_profiles
    ADD COLUMN IF NOT EXISTS target_doors TEXT[],
    ADD COLUMN IF NOT EXISTS excluded_doors TEXT[];

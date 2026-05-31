-- Counsellor MVP migration
-- Adds: schools, counsellor_users, counsellor_school_assignments, demo_sessions
-- Extends: student_profiles.school_id -> FK to schools(id) (kept as text-compatible)
-- Idempotent: uses IF NOT EXISTS guards throughout.

-- 1. Schools (the unit a counsellor manages)
CREATE TABLE IF NOT EXISTS schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    country VARCHAR(8) NOT NULL DEFAULT 'NZ',
    region VARCHAR(100),
    decile INTEGER,
    student_count INTEGER,
    is_demo BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schools_country ON schools(country);
CREATE INDEX IF NOT EXISTS idx_schools_is_demo ON schools(is_demo);

-- 2. Counsellor users (separate from consumer users to keep auth clean)
CREATE TABLE IF NOT EXISTS counsellor_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    title VARCHAR(100),
    is_demo BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_counsellor_users_email ON counsellor_users(email);

-- 3. Counsellor-to-school assignment (a counsellor can serve multiple schools; a school can have multiple counsellors)
CREATE TABLE IF NOT EXISTS counsellor_school_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    counsellor_id UUID NOT NULL REFERENCES counsellor_users(id) ON DELETE CASCADE,
    school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'counsellor',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (counsellor_id, school_id)
);

CREATE INDEX IF NOT EXISTS idx_csa_counsellor ON counsellor_school_assignments(counsellor_id);
CREATE INDEX IF NOT EXISTS idx_csa_school ON counsellor_school_assignments(school_id);

-- 4. Demo cohort linkage (so we can wipe/reseed cleanly)
ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS demo_school_id UUID REFERENCES schools(id) ON DELETE CASCADE;
ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_student_profiles_demo_school ON student_profiles(demo_school_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_is_demo ON student_profiles(is_demo);

-- 5. Counsellor session tokens (simple opaque tokens — no JWT complexity for the demo)
CREATE TABLE IF NOT EXISTS counsellor_sessions (
    token VARCHAR(64) PRIMARY KEY,
    counsellor_id UUID NOT NULL REFERENCES counsellor_users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_counsellor_sessions_expires ON counsellor_sessions(expires_at);

-- 6. Triggers for updated_at
DROP TRIGGER IF EXISTS update_schools_updated_at ON schools;
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_counsellor_users_updated_at ON counsellor_users;
CREATE TRIGGER update_counsellor_users_updated_at BEFORE UPDATE ON counsellor_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

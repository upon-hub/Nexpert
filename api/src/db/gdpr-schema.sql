-- GDPR Compliance Database Schema
-- Run this migration to add GDPR-required tables

-- ============================================================================
-- CONSENT MANAGEMENT
-- ============================================================================

CREATE TYPE consent_type AS ENUM (
  'terms_of_service',
  'privacy_policy',
  'data_processing',
  'marketing_emails',
  'analytics',
  'third_party_sharing',
  'assessment_data_usage',
  'ai_processing'
);

CREATE TABLE IF NOT EXISTS user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  consent_type consent_type NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT false,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  ip_address VARCHAR(45), -- IPv6 compatible
  user_agent TEXT,
  version VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, consent_type)
);

CREATE INDEX idx_user_consents_user ON user_consents(user_id);
CREATE INDEX idx_user_consents_type ON user_consents(consent_type);

-- ============================================================================
-- DATA ACCESS AUDIT LOGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS data_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(64) NOT NULL, -- Can be UUID or hashed value after anonymization
  access_type VARCHAR(100) NOT NULL,
  accessed_by VARCHAR(64), -- User ID or system identifier
  ip_address VARCHAR(45),
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_data_access_logs_user ON data_access_logs(user_id);
CREATE INDEX idx_data_access_logs_type ON data_access_logs(access_type);
CREATE INDEX idx_data_access_logs_date ON data_access_logs(created_at);

-- ============================================================================
-- DATA DELETION REQUESTS
-- ============================================================================

CREATE TYPE deletion_status AS ENUM ('pending', 'processing', 'completed', 'failed');

CREATE TABLE IF NOT EXISTS data_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  user_email VARCHAR(255) NOT NULL, -- Stored for verification
  reason TEXT,
  status deletion_status DEFAULT 'pending',
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  deletion_report JSONB,
  verification_token VARCHAR(255),
  verified_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_deletion_requests_user ON data_deletion_requests(user_id);
CREATE INDEX idx_deletion_requests_status ON data_deletion_requests(status);

-- ============================================================================
-- DATA EXPORT REQUESTS
-- ============================================================================

CREATE TYPE export_status AS ENUM ('pending', 'processing', 'ready', 'downloaded', 'expired');

CREATE TABLE IF NOT EXISTS data_export_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status export_status DEFAULT 'pending',
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  ready_at TIMESTAMPTZ,
  downloaded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  file_path VARCHAR(500),
  file_size_bytes BIGINT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_export_requests_user ON data_export_requests(user_id);
CREATE INDEX idx_export_requests_status ON data_export_requests(status);

-- ============================================================================
-- ASSESSMENT RESULTS (Separate table for better GDPR compliance)
-- ============================================================================

CREATE TABLE IF NOT EXISTS assessment_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES student_profiles(id) ON DELETE SET NULL,
  assessment_type VARCHAR(50) NOT NULL, -- 'riasec', 'tahatu', 'quick_self_test'

  -- Results stored as encrypted JSON for PII protection
  results_encrypted TEXT,
  results_iv VARCHAR(32),
  results_auth_tag VARCHAR(32),

  -- Non-PII summary for analytics (anonymized)
  results_summary JSONB,

  -- Metadata
  version VARCHAR(20),
  completed_at TIMESTAMPTZ DEFAULT NOW(),

  -- Consent tracking
  consent_given BOOLEAN DEFAULT false,
  consent_timestamp TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_assessment_results_user ON assessment_results(user_id);
CREATE INDEX idx_assessment_results_profile ON assessment_results(profile_id);
CREATE INDEX idx_assessment_results_type ON assessment_results(assessment_type);

-- ============================================================================
-- ADD GDPR FIELDS TO EXISTING TABLES
-- ============================================================================

-- Add anonymization tracking to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS anonymized_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS marked_inactive_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';

-- Add anonymization tracking to subscriptions
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS anonymized_at TIMESTAMPTZ;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS anonymized_user_hash VARCHAR(64);

-- Add anonymization tracking to referrals
ALTER TABLE referrals ADD COLUMN IF NOT EXISTS anonymized_at TIMESTAMPTZ;

-- ============================================================================
-- PRIVACY SETTINGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS privacy_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,

  -- Visibility settings
  profile_visibility VARCHAR(20) DEFAULT 'private', -- private, family, public
  show_assessment_results BOOLEAN DEFAULT false,
  show_university_matches BOOLEAN DEFAULT false,

  -- Communication preferences
  email_notifications BOOLEAN DEFAULT true,
  marketing_emails BOOLEAN DEFAULT false,
  product_updates BOOLEAN DEFAULT true,

  -- Data sharing
  share_anonymous_analytics BOOLEAN DEFAULT true,
  allow_ai_training BOOLEAN DEFAULT false, -- Explicit consent for AI model training

  -- Security
  two_factor_enabled BOOLEAN DEFAULT false,
  login_notifications BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_privacy_settings_user ON privacy_settings(user_id);

-- ============================================================================
-- BREACH NOTIFICATION LOG (Required by GDPR Article 33)
-- ============================================================================

CREATE TABLE IF NOT EXISTS security_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL, -- low, medium, high, critical
  affected_users INTEGER DEFAULT 0,
  description TEXT NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL,
  reported_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,

  -- Notification tracking
  users_notified BOOLEAN DEFAULT false,
  users_notified_at TIMESTAMPTZ,
  authority_notified BOOLEAN DEFAULT false,
  authority_notified_at TIMESTAMPTZ,

  -- Response actions
  response_actions JSONB DEFAULT '[]',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
CREATE TRIGGER update_user_consents_updated_at
    BEFORE UPDATE ON user_consents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_privacy_settings_updated_at
    BEFORE UPDATE ON privacy_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessment_results_updated_at
    BEFORE UPDATE ON assessment_results
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) FOR PII PROTECTION
-- ============================================================================

-- Enable RLS on sensitive tables
ALTER TABLE user_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_results ENABLE ROW LEVEL SECURITY;

-- Users can only access their own consent records
CREATE POLICY user_consents_policy ON user_consents
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

-- Users can only access their own privacy settings
CREATE POLICY privacy_settings_policy ON privacy_settings
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

-- Users can only access their own assessment results
CREATE POLICY assessment_results_policy ON assessment_results
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

-- ============================================================================
-- DATA VIEWS FOR REPORTING (Anonymized)
-- ============================================================================

CREATE OR REPLACE VIEW anonymized_user_stats AS
SELECT
    DATE_TRUNC('month', created_at) as month,
    account_type,
    subscription_tier,
    COUNT(*) as user_count
FROM users
WHERE anonymized_at IS NULL
GROUP BY DATE_TRUNC('month', created_at), account_type, subscription_tier;

CREATE OR REPLACE VIEW anonymized_assessment_stats AS
SELECT
    DATE_TRUNC('month', completed_at) as month,
    assessment_type,
    COUNT(*) as assessment_count,
    AVG((results_summary->>'completion_time')::numeric) as avg_completion_time
FROM assessment_results
WHERE results_summary IS NOT NULL
GROUP BY DATE_TRUNC('month', completed_at), assessment_type;

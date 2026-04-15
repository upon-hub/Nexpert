-- Incremental migration: AI config and SMTP tables.
-- Run this on existing DBs that already have the main schema (e.g. psql -f 0001_ai_config.sql).
-- New installs use the full schema.sql which includes these tables.

-- Aggregated AI usage by subscription period
CREATE TABLE IF NOT EXISTS ai_usage_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    tokens_used INTEGER DEFAULT 0,
    cost_estimate DECIMAL(10,6),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_records_subscription ON ai_usage_records(subscription_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_records_period ON ai_usage_records(period_start, period_end);

-- AI Providers configuration
CREATE TABLE IF NOT EXISTS ai_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    enabled BOOLEAN DEFAULT true,
    default_model VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_providers_enabled ON ai_providers(enabled);

-- AI models metadata
CREATE TABLE IF NOT EXISTS ai_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_name VARCHAR(50) NOT NULL REFERENCES ai_providers(name) ON DELETE CASCADE,
    model_name VARCHAR(100) NOT NULL,
    cost_tier VARCHAR(20) NOT NULL DEFAULT 'BASIC',
    max_context_tokens INTEGER,
    enabled BOOLEAN DEFAULT true,
    capabilities JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_provider_model UNIQUE (provider_name, model_name)
);

CREATE INDEX IF NOT EXISTS idx_ai_models_provider ON ai_models(provider_name);
CREATE INDEX IF NOT EXISTS idx_ai_models_enabled ON ai_models(enabled);
CREATE INDEX IF NOT EXISTS idx_ai_models_cost_tier ON ai_models(cost_tier);

-- AI routing policies per feature
CREATE TABLE IF NOT EXISTS ai_routing_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feature VARCHAR(100) NOT NULL,
    primary_provider VARCHAR(50) NOT NULL,
    primary_model VARCHAR(100) NOT NULL,
    fallback_providers TEXT[],
    max_tokens INTEGER,
    temperature NUMERIC(3,2),
    cost_tier VARCHAR(20) NOT NULL DEFAULT 'BASIC',
    enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_feature_policy UNIQUE (feature)
);

CREATE INDEX IF NOT EXISTS idx_ai_routing_policies_enabled ON ai_routing_policies(enabled);

-- SMTP configuration
CREATE TABLE IF NOT EXISTS smtp_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL,
    host VARCHAR(255),
    port INTEGER,
    use_tls BOOLEAN DEFAULT true,
    username VARCHAR(255),
    encrypted_password TEXT,
    from_email VARCHAR(255),
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_smtp_settings_active ON smtp_settings(is_active);

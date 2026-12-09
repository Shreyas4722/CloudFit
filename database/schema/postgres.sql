-- CloudFit Production PostgreSQL Schema

CREATE TABLE IF NOT EXISTS cloud_providers (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    pricing JSONB NOT NULL,
    scores JSONB NOT NULL,
    sla JSONB NOT NULL,
    services JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommendations (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    raw_prompt TEXT,
    application_type VARCHAR(50) NOT NULL,
    users_per_day BIGINT NOT NULL,
    peak_multiplier NUMERIC(5,2) NOT NULL,
    database_gb NUMERIC(10,2) NOT NULL,
    budget_inr NUMERIC(15,2) NOT NULL,
    availability VARCHAR(10) NOT NULL,
    security_level INT NOT NULL,
    weights JSONB NOT NULL,
    recommended_provider VARCHAR(50) NOT NULL,
    estimated_cost_inr NUMERIC(15,2) NOT NULL,
    is_within_budget BOOLEAN NOT NULL,
    cost_breakdown JSONB NOT NULL,
    provider_comparison JSONB NOT NULL,
    ai_verdict JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS workload_templates (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    application_type VARCHAR(50) NOT NULL,
    users_per_day BIGINT NOT NULL,
    peak_multiplier NUMERIC(5,2) NOT NULL,
    database_gb NUMERIC(10,2) NOT NULL,
    budget_inr NUMERIC(15,2) NOT NULL,
    availability VARCHAR(10) NOT NULL,
    security_level INT NOT NULL,
    weights JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_recommendations_created_at ON recommendations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recommendations_app ON recommendations(application_type);

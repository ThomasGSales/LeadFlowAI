-- =============================================================================
-- LeadFlow AI — Multi-tenant schema
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- TENANTS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenants (
    id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255)  NOT NULL,
    email           VARCHAR(255)  NOT NULL UNIQUE,
    api_key_hash    TEXT          NOT NULL,        -- crypt(plain_key, gen_salt('bf'))
    plan            VARCHAR(50)   NOT NULL DEFAULT 'free',   -- free | starter | pro
    credits_pm      INTEGER       NOT NULL DEFAULT 50,       -- credits per month
    active          BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- TENANT CREDITS  (one row per tenant per calendar month)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenant_credits (
    id              SERIAL        PRIMARY KEY,
    tenant_id       UUID          NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    month           DATE          NOT NULL,   -- always the 1st day of the month
    total_credits   INTEGER       NOT NULL DEFAULT 50,
    used_credits    INTEGER       NOT NULL DEFAULT 0 CHECK (used_credits >= 0),
    UNIQUE (tenant_id, month)
);

-- ---------------------------------------------------------------------------
-- COMPANY CACHE  (shared — raw Apollo data, no tenant data)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_cache (
    id          SERIAL        PRIMARY KEY,
    cache_key   VARCHAR(500)  NOT NULL UNIQUE,   -- domain | norm(name) | linkedin_slug
    raw_apollo  JSONB,
    cached_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_company_cache_key ON company_cache (cache_key);
CREATE INDEX IF NOT EXISTS idx_company_cache_age ON company_cache (cached_at DESC);

-- ---------------------------------------------------------------------------
-- TENANT ANALYSES  (private — one row per tenant + company + area)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenant_analyses (
    id           SERIAL        PRIMARY KEY,
    tenant_id    UUID          NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cache_key    VARCHAR(500)  NOT NULL,
    area         VARCHAR(100)  NOT NULL,
    company_name VARCHAR(255),
    sector       VARCHAR(100),
    team_size    VARCHAR(100),
    fit_score    SMALLINT      CHECK (fit_score BETWEEN 0 AND 100),
    summary      TEXT,
    analyzed_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, cache_key, area)
);

CREATE INDEX IF NOT EXISTS idx_tenant_analyses_lookup
    ON tenant_analyses (tenant_id, cache_key, area);

-- ---------------------------------------------------------------------------
-- TENANT REQUEST LOGS  (audit + billing trail)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenant_request_logs (
    id           SERIAL        PRIMARY KEY,
    tenant_id    UUID          NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cache_key    VARCHAR(500),
    company_name VARCHAR(255),
    area         VARCHAR(100),
    input_type   VARCHAR(50),                    -- email | domain | company | linkedin
    from_cache   BOOLEAN       NOT NULL DEFAULT FALSE,
    credits_used SMALLINT      NOT NULL DEFAULT 1,
    response_ms  INTEGER,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_request_logs_tenant
    ON tenant_request_logs (tenant_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- LEGACY TABLES  (used by current n8n workflow — migrate n8n to company_cache)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lead_cache (
    id           SERIAL        PRIMARY KEY,
    domain       VARCHAR(255)  NOT NULL,
    company_name VARCHAR(255),
    sector       VARCHAR(100),
    team_size    VARCHAR(100),
    fit_score    SMALLINT      CHECK (fit_score BETWEEN 0 AND 100),
    summary      TEXT,
    raw_apollo   JSONB,
    cached_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_lead_cache_domain UNIQUE (domain)
);

CREATE INDEX IF NOT EXISTS idx_lead_cache_domain_cached
    ON lead_cache (domain, cached_at DESC);

CREATE TABLE IF NOT EXISTS request_log (
    id           SERIAL        PRIMARY KEY,
    email        VARCHAR(255)  NOT NULL,
    domain       VARCHAR(255)  NOT NULL,
    from_cache   BOOLEAN       NOT NULL DEFAULT FALSE,
    response_ms  INTEGER,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_request_log_domain
    ON request_log (domain, created_at DESC);

-- ---------------------------------------------------------------------------
-- UTILITY: create a tenant from a plain-text API key
-- Usage: SELECT create_tenant('Acme Corp', 'user@acme.com', 'my-secret-key', 'starter', 200);
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION create_tenant(
    p_name        TEXT,
    p_email       TEXT,
    p_plain_key   TEXT,
    p_plan        TEXT    DEFAULT 'free',
    p_credits_pm  INTEGER DEFAULT 50
) RETURNS UUID LANGUAGE plpgsql AS $$
DECLARE
    v_id UUID;
BEGIN
    INSERT INTO tenants (name, email, api_key_hash, plan, credits_pm)
    VALUES (p_name, p_email, crypt(p_plain_key, gen_salt('bf')), p_plan, p_credits_pm)
    RETURNING id INTO v_id;
    RETURN v_id;
END;
$$;

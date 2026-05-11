-- =============================================================================
-- Create a new tenant
-- Run this against the database whenever you need to add a customer.
-- =============================================================================

-- Usage: replace the four values below and execute in psql or pgAdmin.
SELECT create_tenant(
    'Nome da Empresa',          -- name
    'usuario@empresa.com',      -- email (unique)
    'chave-secreta-do-cliente', -- plain-text API key (shown only once — store safely)
    'starter',                  -- plan: free | starter | pro
    200                         -- credits per month
) AS tenant_id;

-- The function returns the tenant UUID.
-- Share the UUID (x-tenant-id) and the plain-text key (x-api-key) with the customer.
-- The key is stored only as a bcrypt hash — it cannot be recovered later.

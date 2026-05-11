// Middleware URL  — e.g. http://localhost:8080
export const MIDDLEWARE_URL  = import.meta.env.VITE_MIDDLEWARE_URL  ?? 'http://localhost:8080'

// Tenant credentials (issued per customer via db/create_tenant.sql)
export const TENANT_ID       = import.meta.env.VITE_TENANT_ID       ?? ''
export const TENANT_API_KEY  = import.meta.env.VITE_TENANT_API_KEY  ?? ''

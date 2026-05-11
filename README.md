# LeadFlow AI

Plataforma SaaS de qualificação de leads potencializada por IA. O usuário informa o e-mail corporativo, domínio, nome ou LinkedIn de uma empresa e recebe em segundos uma análise de fit, setor, tamanho de equipe e resumo executivo.

---

## Arquitetura

```
Navegador (React)
      │  POST /api/analyze
      ▼
Kotlin Middleware  ──────────────────────────────────────────────────────►  n8n Workflow
  • Valida x-tenant-id + x-api-key via pgcrypto                               • Consulta cache no Postgres
  • Verifica crédito disponível no mês                                         • Busca dados na Apollo.io
  • Proxy da requisição para o n8n                                             • Analisa com Gemini 1.5 Flash
  • Debita 1 crédito + registra log                                            • Salva resultado no Postgres
      │                                                                         • Retorna JSON estruturado
      ▼
PostgreSQL 16
  • tenants            — clientes e chaves de API (hash bcrypt)
  • tenant_credits     — controle de créditos por mês
  • tenant_analyses    — análises privadas por tenant
  • tenant_request_logs — auditoria de consumo
  • company_cache / lead_cache — cache compartilhado de dados Apollo
```

---

## Pré-requisitos

| Ferramenta | Versão mínima |
|---|---|
| Docker Desktop | 24+ |
| Docker Compose | v2 (incluso no Docker Desktop) |
| Node.js | 18+ (só para rodar o frontend localmente) |

Você **não** precisa ter Java, Kotlin ou Gradle instalados — o build do middleware acontece dentro do Docker.

---

## 1. Clonar e configurar variáveis de ambiente

```bash
cd LeadFlowAI
cp .env.example .env
```

Abra o `.env` e preencha os valores obrigatórios:

```env
# Senha do banco — escolha uma senha forte
POSTGRES_PASSWORD=sua_senha_aqui

# Chave de criptografia interna do n8n (gere com o comando abaixo)
N8N_ENCRYPTION_KEY=

# Caminho do webhook configurado no nó Webhook do n8n (ex: lead-analysis)
N8N_WEBHOOK_PATH=lead-analysis

# Token de autenticação entre o middleware e o n8n
N8N_WEBHOOK_TOKEN=outro_token_secreto

# Chave da Apollo.io
APOLLO_API_KEY=sua_chave_apollo
```

Para gerar a `N8N_ENCRYPTION_KEY`:

```bash
openssl rand -hex 32
```

> **Importante:** nunca altere a `N8N_ENCRYPTION_KEY` depois de configurada. O n8n usa essa chave para descriptografar as credentials salvas — trocá-la invalida tudo.

---

## 2. Subir a infraestrutura

```bash
docker compose up -d
```

Na primeira execução, o Docker irá:
1. Baixar as imagens do PostgreSQL, n8n e pgAdmin
2. **Compilar o middleware Kotlin** (leva ~3–5 minutos na primeira vez)
3. Inicializar o banco com o schema completo (`db/init.sql`)

Acompanhe o progresso:

```bash
docker compose logs -f middleware
```

Quando aparecer `Started LeadflowMiddlewareApplication`, está pronto.

### Serviços disponíveis após o `up`

| Serviço | URL |
|---|---|
| n8n (editor de fluxos) | http://localhost:5678 |
| Middleware (API) | http://localhost:8080 |
| pgAdmin (banco de dados) | http://localhost:5050 |

---

## 3. Preparar o banco de dados

Se o volume do PostgreSQL já existia antes (de uma versão anterior do projeto), os novos objetos precisam ser criados manualmente.

Acesse o pgAdmin em **http://localhost:5050** com as credenciais do `.env` (padrão: `admin@leadflow.ai` / `admin`), conecte ao servidor `leadflow_postgres` e execute no Query Tool:

```sql
-- Extensão de criptografia (necessária para as API keys)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabela de tenants
CREATE TABLE IF NOT EXISTS tenants (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name         VARCHAR(255) NOT NULL,
    email        VARCHAR(255) NOT NULL UNIQUE,
    api_key_hash TEXT         NOT NULL,
    plan         VARCHAR(50)  NOT NULL DEFAULT 'free',
    credits_pm   INTEGER      NOT NULL DEFAULT 50,
    active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Tabela de créditos mensais
CREATE TABLE IF NOT EXISTS tenant_credits (
    id            SERIAL  PRIMARY KEY,
    tenant_id     UUID    NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    month         DATE    NOT NULL,
    total_credits INTEGER NOT NULL DEFAULT 50,
    used_credits  INTEGER NOT NULL DEFAULT 0 CHECK (used_credits >= 0),
    UNIQUE (tenant_id, month)
);

-- Tabela de logs de requisição
CREATE TABLE IF NOT EXISTS tenant_request_logs (
    id           SERIAL      PRIMARY KEY,
    tenant_id    UUID        NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cache_key    VARCHAR(500),
    company_name VARCHAR(255),
    area         VARCHAR(100),
    input_type   VARCHAR(50),
    from_cache   BOOLEAN     NOT NULL DEFAULT FALSE,
    credits_used SMALLINT    NOT NULL DEFAULT 1,
    response_ms  INTEGER,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Função utilitária para criar tenants
CREATE OR REPLACE FUNCTION create_tenant(
    p_name       TEXT,
    p_email      TEXT,
    p_plain_key  TEXT,
    p_plan       TEXT    DEFAULT 'free',
    p_credits_pm INTEGER DEFAULT 50
) RETURNS UUID LANGUAGE plpgsql AS $$
DECLARE v_id UUID;
BEGIN
    INSERT INTO tenants (name, email, api_key_hash, plan, credits_pm)
    VALUES (p_name, p_email, crypt(p_plain_key, gen_salt('bf')), p_plan, p_credits_pm)
    RETURNING id INTO v_id;
    RETURN v_id;
END;
$$;
```

> Se você subiu o Docker do zero (sem volume antigo), esse passo não é necessário — o `init.sql` já criou tudo automaticamente.

---

## 4. Criar o primeiro tenant

Ainda no pgAdmin, execute:

```sql
SELECT create_tenant(
    'Nome da Empresa',      -- nome do cliente
    'usuario@empresa.com',  -- e-mail (único por tenant)
    'api-key-secreta-aqui', -- chave plain-text (exibida só agora)
    'starter',              -- plano: free | starter | pro
    200                     -- créditos por mês
);
```

A função retorna o **UUID do tenant**. Guarde os dois valores — você vai precisar deles no passo seguinte:

- **UUID** → valor do header `x-tenant-id`
- **api-key-secreta-aqui** → valor do header `x-api-key`

> A chave é armazenada somente como hash bcrypt. Não é possível recuperá-la depois.

---

## 5. Configurar o frontend

```bash
cd Page
cp .env.example .env
```

Preencha com os valores do tenant criado no passo anterior:

```env
VITE_MIDDLEWARE_URL=http://localhost:8080
VITE_TENANT_ID=<uuid-retornado-pelo-create_tenant>
VITE_TENANT_API_KEY=api-key-secreta-aqui
```

Instale as dependências e inicie o servidor de desenvolvimento:

```bash
npm install
npm run dev
```

O frontend estará disponível em **http://localhost:5173**.

---

## 6. Configurar o webhook no n8n

Acesse **http://localhost:5678** e configure o nó **Webhook** do seu workflow com:

| Campo | Valor |
|---|---|
| HTTP Method | POST |
| Path | o valor de `N8N_WEBHOOK_PATH` do `.env` (ex: `lead-analysis`) |
| Authentication | Header Auth |
| Header Name | `x-api-key` |
| Header Value | o valor de `N8N_WEBHOOK_TOKEN` do `.env` |

O middleware se comunica com o n8n internamente via `http://n8n:5678/webhook/<path>` — essa URL **nunca fica exposta** para o frontend ou para a internet.

---

## API do Middleware

Todos os endpoints (exceto `/api/health`) exigem os headers:

```
x-tenant-id: <uuid do tenant>
x-api-key:   <chave plain-text do tenant>
```

### `GET /api/health`
Verifica se o serviço está no ar. Não requer autenticação.

```json
{ "status": "ok" }
```

### `POST /api/analyze`
Proxy autenticado para o n8n. Encaminha o body, debita 1 crédito e registra o log.

**Body de exemplo:**
```json
{
  "area": "software",
  "areaLabel": "Software",
  "email": "contato@empresa.com",
  "domain": "empresa.com"
}
```

### `GET /api/dashboard`
Retorna consumo de créditos do mês corrente e os últimos 20 requests do tenant.

```json
{
  "tenant": { "name": "...", "email": "...", "plan": "starter" },
  "credits": { "total": 200, "used": 12, "remaining": 188 },
  "recentRequests": [ ... ]
}
```

---

## Comandos úteis

```bash
# Acompanhar logs em tempo real
docker compose logs -f

# Reconstruir e reiniciar só o middleware (após mudança de código)
docker compose up -d --build middleware

# Parar todos os serviços sem apagar dados
docker compose down

# Parar tudo E apagar o banco (recomeçar do zero)
docker compose down -v
```

---

## Estrutura do projeto

```
LeadFlowAI/
├── .env.example               # variáveis de ambiente (copie para .env)
├── docker-compose.yml         # orquestração dos 4 serviços
├── db/
│   ├── init.sql               # schema completo (roda automaticamente no 1º up)
│   └── create_tenant.sql      # template SQL para criar clientes
├── middleware/                # Kotlin Spring Boot
│   ├── Dockerfile
│   ├── build.gradle.kts
│   └── src/main/kotlin/ai/leadflow/middleware/
│       ├── interceptor/       # autenticação e verificação de crédito
│       ├── service/           # lógica de tenant e crédito
│       └── controller/        # /api/analyze, /api/dashboard, /api/health
└── Page/                      # React + Vite (frontend)
    ├── .env.example
    └── src/
        ├── config.js          # lê as variáveis VITE_*
        └── components/        # UI da aplicação
```

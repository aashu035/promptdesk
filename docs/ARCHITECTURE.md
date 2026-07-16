# System Architecture

> **PromptDesk** — Technical architecture, design patterns, and key decisions

**Author:** Harsh Sharma  
**Date:** 2026-07-16  
**Status:** Living document  
**Reference:** [PRD.md](./PRD.md) | [SRS.md](./SRS.md) | [ADRs](./adr/README.md)

---

## 1. Architecture Overview

PromptDesk follows a **modular monolith** architecture built on Next.js App Router. The application is a single deployable unit with clear internal boundaries between features.

### 1.1 High-Level Architecture

```mermaid
graph TB
    subgraph Client["Browser (Client)"]
        UI["React UI Components"]
        SC["Supabase Client (Auth)"]
    end

    subgraph Edge["Vercel Edge"]
        MW["Middleware (Session Refresh)"]
    end

    subgraph Server["Next.js Server"]
        SA["Server Actions"]
        RSC["React Server Components"]
        VAL["Zod Validators"]
    end

    subgraph Data["Data Layer"]
        PC["Prisma Client"]
        DB[("PostgreSQL (Supabase)")]
    end

    subgraph External["External Services"]
        SUPA["Supabase Auth"]
        GEMINI["Google Gemini API"]
    end

    UI --> SA
    UI --> SC
    SC --> SUPA
    MW --> SUPA
    SA --> VAL
    SA --> PC
    PC --> DB
    SA --> GEMINI
    RSC --> PC
```

### 1.2 Request Lifecycle

```
1. Browser → Vercel Edge (middleware.ts)
   └── Supabase session refresh + auth redirect logic

2. Next.js Route → React Server Component
   └── Reads data via Prisma; renders HTML server-side

3. User Action → Server Action (src/app/actions/*.ts)
   └── Zod validation → Business logic → Prisma mutation → Revalidate

4. Eval Trigger → Server Action → Gemini API
   └── Decrypt BYOK key → Iterate test cases → Store results → Update status
```

---

## 2. Architecture Patterns

### 2.1 Server Actions Over API Routes

**Decision:** Use Next.js Server Actions instead of REST API routes for all mutations.

**Rationale:**
- Server Actions are type-safe end-to-end (no fetch boilerplate)
- Automatic form handling with progressive enhancement
- Built-in revalidation via `revalidatePath`
- Reduces attack surface (no exposed API endpoints)

**Trade-off:** Harder to consume from external clients. Acceptable for MVP — we're building a web app, not a platform API.

See [ADR-0002](./adr/0002-server-actions-over-api-routes.md).

### 2.2 Supabase Auth + Prisma (Dual Data Layer)

**Decision:** Use Supabase for authentication only; use Prisma for all application data.

**Rationale:**
- Supabase Auth handles session management, password hashing, token refresh — production-grade out of the box
- Prisma provides type-safe queries, migrations, and schema management for application data
- User records are synced from Supabase Auth to Prisma on sign-in (upsert pattern)

**Data ownership boundary:**
- Supabase Auth: sessions, tokens, password hashes
- Prisma/Postgres: users, prompts, versions, test cases, eval runs, eval results, API keys

See [ADR-0003](./adr/0003-supabase-auth-prisma-data.md).

### 2.3 Immutable Versioning Pattern

**Decision:** Prompts are mutable containers; versions are immutable snapshots.

```
Prompt (mutable metadata)
  └── PromptVersion 1 (immutable: template, config, changelog)
  └── PromptVersion 2 (immutable)
  └── PromptVersion 3 (immutable)
```

**Invariants:**
- Editing a prompt's template or model config always creates a new version
- Version numbers auto-increment per prompt
- A version can never be modified after creation
- Labels (e.g., `production`) are pointers on versions, not separate entities

### 2.4 BYOK Key Handling

This is the single most important security decision in the application.

```
┌─────────────────────────────────────────────────────┐
│                    BYOK Flow                         │
├─────────────────────────────────────────────────────┤
│                                                      │
│  User pastes key    ──►  Server Action               │
│  (client, HTTPS)         ▼                           │
│                     AES-256-GCM encrypt              │
│                     (server-only ENV secret)          │
│                         ▼                            │
│                     Store encrypted blob             │
│                     in ApiKey table                   │
│                         ▼                            │
│  Client sees        ◄── Return masked:               │
│  "sk-••••1234"          sk-••••{last4}               │
│                                                      │
│  Eval triggered     ──►  Server Action               │
│                          ▼                           │
│                     Decrypt key (request-scoped)      │
│                     Call Gemini API                   │
│                     Key NOT logged, NOT cached        │
│                          ▼                           │
│                     Store results (no key material)   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**Security guarantees:**
1. Key encrypted at rest with AES-256-GCM
2. Encryption secret is a server-only environment variable
3. Plaintext key never stored, logged, or returned to client
4. Decryption is request-scoped (in-memory only during eval execution)
5. Client only ever sees masked placeholder (`sk-••••1234`)

See [ADR-0004](./adr/0004-byok-key-encryption.md) and [SECURITY.md](./SECURITY.md).

---

## 3. Module Boundaries

```
src/
├── app/
│   ├── actions/           # Server Actions (business logic entry points)
│   │   ├── auth.ts        # Sign up, sign in, sign out, getUser
│   │   ├── prompts.ts     # Prompt CRUD + versioning
│   │   ├── evals.ts       # Eval run trigger + result retrieval
│   │   └── keys.ts        # BYOK API key management
│   ├── (dashboard)/       # Authenticated layout group
│   │   ├── layout.tsx     # Sidebar + header shell
│   │   ├── prompts/       # Prompt list + detail + diff
│   │   ├── evals/         # Eval run list + detail + results
│   │   ├── settings/      # User settings + API keys
│   │   └── analytics/     # Dashboard with charts
│   ├── login/             # Public auth pages
│   ├── signup/
│   └── layout.tsx         # Root layout (ThemeProvider, fonts)
├── components/
│   ├── ui/                # Primitives (Button, Input, Card, Badge, etc.)
│   ├── prompts/           # Prompt-specific components
│   ├── evals/             # Eval-specific components
│   └── layout/            # Shell components (Sidebar, Header)
├── lib/
│   ├── supabase/          # Auth client wrappers (client, server, middleware)
│   ├── validators/        # Zod schemas for all inputs
│   ├── prisma.ts          # Prisma singleton
│   ├── env.ts             # Env validation
│   ├── utils.ts           # Helpers (cn, formatDate, extractVariables, etc.)
│   └── crypto.ts          # AES-256-GCM encrypt/decrypt for BYOK
├── types/                 # Shared TypeScript types & DTOs
└── middleware.ts          # Edge middleware (Supabase session refresh)
```

### 3.1 Dependency Rules

```mermaid
graph LR
    UI["components/"] --> SA["app/actions/"]
    SA --> LIB["lib/"]
    SA --> TYPES["types/"]
    LIB --> PRISMA["Prisma Client"]
    LIB --> SUPA["Supabase SDK"]
    UI --> LIB
    UI --> TYPES
```

**Invariants:**
- `components/` never imports from `app/actions/` directly (uses server actions via form props)
- `lib/` never imports from `components/` or `app/`
- `types/` is a leaf module — imports only from `@prisma/client`
- Server Actions are the only boundary between client and server logic

---

## 4. Data Architecture

### 4.1 Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Prompt : creates
    User ||--o{ EvalRun : triggers
    Prompt ||--o{ PromptVersion : has
    Prompt ||--o{ EvalRun : evaluated_by
    EvalRun ||--o{ TestCase : contains
    EvalRun ||--o{ EvalResult : produces
    TestCase ||--o{ EvalResult : tested_by

    User {
        string id PK
        string email UK
        string name
        string avatarUrl
        enum role
        datetime createdAt
        datetime updatedAt
    }

    Prompt {
        string id PK
        string name
        string description
        text content
        json variables
        string model
        float temperature
        int maxTokens
        string[] tags
        string category
        boolean isFavorite
        string userId FK
        datetime deletedAt
    }

    PromptVersion {
        string id PK
        int version
        text content
        json variables
        string model
        float temperature
        int maxTokens
        string changelog
        string promptId FK
    }

    EvalRun {
        string id PK
        string name
        enum status
        string promptId FK
        string userId FK
        int totalTokens
        float avgLatencyMs
        float avgScore
        datetime completedAt
    }

    TestCase {
        string id PK
        string name
        json input
        text expectedOutput
        string evalRunId FK
    }

    EvalResult {
        string id PK
        text output
        float score
        int latencyMs
        int tokensUsed
        string error
        string testCaseId FK
        string evalRunId FK
    }
```

### 4.2 Indexing Strategy

| Table | Index | Purpose |
|-------|-------|---------|
| `Prompt` | `(userId, deletedAt, createdAt)` | Prompt list page: filter by user, exclude deleted, sort by date |
| `Prompt` | `(category)` | Category filter |
| `PromptVersion` | `(promptId, version)` UNIQUE | Version lookup and diff |
| `PromptVersion` | `(promptId)` | Version list for a prompt |
| `EvalRun` | `(promptId)` | Eval history for a prompt |
| `EvalRun` | `(userId, createdAt)` | User's eval history |
| `EvalResult` | `(evalRunId)` | Results for a run |
| `EvalResult` | `(testCaseId)` | Results for a test case |

---

## 5. Eval Engine Architecture

```mermaid
sequenceDiagram
    actor User
    participant SA as Server Action
    participant DB as Prisma/Postgres
    participant Crypto as crypto.ts
    participant Gemini as Gemini API

    User->>SA: triggerEvalRun(promptVersionId)
    SA->>DB: Create EvalRun (status: PENDING)
    SA->>DB: Fetch prompt version + test cases
    SA->>DB: Fetch user's encrypted API key
    SA->>Crypto: Decrypt API key
    SA->>DB: Update EvalRun (status: RUNNING)

    loop For each test case
        SA->>SA: Interpolate template with test case inputs
        SA->>Gemini: Generate completion (decrypted key)
        Gemini-->>SA: Response (output, tokens, latency)
        SA->>DB: Create EvalResult
    end

    SA->>DB: Compute aggregates (pass rate, avg latency, avg cost)
    SA->>DB: Update EvalRun (status: COMPLETED, aggregates)
    SA-->>User: Redirect to results page
```

### 5.1 Cost Calculation

```
cost_usd = (input_tokens * input_price_per_token) + (output_tokens * output_price_per_token)
```

Model pricing is stored as constants in the eval engine, not in the database.

### 5.2 Error Handling

| Failure | Behavior |
|---------|----------|
| Single test case timeout | Record error in EvalResult; continue to next |
| API key invalid/expired | Set EvalRun to `FAILED`; surface error message |
| Rate limit hit | Retry with exponential backoff (max 3 retries) |
| All test cases fail | EvalRun still `COMPLETED` (with 0% pass rate) |
| Database error | EvalRun set to `FAILED`; log error server-side |

---

## 6. Security Architecture

See [SECURITY.md](./SECURITY.md) for full threat model.

**Summary of security boundaries:**

| Layer | Protection |
|-------|-----------|
| Transport | HTTPS enforced (Vercel) |
| Authentication | Supabase Auth (bcrypt passwords, JWT sessions) |
| Authorization | Server-side RBAC checks in every server action |
| Input Validation | Zod schemas on all inputs (server-side) |
| SQL Injection | Prisma parameterized queries |
| XSS | React default escaping + CSP headers |
| API Keys | AES-256-GCM encryption at rest |
| Secrets | Environment variables only; never in client bundle |

---

## 7. Deployment Architecture

```mermaid
graph LR
    subgraph Vercel["Vercel (Hosting)"]
        EDGE["Edge Network (CDN)"]
        SSR["Serverless Functions (SSR)"]
        SA2["Serverless Functions (Server Actions)"]
    end

    subgraph Supabase["Supabase (Backend)"]
        AUTH["Auth Service"]
        PG["PostgreSQL"]
    end

    subgraph Google["Google Cloud"]
        GEM["Gemini API"]
    end

    Browser --> EDGE
    EDGE --> SSR
    EDGE --> SA2
    SSR --> PG
    SA2 --> PG
    SA2 --> AUTH
    SA2 --> GEM
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step deployment instructions.

---

*Architectural decisions are recorded in [docs/adr/](./adr/README.md). Data model details in [DATABASE.md](./DATABASE.md). API contracts in [API.md](./API.md).*

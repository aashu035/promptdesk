# Data Flow Diagrams (DFD)

> **PromptDesk** — Visual data flow across the system

**Author:** Harsh Sharma  
**Date:** 2026-07-16  
**Reference:** [ARCHITECTURE.md](./ARCHITECTURE.md) | [DATABASE.md](./DATABASE.md)

---

## 1. Context Diagram (Level 0)

The highest-level view showing PromptDesk as a single process interacting with external entities.

```mermaid
graph LR
    USER["👤 User (Browser)"]
    PD["PromptDesk System"]
    SUPA["🔐 Supabase Auth"]
    DB["🗄️ PostgreSQL"]
    GEMINI["🤖 Google Gemini API"]

    USER -- "Sign up / Sign in / CRUD operations" --> PD
    PD -- "Auth tokens, session management" --> SUPA
    SUPA -- "User identity, JWT" --> PD
    PD -- "Read/Write prompts, evals, results" --> DB
    DB -- "Query results" --> PD
    PD -- "LLM completions (BYOK key)" --> GEMINI
    GEMINI -- "Generated output, token counts" --> PD
    PD -- "Pages, eval results, dashboards" --> USER
```

---

## 2. Level 1 DFD — Major Subsystems

```mermaid
graph TB
    USER["👤 User"]

    subgraph PromptDesk["PromptDesk System"]
        AUTH["1.0 Authentication"]
        PROMPT["2.0 Prompt Management"]
        VERSION["3.0 Version Management"]
        TEST["4.0 Test Case Management"]
        EVAL["5.0 Eval Engine"]
        RESULTS["6.0 Results & Analytics"]
        KEYS["7.0 API Key Management"]
    end

    DB[("PostgreSQL")]
    SUPA["Supabase Auth"]
    GEMINI["Gemini API"]

    USER --> AUTH
    AUTH <--> SUPA
    AUTH --> DB

    USER --> PROMPT
    PROMPT --> DB
    PROMPT --> VERSION

    VERSION --> DB

    USER --> TEST
    TEST --> DB

    USER --> EVAL
    EVAL --> DB
    EVAL --> KEYS
    KEYS --> DB
    EVAL --> GEMINI

    EVAL --> RESULTS
    RESULTS --> DB
    RESULTS --> USER
```

---

## 3. Level 2 DFDs — Process Decomposition

### 3.1 Process 1.0: Authentication

```mermaid
flowchart TB
    USER["👤 User"]

    subgraph Auth["1.0 Authentication"]
        SIGNUP["1.1 Sign Up"]
        SIGNIN["1.2 Sign In"]
        SIGNOUT["1.3 Sign Out"]
        SESSION["1.4 Session Refresh"]
        SYNC["1.5 DB User Sync"]
    end

    SUPA["Supabase Auth"]
    DB[("User Table")]

    USER -- "email, password, name" --> SIGNUP
    SIGNUP -- "Create auth account" --> SUPA
    SUPA -- "User ID, JWT" --> SIGNUP
    SIGNUP -- "Upsert User record" --> SYNC
    SYNC --> DB

    USER -- "email, password" --> SIGNIN
    SIGNIN -- "Verify credentials" --> SUPA
    SUPA -- "Session token" --> SIGNIN
    SIGNIN --> SYNC

    USER --> SIGNOUT
    SIGNOUT -- "Invalidate session" --> SUPA

    SESSION -- "Refresh on every request" --> SUPA
```

### 3.2 Process 2.0 + 3.0: Prompt CRUD & Versioning

```mermaid
flowchart TB
    USER["👤 User"]

    subgraph PromptMgmt["2.0 + 3.0 Prompt Management"]
        CREATE["2.1 Create Prompt"]
        EDIT["2.2 Edit Prompt"]
        DELETE["2.3 Soft Delete"]
        LIST["2.4 List / Search / Filter"]
        NEWVER["3.1 Create New Version"]
        DIFF["3.2 Diff Versions"]
        LABEL["3.3 Manage Labels"]
    end

    DB[("Prompt + PromptVersion Tables")]

    USER -- "name, template, config" --> CREATE
    CREATE -- "Insert Prompt + PromptVersion v1" --> DB

    USER -- "updated template/config" --> EDIT
    EDIT -- "Create new PromptVersion (vN+1)" --> NEWVER
    NEWVER --> DB

    USER -- "prompt ID" --> DELETE
    DELETE -- "Set deletedAt timestamp" --> DB

    USER -- "search, filters, sort" --> LIST
    LIST -- "Query with cursor pagination" --> DB
    DB -- "Paginated results" --> LIST
    LIST --> USER

    USER -- "version A, version B" --> DIFF
    DIFF -- "Fetch both versions" --> DB
    DB -- "Version content + config" --> DIFF
    DIFF -- "Side-by-side diff" --> USER

    USER -- "version ID, label name" --> LABEL
    LABEL -- "RBAC check (Owner/Admin)" --> LABEL
    LABEL -- "Update label pointer" --> DB
```

### 3.3 Process 5.0: Eval Engine

```mermaid
flowchart TB
    USER["👤 User"]

    subgraph EvalEngine["5.0 Eval Engine"]
        TRIGGER["5.1 Trigger Run"]
        FETCH["5.2 Fetch Prompt + Test Cases"]
        DECRYPT["5.3 Decrypt API Key"]
        EXECUTE["5.4 Execute Against Model"]
        STORE["5.5 Store Result"]
        AGG["5.6 Compute Aggregates"]
        STATUS["5.7 Update Run Status"]
    end

    DB[("EvalRun + EvalResult + TestCase Tables")]
    KEYS[("ApiKey Table")]
    GEMINI["Gemini API"]
    CRYPTO["AES-256-GCM Decrypt"]

    USER -- "prompt version ID" --> TRIGGER
    TRIGGER -- "Create EvalRun (PENDING)" --> DB
    TRIGGER --> FETCH
    FETCH -- "Get version template + test cases" --> DB
    FETCH --> DECRYPT
    DECRYPT -- "Fetch encrypted key" --> KEYS
    DECRYPT -- "Decrypt with server secret" --> CRYPTO
    DECRYPT --> STATUS
    STATUS -- "Set RUNNING" --> DB
    STATUS --> EXECUTE

    EXECUTE -- "For each test case:" --> EXECUTE
    EXECUTE -- "Interpolated prompt + decrypted key" --> GEMINI
    GEMINI -- "output, tokens, latency" --> EXECUTE
    EXECUTE --> STORE
    STORE -- "Insert EvalResult" --> DB

    STORE --> AGG
    AGG -- "pass rate, avg latency, avg cost" --> DB
    AGG --> STATUS
    STATUS -- "Set COMPLETED" --> DB
```

### 3.4 Process 7.0: API Key Management (BYOK)

```mermaid
flowchart LR
    USER["👤 User"]

    subgraph KeyMgmt["7.0 API Key Management"]
        ADD["7.1 Add Key"]
        ENCRYPT["7.2 Encrypt"]
        VIEW["7.3 View Masked"]
        DELETE["7.4 Delete Key"]
    end

    DB[("ApiKey Table")]
    CRYPTO["AES-256-GCM"]

    USER -- "Provider + API key" --> ADD
    ADD --> ENCRYPT
    ENCRYPT -- "Encrypt with server ENV" --> CRYPTO
    ENCRYPT -- "Store encrypted blob" --> DB

    USER --> VIEW
    VIEW -- "Fetch key" --> DB
    DB -- "Encrypted key" --> VIEW
    VIEW -- "Show sk-••••1234" --> USER

    USER --> DELETE
    DELETE -- "Remove record" --> DB
```

---

## 4. Data Store Reference

| Data Store | Tables | Primary Consumers |
|-----------|--------|-------------------|
| DS1: User Store | `User` | Auth (1.0), RBAC checks |
| DS2: Prompt Store | `Prompt`, `PromptVersion` | Prompt Mgmt (2.0, 3.0), Eval Engine (5.0) |
| DS3: Test Store | `TestCase` | Test Mgmt (4.0), Eval Engine (5.0) |
| DS4: Eval Store | `EvalRun`, `EvalResult` | Eval Engine (5.0), Results (6.0) |
| DS5: Key Store | `ApiKey` | Key Mgmt (7.0), Eval Engine (5.0) |

---

## 5. Data Flow Summary Table

| # | Source | Process | Destination | Data |
|---|--------|---------|-------------|------|
| D1 | User | 1.1 Sign Up | Supabase Auth | email, password, name |
| D2 | Supabase Auth | 1.5 DB Sync | User Table | user ID, email, name |
| D3 | User | 2.1 Create Prompt | Prompt Table | name, template, config |
| D4 | User | 2.2 Edit Prompt | PromptVersion Table | new template, config, changelog |
| D5 | User | 4.1 Create Test Case | TestCase Table | name, input variables, expected output |
| D6 | User | 5.1 Trigger Eval | EvalRun Table | prompt version ID |
| D7 | Eval Engine | 5.3 Decrypt | ApiKey Table → crypto | encrypted key → plaintext (in-memory) |
| D8 | Eval Engine | 5.4 Execute | Gemini API | interpolated prompt |
| D9 | Gemini API | 5.4 Execute | Eval Engine | output, tokens, latency |
| D10 | Eval Engine | 5.5 Store | EvalResult Table | output, score, latency, tokens, cost |
| D11 | Results | 6.0 Analytics | User | charts, tables, aggregate metrics |

---

*This DFD follows the Yourdon-DeMarco notation adapted for Mermaid. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full system design.*

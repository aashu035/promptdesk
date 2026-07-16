# Database Schema Documentation

> **PromptDesk** — Entity definitions, relationships, constraints, and indexing strategy

**Source of Truth:** [`prisma/schema.prisma`](../prisma/schema.prisma)  
**Database:** PostgreSQL 15+ (Supabase-managed)  
**ORM:** Prisma 6.2.0

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Prompt : "creates"
    User ||--o{ EvalRun : "triggers"
    Prompt ||--o{ PromptVersion : "has versions"
    Prompt ||--o{ EvalRun : "evaluated by"
    EvalRun ||--o{ TestCase : "contains"
    EvalRun ||--o{ EvalResult : "produces"
    TestCase ||--o{ EvalResult : "tested by"
```

---

## 2. Entity Definitions

### 2.1 User

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `String` | PK, cuid() | Matches Supabase Auth UID |
| `email` | `String` | UNIQUE | User's email address |
| `name` | `String?` | nullable | Display name |
| `avatarUrl` | `String?` | nullable | Profile image URL |
| `role` | `Role` | default: MEMBER | System-wide role |
| `createdAt` | `DateTime` | default: now() | Account creation timestamp |
| `updatedAt` | `DateTime` | @updatedAt | Last profile update |

**Indexes:** `createdAt`  
**Relations:** → Prompt (1:N), → EvalRun (1:N)

### 2.2 Role (Enum)

```
OWNER   — Full system access, can delete workspace
ADMIN   — Can manage members, promote labels
MEMBER  — Can CRUD prompts, run evals
VIEWER  — Read-only access to all data
```

### 2.3 Prompt

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `String` | PK, cuid() | Unique prompt identifier |
| `name` | `String` | required | Human-readable prompt name |
| `description` | `String?` | nullable | Brief description |
| `content` | `String` | @db.Text | Template text with `{{variables}}` |
| `variables` | `Json` | default: [] | Array of `{name, description}` objects |
| `model` | `String` | default: "gemini-2.0-flash" | Default model for this prompt |
| `temperature` | `Float` | default: 0.7 | Model temperature |
| `maxTokens` | `Int` | default: 1024 | Max output tokens |
| `tags` | `String[]` | default: [] | Categorization tags |
| `category` | `String?` | nullable | Group prompts by category |
| `isFavorite` | `Boolean` | default: false | User bookmark |
| `userId` | `String` | FK → User | Creator |
| `createdAt` | `DateTime` | default: now() | Creation timestamp |
| `updatedAt` | `DateTime` | @updatedAt | Last metadata update |
| `deletedAt` | `DateTime?` | nullable | Soft-delete timestamp |

**Indexes:** `(userId, deletedAt, createdAt)`, `(category)`  
**Relations:** → PromptVersion (1:N), → EvalRun (1:N), ← User (N:1)  
**Soft Delete:** Queries exclude `WHERE deletedAt IS NOT NULL`

### 2.4 PromptVersion

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `String` | PK, cuid() | Unique version identifier |
| `version` | `Int` | required | Auto-increment per prompt |
| `content` | `String` | @db.Text | Immutable template text snapshot |
| `variables` | `Json` | default: [] | Immutable variable definitions |
| `model` | `String` | required | Model at time of version creation |
| `temperature` | `Float` | required | Temperature snapshot |
| `maxTokens` | `Int` | required | Max tokens snapshot |
| `changelog` | `String?` | nullable | What changed in this version |
| `promptId` | `String` | FK → Prompt | Parent prompt |
| `createdAt` | `DateTime` | default: now() | Version creation timestamp |

**Indexes:** `(promptId, version)` UNIQUE, `(promptId)`  
**Relations:** ← Prompt (N:1, CASCADE on delete)  
**Invariant:** Versions are **immutable** — never updated after creation

### 2.5 EvalRun

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `String` | PK, cuid() | Unique run identifier |
| `name` | `String` | required | Human-readable run name |
| `status` | `EvalStatus` | default: PENDING | Run lifecycle status |
| `promptId` | `String` | FK → Prompt | Evaluated prompt |
| `userId` | `String` | FK → User | Who triggered the run |
| `totalTokens` | `Int` | default: 0 | Aggregate token usage |
| `avgLatencyMs` | `Float` | default: 0 | Average latency across results |
| `avgScore` | `Float` | default: 0 | Average pass rate |
| `createdAt` | `DateTime` | default: now() | Run trigger time |
| `completedAt` | `DateTime?` | nullable | Run completion time |

**Indexes:** `(promptId)`, `(userId, createdAt)`  
**Relations:** ← Prompt (N:1), ← User (N:1), → TestCase (1:N), → EvalResult (1:N)

### 2.6 EvalStatus (Enum)

```
PENDING    — Run created, not yet started
RUNNING    — Actively executing test cases
COMPLETED  — All test cases processed
FAILED     — Unrecoverable error (e.g., invalid API key)
```

### 2.7 TestCase

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `String` | PK, cuid() | Unique test case identifier |
| `name` | `String` | required | Descriptive test case name |
| `input` | `Json` | required | Key-value pairs for template variables |
| `expectedOutput` | `String?` | @db.Text, nullable | Optional expected output for comparison |
| `evalRunId` | `String` | FK → EvalRun | Parent eval run |

**Indexes:** `(evalRunId)`  
**Relations:** ← EvalRun (N:1, CASCADE on delete), → EvalResult (1:N)

### 2.8 EvalResult

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `String` | PK, cuid() | Unique result identifier |
| `output` | `String` | @db.Text | Actual LLM output |
| `score` | `Float?` | nullable | Pass/fail score (0.0 – 1.0) |
| `latencyMs` | `Int` | required | Response time in milliseconds |
| `tokensUsed` | `Int` | required | Total tokens consumed |
| `error` | `String?` | nullable | Error message if test case failed |
| `testCaseId` | `String` | FK → TestCase | Associated test case |
| `evalRunId` | `String` | FK → EvalRun | Parent eval run |
| `createdAt` | `DateTime` | default: now() | Result creation time |

**Indexes:** `(evalRunId)`, `(testCaseId)`  
**Relations:** ← TestCase (N:1, CASCADE), ← EvalRun (N:1, CASCADE)

---

## 3. Cascade Rules

| Parent | Child | On Delete |
|--------|-------|-----------|
| Prompt | PromptVersion | CASCADE |
| EvalRun | TestCase | CASCADE |
| EvalRun | EvalResult | CASCADE |
| TestCase | EvalResult | CASCADE |
| User | Prompt | RESTRICT (prevent orphans) |
| User | EvalRun | RESTRICT |

**Note:** Prompt uses **soft delete** (`deletedAt` timestamp). Hard delete cascades PromptVersions.

---

## 4. Migration Strategy

```bash
# Create a new migration
npx prisma migrate dev --name <description>

# Apply migrations in production
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset
```

All migrations are stored in `prisma/migrations/` and committed to version control.

---

*Source of truth: [`prisma/schema.prisma`](../prisma/schema.prisma). See [ARCHITECTURE.md](./ARCHITECTURE.md) for system context.*

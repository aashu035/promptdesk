# Software Requirements Specification (SRS)

> **PromptDesk** v1.0 — Formal Functional & Non-Functional Requirements

**Author:** Harsh Sharma  
**Date:** 2026-07-16  
**Status:** Approved  
**Document Version:** 1.0  
**Reference:** [PRD.md](./PRD.md) | [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 1. Introduction

### 1.1 Purpose

This SRS defines the complete functional and non-functional requirements for PromptDesk, a web-based prompt versioning, testing, and evaluation platform. It serves as the implementation contract between the product specification (PRD) and the engineering team.

### 1.2 Scope

PromptDesk is a single-page web application deployed as a Next.js monolith on Vercel, backed by PostgreSQL (Supabase). It provides authenticated users with tools to manage LLM prompts, create test suites, run evaluations, and analyze results.

### 1.3 Definitions

| Term | Definition |
|------|-----------|
| **Prompt** | A template containing `{{variable}}` placeholders sent to an LLM |
| **PromptVersion** | An immutable snapshot of a prompt's template, config, and metadata |
| **Test Case** | A set of input variables (and optional expected output) for evaluating a prompt |
| **Eval Run** | A batch execution of a prompt version against all its test cases |
| **Eval Result** | The output, latency, cost, and pass/fail for a single test case in a run |
| **BYOK** | Bring Your Own Key — users supply their own LLM provider API keys |
| **Label** | A named pointer (e.g., `production`) attached to a specific PromptVersion |

---

## 2. Functional Requirements

### 2.1 Authentication (FR-AUTH)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-AUTH-01 | Users can sign up with email and password | P0 |
| FR-AUTH-02 | Users can sign in with email and password | P0 |
| FR-AUTH-03 | Users can sign out from any page | P0 |
| FR-AUTH-04 | Unauthenticated users are redirected to `/login` | P0 |
| FR-AUTH-05 | Authenticated users accessing auth pages are redirected to `/prompts` | P0 |
| FR-AUTH-06 | Sessions are managed via Supabase Auth with secure HTTP-only cookies | P0 |
| FR-AUTH-07 | Password must be ≥ 6 characters | P0 |

### 2.2 User Management (FR-USER)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-USER-01 | A User record is created/synced in Prisma DB on first auth | P0 |
| FR-USER-02 | User has fields: id, email, name, avatarUrl, role, timestamps | P0 |
| FR-USER-03 | First user to sign up receives the `OWNER` role | P0 |
| FR-USER-04 | Subsequent users receive the `MEMBER` role by default | P0 |

### 2.3 RBAC (FR-RBAC)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-RBAC-01 | Four roles exist: `OWNER`, `ADMIN`, `MEMBER`, `VIEWER` | P0 |
| FR-RBAC-02 | RBAC is enforced server-side in every server action | P0 |
| FR-RBAC-03 | `VIEWER` can read all data but cannot create, update, or delete | P0 |
| FR-RBAC-04 | `MEMBER` can CRUD prompts, test cases, and run evals | P0 |
| FR-RBAC-05 | Only `OWNER`/`ADMIN` can move the `production` label | P0 |
| FR-RBAC-06 | Only `OWNER` can delete the workspace | P0 |
| FR-RBAC-07 | Disabled controls show tooltip explaining permission requirement | P1 |

### 2.4 Prompt Management (FR-PROMPT)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-PROMPT-01 | Users can create a prompt with name, description, template text, model config | P0 |
| FR-PROMPT-02 | Template text supports `{{variable}}` syntax | P0 |
| FR-PROMPT-03 | Variables are auto-extracted from template text | P0 |
| FR-PROMPT-04 | Prompts can be tagged and categorized | P0 |
| FR-PROMPT-05 | Prompts support soft-delete (set `deletedAt`, exclude from listings) | P0 |
| FR-PROMPT-06 | Prompt list supports search by name | P0 |
| FR-PROMPT-07 | Prompt list supports filter by category and favorite status | P0 |
| FR-PROMPT-08 | Prompt list supports cursor-based pagination (25 per page) | P0 |
| FR-PROMPT-09 | Prompt list supports sorting by name, createdAt, updatedAt | P0 |

### 2.5 Prompt Versioning (FR-VERSION)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-VERSION-01 | Editing a prompt's template or config creates a new `PromptVersion` | P0 |
| FR-VERSION-02 | Version numbers auto-increment per prompt (1, 2, 3…) | P0 |
| FR-VERSION-03 | Versions are immutable — once created, they cannot be edited | P0 |
| FR-VERSION-04 | Users can view a diff between any two versions (side-by-side) | P0 |
| FR-VERSION-05 | Each version stores: template, variables, model, temperature, maxTokens, changelog | P0 |
| FR-VERSION-06 | A version can have an optional label (e.g., `production`, `staging`) | P1 |
| FR-VERSION-07 | Moving a protected label requires `OWNER`/`ADMIN` role | P1 |

### 2.6 Test Case Management (FR-TEST)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-TEST-01 | Test cases are scoped to a specific prompt | P0 |
| FR-TEST-02 | Each test case has: name, input variables (JSON), optional expected output | P0 |
| FR-TEST-03 | Users can CRUD test cases for any prompt they have write access to | P0 |
| FR-TEST-04 | At least 1 test case is required to trigger an eval run | P0 |
| FR-TEST-05 | Test cases cascade-delete when their parent prompt is hard-deleted | P0 |

### 2.7 Eval Engine (FR-EVAL)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-EVAL-01 | Users can trigger an eval run for a specific prompt version | P0 |
| FR-EVAL-02 | An eval run executes the prompt against all test cases sequentially | P0 |
| FR-EVAL-03 | The eval engine uses the user's BYOK API key to call the model provider | P0 |
| FR-EVAL-04 | Each test case result captures: actual_output, latency_ms, cost_usd, token_count | P0 |
| FR-EVAL-05 | Eval run has status lifecycle: `PENDING → RUNNING → COMPLETED / FAILED` | P0 |
| FR-EVAL-06 | Failed individual test cases do not fail the entire run (capture error per result) | P0 |
| FR-EVAL-07 | Aggregate metrics computed on completion: pass rate, avg latency, avg cost | P0 |
| FR-EVAL-08 | The "Run Eval" button is gated behind having a valid API key | P0 |
| FR-EVAL-09 | Missing API key shows inline prompt directing user to Settings → Keys | P0 |

### 2.8 Results & Analytics (FR-RESULTS)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-RESULTS-01 | Results table shows: test case name, output, latency, cost, pass/fail | P0 |
| FR-RESULTS-02 | Aggregate view shows: total pass rate, avg latency, avg cost per version | P0 |
| FR-RESULTS-03 | Users can compare metrics between two eval runs | P0 |
| FR-RESULTS-04 | Eval run list supports filter by status, date range, model | P0 |
| FR-RESULTS-05 | Charts visualize: token usage over time, latency trends, score distribution | P1 |

### 2.9 API Key Management (FR-KEY)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-KEY-01 | Users can add a provider API key via Settings | P0 |
| FR-KEY-02 | Keys are encrypted with AES-256-GCM before storage | P0 |
| FR-KEY-03 | Keys are never returned in full to the client (show masked: `sk-••••1234`) | P0 |
| FR-KEY-04 | Keys are decrypted only server-side, request-scoped, during eval execution | P0 |
| FR-KEY-05 | Users can delete and replace their API key | P0 |

---

## 3. Non-Functional Requirements

### 3.1 Performance (NFR-PERF)

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-PERF-01 | Page Largest Contentful Paint (LCP) | < 2.0s |
| NFR-PERF-02 | First Input Delay (FID) | < 100ms |
| NFR-PERF-03 | Cumulative Layout Shift (CLS) | < 0.1 |
| NFR-PERF-04 | API response time (server actions) | < 500ms (p95) |
| NFR-PERF-05 | Eval results visible after trigger | < 30s for 10 test cases |

### 3.2 Security (NFR-SEC)

| ID | Requirement |
|----|-------------|
| NFR-SEC-01 | All API keys encrypted at rest (AES-256-GCM) |
| NFR-SEC-02 | Server-only decryption; keys never in client bundle or logs |
| NFR-SEC-03 | HTTPS enforced in production |
| NFR-SEC-04 | Input validation on all user inputs (Zod schemas) |
| NFR-SEC-05 | SQL injection prevented by Prisma parameterized queries |
| NFR-SEC-06 | XSS prevented by React's default escaping + CSP headers |
| NFR-SEC-07 | CSRF protection via Supabase Auth session cookies |

### 3.3 Reliability (NFR-REL)

| ID | Requirement |
|----|-------------|
| NFR-REL-01 | Application gracefully handles database connection failures |
| NFR-REL-02 | Failed eval runs set status to `FAILED` with error message |
| NFR-REL-03 | All views handle loading, empty, error, and success states |

### 3.4 Usability (NFR-USE)

| ID | Requirement |
|----|-------------|
| NFR-USE-01 | Responsive layout (360px – 1920px viewports) |
| NFR-USE-02 | Dark mode supported via `next-themes` |
| NFR-USE-03 | All interactive elements have unique, descriptive IDs |
| NFR-USE-04 | Keyboard navigable (Tab, Enter, Escape) |
| NFR-USE-05 | Proper heading hierarchy (single h1 per page) |

### 3.5 Maintainability (NFR-MAINT)

| ID | Requirement |
|----|-------------|
| NFR-MAINT-01 | TypeScript strict mode enabled |
| NFR-MAINT-02 | All inputs validated with Zod schemas |
| NFR-MAINT-03 | Database schema managed via Prisma migrations |
| NFR-MAINT-04 | Consistent file naming (kebab-case for files, PascalCase for components) |

---

## 4. System Constraints

| Constraint | Detail |
|-----------|--------|
| **Stack** | Next.js 16 + TypeScript + Tailwind 4 + Prisma 6 + Supabase |
| **Database** | PostgreSQL 15+ (Supabase-managed) |
| **Hosting** | Vercel (free tier compatible) |
| **AI Provider** | Google Gemini 2.0 Flash (MVP) |
| **Auth** | Supabase Auth (email/password) |
| **Timebox** | 7–14 days at ~2–3 focused hours/day |

---

## 5. Acceptance Criteria

The system is accepted when all P0 functional requirements pass and:

1. ✅ A new user can sign up, create a prompt, add test cases, run an eval, and see results
2. ✅ The diff view correctly shows changes between two versions
3. ✅ RBAC prevents a MEMBER from moving the production label
4. ✅ API keys are encrypted and never shown in full
5. ✅ The app deploys to Vercel and works end-to-end in an incognito browser
6. ✅ All views show proper loading/empty/error/success states

---

*Implementation details → [ARCHITECTURE.md](./ARCHITECTURE.md) | Data model → [DATABASE.md](./DATABASE.md) | API contracts → [API.md](./API.md)*

# Product Requirements Document (PRD)

> **PromptDesk** — Version, test, and evaluate LLM prompts across models

**Author:** Harsh Sharma  
**Date:** 2026-07-16  
**Status:** Approved  
**Version:** 1.0

---

## 1. Executive Summary

PromptDesk is a prompt engineering platform that enables teams to **version prompts like code**, run structured evaluations against test sets, and compare cost/latency/quality tradeoffs before shipping changes to production. It solves the problem of blind prompt iteration — where engineers change prompts without knowing if the change actually improved output quality, or how it affected cost and latency.

### 1.1 One-Line Pitch

*PromptDesk lets a team version their prompts like code, run them against a test set on every change, and see exactly which version is better — and how much it costs — before shipping it.*

### 1.2 Problem Statement

| Problem | Impact |
|---------|--------|
| Prompt changes are untested | Engineers ship prompt changes that silently degrade output quality |
| No version history | No way to diff what changed between prompt versions or roll back |
| No cost visibility | Teams don't know how much their prompt changes cost until the invoice arrives |
| No comparison tooling | Can't objectively compare two prompt versions on the same test inputs |
| API key management | Hardcoded keys in demos; no secure BYOK pattern for user-owned keys |

### 1.3 Target Users

| Persona | Description | Key Need |
|---------|-------------|----------|
| **AI/ML Engineer** | Iterates on prompts daily, needs structured eval feedback | Fast eval cycle, version diffs |
| **Tech Lead** | Reviews prompt changes before production deployment | Comparison view, RBAC controls |
| **Product Manager** | Needs visibility into prompt performance | Dashboard, cost/quality trends |

---

## 2. Goals & Success Metrics

### 2.1 Product Goals

| # | Goal | Measurable Outcome |
|---|------|--------------------|
| G1 | Full prompt lifecycle management | User can create → version → test → eval → compare → promote |
| G2 | Data-driven prompt decisions | Every eval produces pass rate, latency, and cost metrics |
| G3 | Secure BYOK key management | API keys encrypted at rest, never returned to client |
| G4 | Role-based access control | Owner/Admin can promote; Member/Viewer cannot |
| G5 | Production-ready deployment | Working end-to-end on Vercel with real Postgres |

### 2.2 Success Metrics (Post-Launch)

| Metric | Target | Measurement |
|--------|--------|-------------|
| Time to first eval | < 5 minutes from signup | Instrumentation |
| Eval completion rate | > 90% of triggered runs complete | Database query |
| User returns within 7 days | > 40% | Auth session tracking |

---

## 3. Scope

### 3.1 In Scope (MVP)

| Feature | Priority | Description |
|---------|----------|-------------|
| Auth | P0 | Email/password via Supabase Auth |
| Workspace RBAC | P0 | Owner, Admin, Member, Viewer roles |
| Prompt CRUD | P0 | Create, read, update (soft-delete) prompts |
| Immutable Versioning | P0 | Every edit creates a new PromptVersion |
| Version Diff View | P0 | Side-by-side diff of template + config between versions |
| Test Case CRUD | P0 | Input variables + optional expected output per prompt |
| Eval Engine | P0 | Run prompt version against all test cases via BYOK key |
| Results Dashboard | P0 | Output, latency, cost, pass/fail per test case |
| Aggregate Metrics | P0 | Pass rate, avg latency, avg cost per version |
| Search & Filter | P0 | Search by name; filter/sort evals by status, date, model |
| All 4 Async States | P0 | Loading, empty, error, success on every view |
| Protected Labels | P1 | Lock `production` label to Owner/Admin |
| BYOK Key Management | P0 | Encrypted key storage, masked display |
| Deployed on Vercel | P0 | Working end-to-end with real Postgres |

### 3.2 Stretch Goals (Post-MVP)

| Feature | Priority | Description |
|---------|----------|-------------|
| Model Comparison | S1 | Compare 2+ model configs on the same test set |
| Manual Annotation | S2 | Human overrides pass/fail with a note |
| CSV Export | S3 | Export results table to CSV |
| Audit Log | S3 | Who changed what (label promotions, edits) |
| Cmd+K Palette | S4 | Command palette for power users |
| Dark Mode Toggle | S4 | Already implemented via `next-themes` |

### 3.3 Out of Scope

- Full production request tracing/observability
- LangChain/LlamaIndex-specific integrations
- Fine-tuning workflows
- Multi-region data residency
- Multi-provider eval in a single run (MVP = one provider at a time)
- Real-time collaborative editing

---

## 4. User Flows

### 4.1 Primary Flow: Create → Eval → Compare → Promote

```
1. Sign up → auto-create personal workspace
2. Add API key (Settings → Keys) — gate "Run eval" behind this
3. Create a prompt → write template + declare {{variables}} → save as v1
4. Add 3–5 test cases with different input variable values
5. Run eval on v1 → watch status: pending → running → completed → see results
6. Edit the prompt → creates v2 → diff view shows changes vs v1
7. Run eval on v2 → compare pass rate / cost / latency against v1
8. Promote v2 to "production" label (Owner/Admin only)
9. Search/filter to find a specific prompt or failed run
```

### 4.2 RBAC Matrix

| Action | Owner | Admin | Member | Viewer |
|--------|-------|-------|--------|--------|
| Create/edit prompts | ✅ | ✅ | ✅ | ❌ |
| Run evaluations | ✅ | ✅ | ✅ | ❌ |
| View results | ✅ | ✅ | ✅ | ✅ |
| Move `production` label | ✅ | ✅ | ❌ | ❌ |
| Manage workspace members | ✅ | ✅ | ❌ | ❌ |
| Delete workspace | ✅ | ❌ | ❌ | ❌ |
| Manage API keys | ✅ | ✅ | ✅ (own) | ❌ |

---

## 5. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| **Performance** | Page loads < 2s (LCP); eval results visible within 30s of trigger |
| **Security** | API keys AES-256-GCM encrypted at rest; never returned in full to client |
| **Accessibility** | WCAG 2.1 AA compliance; keyboard navigable; screen reader labels |
| **SEO** | Proper meta tags, OG images, sitemap, robots.txt |
| **Responsiveness** | Fully usable on mobile viewports (360px+) |
| **Error Handling** | All 4 async states on every data-fetching view |
| **Deployment** | Zero-downtime deploys via Vercel |

---

## 6. Dependencies

| Dependency | Type | Risk |
|------------|------|------|
| Supabase Auth | External service | Low — mature, well-documented |
| Supabase Postgres | External service | Low — direct Prisma connection |
| Google Gemini API | External service | Medium — rate limits, availability |
| Vercel | Hosting | Low — standard Next.js deployment |

---

## 7. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Gemini API rate limits during evals | Medium | Medium | Sequential test case execution; retry with backoff |
| Supabase free tier limits | Low | Low | Connection pooling; single-region deployment |
| Eval timeout on large test sets | Medium | Medium | Cap test cases per eval run (MVP: 50); show progress |
| BYOK key compromise | Low | High | AES-256-GCM encryption; server-only decryption; no logging |

---

## 8. Evaluation Rubric Alignment

| Their Criterion | Weight | How PromptDesk Addresses It |
|----------------|--------|-----------------------------|
| Product Quality | 20% | Full create → version → test → eval → compare → promote loop |
| UI/UX Craft | 15% | Data-dense diff view + results table + charts with spacing discipline |
| Code Quality | 15% | Clear entity boundaries (Prompt/Version/TestCase/EvalRun/EvalResult) |
| Deployment | 12% | Single Next.js app + one Postgres DB → Vercel |
| Documentation | 10% | Architecture doc with real decision (BYOK encryption) |
| GitHub Professionalism | 10% | Natural commit story: schema → auth → CRUD → eval → dashboard |
| SEO | 10% | Marketing landing page + standard Next.js SEO pass |
| Originality | 8% | Model-comparison stretch feature is the differentiator |

---

*This PRD is the single source of product truth. Implementation details live in [SRS.md](./SRS.md) and [ARCHITECTURE.md](./ARCHITECTURE.md).*

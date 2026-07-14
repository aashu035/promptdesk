# PromptDesk — Plan

> Version, test, and evaluate LLM prompts across models — with cost, latency, and quality
> tradeoffs visible in one dashboard.

Built for: Digital Heroes Full Stack Developer Trial
Target timebox: 7–14 days at ~2–3 focused hours/day
Stack: Next.js (App Router) + TypeScript strict + Tailwind + shadcn/ui + Prisma + Postgres
(Neon or Supabase) + Auth.js + Zod

---

## 1. Why this product, why this scope

You've already built the hard part once, inside CareerForge: prompt chains, structured
output validation, and routing a task to the right model based on cost/latency/complexity.
PromptDesk is that same discipline, turned into a tool other engineers would actually use.
It isn't a new domain to learn — it's your existing expertise, wrapped in CRUD, auth, and a
dashboard, which is exactly what the trial is scoring you on.

**One-line pitch (for the README):** *PromptDesk lets a team version their prompts like
code, run them against a test set on every change, and see exactly which version is
better — and how much it costs — before shipping it.*

---

## 2. What the category leaders actually do (research summary)

Looked at Langfuse, PromptLayer, Humanloop, and Confident AI before scoping this. The
pattern that shows up everywhere, regardless of vendor:

- **Prompts are immutable, versioned objects.** You never overwrite a prompt — editing it
  creates a new version. A **diff view** between any two versions is table stakes.
- **Labels, not just version numbers.** A label like `production` or `staging` points at a
  specific version. Promoting a new version means moving the label — and the best tools
  let an owner/admin **protect** that label so a lower-permission teammate can't quietly
  change what's live. This is a clean, concrete RBAC feature — better than generic
  role-gating, because it maps to something a reviewer can literally click and verify.
- **Evaluation = running a prompt version against a fixed set of test inputs**, then
  scoring/comparing outputs — either against an expected answer, or via human pass/fail
  annotation. Metrics that matter across every tool: **pass rate, latency, and cost**,
  trended over time and compared across versions.
- **Managed tools (PromptLayer, Humanloop)** lean into a polished, non-technical-friendly
  UI. **Open-source tools (Langfuse)** lean into deeper tracing/observability. You're
  building solo in under two weeks — closer to the managed-tool UX simplicity, without
  trying to match their production-tracing depth.

**What I'm deliberately leaving out** (this is where most solo builds overscope and run out
of time): full production request tracing, LangChain-specific integrations, fine-tuning
workflows, and multi-region data residency. None of that is what a reviewer evaluates in a
trial project — it's what a company evaluates after buying the tool.

---

## 3. MVP scope — what "done" means

### In scope (must ship)
- Auth: email+password via Auth.js, one workspace per user to start.
- RBAC: `owner`, `admin`, `member`, `viewer` roles at the workspace level, enforced
  server-side. Only `owner`/`admin` can move the `production` label.
- Prompt CRUD, with every edit creating a new immutable `PromptVersion`.
- Version diff view (side-by-side or inline diff of the template text + config).
- Test cases: CRUD, scoped to a prompt (input variables + optional expected output).
- Eval run: trigger a run of one prompt version against all its test cases, using **one**
  real model provider via a user-supplied API key (BYOK — see §6).
- Results table per run: output, latency, cost, pass/fail — plus aggregate metrics
  (pass rate, avg latency, avg cost) per version.
- Search prompts by name; filter/sort eval runs by status, date, model.
- All four async states (loading / empty / error / success) on every view, no blank flashes.
- Deployed to Vercel with a real Postgres DB, working end to end on a fresh incognito load.

### Stretch (only after the above is fully working)
1. **Compare 2+ model configs on the same test set** — e.g. a cheaper/faster model vs a
   stronger one, cost and latency shown side-by-side. This is the CareerForge callback and
   the single highest-leverage feature for how it reads to a reviewer — prioritize this
   over any other stretch item if you have time for exactly one.
2. Manual annotation — human overrides a pass/fail with a note (human-in-the-loop scoring).
3. CSV export of a results table.
4. Audit log of who changed what (label promotions, prompt edits).
5. Cmd+K command palette, dark mode, bulk delete of test cases.

If you run out of days, stop after MVP and polish what exists — a small, fully-working
tool beats a large, half-working one on every line of their rubric.

---

## 4. Data model

```
User
  id, email, password_hash, name, created_at

Workspace
  id, name, owner_id -> User, created_at

WorkspaceMember
  id, workspace_id -> Workspace, user_id -> User,
  role: enum(owner, admin, member, viewer), created_at

Prompt
  id, workspace_id -> Workspace, name, description,
  created_by -> User, created_at, updated_at, deleted_at (soft delete)

PromptVersion
  id, prompt_id -> Prompt, version_number (int, auto-increment per prompt),
  template_text, variables (jsonb: [{name, description}]),
  model_provider, model_name, temperature, max_tokens,
  label (nullable string, e.g. "production"), is_label_protected (bool),
  changelog_note, created_by -> User, created_at

TestCase
  id, prompt_id -> Prompt, name, input_variables (jsonb),
  expected_output (text, nullable), created_at

EvalRun
  id, prompt_version_id -> PromptVersion, triggered_by -> User,
  status: enum(pending, running, completed, failed),
  started_at, completed_at

EvalResult
  id, eval_run_id -> EvalRun, test_case_id -> TestCase,
  actual_output, latency_ms, cost_usd, token_count,
  passed (bool, nullable), judge_note, created_at

ApiKey
  id, user_id -> User, provider (e.g. "openai", "anthropic"),
  encrypted_key, created_at
```

Indexes worth adding from day one: `Prompt.workspace_id`, `PromptVersion.prompt_id`,
`EvalRun.prompt_version_id`, `EvalResult.eval_run_id` — every list screen filters on these.

---

## 5. Core user flows

1. Sign up → land in an auto-created personal workspace.
2. Add an API key (Settings → Keys) before running any eval — gate the "Run eval" button
   behind this, with a clear inline prompt if missing.
3. Create a prompt → write template + declare variables → save as v1.
4. Add 3–5 test cases with different input variable values.
5. Run eval on v1 → watch status go pending → running → completed → see results table.
6. Edit the prompt → creates v2 → diff view shows exactly what changed vs v1.
7. Run eval on v2 → compare pass rate / cost / latency against v1 side-by-side.
8. Promote v2 to the `production` label (owner/admin only — a `member` sees this control
   disabled with a tooltip explaining why).
9. Search/filter to find a specific prompt or a failed run from last week.

---

## 6. BYOK key handling (the one security decision worth writing up in
   `docs/architecture.md`)

You can't hardcode an API key in a deployed public demo — and you don't want to eat the
cost of strangers running evals on your account either. Bring-your-own-key solves both:

- User pastes their own provider API key once, in Settings.
- Encrypt it at rest (e.g. AES-256-GCM) using a server-only secret from an env var —
  never store or log the plaintext key.
- Never send the key back to the client after saving; show a masked placeholder
  (`sk-••••1234`) like Stripe does.
- Decrypt only inside the server action that calls the model provider, request-scoped,
  never persisted in a client bundle or log line.

This single paragraph in your architecture doc is worth more to a reviewer than most
features — it's a real production concern, and you made a defensible, explainable call
on it.

---

## 7. How this maps to their evaluation rubric

| Their criterion | How this scope hits it |
|---|---|
| Product Quality (20%) | Full loop works: create → version → test → eval → compare → promote |
| UI/UX Craft (15%) | Diff view + results table + charts are naturally data-dense — good showcase for restraint/spacing discipline |
| Code Quality (15%) | Clear entity boundaries (Prompt/Version/TestCase/EvalRun/EvalResult) keep modules small |
| Deployment (12%) | Single Next.js app, one Postgres DB — straightforward Vercel deploy |
| Documentation (10%) | Architecture doc has a real decision to explain (BYOK encryption) |
| GitHub Professionalism (10%) | Natural commit story: schema → auth → prompt CRUD → eval engine → dashboard |
| SEO (10%) | Simple marketing landing page in front of the app — normal Next.js SEO pass |
| Originality (8%) | Model-comparison stretch feature is the differentiator — do this if only one stretch item fits |

---

## 8. Build plan (~2–3 hrs/day)

| Days | Focus |
|---|---|
| 1–2 | plan.md (this doc) → Prisma schema → Next.js + Tailwind + shadcn/ui scaffold → deploy hello-world to Vercel immediately |
| 3–4 | Auth.js + Workspace + RBAC middleware, tested with 2 real accounts (owner + member) |
| 5–6 | Prompt CRUD + versioning + diff view |
| 7–8 | Test case CRUD + eval run engine (one model provider, BYOK key flow) |
| 9–10 | Results table + aggregate charts (Recharts) + search/filter + all 4 async states |
| 11 | Protected `production` label + polish empty/loading/error states everywhere |
| 12 | Stretch: model-comparison feature, if time allows |
| 13 | SEO pass (meta, OG image, sitemap, robots.txt) + Lighthouse + a11y pass |
| 14 | README, docs/architecture.md, demo Loom, case study, LICENSE/CONTRIBUTING/CHANGELOG, submit |

---

## 9. Open questions / assumptions to confirm before coding

- Assuming **one model provider** for MVP (pick whichever you already have API familiarity
  with from CareerForge) — confirm before building the eval engine, since the BYOK flow is
  provider-specific.
- Assuming **soft-delete only on Prompt**, not on Workspace/User — confirm this is enough
  for the trial's "cascade rules explicitly defined" requirement.
- Assuming pass/fail is **manual initially** (reviewer marks it), not LLM-as-judge —
  LLM-as-judge is a legitimate stretch item but adds a second model call per result, which
  doubles your BYOK cost surface. Worth a one-line note in the case study either way.

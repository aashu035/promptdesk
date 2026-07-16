# API Reference (Server Actions)

> **PromptDesk** — Internal RPC contracts via Next.js Server Actions

**Author:** Harsh Sharma  
**Date:** 2026-07-16  
**Reference:** [ARCHITECTURE.md](./ARCHITECTURE.md) | [api-design skill](../.ecc/skills/api-design/SKILL.md)

---

## 1. API Design Philosophy

PromptDesk does not expose a public REST API. Instead, it uses **Next.js Server Actions** as type-safe RPC endpoints for internal client-to-server communication. 

While these are not traditional REST endpoints, they adhere to our internal API design patterns:
- **Consistent Response Envelopes**: All actions return `{ data: T } | { error: string }`.
- **Validation**: All inputs are validated server-side using Zod.
- **RBAC**: Authorization is enforced within every action.
- **Errors**: Errors are caught and returned gracefully to the client (no 500s bubbling up unhandled).

---

## 2. Response Format

Every Server Action returns the following standard envelope:

```typescript
type ActionResponse<T> = 
  | { data: T; error?: never }
  | { data?: never; error: string };
```

When paginating collections, we use a Cursor-Based pagination envelope for scalability:

```typescript
type PaginatedResponse<T> = ActionResponse<{
  items: T[];
  nextCursor: string | null;
  hasNextPage: boolean;
}>;
```

---

## 3. Auth Actions (`src/app/actions/auth.ts`)

### `signUp(formData: FormData)`
Creates a new Supabase Auth user and syncs a Prisma `User` record.
- **Inputs**: `email` (string), `password` (string), `name` (string)
- **Returns**: Redirects to `/prompts` on success, or returns `{ error: string }`.

### `signIn(formData: FormData)`
Authenticates via Supabase and ensures the Prisma `User` record exists.
- **Inputs**: `email` (string), `password` (string)
- **Returns**: Redirects to `/prompts` on success, or returns `{ error: string }`.

### `signOut()`
Invalidates the current session.
- **Returns**: Redirects to `/login`.

---

## 4. Prompt Actions (`src/app/actions/prompts.ts`)

### `createPrompt(input: CreatePromptInput)`
Creates a new prompt and its initial v1 `PromptVersion`.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`
- **Inputs**: `name`, `description`, `content` (template), `model`, `temperature`, `maxTokens`, `tags`, `category`
- **Returns**: `ActionResponse<PromptWithVersions>`

### `updatePrompt(input: UpdatePromptInput)`
Soft-updates prompt metadata OR creates a new immutable version if template/config changes.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`
- **Inputs**: `id`, plus optional metadata/config fields.
- **Returns**: `ActionResponse<PromptWithVersions>`

### `deletePrompt(id: string)`
Soft-deletes a prompt by setting `deletedAt`.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`
- **Returns**: `ActionResponse<boolean>`

### `listPrompts(input: PromptFilterInput)`
Cursor-based pagination of prompts with search and filtering.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`, `VIEWER`
- **Inputs**: `search`, `category`, `tags`, `isFavorite`, `cursor`, `limit`
- **Returns**: `PaginatedResponse<PromptListItem>`

### `promoteVersionLabel(versionId: string, label: string)`
Moves a label (e.g., `production`) to a specific version.
- **RBAC**: `OWNER`, `ADMIN` (Strict enforcement)
- **Returns**: `ActionResponse<PromptVersion>`

---

## 5. Test Case Actions (`src/app/actions/testcases.ts`)

### `createTestCase(promptId: string, name: string, input: Record<string, string>, expectedOutput?: string)`
Creates a new test case for a prompt.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`
- **Returns**: `ActionResponse<TestCase>`

### `deleteTestCase(id: string)`
Hard-deletes a test case.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`
- **Returns**: `ActionResponse<boolean>`

---

## 6. Eval Engine Actions (`src/app/actions/evals.ts`)

### `triggerEvalRun(promptVersionId: string, name: string)`
Initiates a background execution of a prompt against all its test cases.
- **RBAC**: `OWNER`, `ADMIN`, `MEMBER`
- **Inputs**: `promptVersionId`
- **Returns**: `ActionResponse<EvalRun>` (returns immediately while background job runs)

### `getEvalRunDetails(runId: string)`
Fetches the run metadata, all test case results, and aggregate scores.
- **RBAC**: Any authenticated user
- **Returns**: `ActionResponse<EvalRunWithDetails>`

---

## 7. API Key Actions (`src/app/actions/keys.ts`)

### `saveApiKey(provider: string, plaintextKey: string)`
Encrypts and stores a BYOK API key for the current user.
- **RBAC**: Any authenticated user (scoped to self)
- **Process**: AES-256-GCM encryption with server secret.
- **Returns**: `ActionResponse<{ id: string; provider: string; maskedKey: string }>`

### `deleteApiKey(id: string)`
Removes the user's stored API key.
- **RBAC**: Any authenticated user (scoped to self)
- **Returns**: `ActionResponse<boolean>`

---

*This document outlines the internal API surface. It follows the principles from the ECC `api-design` skill adapted for Next.js Server Actions.*

# ADR 0002: Server Actions Over API Routes

**Status:** Accepted  
**Date:** 2026-07-16

## Context
PromptDesk requires secure mutations for creating prompts, running evaluations, and saving encrypted API keys. Traditionally, this is done via REST endpoints (`/api/prompts`) called via `fetch` from the client.

## Decision
We will exclusively use **Next.js Server Actions** for all client-to-server mutations instead of building traditional REST API routes.

## Consequences

**Positive:**
- **End-to-End Type Safety**: Server actions act as RPC calls. We share exact TypeScript interfaces between the UI form and the backend logic without manual type-casting or code generation.
- **Reduced Attack Surface**: No public REST endpoints are exposed to the open web to be brute-forced.
- **Cache Invalidation**: Server actions seamlessly integrate with `revalidatePath`, eliminating the need for complex global state management (like Redux) just to refresh a list after a mutation.

**Negative:**
- **No Public API**: PromptDesk will not have a consumable REST API for external scripts or CLIs without building entirely separate API route handlers later. Given this is an MVP web app, this is an acceptable tradeoff.

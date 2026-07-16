# ADR 0003: Supabase Auth + Prisma Data Layer

**Status:** Accepted  
**Date:** 2026-07-16

## Context
We are using Supabase as our PostgreSQL provider. Supabase offers a robust Auth service and a JavaScript client that relies heavily on Row Level Security (RLS). However, RLS and the Supabase JS client can be cumbersome for complex relational queries and require writing business logic in SQL.

## Decision
We will use a **dual data layer** approach:
1. **Supabase Auth** is exclusively used for session management, JWT minting, and password hashing.
2. **Prisma** is exclusively used for all application data access (Prompts, Evals, etc.) using the `postgres` connection string, completely bypassing RLS.

## Consequences

**Positive:**
- **Type Safety**: Prisma provides superior, strongly-typed relational queries directly in TypeScript compared to the Supabase JS client.
- **Migration Management**: Prisma Migrate keeps our schema in version control (`schema.prisma`), rather than clicking around a GUI.
- **Business Logic in TS**: Authorization logic (RBAC) lives in our Server Actions alongside validation logic, making it easier to test and reason about than PL/pgSQL RLS policies.

**Negative:**
- **Data Sync**: We must maintain a sync mechanism to ensure a Prisma `User` record exists when a Supabase Auth session is created (handled during the `/login` and `/signup` server actions).
- **Security Responsibility**: By bypassing RLS, the Next.js server is 100% responsible for enforcing tenant isolation. A missing `where: { userId }` clause in a Prisma query is a critical vulnerability.

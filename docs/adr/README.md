# Architecture Decision Records (ADRs)

This directory contains the Architecture Decision Records (ADRs) for PromptDesk. 
We follow the pattern established by the ECC `architecture-decision-records` skill.

## What is an ADR?

An Architecture Decision Record captures a single, significant architectural decision, including its context, alternatives considered, the final decision, and the consequences (both positive and negative) of that decision.

## Index

1. [0001-use-nextjs-app-router](0001-use-nextjs-app-router.md)
2. [0002-server-actions-over-api-routes](0002-server-actions-over-api-routes.md)
3. [0003-supabase-auth-prisma-data](0003-supabase-auth-prisma-data.md)
4. [0004-byok-key-encryption](0004-byok-key-encryption.md)

## How to write a new ADR

1. Create a new markdown file sequentially numbered (e.g., `0005-use-redis-caching.md`).
2. Use the standard template:
   - **Title**
   - **Status** (Proposed / Accepted / Deprecated / Superseded)
   - **Context** (What is the problem?)
   - **Decision** (What are we doing?)
   - **Consequences** (Trade-offs: what becomes easier/harder?)
3. Add it to the index above.

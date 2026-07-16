# ADR 0004: BYOK Key Encryption at Rest

**Status:** Accepted  
**Date:** 2026-07-16

## Context
PromptDesk allows users to run evaluations using their own LLM provider API keys (Bring Your Own Key - BYOK). Storing third-party API keys in plaintext in the database is a critical security vulnerability. If the database is compromised, attackers gain access to all user API keys.

## Decision
We will implement **application-layer encryption at rest** for all BYOK keys.
- Algorithm: `AES-256-GCM` (Authenticated encryption)
- Key: A 32-byte `ENCRYPTION_KEY` stored exclusively as an environment variable in Vercel.
- The plaintext API key will never be returned to the client (only a masked version like `sk-••••1234`).
- Decryption occurs only in-memory during the execution of a Server Action (the Eval Engine) and is immediately garbage collected.

## Consequences

**Positive:**
- **Defense in Depth**: Even if a malicious actor gains full read access to the PostgreSQL database, they cannot use the API keys without also compromising the Vercel environment variables.
- **Tamper Proof**: GCM mode includes an authentication tag, meaning we will throw a hard error if the ciphertext in the database is modified by an attacker.

**Negative:**
- **Key Rotation Complexity**: If the `ENCRYPTION_KEY` is lost or needs to be rotated, all existing stored API keys become permanently unreadable and users will need to re-enter them. (Given the MVP scope, we accept this risk).
- **Operational Overhead**: Developers must generate and distribute a valid `ENCRYPTION_KEY` in their local `.env.local` file to test the evaluation engine.

# Security Architecture

> **PromptDesk** — Authentication, encryption, threat model, and security controls

**Author:** Harsh Sharma  
**Date:** 2026-07-16  
**Status:** Living document  
**Reference:** [ARCHITECTURE.md](./ARCHITECTURE.md) | [ADR-0004](./adr/0004-byok-key-encryption.md)

---

## 1. Security Overview

PromptDesk handles sensitive data in two categories:

1. **User credentials** — managed entirely by Supabase Auth (bcrypt-hashed passwords, JWT sessions)
2. **LLM API keys** — managed by PromptDesk with AES-256-GCM encryption at rest

This document covers the security architecture, threat model, and controls for both categories.

---

## 2. Authentication Architecture

### 2.1 Auth Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Middleware as Edge Middleware
    participant Supabase as Supabase Auth
    participant Server as Server Actions
    participant DB as PostgreSQL

    User->>Browser: Enter email + password
    Browser->>Server: signIn(formData)
    Server->>Supabase: signInWithPassword(email, password)
    Supabase-->>Server: JWT + refresh token
    Server->>DB: Upsert User record
    Server-->>Browser: Set HTTP-only cookies + redirect

    Note over Browser,Middleware: On every subsequent request
    Browser->>Middleware: Request with cookies
    Middleware->>Supabase: Refresh session if needed
    Supabase-->>Middleware: Updated tokens
    Middleware-->>Browser: Updated cookies + response
```

### 2.2 Session Management

| Aspect | Implementation |
|--------|---------------|
| **Session storage** | HTTP-only cookies (not localStorage) |
| **Token type** | JWT (Supabase-issued) |
| **Refresh** | Automatic via Edge Middleware on every request |
| **Expiry** | Configurable in Supabase dashboard (default: 1 hour access, 1 week refresh) |
| **Invalidation** | Server-side `signOut()` calls Supabase to invalidate |

### 2.3 Password Policy

| Rule | Value |
|------|-------|
| Minimum length | 6 characters |
| Hashing | bcrypt (Supabase-managed) |
| Storage | Supabase Auth only — never in Prisma DB |

---

## 3. BYOK Key Encryption

### 3.1 Encryption Architecture

```
                    ┌─────────────────────────────────────┐
                    │        ENCRYPTION FLOW               │
                    ├─────────────────────────────────────┤
                    │                                      │
    User Input      │   sk-abc123...xyz789                 │
    (plaintext)     │          │                           │
                    │          ▼                           │
                    │   ┌──────────────┐                   │
    Server Secret   │   │ AES-256-GCM  │  ← ENCRYPTION_KEY │
    (env var)       │   │  Encrypt     │    (32-byte key)  │
                    │   └──────┬───────┘                   │
                    │          │                           │
                    │          ▼                           │
    Database        │   iv:authTag:ciphertext              │
    (at rest)       │   (base64 encoded blob)              │
                    │                                      │
                    └─────────────────────────────────────┘
```

### 3.2 Implementation Details

| Aspect | Detail |
|--------|--------|
| **Algorithm** | AES-256-GCM (authenticated encryption) |
| **Key derivation** | Server-only `ENCRYPTION_KEY` env variable (256-bit) |
| **IV generation** | Random 12-byte IV per encryption operation |
| **Auth tag** | 16 bytes (GCM default), prevents ciphertext tampering |
| **Storage format** | `base64(iv):base64(authTag):base64(ciphertext)` |
| **Decryption scope** | Request-scoped, in-memory only during eval execution |

### 3.3 Security Guarantees

| # | Guarantee | How |
|---|-----------|-----|
| 1 | Key encrypted at rest | AES-256-GCM with server-only secret |
| 2 | Key never logged | Not in console, not in error reports, not in response body |
| 3 | Key never returned to client | API returns masked placeholder `sk-••••{last4}` |
| 4 | Key never in client bundle | Encryption/decryption only in Server Actions |
| 5 | Key decrypted only for eval | Request-scoped: decrypt → call API → discard |
| 6 | Tamper detection | GCM auth tag prevents ciphertext modification |

### 3.4 Key Lifecycle

```
Add Key → Encrypt → Store → [Eval: Decrypt → Use → Discard] → Delete Key
```

---

## 4. Authorization (RBAC)

### 4.1 Permission Matrix

| Action | OWNER | ADMIN | MEMBER | VIEWER |
|--------|:-----:|:-----:|:------:|:------:|
| View prompts & results | ✅ | ✅ | ✅ | ✅ |
| Create / edit prompts | ✅ | ✅ | ✅ | ❌ |
| Run evaluations | ✅ | ✅ | ✅ | ❌ |
| Manage own API keys | ✅ | ✅ | ✅ | ❌ |
| Move `production` label | ✅ | ✅ | ❌ | ❌ |
| Manage workspace members | ✅ | ✅ | ❌ | ❌ |
| Delete workspace | ✅ | ❌ | ❌ | ❌ |

### 4.2 Enforcement

- **Server-side only** — RBAC checks in every Server Action, not in client-side guards
- **Fail-closed** — missing or invalid role defaults to `VIEWER` (read-only)
- **No client trust** — UI disables buttons for UX, but server enforces regardless

---

## 5. Input Validation

| Layer | Tool | Scope |
|-------|------|-------|
| Client | HTML5 form validation | First-pass UX (not security) |
| Server | Zod schemas | All Server Action inputs |
| Database | Prisma types + constraints | Schema-level enforcement |

**Validation chain:** Client → Server Action → Zod parse → Prisma query (parameterized)

---

## 6. Threat Model

### 6.1 STRIDE Analysis

| Threat | Category | Mitigation |
|--------|----------|------------|
| Attacker steals API key from DB | **Information Disclosure** | AES-256-GCM encryption; server-only decryption key |
| SQL injection in search/filter | **Tampering** | Prisma parameterized queries (never raw SQL) |
| XSS via prompt template display | **Tampering** | React default escaping; no `dangerouslySetInnerHTML` |
| CSRF on mutation endpoints | **Spoofing** | Supabase Auth session cookies with SameSite |
| Unauthorized label promotion | **Elevation of Privilege** | Server-side RBAC check on every mutation |
| Brute-force login | **Spoofing** | Supabase built-in rate limiting on auth endpoints |
| Man-in-the-middle | **Information Disclosure** | HTTPS enforced by Vercel |
| Leaked env variables | **Information Disclosure** | `.env.local` in `.gitignore`; Vercel encrypted env vars |

### 6.2 Data Classification

| Data | Classification | Protection |
|------|---------------|------------|
| User passwords | **Confidential** | bcrypt hash (Supabase), never in Prisma DB |
| LLM API keys | **Confidential** | AES-256-GCM encrypted at rest |
| User email | **Internal** | Stored in Prisma DB, not publicly exposed |
| Prompt templates | **Internal** | User-owned content, scoped by auth |
| Eval results | **Internal** | Scoped to authenticated users |
| Aggregate metrics | **Public** | Could be exposed in marketing page |

---

## 7. Security Checklist

- [x] Passwords hashed with bcrypt (Supabase Auth)
- [x] API keys encrypted with AES-256-GCM at rest
- [x] API keys never returned in full to client
- [x] Server-side RBAC in every Server Action
- [x] All inputs validated with Zod
- [x] SQL injection prevented (Prisma parameterized queries)
- [x] XSS prevented (React default escaping)
- [x] HTTPS enforced (Vercel)
- [x] `.env.local` in `.gitignore`
- [x] No secrets in client bundle (`NEXT_PUBLIC_` prefix only for non-secrets)
- [x] Session cookies are HTTP-only

---

*See [ADR-0004](./adr/0004-byok-key-encryption.md) for the encryption decision rationale. See [ARCHITECTURE.md](./ARCHITECTURE.md) for system-level security boundaries.*

# Deployment Guide

> **PromptDesk** — Infrastructure setup and deployment instructions

**Author:** Harsh Sharma  
**Date:** 2026-07-16  

---

## 1. Production Architecture

PromptDesk is designed to be deployed as a single unit using modern serverless infrastructure:

- **Hosting**: Vercel (Edge network, Serverless functions)
- **Database**: Supabase (PostgreSQL 15+)
- **Authentication**: Supabase Auth

---

## 2. Prerequisites

Before deploying, ensure you have:
1. A [Vercel](https://vercel.com) account.
2. A [Supabase](https://supabase.com) account.
3. A GitHub account with the PromptDesk repository cloned/forked.

---

## 3. Database Setup (Supabase)

1. Create a new Project in Supabase.
2. Go to **Project Settings -> Database** and copy the `Connection String (URI)`.
   *Note: Prisma requires the `Transaction` mode connection string for serverless environments (ending in `?pgbouncer=true`).*
3. Go to **Project Settings -> API** and copy:
   - `Project URL`
   - `anon` `public` API key

---

## 4. Vercel Deployment

1. Log into Vercel and click **Add New -> Project**.
2. Import your PromptDesk repository from GitHub.
3. Open the **Environment Variables** section and add the following:

| Name | Value | Note |
|------|-------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-id>.supabase.co` | From Supabase API settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `ey...` | From Supabase API settings |
| `DATABASE_URL` | `postgresql://...` | Transaction connection string (ensure special characters in password are URL-encoded) |
| `DIRECT_URL` | `postgresql://...` | Session connection string (port 5432, no pgbouncer) used for Prisma migrations |
| `ENCRYPTION_KEY` | (32-byte hex string) | Run `openssl rand -hex 32` to generate this. Critical for BYOK security. |
| `NEXT_PUBLIC_APP_URL` | `https://your-domain.vercel.app` | The production URL of the deployed app |

4. Click **Deploy**.

---

## 5. Post-Deployment Steps

Vercel will attempt to build, but the database schema needs to be applied first.

1. Once the deployment finishes (or fails on DB errors), open a local terminal.
2. Link your local repo to your Supabase project (if using Supabase CLI) or just use Prisma:
   ```bash
   # Set the production DATABASE_URL and DIRECT_URL in your local .env
   npx prisma generate
   npx prisma migrate deploy
   ```
3. This creates all tables in the production Supabase database.
4. Trigger a **Redeploy** in Vercel.

---

## 6. Continuous Deployment

Vercel is automatically configured to:
- Deploy `main` branch to Production.
- Deploy PRs to Preview environments.

**Note on Preview Environments:**
If you want preview environments to use a different database, you must configure a separate Supabase project and set those env vars for the "Preview" environment in Vercel settings.

---

## 7. Troubleshooting

### Prisma Connection Errors
If you see "Prepared statement" errors or connection timeouts:
1. Ensure your `DATABASE_URL` is using the transaction connection pooler (port 6543 for IPv4).
2. Ensure you are using Prisma v6.2.0 (v7+ has breaking changes to schema env resolution).

### Auth Redirect Loops
If users are constantly redirected between `/login` and `/prompts`:
1. Check that `NEXT_PUBLIC_APP_URL` is correct.
2. Verify the Vercel project domain matches the Site URL configured in Supabase Auth settings.

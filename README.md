# PromptDesk

> **Version, test, and evaluate LLM prompts across models — with cost, latency, and quality tradeoffs visible in one dashboard.**

[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js%2016-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?logo=prisma)](https://prisma.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

## What It Does

PromptDesk lets a team **version their prompts like code**, run them against a test set on every change, and see exactly which version is better — and how much it costs — before shipping it.

### Core Loop

```
Create Prompt → Version it → Write Test Cases → Run Eval → Compare Results → Promote to Production
```

### Key Features

| Feature | Description |
|---------|-------------|
| **Prompt Versioning** | Every edit creates an immutable `PromptVersion`. Full diff view between any two versions. |
| **Test Case Management** | CRUD test cases per prompt with input variables and optional expected outputs. |
| **Eval Engine** | Run a prompt version against all test cases via BYOK (Bring Your Own Key) integration. |
| **Results Dashboard** | Pass rate, latency, cost, and token usage — per run, per version, trended over time. |
| **RBAC** | Owner / Admin / Member / Viewer roles. Only Owner/Admin can promote to `production`. |
| **Protected Labels** | Labels like `production` can be locked so lower-permission users can't modify live prompts. |

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | Next.js (App Router) | 16.x | Full-stack React framework |
| **Language** | TypeScript | 5.x (strict) | Type safety across the stack |
| **Styling** | Tailwind CSS | 4.x | Utility-first CSS |
| **UI** | Custom components + Lucide | — | Premium, consistent design system |
| **ORM** | Prisma | 6.x | Type-safe database access |
| **Database** | PostgreSQL (Supabase) | 15+ | Primary data store |
| **Auth** | Supabase Auth | 2.x | Email/password authentication |
| **Charts** | Recharts | 2.x | Eval result visualizations |
| **AI Provider** | Google Gemini | 2.0 Flash | BYOK model integration |
| **Validation** | Zod | 4.x | Runtime schema validation |
| **Animation** | Framer Motion | 12.x | Micro-interactions |
| **Deployment** | Vercel | — | Edge-optimized hosting |

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- A Supabase project (free tier works)
- A Google Gemini API key (for running evals)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/promptdesk.git
cd promptdesk

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase and database credentials

# 4. Generate Prisma client
npx prisma generate

# 5. Run database migrations
npx prisma migrate dev

# 6. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `GOOGLE_GEMINI_API_KEY` | No | Default Gemini key (users can add their own via BYOK) |
| `NEXT_PUBLIC_APP_URL` | No | App URL (defaults to `http://localhost:3000`) |

---

## Project Structure

```
promptdesk/
├── docs/                    # Professional documentation
│   ├── PRD.md              # Product Requirements Document
│   ├── SRS.md              # Software Requirements Specification
│   ├── ARCHITECTURE.md     # System architecture & design decisions
│   ├── API.md              # API endpoint reference
│   ├── DATABASE.md         # Data model & schema documentation
│   ├── SECURITY.md         # Security architecture (BYOK, auth, encryption)
│   ├── DFD.md              # Data Flow Diagrams
│   ├── DEPLOYMENT.md       # Deployment & infrastructure guide
│   └── adr/                # Architecture Decision Records
│       ├── README.md       # ADR index
│       └── 0001-*.md       # Individual decisions
├── prisma/
│   └── schema.prisma       # Database schema (source of truth)
├── src/
│   ├── app/                # Next.js App Router pages & API routes
│   │   ├── actions/        # Server Actions (auth, prompts, evals)
│   │   ├── login/          # Auth pages
│   │   ├── signup/
│   │   └── (dashboard)/    # Authenticated app shell
│   ├── components/         # Reusable UI components
│   │   └── ui/             # Primitive components (Button, Input, Card, etc.)
│   ├── lib/                # Shared utilities & clients
│   │   ├── supabase/       # Supabase client wrappers (browser, server, middleware)
│   │   ├── validators/     # Zod schemas for input validation
│   │   ├── prisma.ts       # Prisma singleton client
│   │   ├── env.ts          # Environment variable validation
│   │   └── utils.ts        # Helper functions
│   ├── types/              # Shared TypeScript type definitions
│   └── middleware.ts       # Next.js middleware (auth session management)
├── .env.example            # Environment variable template
├── .github/                # GitHub templates (PR, issues)
├── CHANGELOG.md            # Release history
├── CONTRIBUTING.md         # Contribution guidelines
├── LICENSE                 # MIT License
└── promptdesk-plan.md      # Original project plan (source of truth for scope)
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run prisma:generate` | Regenerate Prisma client |
| `npm run prisma:migrate` | Run database migrations |

---

## Documentation

| Document | Description |
|----------|-------------|
| [Product Requirements (PRD)](docs/PRD.md) | What we're building and why |
| [Software Requirements (SRS)](docs/SRS.md) | Formal functional & non-functional requirements |
| [Architecture](docs/ARCHITECTURE.md) | System design, patterns, and key decisions |
| [API Reference](docs/API.md) | All endpoints with request/response schemas |
| [Database Schema](docs/DATABASE.md) | Entity relationships and data model |
| [Security](docs/SECURITY.md) | BYOK encryption, auth flows, threat model |
| [Data Flow Diagrams](docs/DFD.md) | Visual data flow across the system |
| [Deployment](docs/DEPLOYMENT.md) | How to deploy to Vercel + Supabase |
| [ADRs](docs/adr/README.md) | Why we chose what we chose |

---

## License

MIT — see [LICENSE](./LICENSE) for details.

---

**Built for the Digital Heroes Full Stack Developer Trial.**

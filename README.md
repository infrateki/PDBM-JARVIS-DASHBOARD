# PDBM Command Central

Production BD platform for Jorge Quiroz, CEO of PDBM Consulting.

**Live:** [pdbm.infratek.ai](https://pdbm.infratek.ai) | **Prototype:** [pdbm-command-central.vercel.app](https://pdbm-command-central.vercel.app)

## Tech Stack

- **Frontend:** Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- **Backend:** Convex (real-time DB, queries, mutations, crons)
- **AI:** Claude API (Anthropic) — Sonnet for content, Opus for analysis
- **CRM:** GoHighLevel API v2 (bidirectional sync)
- **Auth:** Clerk (multi-user RBAC)
- **Hosting:** Vercel (edge deployment)
- **Agents:** Anthropic Agent SDK (scrapers, scoring, content, ingestion)

## Documentation

See [docs/PROJECT-MASTER-PLAN.md](docs/PROJECT-MASTER-PLAN.md) for the full project plan.

Key docs:
- [Architecture](docs/ARCHITECTURE.md)
- [Build Execution Guide](docs/BUILD-EXECUTION-GUIDE.md)
- [Agent Team](docs/agents/AGENT-TEAM.md)
- [Token Strategy](docs/agents/TOKEN-STRATEGY.md)

## Setup

```bash
npm install
npx convex dev    # Start Convex backend
npm run dev       # Start Next.js dev server
```

## Team

- **Jarvis** (INFRATEK) — AI assistant & primary builder
- **Jorge Quiroz** — CEO, PDBM Consulting
- **Gonzalo Rodriguez** — COO
- **Julio Salazar** — Staff Engineer

# PDBM Command Central — Master Project Plan
## Production-Grade Build & 12-Month Maintenance Strategy
**Version:** 1.0 | **Date:** April 7, 2026 | **Owner:** Jarvis (INFRATEK)

---

## Project Overview

PDBM Command Central is a production web platform at **pdbm.infratek.ai** that consolidates Jorge Quiroz's entire BD operation into 8 modules, backed by real-time data, AI agents, and automated pipelines. This document governs the build, deployment, and 12-month operational lifecycle.

---

## Architecture Summary

```
MONOREPO: pdbm-command-central (GitHub)
├── src/                    ← Next.js 14 App Router (frontend)
├── convex/                 ← Convex backend (DB, queries, mutations, crons)
├── agents/                 ← Anthropic Agent SDK harnesses
│   ├── scraper/            ← Portal scraping agents
│   ├── scorer/             ← BIM scoring agent
│   ├── outreach/           ← Content generation agent
│   ├── ingest/             ← Agentic memory pipeline
│   └── digest/             ← Weekly report generator
├── docs/                   ← This documentation tree
├── scripts/                ← Migration, seed, utility scripts
├── .github/workflows/      ← CI/CD pipelines
└── tests/                  ← E2E + unit tests
```

---

## Module Breakdown (8 Modules + 6 Infrastructure Concerns)

### Frontend Modules (each has its own spec in docs/modules/)
| # | Module | Route | Priority | Sprint | Owner Agent |
|---|--------|-------|----------|--------|-------------|
| 1 | Command Center | `/` | P0 | Sprint 1 | frontend-agent |
| 2 | Pipeline | `/pipeline` | P0 | Sprint 1 | frontend-agent |
| 3 | Contacts & Outreach | `/contacts` | P0 | Sprint 2 | frontend-agent |
| 4 | CDE Vault | `/vault` | P1 | Sprint 3 | frontend-agent |
| 5 | Opportunity Briefs | `/briefs` | P1 | Sprint 2 | frontend-agent |
| 6 | Content Studio | `/content` | P1 | Sprint 3 | ai-agent |
| 7 | Intel Digest | `/intel` | P1 | Sprint 4 | ai-agent |
| 8 | Jarvis AI Chat | `/jarvis` | P2 | Sprint 4 | ai-agent |

### Infrastructure Concerns (each has its own spec in docs/infrastructure/)
| # | Concern | Priority | Sprint | Owner Agent |
|---|---------|----------|--------|-------------|
| I1 | Database (Convex schema + migrations) | P0 | Sprint 1 | backend-agent |
| I2 | Auth (Clerk multi-user) | P1 | Sprint 2 | backend-agent |
| I3 | GHL CRM Sync | P0 | Sprint 2 | integration-agent |
| I4 | CI/CD (GitHub Actions + Vercel) | P0 | Sprint 1 | devops-agent |
| I5 | Portal Scrapers (SAM.gov, MIA, etc.) | P1 | Sprint 3 | scraper-agent |
| I6 | Agentic Memory Pipeline | P1 | Sprint 3 | ingest-agent |

---

## Sprint Plan (6 Sprints, 2 Weeks Each = 12 Weeks)

### Sprint 1 (Weeks 1-2): Foundation [CURRENT]
- [x] Scaffold Next.js + Convex + Tailwind + shadcn/ui
- [x] Define all 14 Convex tables
- [x] Build Command Center (Module 1) with mock data
- [x] Build Pipeline Kanban + List (Module 2) with mock data
- [x] Deploy to Vercel
- [x] Mobile responsive pass
- [ ] Connect Convex deployment (real DB)
- [ ] Seed database with production data
- [ ] Set up GitHub repo + CI/CD
- [ ] Configure pdbm.infratek.ai DNS

### Sprint 2 (Weeks 3-4): Core Modules + CRM
- [ ] Build Contacts & Outreach (Module 3)
- [ ] Build Opportunity Briefs (Module 5)
- [ ] Implement Clerk auth (Jorge, Gonzalo, Julio)
- [ ] GHL API v2 bidirectional sync
- [ ] Import 48-message library templates
- [ ] Migrate existing contacts from Supabase/GHL

### Sprint 3 (Weeks 5-6): CDE + Intelligence
- [ ] Build CDE Vault (Module 4) with file upload
- [ ] Build Content Studio (Module 6) with Claude API
- [ ] Implement portal scrapers (SAM.gov + MIA + PANYNJ)
- [ ] Build agentic memory intake pipeline
- [ ] File processing: upload → classify → summarize → route
- [ ] BIM scoring automation (RADAR → auto-qualify)

### Sprint 4 (Weeks 7-8): AI Features
- [ ] Build Intel Digest (Module 7) — weekly report generator
- [ ] Build Jarvis Chat (Module 8) — in-platform assistant
- [ ] Connect Claude API for content generation
- [ ] Implement escalation engine (T0-T5)
- [ ] PDF export for briefs and digests
- [ ] Follow-up timer automations

### Sprint 5 (Weeks 9-10): Automation + Polish
- [ ] Additional portal scrapers (Bonfire, OpenGov, BidNet)
- [ ] Geographic map view (Mapbox)
- [ ] Role-based views (Jorge=full, Gonzalo=read, Julio=CDE)
- [ ] Notification system (email + in-app)
- [ ] Performance optimization (< 2s load)
- [ ] E2E testing with Playwright

### Sprint 6 (Weeks 11-12): Hardening + Launch
- [ ] Security audit
- [ ] Load testing
- [ ] Jorge UAT + feedback
- [ ] Production hardening
- [ ] Monitoring + alerting setup
- [ ] Documentation finalization
- [ ] LAUNCH: Full production handoff

---

## Post-Launch: 12-Month Maintenance (Months 4-15)

See `docs/operations/MAINTENANCE-CALENDAR.md` for the full schedule.

### Monthly Cadence
- **Week 1:** Token usage review, cost optimization
- **Week 2:** Dependency updates, security patches
- **Week 3:** Feature requests from Jorge, UX improvements
- **Week 4:** Performance review, scraper health check, data quality audit

### Quarterly
- Target airport list review
- BIM scoring algorithm recalibration
- Competitive intel refresh
- LATAM pipeline review

---

## File Index

```
docs/
├── PROJECT-MASTER-PLAN.md          ← This file
├── ARCHITECTURE.md                  ← System design, data flow diagrams
├── modules/
│   ├── M1-COMMAND-CENTER.md         ← Dashboard spec
│   ├── M2-PIPELINE.md              ← Pipeline Kanban/List/Map spec
│   ├── M3-CONTACTS-OUTREACH.md     ← Contacts + outreach engine spec
│   ├── M4-CDE-VAULT.md             ← Document management spec
│   ├── M5-OPPORTUNITY-BRIEFS.md    ← Brief pages spec
│   ├── M6-CONTENT-STUDIO.md        ← AI content generation spec
│   ├── M7-INTEL-DIGEST.md          ← Weekly report spec
│   └── M8-JARVIS-CHAT.md           ← In-app AI assistant spec
├── infrastructure/
│   ├── I1-DATABASE.md               ← Convex schema, migrations, indexes
│   ├── I2-AUTH.md                   ← Clerk setup, roles, permissions
│   ├── I3-GHL-SYNC.md              ← GoHighLevel API integration
│   ├── I4-CICD.md                  ← GitHub Actions, Vercel, PR strategy
│   ├── I5-SCRAPERS.md              ← Portal monitoring infrastructure
│   └── I6-AGENTIC-PIPELINE.md      ← Memory ingestion pipeline
├── agents/
│   ├── AGENT-TEAM.md               ← Claude Agent SDK team assignments
│   ├── TOKEN-STRATEGY.md           ← LLM usage budgets and optimization
│   └── ESCALATION-ENGINE.md        ← T0-T5 decision matrix
├── data/
│   ├── DATA-STRATEGY.md            ← Storage, retention, backup plan
│   ├── MIGRATION-PLAN.md           ← Supabase/GHL/Obsidian → Convex
│   └── SCORING-ALGORITHM.md        ← BIM score spec + maintenance
├── operations/
│   ├── MAINTENANCE-CALENDAR.md     ← 12-month ops schedule
│   ├── INCIDENT-RUNBOOK.md         ← What to do when things break
│   ├── MONITORING.md               ← Alerts, dashboards, SLAs
│   └── ROLLBACK-PROCEDURES.md      ← How to revert bad deploys
└── sprints/
    ├── SPRINT-1.md                  ← Current sprint details
    ├── SPRINT-2.md
    ├── SPRINT-3.md
    ├── SPRINT-4.md
    ├── SPRINT-5.md
    └── SPRINT-6.md
```

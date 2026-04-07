# PDBM Command Central — System Architecture
**Version:** 1.0 | **Date:** April 7, 2026

---

## High-Level Architecture

```
                    ┌─────────────────────────────┐
                    │     pdbm.infratek.ai         │
                    │     (Vercel Edge)             │
                    │                               │
                    │   Next.js 14 App Router       │
                    │   Tailwind + shadcn/ui        │
                    │   React Server Components     │
                    └──────────┬──────────────────┘
                               │
                    ┌──────────▼──────────────────┐
                    │        Convex Cloud           │
                    │                               │
                    │  Real-time DB + Subscriptions  │
                    │  Queries / Mutations / Actions │
                    │  Scheduled Functions (Crons)   │
                    │  File Storage (< 50MB)         │
                    └──────────┬──────────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
    ┌─────────▼───────┐ ┌─────▼─────┐ ┌────────▼────────┐
    │   GHL API v2    │ │ Claude API│ │  Mac Mini Agent  │
    │   (CRM Sync)    │ │ (Anthropic)│ │   Harness       │
    │   Bidirectional │ │ Sonnet/Opus│ │  Claude Code +   │
    │   Every 15 min  │ │           │ │  Agent SDK       │
    └─────────────────┘ └───────────┘ └──────────────────┘
```

---

## Tech Stack Detail

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend | Next.js | 14.x (App Router) | SSR, routing, React |
| Styling | Tailwind CSS | 3.x | Utility-first CSS |
| Components | shadcn/ui | latest | Accessible UI primitives |
| Charts | Recharts | 2.x | Pipeline visualization |
| Maps | Mapbox GL JS | 3.x | Geographic pipeline view |
| Backend | Convex | 1.x | Real-time DB, functions, crons |
| CRM | GoHighLevel API | v2 | Pipeline + contact sync |
| AI | Claude API | claude-sonnet-4-6 / claude-opus-4-6 | Content gen, analysis, chat |
| Auth | Clerk | latest | Multi-user auth + RBAC |
| Hosting | Vercel | Pro | Edge deployment, previews |
| PDF | @react-pdf/renderer | 3.x | Brief + digest export |
| CI/CD | GitHub Actions | - | Automated testing + deploy |
| Monitoring | Vercel Analytics | - | Performance + usage |
| Agent Runtime | Anthropic Agent SDK | latest | Autonomous agent harnesses |

---

## Data Flow Diagrams

### 1. Opportunity Lifecycle
```
Portal/SAM.gov → Scraper Agent → New Opportunity Record
    → BIM Scoring Engine → Score + Tier Assignment
    → Escalation Engine → T0/T1/T2 notification
    → Pipeline (RADAR) → [Jorge Reviews] → Stage Progression
    → Contact Assignment → Outreach Sequence
    → Content Studio → Message Generation
    → [Jorge Approves] → Send via MCP
    → Response Tracking → Stage Update
```

### 2. Document Pipeline
```
File Upload (manual/agentic) → Convex File Storage
    → Classification Engine (Claude API)
    → Route to CDE folder structure
    → Generate AI Summary
    → Extract metadata (deadlines, contacts, BIM reqs)
    → Update linked opportunity/contact records
    → Log to activity trail
```

### 3. Weekly Intelligence Cycle
```
Monday-Thursday: Scraper agents scan portals daily at 6 AM ET
    → New opportunities scored and routed
    → Follow-up timers checked at 8 AM ET
    → Activity logged continuously

Friday 9 AM ET: Digest Agent runs
    → Aggregates week's pipeline movement
    → Compiles wins, stalls, new opportunities
    → Generates recommendations
    → Produces markdown + PDF
    → Delivers to Intel Digest module
    → Email notification to Jorge + Gonzalo
```

---

## Database Architecture

### Primary: Convex (14 tables)
See `docs/infrastructure/I1-DATABASE.md` for full schema.

**Core (8):** opportunities, contacts, documents, activity_log, open_threads, jarvis_messages, weekly_digests, message_templates

**Intelligence (4):** portal_scans, competitive_intel, escalation_audit_log, scorecard_items

**Revenue (2):** teaming_relationships, staff_aug_placements

### Indexes Strategy
- opportunities: by stage, by airport_code, by tier, by due_date
- contacts: by company, by airport, by outreach_status
- documents: by opportunity_id, by type, by project_path
- activity_log: by timestamp (desc), by actor

### File Storage
- **Convex Storage:** Documents < 50MB (RFPs, proposals, meeting notes)
- **Supabase Storage (legacy):** Large files, BIM models > 50MB
- **Mac Mini filesystem:** Agentic memory pipeline processing

---

## Security Model

### Authentication
- Clerk handles all auth (JWT tokens)
- Three roles: Admin (Jorge), Manager (Gonzalo), Engineer (Julio)
- API keys stored in Convex environment variables (server-side only)

### API Key Management
| Key | Storage | Access |
|-----|---------|--------|
| GHL API Key | Convex env var | Server-side only |
| Claude API Key | Convex env var + Agent SDK config | Server-side only |
| Clerk Secret | Vercel env var | Server-side only |
| Convex Deploy Key | GitHub Secret | CI/CD only |
| Vercel Token | GitHub Secret | CI/CD only |

### Data Protection
- All Convex data encrypted at rest
- HTTPS everywhere (Vercel default)
- No PII in client-side code or logs
- LinkedIn cookies never stored in DB (MCP runtime only)

---

## Deployment Architecture

```
Developer (Claude Code / Jarvis)
    │
    ▼ git push
GitHub (main branch)
    │
    ▼ GitHub Actions
├── Lint + Type Check
├── Unit Tests
├── Convex Schema Validation
└── Deploy
    ├── Convex: npx convex deploy
    └── Vercel: Auto-deploy from GitHub

PR branches → Vercel Preview Deployments (unique URL per PR)
main branch → Production (pdbm-command-central.vercel.app → pdbm.infratek.ai)
```

---

## Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| First Contentful Paint | < 1.5s | Vercel Analytics |
| Time to Interactive | < 2.5s | Vercel Analytics |
| Convex query latency | < 100ms | Convex dashboard |
| GHL sync latency | < 5s per record | Custom logging |
| Claude API response | < 3s (Sonnet) | Custom logging |
| Uptime | 99.9% | Vercel + Convex SLA |
| Mobile Lighthouse | > 90 | CI check |

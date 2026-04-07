# Claude Agent Team — Assignments & Responsibilities
**Version:** 1.0 | **Date:** April 7, 2026

---

## Team Structure

Six specialized Claude agents, each owning a domain. All built on the Anthropic Agent SDK, running on the Mac mini (Orlando) as long-lived processes or scheduled tasks.

```
┌─────────────────────────────────────────────────┐
│              JARVIS (Orchestrator)                │
│         Cowork / Dispatch / Mac Mini             │
│         Coordinates all agents below             │
└──────────┬──────────────────────────────────────┘
           │
    ┌──────┼──────┬──────────┬──────────┬──────────┐
    │      │      │          │          │          │
┌───▼──┐ ┌─▼──┐ ┌▼────┐ ┌──▼───┐ ┌───▼──┐ ┌────▼───┐
│Front │ │Back│ │Integ│ │Scrap │ │  AI  │ │DevOps  │
│Agent │ │end │ │ Agent│ │Agent │ │Agent │ │Agent   │
└──────┘ └────┘ └─────┘ └──────┘ └──────┘ └────────┘
```

---

## Agent 1: Frontend Agent
**Model:** claude-sonnet-4-6
**Scope:** All Next.js pages, React components, Tailwind styling, shadcn/ui
**Workspace:** `src/` directory

**Responsibilities:**
- Build and maintain all 8 module pages
- Implement responsive design (mobile-first)
- Create reusable component library
- Handle client-side state management
- Optimize Core Web Vitals

**PR Naming:** `feat/frontend/M{N}-{module-name}` (e.g., `feat/frontend/M3-contacts`)

**Quality Gates:**
- TypeScript strict mode passes
- No console errors in browser
- Lighthouse mobile > 90
- All pages render at 390px width

---

## Agent 2: Backend Agent
**Model:** claude-sonnet-4-6
**Scope:** Convex schema, queries, mutations, actions, scheduled functions
**Workspace:** `convex/` directory

**Responsibilities:**
- Define and evolve database schema
- Write queries with proper indexes
- Build mutations with validation
- Implement scheduled functions (crons)
- Handle data migrations

**PR Naming:** `feat/backend/{table-or-feature}` (e.g., `feat/backend/opportunity-scoring`)

**Quality Gates:**
- Convex schema validates (`npx convex dev` no errors)
- All queries have proper argument validation
- Mutations include activity_log entries
- No N+1 query patterns

---

## Agent 3: Integration Agent
**Model:** claude-sonnet-4-6
**Scope:** GHL API v2, Clerk auth, external API connections
**Workspace:** `convex/integrations/` + `src/lib/integrations/`

**Responsibilities:**
- GHL bidirectional sync (opportunities + contacts)
- Clerk auth setup and role management
- Future: LinkedIn MCP, Gmail MCP, WhatsApp MCP
- API error handling and retry logic
- Rate limit management

**PR Naming:** `feat/integration/{service}` (e.g., `feat/integration/ghl-sync`)

**Quality Gates:**
- Sync tested with real GHL data
- Error handling for all API failure modes
- Rate limits respected (GHL: 100 req/min)
- Idempotent operations (safe to retry)

---

## Agent 4: Scraper Agent
**Model:** claude-sonnet-4-6 (scraping) + claude-sonnet-4-6 (classification)
**Scope:** Portal monitoring, opportunity detection, classification
**Workspace:** `agents/scraper/`

**Responsibilities:**
- Daily scans of 8+ procurement portals
- New opportunity detection with deduplication
- BIM keyword extraction and scoring
- Structured data extraction (deadlines, contacts, values)
- Health monitoring and error reporting

**Schedule:** Daily 6:00 AM ET

**PR Naming:** `feat/scraper/{portal-name}` (e.g., `feat/scraper/sam-gov`)

**Quality Gates:**
- Deduplication logic tested (no phantom duplicates)
- Score accuracy > 90% vs manual scoring
- Graceful handling of portal downtime
- Scan completes in < 10 minutes

---

## Agent 5: AI Agent
**Model:** claude-opus-4-6 (complex analysis) + claude-sonnet-4-6 (content gen)
**Scope:** Content generation, document analysis, chat, weekly digest
**Workspace:** `agents/` + `convex/ai/`

**Responsibilities:**
- Outreach message generation (48-template library personalization)
- Document analysis (RFP extraction, compliance matrices)
- Weekly digest generation (Friday 9 AM ET)
- Jarvis chat responses with platform context
- Opportunity scoring assistance

**Token Budget:** See `docs/agents/TOKEN-STRATEGY.md`

**PR Naming:** `feat/ai/{feature}` (e.g., `feat/ai/weekly-digest`)

**Quality Gates:**
- Generated content follows Jorge's voice rules (SOUL.md)
- Messages under character limits per channel
- Digest covers all required sections
- Chat responses include relevant context

---

## Agent 6: DevOps Agent
**Model:** claude-sonnet-4-6
**Scope:** CI/CD, deployments, monitoring, infrastructure
**Workspace:** `.github/workflows/` + `scripts/`

**Responsibilities:**
- GitHub Actions pipeline maintenance
- Vercel deployment configuration
- Convex deployment management
- Monitoring and alerting setup
- Incident response (T4 escalation target)
- Dependency updates and security patches

**PR Naming:** `chore/devops/{concern}` (e.g., `chore/devops/ci-pipeline`)

**Quality Gates:**
- CI pipeline runs in < 5 minutes
- Zero-downtime deployments
- Rollback tested and documented
- All secrets rotated quarterly

---

## Agent Communication Protocol

### How Agents Coordinate
1. **PR-based:** Each agent creates PRs in its domain. Cross-domain changes require review.
2. **Convex as shared state:** All agents read/write through Convex — no direct file sharing.
3. **Activity log:** Every significant action logged to `activity_log` table.
4. **Escalation:** Agents follow T0-T5 escalation tiers (see `ESCALATION-ENGINE.md`).

### Cross-Agent Dependencies
```
Scraper Agent → Backend Agent (new opportunity records)
AI Agent → Backend Agent (content stored, digest generated)
Integration Agent → Backend Agent (GHL sync writes to Convex)
Frontend Agent → Backend Agent (reads Convex queries)
DevOps Agent → All (deployment, monitoring)
```

---

## Agent Execution Environments

| Agent | Runtime | Schedule | Location |
|-------|---------|----------|----------|
| Frontend | Claude Code task | On-demand (PR work) | Mac mini / Cowork |
| Backend | Claude Code task | On-demand (PR work) | Mac mini / Cowork |
| Integration | Convex scheduled function | Every 15 min (GHL sync) | Convex Cloud |
| Scraper | Agent SDK process | Daily 6 AM ET | Mac mini |
| AI | Convex action + Agent SDK | On-demand + Friday 9 AM | Convex Cloud + Mac mini |
| DevOps | GitHub Actions | On PR + weekly | GitHub Cloud |

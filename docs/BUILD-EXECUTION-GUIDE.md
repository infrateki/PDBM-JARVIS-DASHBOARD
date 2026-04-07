# PDBM Command Central — Build Execution Guide
## Prompt-by-Prompt Playbook for Claude Code
**Version:** 1.0 | **Date:** April 7, 2026

---

## How to Use This Guide

Each step below is a **self-contained prompt** you give to a Claude Code session. Run them in order. Each prompt references the spec files in `docs/` so the agent knows exactly what to build. After each step, there's a **checkpoint** — verify before moving on.

**Convention:** Start each Claude Code session in the repo root. Give it the prompt below. Let it run. Check the checkpoint. Move to the next prompt.

---

## PHASE 0: Repository Setup (Do once, manually or via Claude Code)

### Step 0.1 — Create GitHub Repo
```
Prompt: "Create a new GitHub repo called PDBM-JARVIS-DASHBOARD under the infratekis organization (or your personal account). Initialize with a README. Clone it to ~/Applications/PDBM-JARVIS-DASHBOARD on this Mac."
```
**Checkpoint:** `ls ~/Applications/PDBM-JARVIS-DASHBOARD` shows a git repo with README.md

### Step 0.2 — Copy Docs Into New Repo
```
Prompt: "Copy the entire docs/ folder from ~/Applications/JARVIS_DASHBOARD/pdbm-command-central/docs/ into ~/Applications/PDBM-JARVIS-DASHBOARD/docs/. Commit as 'docs: add complete project specifications'."
```
**Checkpoint:** `ls docs/` in new repo shows all spec files

### Step 0.3 — Scaffold Next.js + Convex
```
Prompt: "Read docs/ARCHITECTURE.md for the tech stack. Scaffold a new Next.js 14 project with App Router, TypeScript, Tailwind CSS, and shadcn/ui. Initialize Convex. Set up the folder structure:

src/
├── app/           (Next.js pages)
├── components/    (React components)
│   ├── layout/    (TopBar, Navigation, PageWrapper)
│   ├── ui/        (shadcn/ui components)
│   ├── dashboard/ (Command Center components)
│   ├── pipeline/  (Pipeline components)
│   ├── contacts/  (Contact components)
│   └── shared/    (Reusable components)
├── lib/           (Utilities, API helpers)
├── data/          (Type definitions, constants)
└── providers/     (Context providers)

convex/
├── schema.ts      (Full schema)
├── opportunities.ts
├── contacts.ts
├── documents.ts
├── ...            (one file per table)
├── scoring.ts     (BIM scoring algorithm)
├── seed.ts        (Seed data script)
└── integrations/  (GHL sync, etc.)

Install dependencies: recharts, lucide-react, @clerk/nextjs, date-fns.
Set up Tailwind with the PDBM design system from docs/ARCHITECTURE.md (colors, fonts).
Do NOT create any pages yet — just the skeleton."
```
**Checkpoint:** `npm run dev` starts without errors. Empty app with correct fonts and colors.

### Step 0.4 — Convex Login + Deploy
```
Prompt: "Run 'npx convex login' to authenticate with Convex. Then run 'npx convex dev' to create a new project called 'pdbm-jarvis-dashboard'. Verify the schema deploys successfully."
```
**Checkpoint:** Convex dashboard shows the project. `.env.local` has `NEXT_PUBLIC_CONVEX_URL`.

---

## PHASE 1: Database + Layout (Sprint 1, Week 1)

### Step 1.1 — Full Convex Schema
```
Prompt: "Read docs/infrastructure/I1-DATABASE.md. Implement the complete Convex schema with ALL 14 tables exactly as specified. Include proper field types, optional fields, and indexes. Create one file per table in convex/ with basic CRUD queries and mutations. Run 'npx convex dev' to verify the schema deploys. Do NOT create seed data yet."
```
**Checkpoint:** `npx convex dev` succeeds. Convex dashboard shows all 14 tables.

### Step 1.2 — BIM Scoring Algorithm
```
Prompt: "Read docs/data/SCORING-ALGORITHM.md. Implement the BIM scoring engine in convex/scoring.ts exactly as specified: T1 keywords (+3), T2 keywords (+2), Aviation keywords (+1), cap at 10, target airport bonus (+2), existing client bonus (+2), deadline proximity bonus (+1). Write a mutation that scores an opportunity and returns { score, tier, stage, priority }. Include the full keyword lists and airport/client lists from the spec."
```
**Checkpoint:** Can call the scoring function via Convex dashboard with test data and get correct scores.

### Step 1.3 — Seed Data
```
Prompt: "Read docs/data/MIGRATION-PLAN.md for context. Create convex/seed.ts with a seed function that populates realistic data:
- 19 opportunities matching the PRD (MIA CA004A $75.5M, JFK T1 $9.5B, ORD TAP $8.5B, etc.)
- 12 contacts (Sarah Hammitt Colas at Arcadis, Larry Schneider at HNTB, Brent Mutti at Kimley-Horn, Tom Richards at STV, etc.)
- 10 activity log entries
- 5 open threads
- 3 scorecard items
Run the seed function. Verify data appears in Convex dashboard."
```
**Checkpoint:** Convex dashboard shows populated tables with real opportunity names and values.

### Step 1.4 — Layout Components
```
Prompt: "Read docs/ARCHITECTURE.md for the design system. Build the persistent layout components:

1. TopBar — PDBM COMMAND CENTRAL branding, pipeline value, deadlines count, follow-ups count, alerts count, sync timestamp. Mobile-responsive (compact on iPhone).

2. Navigation — 8 tabs: Command Center, Pipeline, Contacts, Vault, Briefs, Content, Intel, Jarvis. Active tab highlighted in PDBM Blue. Horizontal scroll on mobile.

3. PageWrapper — Max 1280px, padding, consistent spacing.

4. ConvexClientProvider — Wraps app with ConvexProvider using NEXT_PUBLIC_CONVEX_URL.

Wire these into app/layout.tsx. Use the Convex useQuery hooks in TopBar to pull live metrics.

Design: Tufte-inspired. PDBM Blue #1B3A6B. Inter font. JetBrains Mono for numbers. No shadows, no gradients. Mobile-first."
```
**Checkpoint:** App shows the TopBar with live Convex data, navigation works, all pages accessible.

---

## PHASE 2: Core Modules (Sprint 1 Week 2 + Sprint 2)

### Step 2.1 — Command Center Dashboard
```
Prompt: "Read docs/modules/M1-COMMAND-CENTER.md. Build the Command Center page at src/app/page.tsx with ALL 5 sections:

1. Today's Actions — max 5 cards from Convex, each with airport code, tier badge, priority, action text, COPY MSG/DONE/SNOOZE/BRIEF buttons
2. Pipeline Snapshot — 7-stage horizontal funnel showing count + value per stage from Convex
3. Deadline Ticker — sorted table of upcoming deadlines, red <14d, amber <30d
4. Activity Log — last 10 entries from activity_log table
5. Open Threads — active/snoozed threads with RESOLVE/SNOOZE buttons

All data from Convex real-time queries. Mobile-responsive. Follow the Tufte design system."
```
**Checkpoint:** Dashboard loads with real Convex data. All 5 sections render. Works on iPhone width.

### Step 2.2 — Pipeline Module
```
Prompt: "Read docs/modules/M2-PIPELINE.md. Build the Pipeline page at src/app/pipeline/page.tsx with THREE views:

1. Kanban — 7 columns for stages, drag-drop to move (update Convex), opportunity cards
2. List — sortable table with columns for airport, name, value, tier, score, stage, due date, priority, outreach. Hide columns on mobile.
3. Map — placeholder with airport count grid (Mapbox integration later)

Filters: stage, tier, region, BIM requirement. All from Convex real-time queries.
Opportunity cards: airport code, solicitation #, value (bold), tier badge, BIM score, due date, outreach status.
Drag-drop in Kanban should call a Convex mutation to update the stage."
```
**Checkpoint:** All 3 views work. Kanban drag-drop updates Convex. Filters work. Mobile responsive.

### Step 2.3 — Contacts & Outreach
```
Prompt: "Read docs/modules/M3-CONTACTS-OUTREACH.md. Build the Contacts page at src/app/contacts/page.tsx:

1. Contact list — filterable grid of contact cards
2. Contact card — name, title, company, airports, tier, temperature, outreach status, links
3. Contact detail view — full profile with outreach sequence timeline
4. Outreach panel — show current message in sequence, channel tabs (LinkedIn/Email/WhatsApp)

All from Convex. Include a 'Generate Message' button that will connect to Claude API later (show placeholder for now).
Filter by: company, airport, tier, temperature, outreach status."
```
**Checkpoint:** Contact list loads from Convex. Cards show all fields. Detail view works. Mobile responsive.

### Step 2.4 — Opportunity Briefs
```
Prompt: "Read docs/modules/M5-OPPORTUNITY-BRIEFS.md. Build the Briefs page at src/app/briefs/page.tsx (list) and src/app/briefs/[id]/page.tsx (detail).

List page: grid of brief cards linking to detail pages.
Detail page: dense single-page brief with sections — header, opportunity summary, PDBM position, key contacts, competition, teaming, CDE files, action items, timeline.

AI Content Panel at bottom: buttons to generate Email/LinkedIn MSG/SOQ Intro/Compliance Matrix (placeholder for now).
All from Convex. Join opportunities + contacts + documents tables."
```
**Checkpoint:** Brief list shows all opportunities. Detail page renders all sections with Convex data.

---

## PHASE 3: CDE + Content (Sprint 3)

### Step 3.1 — CDE Vault
```
Prompt: "Read docs/modules/M4-CDE-VAULT.md. Build the Vault page at src/app/vault/page.tsx:

1. Folder browser — hierarchical navigation (opportunities/company/intelligence/proposals/campaigns/incoming)
2. File list — cards showing filename, type badge, project, upload date, AI summary, size
3. File upload — drag-and-drop or click to upload, stored in Convex file storage
4. Search — full-text search across filenames and AI summaries
5. File detail modal — metadata, AI summary, download link

Use Convex file storage for uploads. Create a mutation that stores the file and creates a documents record.
Filter by: type, project, date, uploader."
```
**Checkpoint:** Can upload a file, see it in the vault, search for it, download it.

### Step 3.2 — Content Studio
```
Prompt: "Read docs/modules/M6-CONTENT-STUDIO.md. Build the Content page at src/app/content/page.tsx:

1. Input panel — Channel selector (LinkedIn DM/Email/WhatsApp/Proposal), recipient (from contacts), opportunity context, purpose, tone
2. Output panel — Generated message display with COPY/EDIT/REGENERATE/SAVE DRAFT buttons
3. Template library — 12 pre-loaded templates from the 48-message library

Connect to Claude API (claude-sonnet-4-6) for message generation. Use Jorge's voice rules from the PRD (3-5 lines, no salesy language, sign 'Thanks, JQ').
Store generated messages linked to contacts."
```
**Checkpoint:** Can select a contact + opportunity, generate a message via Claude API, copy it.

---

## PHASE 4: AI Features (Sprint 4)

### Step 4.1 — Intel Digest
```
Prompt: "Read docs/modules/M7-INTEL-DIGEST.md. Build the Intel page at src/app/intel/page.tsx:

1. Current week digest — auto-generated or on-demand
2. Archive — list of past weekly digests
3. Generate button — triggers digest generation via Convex action + Claude API
4. PDF export button — renders digest as downloadable PDF

Digest sections: Wins, Pipeline Movement, Deadlines, Top 3 Recommendations, Competitive Intel, Open Threads, LATAM Update, Metrics.
Create a Convex scheduled function for Friday 9AM ET auto-generation."
```
**Checkpoint:** Can generate a digest on-demand. Sections populated from Convex data. PDF exports.

### Step 4.2 — Jarvis Chat
```
Prompt: "Read docs/modules/M8-JARVIS-CHAT.md. Build the Jarvis page at src/app/jarvis/page.tsx:

1. Chat interface — message list + input box
2. Jarvis responses via Claude API with full platform context
3. Action execution — Jarvis can move pipeline stages, update contacts, etc. via Convex mutations
4. Persistent history — stored in jarvis_messages table

System prompt includes: Jarvis persona (SOUL.md), current pipeline summary, recent activity.
Use claude-sonnet-4-6 for most responses, with option for Opus on complex analysis."
```
**Checkpoint:** Can chat with Jarvis. Jarvis answers questions about pipeline data. Can execute simple actions.

---

## PHASE 5: Integrations (Sprint 5)

### Step 5.1 — GHL Sync
```
Prompt: "Read docs/infrastructure/I3-GHL-SYNC.md. Implement bidirectional GHL sync:

1. Convex scheduled function running every 15 minutes
2. Pull opportunities from GHL pipeline 'BIMSearch USA - RFPs'
3. Map 7 GHL stages to Convex stages
4. Map 15+ custom fields
5. Push Convex stage changes back to GHL
6. Conflict resolution: GHL wins for stage changes, Convex wins for custom fields
7. Log all sync operations to activity_log

GHL API v2. Location ID: qEBUCUfMOYfwnWI8huL6. Store API key in Convex env var."
```
**Checkpoint:** GHL data appears in Convex. Stage change in app reflects in GHL within 15 min.

### Step 5.2 — Auth
```
Prompt: "Read docs/infrastructure/I2-AUTH.md. Implement Clerk auth:

1. Three users: Jorge (admin), Gonzalo (manager), Julio (engineer)
2. Role-based access: admin=full, manager=read pipeline+briefs+digest, engineer=CDE+briefs
3. Protect all routes with middleware
4. Show user name in TopBar
5. Hide restricted modules from unauthorized users"
```
**Checkpoint:** Login works. Jorge sees everything. Gonzalo sees limited modules. Julio sees CDE + briefs only.

---

## PHASE 6: Scrapers + Pipeline (Sprint 5-6)

### Step 6.1 — Portal Scrapers
```
Prompt: "Read docs/infrastructure/I5-SCRAPERS.md. Build the scraper agent infrastructure:

1. Agent SDK harness in agents/scraper/
2. SAM.gov scraper — search for BIM/aviation keywords, extract opportunities
3. Deduplication against existing Convex records
4. Auto-score new opportunities with the BIM scoring engine
5. Route to appropriate pipeline stage based on score
6. Log scan results to portal_scans table
7. Schedule: daily 6AM ET via Convex cron or Mac mini cron"
```
**Checkpoint:** Scraper runs, finds real opportunities on SAM.gov, deduplicates, scores, and adds to pipeline.

### Step 6.2 — Agentic Memory Pipeline
```
Prompt: "Read docs/infrastructure/I6-AGENTIC-PIPELINE.md. Build the file intake pipeline:

1. Watch ~/Documents/JarvisVault/incoming/ for new .md files
2. Classify each file (contact/opportunity/intel/meeting/decision)
3. Extract structured data using Claude API
4. Route to appropriate Convex table
5. Archive processed files to incoming/processed/
6. Log to activity_log"
```
**Checkpoint:** Drop a test .md file in incoming/. It gets classified, data extracted, and routed correctly.

---

## PHASE 7: Hardening (Sprint 6)

### Step 7.1 — CI/CD Pipeline
```
Prompt: "Read docs/infrastructure/I4-CICD.md. Set up GitHub Actions:

1. On PR: lint, typecheck, Convex schema validate, Vercel preview deploy
2. On merge to main: Convex deploy + Vercel production deploy
3. Add branch protection rules on main
4. Set up Vercel project linked to GitHub repo"
```

### Step 7.2 — Testing
```
Prompt: "Add Playwright E2E tests for:
1. Dashboard loads with data
2. Pipeline kanban drag-drop works
3. Contact detail page renders
4. File upload to vault works
5. Content generation produces output
Run tests in CI."
```

### Step 7.3 — Performance + Monitoring
```
Prompt: "Read docs/operations/MONITORING.md. Set up:
1. Vercel Analytics (auto)
2. Token usage tracking table in Convex
3. Error logging for API calls
4. Health check endpoint at /api/health"
```

---

## Post-Build Verification Checklist

- [ ] All 8 modules render with Convex data
- [ ] Mobile responsive at 390px (iPhone)
- [ ] GHL sync bidirectional working
- [ ] Auth restricts by role
- [ ] Scraper runs daily and adds new opportunities
- [ ] Content Studio generates messages via Claude API
- [ ] Intel Digest generates weekly
- [ ] Jarvis Chat responds with platform context
- [ ] CI/CD pipeline passes on PR
- [ ] Production deploy at pdbm.infratek.ai
- [ ] Jorge can open on iPhone and complete a workflow in < 5 minutes

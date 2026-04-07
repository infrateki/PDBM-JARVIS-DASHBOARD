# M5: Opportunity Briefs

## Purpose
Dense, single-page opportunity intelligence at `/briefs/:id`. Tufte-inspired design: high data density, minimal decoration, clear visual hierarchy. Serves as the detailed brief for a single opportunity with all context (the deal, PDBM position, contacts, competition, teaming, files, actions, timeline, sources). Accessible via Pipeline links, search results, and Command Center.

## User Stories

- **As Jorge**, I want one page per opportunity showing all critical context (deal scope, PDBM positioning, key contacts, competitive landscape, teaming strategy) so I have everything needed before a call.
- **As Jorge**, I want the brief to include action items and timeline so I stay coordinated with the team and don't miss a deadline.
- **As Jorge**, I want to see all linked CDE files (proposals, intelligence, contracts) so I can reference source material quickly.
- **As Jorge**, I want an AI content panel that can generate emails, proposal snippets, or briefing notes on demand so I can create communication faster.
- **As Jorge**, I want to see related documents and cross-linked opportunities so I understand the full portfolio impact.

## UI Components

### Header Section (Top 1/6 of Page)
- **Opportunity Name + Airport Code**: Large, bold title (e.g., "MIA Expansion Terminal C | MIA")
- **Key Metrics Row**:
  - Value: "$24.5M" (PDBM Blue, bold)
  - Stage: "Negotiation" (badge, colored by stage)
  - Tier: "T1" (red badge)
  - BIM Score: "8.2/10" (bar or numeric)
  - Due Date: "Mar 28" (red text if <7 days)
  - Probability: "70%" (green if high, yellow if medium, red if low)
- **Company + Contact**: "American Airlines | John Smith, VP Procurement (john@aa.com)"
- **Quick Actions**: Button row (Add Note, Edit, Archive, Share Link, More...)

### The Opportunity Section (1/6 of Page)
- **3-4 Key Bullets** (max 1 line each):
  - Scope: "Terminal expansion, 150K sqft, BIM coordination for structural and MEP"
  - Timeline: "RFQ issued Mar 1, proposal due Apr 15, selection May 31"
  - Stakeholders: "American Airlines (owner), Turner Construction (GC), local architect of record"
  - Constraints: "LEED Silver requirement, FAA compliance mandatory"
- **Business Rationale** (1-2 sentences, small text): Why PDBM should win, strategic importance

### PDBM Position Section (1/6 of Page)
- **Current Role**: "Proposed BIM Sub (structural coordination)"
- **Value Proposition**: "2-3 sentences on why PDBM is the right fit"
- **Competitive Advantage**: "vs. Turner, vs. [Competitor A], vs. [Competitor B]" (2-3 bullets)
- **Win Strategy**: "Key selling points, proposed approach, differentiation"
- **PDBM Team**: List of assigned team members (name, role, email), "Add Team Member" button

### Key Contacts Section (1/6 of Page)
- **Primary Contact**: Name, title, company, email, phone, LinkedIn
- **Secondary Contacts**: 2-3 other key stakeholders (role, company, email)
- **Contact Status**: Last contact date, temperature (warm/cold), outreach stage (1/2/3/4)
- **Action**: "Generate Outreach" button links to Contacts module
- **Notes**: Last 3 notes/interactions with contact (truncated, expandable)

### Competition Section (1/6 of Page)
- **Known Competitors**: List of 2-5 competitors with:
  - Company name
  - Proposed role/offering
  - Estimated value
  - Strengths vs. PDBM (1-2 bullets)
  - Weaknesses (1-2 bullets)
- **Competitive Intel**: Link to "View In Vault" if intelligence documents exist
- **Tracking**: Notes on competitor positioning, rumors, or intel

### Teaming Strategy Section (1/6 of Page)
- **Prime/Sub Breakdown**: If PDBM is prime, list subs; if PDBM is sub, show prime
- **Key Partners**: Company name, role, contact, proposal status (committed, TBD, unlikely)
- **Teaming Risks**: Any red flags on partner commitment, capability gaps
- **Negotiations**: Current state of teaming agreements, pending issues

### CDE Files Section (1/6 of Page)
- **Linked Files**: Table with columns:
  - Filename (link to File Detail / Preview)
  - Type (Proposal, RFQ, Spec, Intelligence, etc.)
  - Date Modified
  - Size
- **File Count Badge**: "12 files"
- **Filter**: By file type
- **Quick Links**: "Upload File", "Export Proposal Package" (generates PDF)
- **Search Files**: Local search within linked files

### Action Items + Timeline (1/6 of Page)
- **Action Items List**:
  - Item description
  - Owner (Jorge or team member)
  - Due date (color-coded by urgency)
  - Status (○ open, ✓ done, ✗ blocked)
  - "Mark Done" button per item
- **Timeline**: Gantt-style bars or bullet list of key milestones:
  - RFQ issued
  - Proposal due
  - Selection date
  - Contract start
- **Add Action**: "+" button to create new action item
- **Sort**: By due date or owner

### Source Documents Section (1/6 of Page)
- **Primary Source**: Original RFQ or opportunity descriptor (1 link)
- **Related Opportunities**: Links to other briefs sharing the same company, region, or team
- **Audit Trail**: Last edited by, last edited timestamp, edit history (click to view)

### AI Content Panel (Right Sidebar, Fixed)
- **Input Section**:
  - **Prompt Field**: "Generate an email to John Smith asking for...", etc.
  - **Context Toggle**: Auto-populate with opportunity data (company, contact, deal scope)
  - **Tone Selector**: Professional, Warm, Direct
  - **Channel**: Email, LinkedIn, WhatsApp (or generic message)
- **Output Section**:
  - Generated content (1-5 sentences for email, longer for proposal snippet)
  - Personalization preview (placeholders filled)
  - Confidence score (1-5 stars)
- **Actions**:
  - COPY (copy to clipboard)
  - EDIT (enable inline edit)
  - REGENERATE (alternative version)
  - SEND VIA MCP (route to Jarvis Chat for delivery)
  - SAVE AS DRAFT (save to opportunity notes)

## Data Model References

- **Opportunity**: id, name, airport_code, value_usd, stage, tier, bim_score, due_date, company, probability_pct, region, created_at, updated_at
- **OpportunityContext**: id, opportunity_id, rationale, pdbm_role, value_prop, win_strategy, team_members: [{name, role, email}], team_risks
- **OpportunityCompetition**: id, opportunity_id, competitor_name, proposed_role, estimated_value, strengths, weaknesses, intel_notes
- **OpportunityTeaming**: id, opportunity_id, partner_company, partner_role, contact, commitment_status (committed|tbd|unlikely), negotiation_notes
- **ActionItem**: id, opportunity_id, description, owner, due_date, status (open|done|blocked)
- **Timeline**: id, opportunity_id, milestone_name, milestone_date, milestone_type (rfq_issued|proposal_due|selection|contract_start|other)

## API Endpoints (Convex)

### Queries
- `getOpportunityBrief(id: string)` → {Opportunity, OpportunityContext, [Competitors], [Teaming], [ActionItems], [Timeline], [linked Files]}
- `getCompetitorIntel(opportunity_id: string)` → [OpportunityCompetition]
- `getActionItems(opportunity_id: string, sort?: 'due_date'|'owner')` → [ActionItem]
- `getTimeline(opportunity_id: string)` → [Timeline]
- `getLinkedFiles(opportunity_id: string)` → [File]
- `getRelatedOpportunities(opportunity_id: string)` → [Opportunity] (same company or region)
- `generateBriefContent(opportunity_id: string, prompt: string, context?: {tone, channel})` → {content: string, confidence: 1-5}

### Mutations
- `updateOpportunityContext(id: string, updates: {...})` → void
- `updateOpportunityCompetition(id: string, competitors: [...])` → void
- `updateTeamingStrategy(id: string, teaming: [...])` → void
- `createActionItem(opportunity_id: string, description, owner, due_date)` → ActionItem
- `updateActionItem(id: string, updates: {...})` → void
- `markActionDone(id: string)` → void
- `addTimelineMilestone(opportunity_id: string, milestone_name, milestone_date)` → void
- `addBriefNote(opportunity_id: string, content: string)` → void

## Layout Structure (Tufte-Inspired)

- **Main Content**: 75% of viewport, left-aligned, generous margins (20px left, 20px right)
- **Sidebar Panel** (AI Content): 25% of viewport, right side, light background (#F9FAFB), sticky/fixed
- **Vertical Rhythm**: 24px spacing between major sections (Header, Opportunity, Position, Contacts, etc.)
- **Typography**: Modest serif (Georgia or similar) for headers, sans-serif (system font) for body
- **Colors**: PDBM Blue (#1B3A6B) for critical values, grays for secondary, red for urgency, green for positive
- **Mobile Adaptation**: Sidebar moves below main content, full-width layout, sections remain vertical

## Acceptance Criteria

- [ ] Brief loads for opportunity ID in URL (e.g., `/briefs/opp_123`), 404 if not found
- [ ] Header displays opportunity name, airport, value, stage, tier, BIM score, due date, probability correctly
- [ ] All 8 sections (Opportunity, Position, Contacts, Competition, Teaming, Files, Actions, Sources) render with appropriate data
- [ ] Action items: can mark done, create new, delete; due date color-coding (red <7 days, amber <14 days)
- [ ] Timeline: milestones display in chronological order with dates
- [ ] CDE Files: linked files display as table, click opens preview, "Export Proposal Package" generates PDF
- [ ] Related Opportunities: shows 2-5 linked briefs by company or region
- [ ] AI Content Panel: prompt input generates message in <5s, COPY button copies to clipboard, SEND VIA MCP routes to Jarvis Chat
- [ ] Edit form accessible (click "Edit" button), updates save to Convex and reflect on brief immediately
- [ ] Mobile responsive: sidebar moves below content, sections stack vertically, touch-friendly buttons
- [ ] Tufte-inspired design: minimal decoration, high data density, clear visual hierarchy, generous whitespace
- [ ] Performance: page loads in <2s, actions respond in <500ms

## Dependencies

- Convex collections: Opportunity, OpportunityContext, OpportunityCompetition, OpportunityTeaming, ActionItem, Timeline, File, Contact
- UI components: shadcn Card, Button, Badge, Tabs, Modal (for edit form)
- AI: Claude API for content generation (via Convex function)
- File preview: PDF.js (if embedding document preview)
- Routing: Next.js dynamic route `/briefs/[id].tsx`

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

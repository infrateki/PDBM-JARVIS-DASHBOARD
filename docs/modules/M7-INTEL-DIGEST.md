# M7: Intel Digest

## Purpose
Automated weekly business intelligence digest at `/intel`. Generated every Friday at 9AM ET. Aggregates wins, pipeline movement, deadline alerts, competitive intelligence, market trends, and actionable recommendations. Single-page dense format with one-click PDF export. Serves as Jorge's weekly strategic briefing and team communication document.

## User Stories

- **As Jorge**, I want a comprehensive weekly digest delivered Friday morning showing all wins, pipeline changes, and deadline alerts so I can start the week with full context.
- **As Jorge**, I want Top 3 Recommendations (AI-generated action items) so I know what to prioritize this week.
- **As Jorge**, I want competitive intelligence updates (new competitors entered, lost deals with reasons) so I stay aware of market shifts.
- **As Jorge**, I want open conversation threads highlighted so I can reconnect with key relationships.
- **As Jorge**, I want LATAM regional update (if available) since that's a key market.
- **As Jorge**, I want to export the digest as PDF for team sharing or client communication.

## UI Components

### Header Section
- **Report Title**: "PDBM Command Central — Weekly Digest"
- **Report Date**: "Friday, April 11, 2026"
- **Period**: "Week of April 7-13, 2026"
- **Quick Metrics Bar**:
  - Total Pipeline Value (this week)
  - New Deals This Week (count)
  - Deals Moved to Next Stage (count)
  - Upcoming Deadlines (count)
  - (4 metrics, PDBM Blue text on white background)

### Wins Section
- **Title**: "Wins & Closed Deals"
- **List of Deals Won This Week**:
  - Deal name + airport
  - Value
  - Closed date
  - Key stakeholder quote or note (1 line)
- **Empty State**: "No deals closed this week"
- **Win Rate This Week**: "1 of 12 pipeline deals (8.3%)" (gray subtext)

### Pipeline Movement Section
- **Title**: "Pipeline Velocity & Stage Movement"
- **Movement Highlights** (3-5 bullets):
  - "3 opportunities moved to Proposal stage (total: $45M new value in proposal)"
  - "1 deal pushed back due to client delay (expected recovery: May 15)"
  - "2 new opportunities entered Initial Contact (total: $18M)"
  - "Average time in stage: 21 days (up 3 days from last week)"
- **At-Risk Alerts** (if any):
  - Opportunities stalled >30 days in same stage (red background)
  - Opportunities with overdue deadlines (red background)
  - Each alert shows opportunity name, current stage, days stalled, and "View Brief" link

### Deadlines Section
- **Title**: "Critical Deadlines — Next 7 Days"
- **Countdown Table** (3 columns: Due Date, Opportunity, Action):
  - Due dates sorted nearest first, color-coded (red <2 days, amber <4 days, green >4 days)
  - Opportunity name (link to brief)
  - Action required (Proposal due, Demo scheduled, RFQ response, Signature, etc.)
- **Empty State**: "No deadlines in next 7 days"

### Top 3 Recommendations Section
- **Title**: "This Week's Top 3 Actions"
- **Numbered Cards** (1, 2, 3):
  - **Card Title**: Descriptive action name (e.g., "Escalate MIA deal with GC")
  - **Rationale** (1-2 lines): Why this is important, what's the opportunity or risk
  - **Action Steps** (2-3 bullets): What Jorge should do
  - **Owner / Contact**: Key person to reach out to
  - **Estimated Impact**: "$2.5M at risk" or "$1M opportunity" (color-coded)
  - **Priority Level**: 🔴 High / 🟡 Medium / 🟢 Low
- **Powered by Jarvis**: Small footnote indicating AI-generated recommendations

### Competitive Intelligence Section
- **Title**: "Market & Competitive Updates"
- **New Competitors Entered** (if any):
  - Competitor name, target opportunity, estimated value
  - PDBM response strategy (1 line)
- **Lost Deals Postmortem** (if any):
  - Deal name, reason lost (price, technical capability, relationship, other)
  - Competitor that won
  - Learning point / action to prevent recurrence
- **Market Trends**:
  - Bullet points on industry movement (e.g., "Airport expansion budgets announced for Q3", "New FAA BIM requirements for terminal projects")
- **Competitive Positioning**: Brief statement on PDBM's market posture vs. key competitors

### Teaming & Partnerships Section
- **Title**: "Partner & Teaming Opportunities"
- **Active Partnerships** (2-3 cards):
  - Partner company, areas of collaboration, current projects
  - Health status (✓ strong, ◐ developing, ✗ at-risk)
  - Next meeting or milestone
- **New Partnership Leads**: 1-2 prospects for new teaming relationships
- **Challenges**: Any teaming issues or partnership risks

### Open Threads Section
- **Title**: "Active Conversations & Relationships"
- **Thread Cards** (max 6):
  - Thread title (e.g., "GC BIM Sub — MIA Expansion")
  - Last message date
  - Participants (Jorge + others)
  - Last message snippet (1 line)
  - "View Thread" link to Jarvis Chat
- **At-Risk Threads**: Conversations silent >7 days (flag with ⚠️, suggest follow-up)

### LATAM Update Section
- **Title**: "LATAM Regional Snapshot"
- **Key Metrics**:
  - LATAM pipeline value (% of total)
  - Active opportunities by country (table: Country, Count, Total Value)
  - Key contacts and their engagement status
- **Market Conditions**: Brief update on economic, regulatory, or competitive landscape in region
- **Focus Markets**: 1-2 countries with highest priority or opportunity
- **Action Items**: Any LATAM-specific initiatives or partnerships to pursue

### Metrics Dashboard
- **Title**: "Week-over-Week Metrics"
- **6-Metric Grid** (3x2):
  1. Total Pipeline Value (this week vs. last week, % change)
  2. Deal Count (this week vs. last week, % change)
  3. Deals in Proposal Stage (count, % of total)
  4. Average BIM Score (all opportunities)
  5. Outreach Volume (messages sent this week)
  6. Team Utilization (hours allocated, if tracked)
- **Trend Arrows**: ↑ (improving), ↓ (declining), → (flat)

### Export / Share Section (Bottom)
- **Export Button**: "Download as PDF" (generates full digest as PDF, one-click)
- **Email Button**: "Share Digest" (pre-populates email template with digest content and link, opens Jarvis Chat)
- **Copy Link Button**: "Copy Shareable Link" (generates short link to digest, expires in 30 days)

## Data Model References

- **IntelDigest**: id, period_start_date, period_end_date, generated_at, report_json (full report data), pdf_url (S3 or similar)
- **WeeklyMetric**: id, report_id, metric_name, value_this_week, value_last_week, pct_change, trend_direction
- **Recommendation**: id, report_id, rank (1|2|3), title, rationale, action_steps: [string], owner_contact_id, estimated_impact_usd, priority (high|medium|low)
- **CompetitiveIntel**: id, report_id, type (new_competitor|lost_deal|market_trend), content, relevant_opportunity_ids
- **LATAMUpdate**: id, report_id, country, pipeline_value, active_opportunities, key_contacts, market_conditions, priority_initiatives

## Generation Logic (Scheduled Job)

**Trigger**: Every Friday 9AM ET (Convex cron job)

**Steps**:
1. **Wins & Movement**: Query Opportunities, filter by stage changes, wins in past 7 days
2. **Pipeline Snapshot**: Aggregate value by stage, calculate movement from previous Friday
3. **Deadlines**: Query Deadlines collection, filter by due_date between now and +7 days
4. **At-Risk Detection**: Query Opportunities, identify stalled deals (>30 days in same stage), overdue deadlines
5. **Top 3 Recommendations**: Claude API call with full pipeline context, ask for 3 prioritized actions
6. **Competitive Intel**: Query CompetitiveIntel collection for entries from past 7 days
7. **Teaming**: Query Opportunities, identify partner commitments, health status
8. **Open Threads**: Query Thread collection, filter by last_message_at in past 14 days
9. **LATAM Data**: Query Opportunities, filter by region = "LATAM", aggregate metrics
10. **Metrics**: Calculate week-over-week comparison for 6 key metrics
11. **PDF Generation**: Use HTML-to-PDF library (e.g., Puppeteer, pdfkit) to render digest as PDF
12. **Storage**: Save JSON + PDF to S3 or Convex file storage
13. **Notification**: Send Jorge a notification (email or in-app) that digest is ready

## API Endpoints (Convex)

### Queries
- `getLatestIntelDigest()` → IntelDigest + nested sections
- `getIntelDigestByDate(date: string)` → IntelDigest
- `getIntelDigestHistory(weeks: 4 | 12)` → [IntelDigest], sorted DESC by generated_at
- `generateIntelDigestPreview()` → preview of what Friday's digest will contain (for testing)

### Mutations
- `generateIntelDigestNow()` → IntelDigest (manual trigger, admin only)
- `scheduleIntelDigest(day_of_week: int, hour_et: int)` → void (update schedule)
- `exportIntelDigestPDF(report_id: string)` → PDF blob or presigned S3 URL
- `shareIntelDigest(report_id: string, method: 'email'|'link')` → {share_link_or_email_sent}

## Acceptance Criteria

- [ ] Digest generates automatically every Friday at 9AM ET
- [ ] Digest includes all 10 sections (Wins, Movement, Deadlines, Recommendations, Competitive, Teaming, Threads, LATAM, Metrics, Export)
- [ ] Wins section: shows deals closed this week, empty state if none
- [ ] Pipeline Movement: at-risk alerts (stalled >30 days) highlighted in red, linked to brief
- [ ] Deadlines: shows next 7 days, sorted by due date, color-coded by urgency, link to brief
- [ ] Top 3 Recommendations: generated by Claude API, numbered, rationale clear, action steps specific, owner identified
- [ ] Competitive Intel: new competitors and lost deals if any, market trends accurate
- [ ] Open Threads: shows 6 most active threads, alerts if silent >7 days
- [ ] LATAM Update: aggregates LATAM pipeline, countries listed with value, market conditions included
- [ ] Metrics: 6 metrics displayed with week-over-week comparison, % change calculated, trend arrows shown
- [ ] PDF Export: digest renders as well-formatted PDF, one-page or multi-page depending on content, downloadable
- [ ] Mobile responsive: sections stack vertically on small screens, readable without zooming
- [ ] Performance: digest generation completes in <10s, page loads in <2s
- [ ] Historical access: previous digests accessible via `/intel?date=2026-04-04`, browse dropdown shows last 12 weeks

## Dependencies

- Convex collections: Opportunity, Deadline, Thread, Contact, CompetitiveIntel, IntelDigest
- Scheduling: Convex cron jobs (or external scheduler like EasyCron)
- PDF generation: Puppeteer, pdfkit, or similar HTML-to-PDF library
- File storage: AWS S3 or Convex file storage for PDF artifacts
- AI: Claude API for recommendation generation (via Convex function)
- UI components: shadcn Card, Badge, Button, Table
- Routing: Next.js page `/intel` with optional query param `?date=YYYY-MM-DD`

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

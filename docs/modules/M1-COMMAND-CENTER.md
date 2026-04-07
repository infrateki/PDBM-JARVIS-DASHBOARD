# M1: Command Center Dashboard

## Purpose
Home dashboard at `/` serving as Jorge's mobile-first command center. Displays real-time business metrics, daily action queue, pipeline health snapshot, critical deadlines, system activity, and conversation threads. Primary interface for iPhone usage during travel.

## User Stories

- **As Jorge**, I want to see my $38.6B pipeline value in one metric bar so I understand total opportunity scope at a glance.
- **As Jorge**, I want Today's Actions (max 5 cards) with COPY MSG, DONE, SNOOZE, and BRIEF buttons so I can triage daily tasks without context switching.
- **As Jorge**, I want a Pipeline Snapshot (7-stage funnel visualization) to monitor deal velocity and bottlenecks.
- **As Jorge**, I want a sorted Deadline Ticker showing next 10 upcoming deadlines so I never miss a response window.
- **As Jorge**, I want to see Activity Log (last 10 Jarvis system actions) to audit AI decisions and stay informed.
- **As Jorge**, I want quick access to Open Threads (active conversations) so I can jump back into context.

## UI Components

### Header Section
- **Metrics Bar**: Single row, $38.6B value displayed prominently (PDBM Blue #1B3A6B text, white background, subtle shadow)
- **Secondary Metrics**: Pipeline %age change (week-over-week), deal count, this week's wins (3-column grid below metrics bar)

### Today's Actions Panel
- **Card Layout**: Max 5 action cards, each with:
  - Title (opportunity/contact name or message snippet)
  - Action type badge (Outreach, Follow-up, Research, Review)
  - Timestamp (relative: "2h ago", "just now")
  - Button row: COPY MSG (copy to clipboard), DONE (mark completed), SNOOZE (defer 24h), BRIEF (open opportunity brief)
- **Empty State**: "No actions for today" with link to Command Center settings
- **Overflow**: "View All" button scrolls to full queue (on separate page or modal)

### Pipeline Snapshot Section
- **7-Stage Funnel Visualization**: Horizontal bar chart or funnel shape showing:
  - Stage 1: Initial Contact (count and $M)
  - Stage 2: Qualification
  - Stage 3: Proposal
  - Stage 4: Negotiation
  - Stage 5: Shortlist
  - Stage 6: Final Review
  - Stage 7: Won
- **Color Coding**: Each stage in PDBM Blue gradient or distinct colors
- **Interactivity**: Click stage to filter Pipeline view to that stage

### Deadline Ticker Section
- **Sortable Table**: 10-row, 4-column layout:
  - Due Date (nearest first, color-coded: red <2 days, amber <1 week, green >1 week)
  - Opportunity (name + airport code)
  - Action Type (Proposal due, RFQ response, Demo scheduled)
  - Status badge (On track, At risk, Overdue)
- **Quick Actions**: Ellipsis menu per row (Snooze, Extend, Mark Done, View Opportunity)

### Activity Log Section
- **Log Entries**: Last 10 Jarvis system actions (max 2 lines each):
  - Timestamp
  - Action (e.g., "Updated pipeline: MIA → Negotiation", "Generated outreach: 3 LinkedIn DMs")
  - Status icon (success ✓, pending ⏳, error ⚠)
- **View Full Log**: Link to `/activity` for detailed audit trail

### Open Threads Panel
- **Thread Buttons**: List of active conversations (max 6 visible):
  - Thread title (e.g., "GC BIM Sub – MIA Expansion")
  - Unread message count (badge)
  - Last message timestamp
- **Start New Thread**: Button to launch Jarvis Chat or create fresh thread

## Data Model References

- **Opportunity**: id, name, airport_code, value_usd, stage, tier, bim_score, due_date, created_at
- **DailyAction**: id, opportunity_id, action_type, title, message_snippet, created_at, is_done
- **Pipeline**: aggregated stage counts and values (computed from Opportunity)
- **Deadline**: id, opportunity_id, type, due_date, status
- **ActivityLog**: id, jarvis_action, timestamp, status, details
- **Thread**: id, title, participant_ids, last_message_at, unread_count

## API Endpoints (Convex)

### Queries
- `getMetrics()` → { total_pipeline_usd, deal_count, week_change_pct, wins_this_week }
- `getTodayActions()` → [DailyAction], limit 5, sorted by created_at DESC
- `getPipelineSnapshot()` → { stage_1: {count, value}, ..., stage_7: {count, value} }
- `getDeadlines(limit: 10)` → [{ due_date, opportunity, action_type, status }], sorted by due_date ASC
- `getActivityLog(limit: 10)` → [ActivityLog], sorted by timestamp DESC
- `getOpenThreads()` → [Thread], sorted by last_message_at DESC, limit 6

### Mutations
- `markActionDone(actionId: string)` → void
- `snoozeAction(actionId: string, until_timestamp: number)` → void
- `markDeadlineExtended(deadlineId: string, new_date: string)` → void

## Acceptance Criteria

- [ ] Metrics bar displays live $38.6B total or current pipeline total from database
- [ ] Today's Actions: exactly 5 cards max, buttons functional (COPY copies text, DONE marks complete, SNOOZE defers, BRIEF opens opportunity page)
- [ ] Pipeline Snapshot: 7-stage funnel renders with accurate counts/values from Opportunity collection, stage click filters to /pipeline/:stage
- [ ] Deadline Ticker: shows 10 nearest deadlines sorted by due_date, color-coded by urgency
- [ ] Activity Log: displays last 10 Jarvis actions with timestamps, refresh on new actions
- [ ] Open Threads: shows 6 most recent threads, unread count accurate, click opens thread detail
- [ ] Mobile responsive: all sections stack vertically on iPhone, touch-friendly buttons (min 44px)
- [ ] Tufte-inspired design: minimal decoration, data-dense, clear hierarchy, PDBM Blue accent
- [ ] Page loads in <2s on 4G, dashboard updates in real-time or on 30s poll
- [ ] No console errors, accessibility WCAG AA on all buttons

## Dependencies

- Convex collections: Opportunity, DailyAction, Deadline, ActivityLog, Thread
- UI components: Card, Button, Badge, Table, FunnelChart (custom or recharts)
- Integrations: GHL sync for pipeline data (read-only for dashboard), Jarvis system logs
- Auth: Jorge user context (single-user for MVP)

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

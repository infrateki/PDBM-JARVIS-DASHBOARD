# M2: Pipeline Management

## Purpose
Pipeline visualization and manipulation at `/pipeline`. Three view modes (Kanban, List, Map) unified by the same underlying Opportunity data. Bidirectional sync with GHL. Enables drag-drop workflow management, multi-field filtering, geographic intelligence, and tier-based prioritization. Core view for deal progression.

## User Stories

- **As Jorge**, I want Kanban view with 7 columns (one per stage) and drag-drop cards so I can move opportunities quickly between stages during calls or meetings.
- **As Jorge**, I want each card to show airport code, value, tier badge (T1/T2/T3), BIM score, and due date so I can assess opportunity strength at a glance.
- **As Jorge**, I want List view with sortable columns (by value, BIM score, due date, etc.) so I can rank and filter programmatically.
- **As Jorge**, I want Map view showing geographic distribution of opportunities by region so I can spot portfolio gaps.
- **As Jorge**, I want to filter by airport, tier, stage, BIM score range, deadline range, and region so I focus on high-priority opportunities.
- **As Jorge**, I want changes (move, edit, add) to sync bidirectionally with GHL so my CRM stays authoritative and current.

## UI Components

### View Toggle
- **Three Buttons**: Kanban (default), List, Map (top-right of page)
- **Icon + Label**: "Kanban", "List", "Map" (shadcn Button component)
- **Active State**: Filled PDBM Blue, others white with blue text

### Kanban View
- **7 Columns**: Stage-1 through Stage-7 (Initial Contact → Won)
  - Column Header: Stage name, count badge (e.g., "Stage 3: Proposal (8)"), total $M
  - Scrollable: Horizontal scroll on mobile, full width on desktop
- **Opportunity Cards**:
  - Airport Code (large, bold): "MIA", "GIG", "AEP"
  - Opportunity Value: "$24.5M" (PDBM Blue text)
  - Tier Badge: T1 (red #DC2626), T2 (amber #F59E0B), T3 (blue #3B82F6)
  - BIM Score: "8.2/10" (small, gray text)
  - Due Date: "Mar 28" (red if <7 days, amber if <14 days)
  - Company name (gray, small)
- **Drag-Drop**: Native HTML5 or react-beautiful-dnd library, move card to adjacent column updates stage in Convex
- **Card Click**: Opens Opportunity Brief modal or navigates to `/briefs/:id`
- **Overflow**: Columns scroll internally if >5 cards visible

### List View
- **Sortable Table**:
  - Columns: Opportunity (link), Airport, Value, Tier, Stage, BIM Score, Due Date, Company
  - Default sort: Value DESC (highest first)
  - Click column header to toggle A-Z / Z-A sort
  - Zebra striping (alternating row colors)
- **Rows**: 15 per page, pagination at bottom
- **Row Click**: Navigate to `/briefs/:id`
- **Bulk Actions**: Checkbox per row, select multiple for batch stage change or tag assignment

### Map View
- **Geographic Visualization**: OpenStreetMap (Leaflet) or Mapbox
- **Markers**: Airport locations, colored by tier (T1 red, T2 amber, T3 blue)
- **Marker Popup**: Airport code, count of opportunities, total value, link to "View in List"
- **Zoom/Pan**: Standard map controls
- **Region Toggle**: Sidebar filter for region (LATAM, North America, Europe, etc.)

### Filter Sidebar (All Views)
- **Collapsible**: Toggle open/closed on mobile
- **Filter Groups**:
  - **Airport**: Dropdown or typeahead, multi-select (e.g., "MIA, GIG, AEP")
  - **Tier**: Checkboxes (T1, T2, T3) or single-select dropdown
  - **Stage**: Checkboxes (all 7 stages) or dropdown range (e.g., "Stages 3-5")
  - **BIM Score Range**: Slider (0-10), default all
  - **Deadline Range**: Date picker (from/to), or presets ("This Week", "This Month", "Overdue")
  - **Region**: Dropdown (LATAM, North America, Europe, Asia-Pacific, etc.)
  - **Search**: Text input for opportunity name, company, or notes (full-text search)
- **Apply Button**: "Apply Filters" (blue) or auto-apply on change
- **Clear All**: Reset all filters to defaults
- **Saved Views**: Option to save filter combinations (e.g., "Hot Deals", "At-Risk") with star icon

### Card Context Menu
- **Right-Click or Ellipsis**: Menu options:
  - Edit Opportunity
  - Change Stage (submenu)
  - Set Reminder
  - Add Tag
  - Delete (with confirmation)
  - Copy Details (airport, value, company to clipboard)

## Data Model References

- **Opportunity**: id, name, company, airport_code, value_usd, stage (1-7), tier (T1|T2|T3), bim_score (0-10), due_date, region, notes, ghl_contact_id, created_at, updated_at
- **OpportunityFile**: id, opportunity_id, file_id, file_type, created_at
- **Pipeline**: Computed aggregation of Opportunities by stage

## API Endpoints (Convex)

### Queries
- `listOpportunities(filters: {airport?, tier?, stage?, bim_score_min?, bim_score_max?, deadline_from?, deadline_to?, region?, search?})` → [Opportunity]
- `getOpportunitiesByStage(stage: 1-7)` → [Opportunity]
- `getOpportunitiesByRegion(region: string)` → [Opportunity]
- `searchOpportunities(query: string)` → [Opportunity]
- `getOpportunitiesForMap()` → [{airport_code, latitude, longitude, count, total_value, tier}]

### Mutations
- `updateOpportunityStage(id: string, new_stage: 1-7)` → Opportunity (triggers GHL sync)
- `updateOpportunity(id: string, updates: {name?, value_usd?, tier?, bim_score?, due_date?, region?, notes?})` → Opportunity
- `createOpportunity(data: {...})` → Opportunity (triggers GHL sync)
- `deleteOpportunity(id: string)` → void (with GHL sync)
- `syncWithGHL(opportunity_id?: string)` → {synced_count, errors?}

## Acceptance Criteria

- [ ] Kanban view: 7 columns render correctly, cards display all required fields (airport, value, tier, BIM score, due date)
- [ ] Drag-drop: card move updates Opportunity stage in Convex, GHL sync occurs within 30s
- [ ] List view: table renders with 15 rows per page, column headers sortable (ascending/descending toggle), pagination functional
- [ ] Map view: markers display on OpenStreetMap, colored by tier, tap/click marker shows popup with airport, count, value
- [ ] Filters: all 6 filter types (airport, tier, stage, BIM score, deadline, region) apply correctly, search returns matching opportunities
- [ ] Saved views: user can save filter combination with name, retrieve and apply saved views
- [ ] Mobile responsive: all views stack/adapt on iPhone, filter sidebar collapses, drag-drop works on touch
- [ ] GHL sync: stage change within 30s syncs to GHL, bidirectional (GHL change reflects in Convex within 1 minute)
- [ ] Performance: list with 100+ opportunities loads in <3s, filtering updates in real-time
- [ ] Accessibility: table has proper ARIA labels, color not sole indicator of tier, keyboard navigation functional

## Dependencies

- Convex collections: Opportunity, OpportunityFile
- UI libraries: shadcn Button, Card, Badge, Dropdown; Leaflet or Mapbox for Map view; recharts optional for chart overlays
- GHL Integration: bidirectional sync (read/write Contact, Deal stages)
- Search: Convex full-text search or Typesense for power search
- Drag-drop: react-beautiful-dnd or native HTML5 Drag API

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

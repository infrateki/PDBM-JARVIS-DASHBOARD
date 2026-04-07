# I3: GoHighLevel API Bidirectional Sync

## Overview
PDBM Command Central syncs bidirectionally with GoHighLevel (GHL) every 15 minutes. GHL is the source of truth for pipeline stage and probability; Convex owns custom field values and BIM scoring.

**Stack:** GHL API v2 | Convex cron jobs | Webhook fallback | Conflict resolution rules

## GHL Instance Configuration

### Connection Details
- **Instance:** app.masterleads.pro
- **Location ID:** qEBUCUfMOYfwnWI8huL6
- **API Base:** `https://api.gohighlevel.com/v2`
- **Auth:** Bearer token (API key stored in Convex env)
- **Rate Limit:** 100 req/min per location

### API Credentials
```javascript
// In Convex env (production)
GHL_API_KEY=sk_ghl_[...]
GHL_LOCATION_ID=qEBUCUfMOYfwnWI8huL6
GHL_INSTANCE_URL=https://app.masterleads.pro

// Reference in Convex:
const ghlKey = process.env.GHL_API_KEY;
```

## Pipeline Configuration

### Pipeline: "BIMSearch USA - RFPs"

#### Stage Mapping
| GHL Stage | Convex Value | Meaning | Owner |
|-----------|--------------|---------|-------|
| Prospecting | prospecting | Newly discovered opportunity | Jarvis |
| Qualified | qualified | Meets scoring threshold (≥4) | Jarvis |
| Proposal | proposal | Bid being prepared | Gonzalo/Julio |
| Negotiation | negotiation | Awarded, finalizing terms | Gonzalo |
| Won | won | Contract signed | Gonzalo |
| Lost | lost | Rejected or deadline passed | Jarvis |

**Flow Logic:**
1. **Prospecting → Qualified:** Automatic when BIM score reaches 4+ (Jarvis)
2. **Qualified → Proposal:** Manual by Gonzalo when deciding to bid
3. **Proposal → Negotiation:** Manual when bid awarded
4. **Negotiation → Won:** Manual when contract signed
5. **Any → Lost:** Manual or automatic on deadline (Jarvis)

### GHL Contact Fields
```javascript
{
  "id": "ghl_contact_id",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "customFields": [
    {
      "id": "bim_score",
      "value": "8"
    },
    {
      "id": "bim_keywords",
      "value": "MEP, structural, baggage"
    },
    {
      "id": "target_airport",
      "value": "yes"
    },
    {
      "id": "next_action",
      "value": "Schedule kickoff call"
    },
    {
      "id": "our_team",
      "value": "Gonzalo (PM), Julio (BIM)"
    },
    {
      "id": "client_notes",
      "value": "..."
    }
  ]
}
```

## Custom Fields (15+)

### Field Definitions
| Field | Type | Source | Sync Direction | Purpose |
|-------|------|--------|-----------------|---------|
| bim_score | Number | Convex | C→G | 0-10 quality score |
| bim_keywords | Text | Convex | C→G | Matched keywords for audit |
| target_airport | Enum | Convex | C→G | "yes"/"no" (scored +2) |
| existing_client | Enum | Convex | C→G | "yes"/"no" (scored +2) |
| deadline_proximity | Enum | Convex | C→G | "<7d", "7-30d", ">30d" |
| scoring_reason | Text | Convex | C→G | Why this score (audit trail) |
| next_action | Text | Both | B→B | Next step (mutable by manager) |
| our_team | Text | Convex | C→G | Assigned staff (from staff_aug_placements) |
| client_notes | LongText | Both | B→B | Internal notes (Gonzalo can edit) |
| proposal_status | Enum | Convex | C→G | "not_started", "in_progress", "submitted" |
| win_probability | Number | GHL | G→C | GHL-owned probability % |
| estimated_value | Number | Both | B→B | Project value (GHL or manual) |
| teaming_partners | Text | Convex | C→G | Firm names (from teaming_relationships) |
| decision_date | Date | GHL | G→C | Expected decision (GHL-owned) |
| data_quality | Enum | Convex | C→G | "complete", "partial", "missing" |

### Sync Direction Codes
- **C→G:** Convex writes, GHL reads (Jarvis updates only)
- **G→C:** GHL writes, Convex reads (GHL updates only)
- **B→B:** Bidirectional (last write wins, with conflict resolution)

## Sync Mechanism

### Cron Job (Every 15 Minutes)
```javascript
// In Convex/crons.ts
export const ghlSync = cronJob({
  name: "ghl-sync",
  schedule: "0 */15 * * * *", // Every 15 minutes
  execute: async (ctx) => {
    return await syncGHLOpportunities(ctx);
  },
});

async function syncGHLOpportunities(ctx) {
  // 1. Fetch all opportunities from GHL API
  // 2. Compare with Convex records
  // 3. Detect changes
  // 4. Apply conflict resolution
  // 5. Update both systems
  // 6. Log sync results
  return { synced: count, conflicts: conflicts, errors: [] };
}
```

### Full Sync Algorithm
```
1. FETCH from GHL
   - GET /contacts?pipelineId=...&limit=200
   - Loop until paginated (fetch all)
   - Extract stage, customFields, metadata

2. MATCH with Convex
   - BY ghl_id: Direct lookup in Convex opportunities
   - BY email: Secondary match if ghl_id missing
   - Create missing records in Convex

3. COMPARE fields
   - Stage changed in GHL? (Record it)
   - Custom fields changed in Convex? (Will push back)
   - Conflicts? (Apply rules below)

4. RESOLVE conflicts
   - GHL stage wins: Take stage from GHL always
   - Convex custom fields win: Ignore GHL writes to custom fields
   - last_modified field determines bidirectional fields

5. PUSH to GHL
   - Update custom fields if Convex owns them
   - Batch mutations: max 25 per request
   - Handle errors, retry 3x with exponential backoff

6. PUSH to Convex
   - Update stage, probability, decision_date
   - Create activity_log entry for each change
   - Trigger any downstream workflows

7. LOG results
   - portal_scans table: sync metadata
   - activity_log: individual changes
   - errors: separate error log for debugging
```

### Conflict Resolution Rules

**Rule 1: Stage is Always from GHL**
```
IF ghl.stage != convex.stage:
  UPDATE convex.stage = ghl.stage
  LOG "Stage sync from GHL"
```

**Rule 2: Custom Fields Owned by Convex (Jarvis)**
```
IF ghl.customField[X] changed:
  IF customField[X] in ["bim_score", "bim_keywords", ...]:
    IGNORE ghl change, keep Convex value
    PUSH Convex value back to GHL
  ELSE IF customField[X] in ["next_action", "client_notes", ...]:
    COMPARE timestamps
    last_write_wins(ghl.updatedAt vs convex.updatedAt)
```

**Rule 3: Bidirectional Fields Use Timestamp**
```
FOR field in ["next_action", "client_notes", "estimated_value"]:
  IF convex.updated_at > ghl.updatedAt:
    PUSH convex value to GHL
  ELSE:
    PULL ghl value to Convex
```

**Rule 4: Missing Records**
```
IF opportunity.ghl_id not found in Convex:
  CREATE new record in Convex with stage from GHL
  SET source = "ghl"
ELSE IF opportunity.id in Convex has no ghl_id:
  LINK via email match (if confident)
  ELSE: Keep separate (manual review needed)
```

## Webhook Fallback (Future)

Currently sync is cron-based (15 min lag max). Webhooks can be added for real-time updates:

```javascript
// POST /api/webhooks/ghl-contact-update (not implemented yet)
app.post('/api/webhooks/ghl-contact-update', async (req) => {
  const event = req.body;
  if (event.eventType === 'contact.updated') {
    // Sync immediately instead of waiting for cron
    await syncSingleGHLContact(event.contactId);
  }
  return { received: true };
});
```

**To enable:**
1. Register webhook in GHL dashboard: Settings > Webhooks
2. URL: `https://pdbm.infratek.ai/api/webhooks/ghl-contact-update`
3. Events: contact.updated, contact.created
4. Verify signature in handler

## Handling Errors

### Network Errors
```javascript
// Retry strategy: exponential backoff
const maxRetries = 3;
for (let attempt = 0; attempt < maxRetries; attempt++) {
  try {
    return await fetchGHL(...);
  } catch (error) {
    if (attempt < maxRetries - 1) {
      const backoff = 1000 * Math.pow(2, attempt);
      await new Promise(r => setTimeout(r, backoff));
    }
  }
}
throw new Error("GHL API unreachable after 3 attempts");
```

### Rate Limiting
```javascript
// If 429 (too many requests):
// - Back off to 30-min sync (instead of 15)
// - Log alert to dashboard
// - Resume 15-min after 1 hour
```

### API Changes
```javascript
// If 404 on field (field was deleted in GHL):
// - Log warning
// - Continue with other fields
// - Alert admin
```

## Testing Sync

### Local Testing
```bash
# In Convex functions
npx convex dev

# In browser console (with test Clerk token):
const result = await api.ghlSync.call();
console.log(result);
```

### Staging Test
```bash
# Create 2 test opportunities: one in GHL, one in Convex
# Run sync manually
# Verify both systems match
# Modify one field in Convex, verify push to GHL
# Modify stage in GHL, verify pull to Convex
```

### Manual Sync Trigger
```typescript
// Admin-only endpoint for emergency re-sync
export const manualSyncGHL = mutation({
  handler: async (ctx, args) => {
    const admin = await verifyAdmin(ctx);
    if (!admin) throw new Error("Admin only");
    return await syncGHLOpportunities(ctx);
  }
});
```

## Monitoring & Alerts

### Metrics to Track
- **Sync success rate:** Target 99.5%
- **Sync duration:** Target <2 min per cycle
- **Conflict count:** Alert if >5 per cycle
- **API errors:** Track by type (rate limit, auth, not found)
- **Data staleness:** Alert if sync down >30 min

### Alert Channels
- **In-app:** Sync status widget on dashboard
- **Telegram:** Sync failures go to @jarvis_alerts
- **Email:** Weekly sync summary (Jorge)

### Dashboard View (Admin)
```
Last Sync: 2026-04-07 14:15:00 UTC ✓
Opportunities Synced: 14
Conflicts Detected: 1 (client_notes timestamp)
API Calls: 3/100
Next Sync: 14:30
Errors: None
```

## Deactivating Sync (Emergency)

If sync is corrupting data:
```javascript
// Option 1: Disable via environment variable
GHL_SYNC_ENABLED=false

// Option 2: Pause cron job in Convex dashboard
// Then manually verify and fix, resume when safe
```

## Data Consistency Guarantees

- **Strong consistency for stage:** GHL always wins (no race conditions possible)
- **Eventual consistency for custom fields:** Convex push at most 15 min delayed
- **Conflict detection:** All conflicts logged for manual review
- **Audit trail:** All changes traceable in activity_log

## Future Enhancements

- Webhook real-time sync (remove 15-min lag)
- Bulk import from GHL (onboarding)
- Custom field templates (easier setup)
- Sync performance dashboard (query latency tracking)

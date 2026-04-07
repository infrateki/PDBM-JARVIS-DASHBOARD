# Data Strategy: Storage, Retention, Backup & Quality

## Overview
PDBM Command Central uses a hybrid storage strategy: Convex as the primary operational database with eventual archival to Supabase for long-term storage and compliance. Data retention is 12 months active, then archival, with daily backups across both systems.

**Stack:** Convex (primary) | Supabase (archive/overflow) | Daily snapshots | Point-in-time recovery

## Storage Architecture

### Primary: Convex
**Purpose:** Real-time operations, fast queries, agentic mutations
**Data Stored:**
- Current opportunities (all stages)
- Active contacts
- Current documents (briefs, proposals)
- Activity logs (24 months)
- Open threads and messages
- Weekly digests
- Escalations
- Portal scans (12 months)

**Retention:** Indefinite (hot storage)
**Access Latency:** <100ms (realtime subscriptions)
**Capacity:** ~10GB (fits comfortably)

**Advantages:**
- Native TypeScript/React integration
- Realtime subscriptions (live dashboard)
- Automatic conflict resolution (multiplayer-ready)
- Built-in backups (Convex handles)
- No schema migrations needed during dev

### Overflow/Archive: Supabase
**Purpose:** Compliance, archival, long-term analysis
**Data Stored:**
- Opportunities >12 months old
- Archived documents
- Historical portal scans (>12 months)
- Compliance audit trail (36 months)

**Retention:** Per compliance rules (see below)
**Access Latency:** 500ms-2s (async queries)
**Capacity:** Unlimited

**Advantages:**
- PostgreSQL (SQL analysis)
- Cheaper long-term storage
- Direct SQL queries for reporting
- Separate from operational DB (no perf impact)

## Data Retention Policy

### By Table & Retention Period

| Table | Hot (Convex) | Archive (Supabase) | Destruction |
|-------|--------------|-------------------|------------|
| opportunities | Forever | >12 mo | Never (historical value) |
| contacts | Forever | >12 mo | Never (relationship data) |
| documents | Forever (current) | Archived docs >12 mo | 24 mo (compliance) |
| activity_log | 24 months | Keep all | 36 mo |
| open_threads | Forever (active) | Closed >12 mo | 24 mo |
| jarvis_messages | Forever (active) | Archived threads >12 mo | 24 mo |
| weekly_digests | 12 months | Older digests | 24 mo |
| portal_scans | 12 months | Older scans | 12 mo |
| competitive_intel | Forever | N/A | Never (strategic value) |
| escalation_audit_log | Forever | N/A | 36 mo (legal requirement) |
| scorecard_items | Forever (with opp) | N/A | Per opp |
| teaming_relationships | Forever | N/A | Never (relationship data) |
| staff_aug_placements | Forever | Inactive >2 yo | Never (historical) |

### Archival Process (Monthly)

**First of each month at 2 AM UTC:**

```sql
-- Convex mutation: archiveOlderThan12Months()
WHERE created_at < (NOW - 12 MONTHS)
  AND status IN ('completed', 'archived', 'lost')
  AND table NOT IN ['competitive_intel', 'escalation_audit_log']

EXPORT TO Supabase
DELETE FROM Convex
LOG entry in activity_log: archival completed
```

### Destruction Process (As Needed)

When retention period expires:
1. Query Supabase for records beyond retention date
2. Generate destruction report (what will be deleted)
3. Jorge approves in PDBM Command Central
4. Delete from Supabase
5. Log in compliance audit trail

No automatic deletion; always manual approval.

## Backup Strategy

### Convex Backups
**Frequency:** Automatic daily snapshots
**Retention:** 30 days (Convex handles)
**Recovery Time:** <1 minute (instant restore)

**How to Recover:**
1. Go to Convex dashboard → Settings → Backups
2. Select snapshot date
3. Click "Restore"
4. Convex rewinds DB to that point
5. Check Vercel logs for any missed updates post-restore

### Supabase Daily Backup
**Frequency:** Nightly at 11 PM UTC
**Retention:** 7 days (Supabase Standard plan)
**Recovery Time:** 5-10 minutes (restore from backup, run migrations)

**How to Recover:**
1. Go to Supabase dashboard → Database → Backups
2. Select backup date
3. Request restore (Supabase support)
4. Wait for confirmation email
5. Database restored to separate schema (`backup_YYYY_MM_DD`)
6. Test, then swap if OK

### Manual Snapshot (Before Major Changes)
Before Convex schema migrations or bulk data operations:
```bash
# Export Convex to JSON
npx convex export --prod > backup_2026-04-07.json

# Export Supabase to SQL dump
pg_dump postgres://user:pass@db.supabase.co:5432/postgres > backup_2026-04-07.sql

# Store in S3 (encrypted)
aws s3 cp backup_2026-04-07.json s3://pdbm-backups/convex/ --sse AES256
aws s3 cp backup_2026-04-07.sql s3://pdbm-backups/supabase/ --sse AES256
```

## Data Quality Rules

### Validation on Write

**Opportunities Table:**
```javascript
// Before inserting/updating
if (!title || title.trim() === "") throw Error("Title required");
if (!deadline || deadline < Date.now()) throw Error("Deadline must be future date");
if (bim_score < 0 || bim_score > 10) throw Error("Score must be 0-10");
if (source && !['sam.gov', 'ghl', ...].includes(source)) throw Error("Invalid source");
if (airport && !validAirports.includes(airport)) throw Error("Invalid airport code");
```

**Contacts Table:**
```javascript
if (!name || name.trim() === "") throw Error("Name required");
if (email && !isValidEmail(email)) throw Error("Invalid email");
if (phone && !isValidPhone(phone)) throw Error("Invalid phone");
// Deduplicate by email (case-insensitive)
const existing = await db.query("SELECT id FROM contacts WHERE LOWER(email) = ?", [email.toLowerCase()]);
if (existing.length > 0) throw Error("Contact already exists");
```

**Documents Table:**
```javascript
if (!title || !opportunity_id) throw Error("Title and opportunity required");
if (!['rfp', 'proposal', 'brief', ...].includes(type)) throw Error("Invalid document type");
if (size_bytes > 100 * 1024 * 1024) throw Error("File >100MB not allowed");
```

### Data Quality Metrics (Dashboard)

Jorge can view:
- **Completeness:** % of required fields filled per table
- **Timeliness:** Avg days between opportunity creation and first action
- **Accuracy:** % of opportunities with valid airports + scores
- **Consistency:** Duplicate contact names flagged
- **Staleness:** Opportunities not updated in >30 days

**Target Standards:**
- Completeness: >95%
- Timeliness: <3 days from creation
- Accuracy: >98%
- Consistency: <0.1% duplicates
- Staleness: <5% stale opportunities

### Automated Cleansing

**Weekly Task (Monday 5 AM UTC):**
```javascript
export const cleanseData = cronJob({
  schedule: "0 5 * * 1", // Monday 5 AM
  execute: async (ctx) => {
    // 1. Find duplicate contacts (same email, different name)
    // 2. Flag for manual review (don't auto-delete)
    // 3. Find opportunities with missing airports
    // 4. Flag for manual classification
    // 5. Find documents without opportunities (orphans)
    // 6. Flag for deletion approval
    // 7. Generate report for Jorge
    return { duplicates: X, orphans: Y, issues: Z };
  }
});
```

## Data Classification

### Sensitivity Levels

**Public (no restrictions):**
- Opportunity titles, deadlines, values
- General competitive intel
- Published airport lists

**Internal (PDBM only):**
- Proposal status, bid amounts
- Teaming partners, internal notes
- Win/loss analysis

**Confidential (restricted access):**
- Contact personal info (phone, email)
- Financial data (billing rates, costs)
- Client-sensitive decision notes

**Compliance (audit-only):**
- Activity logs (immutable)
- Escalation records (legal hold)
- Data deletion/archival records

### Access Control by Role
- **Admin (Jorge):** All data
- **Manager (Gonzalo):** Public + Internal + Contacts (no sensitive financial)
- **Engineer (Julio):** Public + CDE documents + assigned project docs
- **Jarvis:** All tables (system access, no UI)

## Migration & Bulk Operations

### Safe Bulk Update Pattern

```javascript
// 1. Test in dev environment
npx convex dev
// Run mutation, validate results

// 2. Create manual backup
const backup = await ctx.db.query("SELECT * FROM opportunities");
await saveBackup("backup_pre-bulk-update.json", backup);

// 3. Run mutation in Vercel preview
// Deploy to preview, test thoroughly

// 4. Run in production (with rollback plan)
export const bulkUpdateScores = mutation({
  handler: async (ctx, args) => {
    const opportunities = await ctx.db.query("SELECT * FROM opportunities");
    let count = 0;
    for (const opp of opportunities) {
      const newScore = await recalculateScore(opp);
      await ctx.db.patch(opp._id, { bim_score: newScore });
      count++;
    }
    // Log the operation
    await ctx.db.insert("activity_log", {
      actor_id: "system",
      action: "bulk_score_recalculation",
      record_id: "all",
      timestamp: new Date(),
      details: { count, timestamp: new Date().toISOString() }
    });
    return { updated: count };
  }
});
```

### Before/After Verification
Always run spot checks post-bulk operation:
```bash
# Select 10 random records before bulk op
SELECT * FROM opportunities ORDER BY RANDOM() LIMIT 10;
# Save as reference

# After bulk op, re-check
SELECT * FROM opportunities ORDER BY RANDOM() LIMIT 10;
# Verify changes are correct
```

## Data Export & Reporting

### Periodic Exports (For Analysis)

**Monthly Opportunity Export (Jorge):**
```bash
npx convex export --prod | jq '.opportunities' > opportunities_2026-04.json
# Manually review for trends, quarterly planning
```

**Quarterly Competitive Analysis:**
```sql
-- Run in Supabase (historical data)
SELECT
  competitor,
  COUNT(*) as lost_bids,
  AVG(estimated_value) as avg_deal_size,
  airports
FROM competitive_intel
WHERE YEAR(discovered_at) = 2026
GROUP BY competitor;
```

## Data Privacy & Compliance

### GDPR Compliance
- Contact data (email, phone) stored only with consent
- Deletion requests: Remove from contacts table, archive in Supabase 7 days
- Data processing agreement in place with Convex + Supabase

### Audit Trail
Every data change logged in `activity_log`:
- Who made it (actor_id)
- When (timestamp)
- What changed (old_value, new_value)
- Why (if provided in details)

Jorge can export activity log for compliance audits.

## Disaster Recovery

### Scenarios & Recovery Time

| Scenario | Detection | Recovery Time | Procedure |
|----------|-----------|---------------|-----------|
| Accidental delete of opportunity | Immediate (user reports) | <1 min | Convex restore to previous snapshot |
| Corrupted data in Convex | Daily cleansing task | <1 hour | Rollback schema, reload from Supabase |
| Supabase outage | Monitoring alert | N/A (not operational) | Not critical; only affects archive |
| Network partition | Convex realtime fails | 5-10 min | Wait for network, Convex auto-syncs |
| Both DBs down | Complete outage | 30+ min | Restore from S3 backup, run migrations |

**Recovery Priority:**
1. Restore Convex from snapshot (production data)
2. Validate: Data integrity check
3. Notify Jorge: "System recovered, check for data loss"
4. Post-mortem: What failed, how to prevent

## Cost Optimization

**Convex:** $25/month fixed (covers 5GB storage)
**Supabase:** $25/month + $0.25 per GB over 500MB
- Expected: 15GB over 2 years → ~$4/month storage

**Annual Cost Estimate:** ~$600/year

To optimize:
- Archive aggressively (>12 mo to Supabase)
- Delete orphaned documents quarterly
- Compress old portal scans (keep summary only)

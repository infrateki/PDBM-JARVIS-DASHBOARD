# Rollback Procedures: Safe Reversal of Changes

## Overview
When a deployment introduces bugs or data corruption, rollback procedures allow fast reversion to a known-good state. This document covers rollback for Vercel deployments, Convex schema changes, and data corruption scenarios.

**Principle:** Rollback should take <15 minutes and restore full functionality.

## Vercel Rollback (Frontend/API)

### Scenario: Bad code deployed to production

**When to Rollback:**
- Critical bugs preventing users from accessing app
- Data loss or corruption from code logic
- Failed CI checks that somehow got deployed
- Performance regression (page load >5s)

**Rollback Steps:**

**Option 1: Instant Rollback via Dashboard (Recommended)**

1. Go to Vercel dashboard: https://vercel.com/infratek/pdbm-command-central
2. Click "Deployments" tab
3. Find the last **successful** deployment (green checkmark, before current)
4. Click on it → "Redeploy"
5. Confirm: "Redeploy previous deployment"
6. Wait 1-2 minutes for deploy to complete
7. Verify: Load https://pdbm.infratek.ai, test dashboard

**Time:** <2 minutes

**Option 2: Git Rollback (If need more control)**

```bash
# 1. Find last good commit
git log --oneline | head -20
# Example output:
# 3a4f5c6 fix: update GHL sync conflict resolution
# 2b8e9d1 feat: add email notifications ← This broke things
# 1c7a6b2 chore: update dependencies ← Rollback to here

# 2. Revert the bad commit
git revert 2b8e9d1
# Creates new commit that undoes 2b8e9d1

# 3. Push to main (triggers deploy)
git push origin main

# 4. Wait for GitHub Actions → Vercel deploy
# Monitor: https://vercel.com/infratek/pdbm-command-central/deployments
```

**Time:** 5-10 minutes (includes deploy)

### Testing After Rollback

- [ ] Dashboard loads (no 500 errors)
- [ ] Can view opportunities (test API works)
- [ ] Can add note to opportunity (test mutations)
- [ ] Check Convex connection (data flowing)
- [ ] Spot-check 3 opportunities for data integrity
- [ ] Monitor Telegram for new errors

### Post-Rollback Actions

1. **Root cause analysis:** Why did bad code get deployed?
   - Was test insufficient?
   - Did CI catch it but merge anyway?
   - Was the logic edge case?

2. **Create GitHub issue:** "Rollback from bad deploy [hash]"
   - Link to the rollback
   - Describe what was wrong
   - Assign fix to Julio

3. **Fix and redeploy:**
   ```bash
   # On feature branch
   git checkout -b fix/issue-description
   # Make fix...
   git push origin fix/issue-description
   # Create PR, wait for all checks to pass
   # Merge to main (triggers full deploy)
   ```

## Convex Schema Rollback

### Scenario: Schema migration introduced bugs or data loss

**When to Rollback:**
- New schema caused query errors (fields missing)
- Mutation logic broke
- Can't create/update records
- Data corruption from schema mismatch

**Rollback Steps:**

**Option 1: Via Convex Dashboard**

1. Go to Convex dashboard: https://dashboard.convex.dev
2. Select "pdbm-prod" project
3. Click "Settings" → "Deployments"
4. Find last successful schema deploy
5. Click "Rollback to this version"
6. Confirm: "Rollback schema"
7. Wait 1-2 minutes for Convex to rewind schema
8. Verify: Dashboard loads, queries work

**Time:** <2 minutes

**Option 2: Via Git + Convex CLI**

```bash
# 1. Revert schema changes in git
git revert [schema-commit-hash]

# 2. Deploy previous schema to Convex
npx convex deploy --prod

# 3. Convex processes migration (can take 1-5 min)
# Monitor: Convex dashboard → Deployments
```

**Time:** 5-10 minutes

### Data Integrity Check After Schema Rollback

```javascript
// Post-rollback validation script
async function validateAfterRollback(ctx) {
  // Check 1: Can query opportunities
  const opps = await ctx.db.query("opportunities").take(10);
  if (opps.length === 0) throw new Error("Opportunities query returned empty");

  // Check 2: Can query contacts
  const contacts = await ctx.db.query("contacts").take(10);
  if (contacts.length === 0) throw new Error("Contacts query returned empty");

  // Check 3: Sample record structure
  for (const opp of opps) {
    if (!opp.title || !opp.deadline) {
      throw new Error(`Opportunity missing fields: ${opp._id}`);
    }
  }

  // Check 4: Count should match pre-rollback
  const counts = {
    opportunities: await ctx.db.query("opportunities").count(),
    contacts: await ctx.db.query("contacts").count(),
    // Compare to pre-rollback counts
  };

  console.log("✓ Schema rollback validated successfully");
  return counts;
}
```

### Post-Rollback Actions

1. **Notify Julio:** "Schema rolled back due to [issue]"
2. **Pause broken migrations:** Comment out problematic schema change
3. **Test in dev:**
   ```bash
   npx convex dev
   # Test migrations locally before re-deploying to prod
   ```
4. **Fix and redeploy** once tested

## Data Rollback (Point-in-Time Recovery)

### Scenario: Data corrupted, need to restore to earlier state

**When to Rollback:**
- Bulk operation (import, update, delete) corrupted data
- Accidental deletion of key records
- Sync conflict caused data inconsistency
- Malicious or erroneous mutation

**Rollback Options:**

**Option 1: Convex Snapshot Restore (Fastest)**

1. Convex dashboard → Settings → Backups
2. Find snapshot from before corruption (usually <24 hours old)
3. Select snapshot → "Restore"
4. Confirm: "Restore to [date/time]"
5. Wait 2-5 minutes for restore to complete
6. Verify: Spot-check data, confirm records are back

**Time:** 5-10 minutes

**Downtime:** ~1-2 minutes (Convex redirects during restore)

**Limitation:** Only available for last 30 days

**Option 2: Supabase Backup Restore (Longer but more control)**

1. For older data (>30 days), use Supabase archive
2. Supabase dashboard → Database → Backups
3. Find backup from before corruption
4. Request restore (Supabase support, can take hours)
5. Data restored to separate schema `backup_YYYY_MM_DD`
6. Verify, then decide:
   - Option A: Copy good records back to main
   - Option B: Swap schemas
   - Option C: Manual merge

**Time:** 30 min (setup) + 2-4 hours (Supabase restores) + 30 min (verification)

### Spot-Check Validation After Data Rollback

```javascript
// Verify key records are restored
async function validateDataRollback(ctx) {
  // Check 1: Opportunity count
  const oppCount = await ctx.db.query("opportunities").count();
  console.log(`Opportunities: ${oppCount}`);
  if (oppCount < 100) throw new Error("Opportunity count too low");

  // Check 2: Contact count
  const contactCount = await ctx.db.query("contacts").count();
  console.log(`Contacts: ${contactCount}`);
  if (contactCount < 30) throw new Error("Contact count too low");

  // Check 3: Sample data integrity
  const recentOpps = await ctx.db
    .query("opportunities")
    .filter(q => q.gt(q.field("created_at"), new Date("2026-03-01")))
    .take(5);

  for (const opp of recentOpps) {
    if (
      !opp.title ||
      !opp.deadline ||
      opp.bim_score === undefined
    ) {
      throw new Error(`Data corruption detected in ${opp._id}`);
    }
  }

  // Check 4: Activity log intact
  const recentActivity = await ctx.db
    .query("activity_log")
    .filter(q => q.gt(q.field("timestamp"), new Date("2026-03-01")))
    .take(10);

  if (recentActivity.length === 0) {
    throw new Error("Activity log not restored");
  }

  console.log("✓ Data rollback validated");
  return true;
}
```

## Decision Matrix: When to Rollback vs. Hotfix

| Scenario | Scope | Severity | Decision | Rationale |
|----------|-------|----------|----------|-----------|
| Typo in UI | Small | Low | Hotfix | Fast forward, no risk |
| Type error breaks queries | Medium | High | Rollback | Unknown impact, safer to revert |
| Data loss from logic bug | Large | Critical | Rollback + restore | Need point-in-time recovery |
| Performance regression | Medium | Medium | Either | Rollback faster, fix forward if >20 min |
| API dependency changed | Medium | High | Rollback | Unknown scope, revert + research |
| GHL sync breaks | Large | Critical | Rollback | Multiple systems affected, revert to known state |

## Rollback Communication

### To Users (if noticeable downtime)

```
🔄 We're rolling back a deployment to fix a bug.

Expected downtime: 5 minutes
Started: 10:15 AM ET
Status: Rolling back...

We'll notify you when we're back up.

Questions? Email support@pdbm.com
```

### To Team (internal)

```
🔴 ROLLBACK IN PROGRESS

What: Reverted commit 2b8e9d1 (bad GHL sync logic)
Why: Contacts weren't syncing properly
Time: Started 10:15 AM ET
ETA: 10:25 AM ET (restore complete)

Updates in #incidents
```

### Post-Rollback Notification

```
✅ ROLLBACK COMPLETE

We've reverted to the previous version (commit 3a4f5c6).
System is back to normal.

What went wrong: [Brief explanation]
Postmortem: [Link to GitHub issue]

Thanks for your patience!
```

## Preventing Need for Rollback

### Code Review Checklist
- [ ] All tests pass (lint, typecheck, unit tests)
- [ ] No console.log or debug code
- [ ] Database queries have indexes
- [ ] Mutations include error handling
- [ ] No breaking changes to API contracts

### Pre-Deployment Testing
```bash
# Local
npm run typecheck
npm run test
npm run lint

# Staging
vercel deploy --prebuilt  # Preview URL created
# Test 10 key workflows

# Final check
git diff [base]..HEAD | wc -l  # How much code changed?
```

### Monitoring Post-Deploy
- Monitor error rate for 5 minutes after deploy
- Watch Telegram alerts
- Load dashboard manually and test 3 operations
- If anything weird: ROLLBACK immediately

## Rollback Playbook Summary

| Component | Rollback Method | Time | Downtime |
|-----------|-----------------|------|----------|
| Vercel (frontend) | Dashboard redeploy | 2 min | 1 min |
| Convex (schema) | Dashboard rollback | 2 min | 1 min |
| Convex (data) | Snapshot restore | 5 min | 1-2 min |
| Supabase (archive) | Backup restore | 4+ hours | 0 (separate DB) |

**In emergency:**
1. Rollback Vercel (fastest)
2. Rollback Convex (if schema issue)
3. Restore Convex snapshot (if data issue)
4. Contact Supabase (if older data needed)

**Post-rollback:**
1. Verify system functional
2. Create GitHub issue with root cause
3. Notify team + users
4. Schedule fix-forward work
5. Conduct post-mortem (24-48 hours)

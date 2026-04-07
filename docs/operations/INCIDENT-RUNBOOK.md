# Incident Runbook: Detection, Triage, Resolution

## Overview
When something breaks, follow this runbook. Each scenario has detection method, triage steps, immediate fix, and post-mortem checklist. All incidents logged in activity_log + GitHub Issues.

**Alert Channels:** In-app dashboard + Telegram @jarvis_alerts
**On-Call:** Julio (technical), Jorge (decisions), Gonzalo (business impact)

---

## Scenario 1: Convex Database is Down

### Detection
- Vercel logs: "Failed to connect to Convex"
- Dashboard: Spinning loader, never loads data
- Telegram alert: "Convex unavailable"
- Convex status page: Shows degraded service or outage

### Triage (5 min)
```
STEP 1: Verify Convex is really down
  - Check Convex status page: https://status.convex.dev
  - Try simple query in Convex dashboard (login → Settings)
  - If Convex dashboard doesn't load → Convex is down
  - If dashboard loads but shows error → Check quota (see "Quota Exceeded" section)

STEP 2: Impact assessment
  - Can users still view cached data? (Browser cache may help)
  - Are GHL sync crons running? (Probably queued, will retry)
  - Any critical operations in progress? (Check activity_log)

STEP 3: Notify
  - Post in Slack: "Convex outage detected, investigating"
  - Telegram to Jorge: "Convex down, users can't access Command Central"
```

### Immediate Action (5 min)
```
STEP 1: Check quota
  - Convex dashboard → Settings → Billing
  - If quota exceeded: See "Quota Exceeded" scenario below

STEP 2: If Convex truly down (not our fault)
  - Wait for Convex to recover (target: <30 min)
  - Users cannot access application
  - GHL sync will automatically retry
  - Tell users: "Convex (our backend) is experiencing an outage"

STEP 3: Workaround (if urgent)
  - Redirect users to Supabase backup (read-only)
  - Export recent opportunities from Convex backup (if restored)
  - Provide manual workaround: "Check GHL directly"
```

### Post-Mortem (After recovery)
- [ ] Verify Convex recovered
- [ ] Check Vercel logs for errors during outage
- [ ] Verify GHL sync completed successfully
- [ ] Spot-check 10 opportunities for data integrity
- [ ] Send incident report to Jorge
- [ ] Update incident log in GitHub

**Recovery Time SLA:** 30 min (Convex responsibility)

---

## Scenario 2: Vercel Deploy Failed

### Detection
- GitHub Actions: Red X on PR or main commit
- Telegram: "Vercel deploy failed"
- Vercel dashboard: Shows build error or deploy error
- Users: If production, site might be down or old version deployed

### Triage (5 min)
```
STEP 1: Check what failed
  - GitHub Actions: Click workflow → View logs
  - Look for error in: Lint, TypeScript, Tests, or Vercel deploy

STEP 2: Identify phase
  - Lint failure? → Code formatting/ESLint issue (low severity)
  - TypeScript error? → Type issue (high severity)
  - Test failure? → Logic bug (high severity, don't deploy)
  - Vercel deploy error? → Build or environment issue (medium severity)

STEP 3: If production is affected
  - Check current live deployment on pdbm.infratek.ai
  - Try loading dashboard: Works? → Old version still serving
  - Try loading dashboard: Broken? → Rollback immediately
```

### Immediate Action
```
STEP 1: If PR (not main)
  - Developer: Fix error locally
  - Re-push: Triggers new GitHub Actions run
  - Wait for green ✓

STEP 2: If main branch (production is affected)
  Option A: Fix forward (if quick fix, <5 min)
    - Fix issue locally
    - Commit & push to main
    - Wait for deploy to complete

  Option B: Rollback (if complex issue)
    - Go to Vercel dashboard → pdbm-command-central
    - Find last successful deployment (green checkmark)
    - Click "Redeploy"
    - Wait 2-3 minutes
    - Verify site works: https://pdbm.infratek.ai
    - Then: Fix issue, re-deploy properly

STEP 3: Notify
  - If rollback: "We rolled back to a previous version"
  - If fix-forward: "Deploy fixed and re-running now"
```

### Post-Mortem
- [ ] Verify deployment succeeded and site loads
- [ ] Check Convex data: Any mutations lost during outage?
- [ ] Run smoke tests (load dashboard, check data)
- [ ] Document root cause in GitHub issue
- [ ] Update CI/CD configuration if process failed

**Recovery Time SLA:** 10 min (rollback) or 20 min (fix-forward)

---

## Scenario 3: GHL Sync Breaks

### Detection
- Dashboard shows: "GHL sync failed" (in-app alert)
- Telegram: "GHL sync error"
- Vercel logs: "GHL API returned 401 Unauthorized"
- No new opportunities created in 2+ sync cycles (15+ min)
- Manual check: GHL has new opportunities, but not in Convex

### Triage (10 min)
```
STEP 1: Identify root cause
  - 401 Unauthorized → API key expired/invalid
  - 429 Too Many Requests → Rate limited
  - 500 Server Error → GHL outage
  - Network timeout → Network issue or slow GHL API
  - Schema mismatch → Custom field deleted in GHL

STEP 2: Check error logs
  - Vercel logs: Dashboard → Logs
  - Convex logs: Search for "ghl-sync" errors
  - Look for specific error message

STEP 3: Manual verification
  - Try login to GHL (app.masterleads.pro)
  - Try fetching contacts via GHL API manually
  - Check if credentials are correct
```

### Immediate Action
```
STEP 1: If API key error (401)
  - Go to GHL dashboard → Settings → API Keys
  - Check if key is still valid (not revoked)
  - If revoked: Generate new key
  - Update CONVEX_ENV variable: GHL_API_KEY
  - Redeploy: vercel deploy --prod
  - Test: Manual sync trigger

STEP 2: If rate limited (429)
  - Back off sync frequency from 15-min to 30-min temporarily
  - Update Convex cron schedule
  - After 1 hour: Resume 15-min syncs

STEP 3: If GHL outage (500 error)
  - Check GHL status page
  - Wait for recovery (usually <30 min)
  - Sync will automatically retry on next cycle

STEP 4: If network timeout
  - Check Vercel network (usually fine)
  - Check GHL API status
  - If persistent: Increase timeout from 30s to 60s in code

STEP 5: If custom field deleted
  - Check GHL dashboard: Are the fields still there?
  - If field was deleted: Update code to skip it
  - If accidentally deleted in code: Restore field definition in GHL
```

### Post-Mortem
- [ ] Verify sync is working again
- [ ] Check for data consistency (opportunities synced correctly)
- [ ] Review what opportunities were missed during outage
- [ ] Document root cause
- [ ] Update auth credentials in password manager
- [ ] Schedule API key rotation if updated

**Recovery Time SLA:** 15 min (if auth fix), 30 min (if GHL outage)

---

## Scenario 4: Portal Scraper Errors

### Detection
- Telegram: "SAM.gov scraper failed" or similar
- Vercel logs: Show scraper errors
- portal_scans table: status = 'failed'
- No new opportunities created from portal in 24+ hours

### Triage (10 min)
```
STEP 1: Which portal failed?
  - Check error message in logs
  - Portal name in error

STEP 2: Identify error type
  - Network timeout → Portal slow, will retry next cycle
  - 403 Forbidden → Need new credentials
  - Login failed → Password/credentials invalid
  - Parse error → Portal HTML changed, scraper needs update
  - API error → Portal API changed

STEP 3: Check portal directly
  - Try accessing portal manually in browser
  - Portal working normally? → Scraper issue, not portal
  - Portal down? → Wait for portal to recover
```

### Immediate Action
```
STEP 1: For network timeout or temporary errors
  - Check logs: "Will retry on next cycle"
  - No action needed, let cron retry in 24 hours

STEP 2: For auth errors (403, login failed)
  - Manually login to portal
  - Update credentials in .env (Mac Mini)
  - Restart scraper: launchctl restart com.jarvis.scrapers
  - Monitor: Check logs for success

STEP 3: For parse errors (portal HTML changed)
  - Manual scrape: Review portal page structure
  - Update parsing logic in scraper code
  - Test in dev: npm run scraper:test-single [portal]
  - Deploy: Commit, push, verify in production logs

STEP 4: If portal permanently changed API
  - May need weeks to fully update
  - In short term: Skip that portal (comment out in scraper)
  - Notify Jorge: "Portal X is down, workaround initiated"
```

### Post-Mortem
- [ ] Verify scraper working again
- [ ] Check how many opportunities were missed
- [ ] If credentials changed: Update in password manager
- [ ] If parsing changed: Test with 10+ recent RFPs
- [ ] Document changes in CHANGELOG

**Recovery Time SLA:** 24 hours (next scrape cycle)

---

## Scenario 5: Claude API Outage

### Detection
- Telegram: "Claude API rate-limited or down"
- Vercel logs: "API request to Claude failed"
- Agentic functions (scoring, classification) not working
- Weekly digest generation hangs

### Triage (5 min)
```
STEP 1: Check Claude API status
  - Visit: https://status.anthropic.com
  - Check if there's an outage

STEP 2: If rate-limited (429)
  - Check API usage: https://console.anthropic.com
  - How much of monthly quota used?
  - Are we over budget?

STEP 3: Check our usage
  - Convex logs: Count Claude API calls in last hour
  - Are we making more calls than expected?
```

### Immediate Action
```
STEP 1: If API outage (Anthropic problem)
  - Wait for recovery
  - Disable non-critical features (weekly digest, intelligent classification)
  - Manual workarounds: Use basic scoring instead of Claude classification
  - Notify Jorge: "Claude API down, using fallback logic"

STEP 2: If rate-limited (we exceeded quota)
  - Check activity_log: What's using tokens?
  - Common causes:
    * File watcher classifying too many files
    * Scoring running on all 150 opportunities repeatedly
    * Weekly digest generating for all users

  - Immediate fix: Disable feature temporarily
    - Set CLAUDE_API_ENABLED = false in .env
    - Redeploy
    - Use fallback logic (basic scoring, no classification)

STEP 3: If quota truly exceeded
  - Contact Anthropic sales (upgrade plan)
  - Temporary: Reduce agentic feature usage
  - Long-term: Optimize Claude usage or pay for higher quota
```

### Post-Mortem
- [ ] If outage: Document duration, impact
- [ ] If quota exceeded: Review token usage, optimize
- [ ] Consider auto-scaling Claude API usage
- [ ] Set budget alerts in Anthropic dashboard

**Recovery Time SLA:** 30 min (API recovery) or immediate (if quota issue)

---

## Scenario 6: Token Budget Exceeded

### Detection
- Dashboard alert: "API token budget at 95%"
- Telegram: "Claude API budget exceeded"
- Agentic features stop working (scoring, classification)

### Triage (5 min)
```
STEP 1: Check current usage
  - Anthropic dashboard: Usage → This month
  - How many tokens used? (vs. monthly limit)
  - Projected usage if trend continues?

STEP 2: Identify top consumers
  - Convex logs: Group Claude calls by function
  - Which operations use most tokens?
  - Are we calling Claude unnecessarily?

Example:
  - Weekly digest generation: 50% of tokens
  - Opportunity scoring: 30%
  - File classification: 15%
  - Other: 5%
```

### Immediate Action
```
STEP 1: Reduce non-critical token usage
  - Disable weekly digest (suspend until month ends)
  - Reduce file classification frequency
  - Use cached scores instead of re-scoring

STEP 2: Optimize expensive operations
  - Batch scoring: Process 50 opps per call instead of 1
  - Cache classification results
  - Reduce prompt length

STEP 3: Upgrade quota
  - Contact Anthropic: Request higher budget
  - Or wait for next month (budget resets)

STEP 4: Temporary workarounds
  - Manual scoring (Gonzalo scores opportunities manually)
  - Basic classification (no Claude, use keywords only)
  - Skip weekly digest (users check dashboard instead)
```

### Post-Mortem
- [ ] Review usage: How did we exceed budget?
- [ ] Estimate sustainable monthly token usage
- [ ] Plan for next month: Upgrade quota or reduce features?
- [ ] Document token-hungry operations for optimization

**Recovery Time SLA:** 5 min (disable features) or 30 days (budget resets)

---

## General Response Protocol

### For All Incidents

**Step 1: Detect (0-5 min)**
- System sends alert
- On-call engineer reviews alert
- Confirm: Is it a real incident?

**Step 2: Notify (5 min)**
- Slack: In-app notification
- Telegram: @jarvis_alerts channel
- Severity: P0 (outage), P1 (degraded), P2 (bug)

**Step 3: Triage (5-15 min)**
- Root cause analysis
- Identify severity & impact
- Determine if rollback or fix-forward

**Step 4: Resolve (5-60 min)**
- Apply fix or rollback
- Verify resolution
- Spot-check data integrity

**Step 5: Communicate (10 min)**
- Update Slack: "Issue resolved"
- Thank team for patience
- Estimate time for full post-mortem

**Step 6: Post-Mortem (24-48 hours)**
- Document: What happened, why, how to prevent
- GitHub issue: Root cause analysis
- Update runbooks/code if needed
- Share learnings with team

### Severity Levels

| Level | Definition | SLA | Escalation |
|-------|-----------|-----|------------|
| P0 | System down, no workaround | 15 min | Jorge immediately |
| P1 | Degraded, workaround exists | 1 hour | Julio + Jorge |
| P2 | Minor bug, low impact | 24 hours | Julio |
| P3 | Cosmetic/nice-to-fix | 1 week | Backlog |

### Communication Template

```
🚨 INCIDENT ALERT

Severity: P0 / P1 / P2
Start Time: [UTC time]
Status: 🔴 Investigating / 🟡 Mitigating / 🟢 Resolved

Impact:
- Users cannot: [specific action]
- Data: [at risk / safe / restored]
- Revenue: [affected / not affected]

Root Cause: [being investigated]

ETA: [estimated time to resolution]

---
Updates will be posted in #incidents channel
```

### Incident Post-Mortem Template

```markdown
# Incident Post-Mortem: [Title]

## Timeline
- 10:00 AM: Issue detected
- 10:05 AM: Triage started
- 10:12 AM: Root cause identified
- 10:15 AM: Fix deployed
- 10:20 AM: Verified resolved

## Root Cause
[What went wrong]

## Impact
- Duration: 20 minutes
- Users affected: 3+ (list them)
- Data loss: None / [details]
- Revenue impact: $X or [estimate]

## Resolution
[What we did to fix it]

## Prevention
[How to prevent next time]
- [ ] Code change
- [ ] Monitoring improvement
- [ ] Runbook update
- [ ] Communication plan

## Assignees
- [Fix]: Julio (target: 1 week)
- [Monitoring]: Julio (target: 1 week)
- [Communication]: Jorge (target: 1 week)
```

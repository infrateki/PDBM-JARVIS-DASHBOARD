# Maintenance Calendar: 12-Month Operations Schedule

## Overview
PDBM Command Central requires regular maintenance across infrastructure, data, dependencies, and business logic. This calendar schedules tasks weekly, monthly, and quarterly to ensure system health, security, and accuracy.

**Owners:** Jorge (strategic), Julio (technical), Gonzalo (business)

## Weekly Tasks (Every Monday 9 AM ET)

### Token Review
**Owner:** Julio
**Frequency:** Weekly (every Monday)
**Duration:** 15 min
**Alert Threshold:** 70% of monthly budget used

```
ACTION:
1. Check Convex dashboard → Usage
2. Check Vercel dashboard → Analytics
3. Check Claude API usage (via Anthropic dashboard)

METRIC:
  Target: <70% monthly budget used by week 1
  Current spend: $X.XX / Month

DECISION:
  If >70% used:
    - Identify high-cost operations
    - Consider optimizing queries or rate-limiting
    - Escalate to Jorge for review

  If <70% used:
    - No action, continue normal operations
```

### Scraper Health Check
**Owner:** Julio
**Frequency:** Weekly (every Monday)
**Duration:** 15 min
**Alert Threshold:** >1 portal failing

```
ACTION:
1. Check ~/var/log/jarvis-scrape.log (last 7 days)
2. Count successes vs failures per portal
3. Check portal_scans table: Status = 'failed' count

METRICS:
  SAM.gov:     ✓ (2/7 runs successful)
  MIA:         ✓ (1/7 runs successful - weekly)
  PANYNJ:      ✓ (1/7 runs successful - weekly)
  MCO:         ✓ (1/7 runs successful - weekly)
  Bonfire:     ✓ (7/7 runs successful)
  OpenGov:     ✓ (7/7 runs successful)
  BidNet:      ✓ (7/7 runs successful)
  USACE:       ✓ (1/7 runs successful - weekly)

DECISION:
  If any portal = ✗ for >2 weeks:
    - Manual check: Login to portal, verify access still works
    - Check scraper logs for specific error
    - Update credentials if expired
    - Test in dev environment before re-deployment
    - Escalate to Jorge if critical portal down
```

## Monthly Tasks (First business day of month)

### Dependency Updates
**Owner:** Julio
**Frequency:** 1st of month, 10 AM ET
**Duration:** 1-2 hours
**Testing Required:** Full test suite

```
ACTION:
1. Check for outdated packages
   npm outdated | grep -v "^npm"

2. Update minor/patch versions (safe)
   npm update

3. Review major version updates
   - Next.js: Check release notes
   - Convex: Check breaking changes
   - TypeScript: Check compiler changes
   - Tailwind: Usually safe

4. Run tests
   npm test
   npm run typecheck

5. Deploy to staging (Vercel preview)
   git push origin feat/dependency-update

6. Test in staging: Dashboard load, queries, mutations

7. If all pass: Merge to main (triggers production deploy)

ROLLBACK:
  If anything breaks: Revert commit, previous deploy auto-restores
```

### Security Patches
**Owner:** Julio
**Frequency:** 1st of month
**Duration:** 30 min
**Priority:** CRITICAL if vulnerabilities found

```
ACTION:
1. Check for security updates
   npm audit

2. Fix automatically (when safe)
   npm audit fix

3. Manual review for breaking changes
   npm audit fix --force (if needed, rare)

4. Run tests
   npm test

5. Merge and deploy (same as dependency updates)

KNOWN VULNERABILITIES:
  Check: https://snyk.io/ dashboard
  If high/critical: Fix immediately, don't wait for monthly cycle
```

### Feature Requests Review
**Owner:** Gonzalo + Jorge
**Frequency:** 1st of month, 2 PM ET
**Duration:** 1 hour
**Input:** GitHub Issues tagged "feature-request"

```
ACTION:
1. Review all open feature requests
2. Prioritize for next 90 days:
   - P0: Blocks revenue (implement this sprint)
   - P1: Improves efficiency (implement next sprint)
   - P2: Nice-to-have (backlog)
   - P3: Defer (icebox)

3. Update GitHub labels + milestone

4. Communicate to team
   - Next sprint priorities in Slack

OUTPUT:
  Updated backlog for sprint planning
```

### Performance Review
**Owner:** Julio
**Frequency:** 1st of month
**Duration:** 30 min

```
ACTION:
1. Vercel Analytics → Performance metrics
   - Page load time (target: <2s)
   - Uptime (target: 99.9%)
   - API latency (target: <500ms)

2. Convex dashboard → Query performance
   - Slow queries (>100ms)
   - Mutation duration (target: <1s)

3. Generate report
   Metric          | Target | Actual | Status
   ─────────────────────────────────────────────
   Page load       | <2s    | 1.5s   | ✓
   Uptime          | 99.9%  | 99.95% | ✓
   API latency     | <500ms | 350ms  | ✓

DECISION:
  If any metric below target:
    - Investigate (profile code, check queries)
    - Optimize if time-sensitive
    - Schedule for next month if not urgent

  If metrics improving: No action
```

## Quarterly Tasks (Every 90 days)

### Airport List Review
**Owner:** Jorge
**Frequency:** Q1, Q2, Q3, Q4 (Apr, Jul, Oct, Jan)
**Duration:** 2 hours

```
CURRENT TARGET AIRPORTS (17 total):
  1. ATL - Hartsfield-Jackson Atlanta
  2. LAX - Los Angeles International
  3. MIA - Miami International
  4. ORD - Chicago O'Hare
  5. DFW - Dallas/Fort Worth
  6. DEN - Denver International
  7. JFK - John F. Kennedy
  8. LGA - LaGuardia
  9. EWR - Newark Liberty
  10. SEA - Seattle-Tacoma
  11. SFO - San Francisco
  12. BOS - Boston Logan
  13. IAD - Washington Dulles
  14. LIH - Lihue (Hawaii)
  15. OGG - Maui Kahului
  16. HNL - Honolulu International
  17. SJU - San Juan, Puerto Rico

ACTION:
1. Review which airports had activity this quarter
   - New opportunities
   - Active proposals
   - Won contracts

2. Any airports to deprioritize?
   - If no activity in 12 months, consider removing
   - Reallocate focus to active markets

3. Any new airports to add?
   - Market analysis: Growing BIM adoption
   - Internal capability: Do we have resources?
   - Strategic fit: Client base, teaming partners

4. Update airport list in scoring algorithm + GHL custom fields

5. Communicate to team

OUTPUT:
  - Updated target airports (if any changes)
  - Quarterly airport performance report
```

### Scoring Recalibration
**Owner:** Julio + Gonzalo
**Frequency:** Q2, Q4 (Jul, Jan)
**Duration:** 3 hours
**Triggers:** >20% of scores changed, or low win rate on HIGH scores

```
ACTION:
1. Analyze win/loss by score tier:
   Score ≥7:  Win rate %, Avg value, Sample size
   Score 4-6: Win rate %, Avg value, Sample size
   Score <4:  Win rate %, Avg value, Sample size

2. Review missed high-scoring opportunities
   - Why didn't we pursue?
   - Should score be lower?

3. Review won low-scoring opportunities
   - Why did we pursue?
   - Should score be higher?

4. Identify keyword adjustments
   - Remove/add T1, T2, or aviation keywords
   - Adjust bonus weightings

5. Test on historical data
   - Re-score 100 past opportunities
   - Compare old vs new scores
   - Validate improvement

6. Deploy updates (if significant changes)
   - Update keyword lists in code
   - Re-run scorer on all active opportunities
   - Log in activity_log

OUTPUT:
  - Quarterly scoring audit report
  - Updated scoring rules (if needed)
  - New keyword list version
```

### Competitive Intelligence Refresh
**Owner:** Gonzalo
**Frequency:** Q1, Q3 (Apr, Oct)
**Duration:** 4 hours

```
ACTION:
1. Review competitive_intel table from last 90 days
   - Identify patterns
   - Track competitor moves

2. Research target competitors
   - Siemens, Johnson Controls, Honeywell, etc.
   - Recent wins/losses (if discoverable)
   - Teaming strategies

3. Update firm profiles
   - PDBM teaming_relationships table
   - Track success rates with each partner
   - Identify new potential partners

4. Identify threats
   - Competitors winning in our target airports
   - New entrants into market
   - Pricing/capability changes

5. Generate quarterly competitive brief
   - Send to Jorge for strategic review

OUTPUT:
  - Updated competitive landscape assessment
  - Quarterly competitive brief
  - Updated teaming strategy (if needed)
```

## Semi-Annual Tasks (Every 6 months)

### Data Archival & Cleanup
**Owner:** Julio
**Frequency:** Jun 30, Dec 31
**Duration:** 3 hours

```
ACTION:
1. Archive old data (>12 months) to Supabase
   - Opportunities completed >12 mo ago
   - Closed threads >12 mo old
   - Archived documents

2. Clean up orphaned records
   - Documents without opportunities
   - Contacts without links
   - Empty threads

3. Run deduplication
   - Find duplicate contacts (same email)
   - Merge if appropriate
   - Flag ambiguous cases for manual review

4. Generate pre-archival report
   - What's being archived
   - Estimated space freed
   - Rollback procedure

5. Archive (after Jorge approval)
   - Export to Supabase
   - Verify integrity
   - Delete from Convex (if space needed)

6. Test recovery
   - Can we query archived data from Supabase?
   - Restore test: Does point-in-time recovery work?

OUTPUT:
  - Archival completed log
  - Space freed in Convex
  - Integrity verification report
```

### Security Audit
**Owner:** Jorge + Julio
**Frequency:** June, December
**Duration:** 4 hours

```
ACTION:
1. Review access logs
   - Who accessed what, when
   - Any suspicious activity?
   - Unauthorized login attempts?

2. Verify auth is working
   - MFA enabled for Jorge
   - API keys rotated recently?
   - Session timeouts in place?

3. Check data classification
   - Sensitive data properly marked
   - Access controls enforced
   - Role-based access working?

4. Review external integrations
   - GHL API key security
   - Anthropic API key not exposed
   - Convex env variables secure

5. Compliance check
   - GDPR: Contact data deletion process working?
   - Audit logs: Complete and immutable?
   - Backup: Recent, tested, recoverable?

6. Generate security report
   - Any vulnerabilities?
   - Recommendations for improvement

OUTPUT:
  - Security audit report
  - Remediation items (if any)
  - Updated security procedures (if needed)
```

## Annual Tasks (Once per year)

### Strategic Review & Roadmap
**Owner:** Jorge
**Frequency:** April (near fiscal year)
**Duration:** Full day

```
ACTION:
1. Assess system performance over past year
   - Feature adoption (who uses what)
   - Data growth (size of DB)
   - Operational efficiency (uptime, incidents)

2. Review business metrics
   - Opportunities tracked
   - Win rate by score tier
   - Revenue impact of Command Central

3. Gather feedback
   - Gonzalo: What workflows work well/poorly?
   - Julio: Technical debt, infrastructure gaps?
   - Jarvis: Agentic autonomy improvements?

4. Set priorities for next year
   - Infrastructure upgrades needed?
   - New features to build?
   - Process improvements?

5. Update roadmap
   - Q1-Q4 planned work
   - Resourcing needs
   - Success metrics

6. Communicate to team

OUTPUT:
  - Annual performance review
  - Updated 12-month roadmap
  - Fiscal year planning (if needed)
```

## Disaster Recovery Testing
**Owner:** Julio
**Frequency:** Semi-annual (Jun, Dec)
**Duration:** 2 hours

```
ACTION:
1. Simulate Convex outage
   - Run query against backup snapshot
   - Measure recovery time
   - Verify data integrity

2. Simulate Vercel deploy failure
   - Rollback to previous deployment
   - Confirm app still works
   - Measure downtime

3. Simulate data corruption
   - Restore from backup to test environment
   - Verify restore process
   - Update runbook if needed

4. Test GHL sync failure recovery
   - Pause sync, then manually re-sync
   - Verify no data loss or duplication
   - Update incident runbook if needed

5. Document any issues found
   - Update runbooks with lessons learned
   - Improve automation if possible

OUTPUT:
  - Disaster recovery test report
  - Updated incident runbooks (if needed)
  - Confidence level in recovery procedures
```

## Holiday / Downtime Schedule

- **Christmas/New Year (Dec 24 - Jan 2):** No deployments, monitoring only
- **July 4th Week:** No major upgrades, monitoring only
- **Thanksgiving (Nov):** No deployments, monitoring only

**During downtime:** Scraper still runs, GHL sync still active, monitoring alerts to Telegram

## Summary Calendar

```
WEEK 1 (Weekly)
  Monday 9 AM: Token review (Julio)
  Monday 9:15 AM: Scraper health (Julio)

MONTH 1 (Monthly)
  1st, 10 AM: Dependency updates (Julio)
  1st, 10:30 AM: Security patches (Julio)
  1st, 2 PM: Feature requests (Gonzalo + Jorge)
  1st, 3 PM: Performance review (Julio)

QUARTER 1 (Quarterly)
  Month 1: Airport list review (Jorge)
  Month 2: Scoring recalibration (Julio + Gonzalo)
  Month 3: Competitive refresh (Gonzalo)

SEMI-ANNUAL
  End of Jun: Data archival, Security audit (Julio + Jorge)
  End of Dec: Data archival, Security audit, DR test (Julio + Jorge)

ANNUAL
  April: Strategic review (Jorge)
```

## Escalation Procedure

If any task uncovers issues:
1. **P0 (Critical):** Notify Jorge immediately (Telegram)
2. **P1 (High):** Create GitHub issue, label "urgent"
3. **P2 (Medium):** Create GitHub issue, label "enhancement"
4. **P3 (Low):** Add to backlog for next planning meeting

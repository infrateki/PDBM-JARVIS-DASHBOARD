# Monitoring: Metrics, Alerts & SLAs

## Overview
PDBM Command Central is monitored across 4 dimensions: infrastructure (Vercel/Convex), data (sync, quality), user experience (performance, availability), and business (scoring accuracy, win rate). Alerts push to in-app dashboard and Telegram.

**Monitoring Stack:** Vercel Analytics | Convex dashboard | Custom metrics (activity_log) | Telegram bot

## Service Level Agreements (SLAs)

| Metric | Target | Consequence |
|--------|--------|-------------|
| Uptime | 99.9% | Page load available 99.9% of hours |
| Page Load | <2s (p95) | Dashboard usable without frustration |
| GHL Sync | <5 min (p95) | Opportunities sync within 5 min of creation |
| API Response | <500ms (p95) | Mutations complete quickly |
| Data Quality | >95% complete | Required fields filled |
| Scraper Health | 7/7 portals (weekly) | New opportunities detected daily |
| Backup Freshness | <24 hours | Point-in-time recovery available |

## Infrastructure Monitoring

### Vercel Performance Dashboard

**URL:** https://vercel.com/infratek/pdbm-command-central/monitoring

**Metrics Tracked:**
- **Edge Response Time:** (p50, p95, p99)
  - Target: <500ms (p95)
  - Alert: If >1s (p95)
  - Cause: Slow Convex queries, network lag, large payload

- **Web Vitals:** (Core Web Vitals)
  - LCP (Largest Contentful Paint): <2.5s (target)
  - FID (First Input Delay): <100ms (target)
  - CLS (Cumulative Layout Shift): <0.1 (target)

- **Error Rate:**
  - Target: <0.5%
  - Alert: If >1%
  - Cause: Crashes, unhandled exceptions

- **Uptime:**
  - Target: 99.9% (max 43 min downtime/month)
  - Track: Vercel status page + custom healthcheck

**Check Frequency:** Daily (Monday 9 AM ET)

### Convex Dashboard

**URL:** https://dashboard.convex.dev

**Metrics Tracked:**
- **Query Latency:** (p50, p95, p99)
  - Target: <100ms (p95)
  - Alert: If >500ms (p95) consistently
  - Cause: Missing indexes, N+1 queries, large datasets

- **Mutation Latency:**
  - Target: <1s (p95)
  - Alert: If >5s
  - Cause: Heavy processing, external API calls, locks

- **Storage Usage:**
  - Current: ~2GB (as of Apr 2026)
  - Limit: 5GB (plan limit)
  - Target: <80% of limit
  - Action: Archive data if approaching limit

- **Request Rate:**
  - Monitor: Peak requests per minute
  - Target: <1000 req/min (sustainable)
  - Alert: If >2000 req/min (possible DDoS or runaway loop)

- **Error Rate:**
  - Target: <0.1%
  - Alert: If >1%
  - Cause: Invalid mutations, auth failures, schema errors

**Check Frequency:** Daily (Monday 9 AM ET)

### Database Backups

**Monitoring:**
- Convex: Auto-backups, check Convex dashboard for latest snapshot date
  - Should be within last 24 hours
  - Alert: If >48 hours old (backup failed)

- Supabase: Manual backups daily at 11 PM UTC
  - Check: https://app.supabase.com/project/[project-id]/backups
  - Alert: If missing or failed

**Test Frequency:** Every 6 months (manually restore and verify)

## Data Quality Monitoring

### GHL Sync Health

**Metrics:**
- **Sync Success Rate:**
  - Target: >99% (1 failure per 100 syncs max)
  - Measured: portal_scans table, count status='success' / total
  - Alert: If 2+ consecutive failures

- **Sync Latency:**
  - Target: <5 min (p95)
  - Measured: (scan_end - scan_start) duration
  - Alert: If >10 min

- **Data Consistency:**
  - Check: Do all GHL contacts have corresponding Convex records?
  - Query: `SELECT COUNT(*) FROM opportunities WHERE ghl_id IS NOT NULL`
  - Target: >95% of GHL records linked

**Check Frequency:** Weekly (Monday 9:15 AM ET)

**Dashboard View:**
```
Last Sync: 2026-04-07 14:15:00 UTC ✓
Sync Duration: 2m 34s (OK)
Opportunities Synced: 14
Conflicts Detected: 0
Errors: None
Next Sync: 2026-04-07 14:30:00 UTC

Trend (last 7 days):
  Success rate: 99.6% (1 failure on Apr 4)
  Avg duration: 2m 50s
  Max duration: 4m 10s (Apr 3)
```

### Scraper Health

**Metrics:**
- **Portal Availability:**
  - Each portal: X/7 successful runs per week
  - Target: 7/7 (daily success)
  - Alert: If <5/7 (2+ failures)

- **Data Freshness:**
  - Time since last successful scrape per portal
  - Target: <24 hours (should have run daily)
  - Alert: If >36 hours

- **Data Quality:**
  - % of RFPs with populated title, deadline, description
  - Target: >95%
  - Alert: If <90%

**Check Frequency:** Weekly (Monday 9:15 AM ET)

**Dashboard View:**
```
Portal Scraper Health (Last 7 Days)

SAM.gov:      ✓ ✓ ✓ ✓ ✓ ✓ ✓  (7/7)  Last: 6 Apr 6:15 AM
Bonfire:      ✓ ✓ ✓ ✓ ✓ ✓ ✓  (7/7)  Last: 6 Apr 6:45 AM
OpenGov:      ✓ ✓ ✓ ✓ ✓ ✓ ✓  (7/7)  Last: 6 Apr 7:00 AM
BidNet:       ✓ ✓ ✓ ✓ ✓ ✓ ✓  (7/7)  Last: 6 Apr 7:30 AM
MIA:          ✓ - - - - - -   (1/7)  Last: 1 Apr (weekly)
PANYNJ:       ✓ - - - - - -   (1/7)  Last: 1 Apr (weekly)
MCO:          ✓ - - - - - -   (1/7)  Last: 1 Apr (weekly)
USACE:        ✓ - - - - - -   (1/7)  Last: 1 Apr (weekly)

Overall: 28/31 possible runs (90%)
```

### Opportunity Scoring Accuracy

**Metrics:**
- **Score Distribution:**
  - % HIGH (7-10), MEDIUM (4-6), LOW (<4)
  - Target: ~30% HIGH, ~40% MEDIUM, ~30% LOW (rough estimate)
  - Alert: If skewed (e.g., 80% LOW suggests scoring too conservative)

- **Win Rate by Score Tier:**
  - HIGH: Target >50% win rate
  - MEDIUM: Target 20-40% win rate
  - LOW: Target <10% win rate
  - Review: Quarterly (see Maintenance Calendar)

- **Manual Override Rate:**
  - % of scores changed by Gonzalo after creation
  - Target: <10% (AI is doing well)
  - Alert: If >20% (AI needs recalibration)

**Check Frequency:** Monthly (1st of month)

### Data Completeness

**Metrics:**
- **Opportunity Completeness:**
  - % with title, deadline, airport, bim_score populated
  - Target: >95%
  - Alert: If <90%

- **Contact Completeness:**
  - % with name, email, company
  - Target: >90%
  - Alert: If <80%

- **Document Organization:**
  - % of documents linked to opportunities
  - Target: >85%
  - Alert: If <75%

**Query:**
```sql
SELECT
  (COUNT(*) FILTER (WHERE title AND deadline AND airport AND bim_score) / COUNT(*)) * 100 as completeness
FROM opportunities;
```

## User Experience Monitoring

### Page Load Performance

**Tracked Locations:** Vercel (global CDN)

**Metrics:**
- **First Contentful Paint (FCP):** <1.5s (target)
- **Largest Contentful Paint (LCP):** <2.5s (target)
- **Time to Interactive (TTI):** <3s (target)

**Tools:**
- Vercel dashboard: Real User Monitoring (RUM)
- Google PageSpeed Insights (manual check monthly)
- Chrome DevTools (local testing)

**Benchmarks:**
```
Device Type   | LCP Target | p95 Actual | Status
─────────────────────────────────────────────
Desktop       | <2.5s      | 1.8s       | ✓
Mobile 4G     | <4s        | 3.2s       | ✓
Mobile 3G     | <5s        | 4.5s       | ✓
```

### Feature Usage

**Tracked in Convex:**
- Which features used most: Dashboard vs. Brief vs. Digest?
- User engagement: How often logged in?
- Feature adoption: Do all 3 users use their assigned features?

**Monthly Report:**
```
Feature Usage (April 2026)

Dashboard Views:     847 (Gonzalo 400, Jorge 300, Julio 147)
Opportunity Reads:   523 (Gonzalo 300, Jorge 200, Julio 23)
Notes Written:       145 (Gonzalo 145, others 0)
Documents Viewed:    89 (Julio 67, Gonzalo 22, Jorge 0)
Brief Reads:         34 (Gonzalo 20, Julio 14)
Weekly Digest Sent:  4 (Monday mornings)
API Calls (Jarvis):  12,340 (scoring, classification, sync)
```

## Alert Channels

### In-App Dashboard

**Alert Widget (Top right of dashboard):**
```
🔔 System Status

✓ Convex: Connected
✓ GHL Sync: Last 2m 34s ago
⚠ Scraper: MIA failed (last Tue)
✓ Uptime: 99.94%
```

**Click to View:**
- Recent errors (last 24 hours)
- System status history
- Downtime log

### Telegram Bot (@jarvis_alerts)

**Messages Sent:**
```
🟢 INFO: Weekly digest generated and sent (Monday 8 AM)
🟡 WARNING: GHL sync took 8m 45s (target: <5m)
🔴 ERROR: SAM.gov scraper failed - auth error
🔴 CRITICAL: Convex connection lost, retrying...
```

**Receiver:** @jarvis_alerts_channel
- Julio subscribes (technical alerts)
- Jorge subscribes (critical + daily digest)
- Gonzalo subscribes (business alerts)

### Email Reports

**Daily Summary (7 AM ET):** Jorge only
```
PDBM Command Central - Daily Report
Date: April 7, 2026

Uptime: 99.98% ✓
New Opportunities: 8 (7 HIGH, 1 MEDIUM)
Sync Success: 4/4 ✓
Scraper Status: 7/8 working (MIA N/A - weekly)
Errors: 0
API Tokens Used: 2,340 / 100,000 (2.3%)

Action Items: None

---
Report sent by Jarvis at 7:00 AM ET
```

**Weekly Summary (Monday 9 AM):** Jorge + Julio
```
Week of April 1-7, 2026

Uptime: 99.95% (1 outage: 15 min on Apr 3)
Opportunities Added: 47 (avg 6.7/day)
Win Rate: 1 closed (won), 2 closed (lost) = 33%
GHL Sync: 42/42 successful ✓
Scrapers: 96/98 successful ✓ (2 MIA failures, expected weekly)
Data Quality: 97.3% complete
Errors: 2 (both non-critical, resolved)

Performance:
  Avg Page Load: 1.5s
  Avg Query Latency: 85ms
  Avg Mutation Duration: 800ms

Token Usage: 18,340 / 100,000 (18.3%) - on pace for monthly

---
Report sent by Jarvis at 9:00 AM ET
```

## Alert Thresholds

### Automated Alerts

| Metric | Warning | Critical | Action |
|--------|---------|----------|--------|
| Uptime | <99.5% | <99% | Investigate |
| Page Load | >3s | >5s | Optimize |
| Query Latency | >200ms | >500ms | Index/optimize |
| Sync Duration | >10min | >30min | Check API |
| Scraper Success | <5/7 | <3/7 | Debug |
| Errors | >1% | >5% | Page incident |
| Storage | >80% quota | >95% quota | Archive data |
| Token Usage | >70% budget | >95% budget | Upgrade |

## Monitoring Dashboard (Admin View)

**Route:** `/app/admin/monitoring` (Jorge only)

```
┌─────────────────────────────────────────────────────┐
│ PDBM Command Central Monitoring Dashboard           │
├─────────────────────────────────────────────────────┤
│                                                     │
│ STATUS SUMMARY                                      │
│ ─────────────────────────────────────────────────   │
│ Overall Health: 🟢 HEALTHY                          │
│ Uptime: 99.94% (last 30 days)                       │
│ Last Incident: Apr 3, 15 min, RESOLVED              │
│                                                     │
│ REAL-TIME METRICS                                   │
│ ─────────────────────────────────────────────────   │
│ Active Users: 3 (Jorge, Gonzalo, Julio)             │
│ Convex Connections: 3 active                        │
│ Recent API Calls: 245/min (normal)                  │
│ Last Sync: 2 min ago ✓                              │
│ Last Scrape: 8 hours ago (daily, OK)                │
│                                                     │
│ ALERTS (Last 24 Hours)                              │
│ ─────────────────────────────────────────────────   │
│ ✓ 0 Critical                                        │
│ ⚠ 1 Warning (Sync duration 8m on Apr 6)             │
│ ℹ 3 Info (Daily digests sent)                       │
│                                                     │
│ TREND ANALYSIS                                      │
│ ─────────────────────────────────────────────────   │
│ Uptime (7d):    ▁▁▂▁▂▁▁  99.91% avg                 │
│ Response Time:  ▂▂▂▂▁▂▃   1.6s avg                  │
│ Error Rate:     ▁▁▁▁▁▁▁   0.03% avg                 │
│                                                     │
│ TOP CONSUMERS (API Tokens)                          │
│ ─────────────────────────────────────────────────   │
│ 1. Weekly Digest: 6,400 tokens (35%)                │
│ 2. Opportunity Scoring: 5,200 tokens (28%)          │
│ 3. File Classification: 2,800 tokens (15%)          │
│ 4. Other: 3,940 tokens (22%)                        │
│ Total: 18,340 tokens (18.3% of monthly)             │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Monitoring Runbook

**Weekly (Monday 9 AM ET):**
- Julio: Review Vercel analytics
- Julio: Review Convex dashboard
- Julio: Check portal scrapers
- Gonzalo: Review GHL sync completeness
- Jorge: Read daily summary email

**Monthly (1st of month):**
- Julio: Run performance review (see MAINTENANCE-CALENDAR.md)
- All: Review incident summary

**Quarterly:**
- All: Review scoring accuracy
- Julio: Test disaster recovery (restore backup)

## Custom Monitoring Scripts

**Alerting via Telegram Bot:**
```typescript
// scripts/monitor-alerts.ts
export const alertIfNeeded = async (ctx: ActionCtx) => {
  const uptime = await getUptime();
  const syncSuccess = await getSyncSuccessRate();
  const tokenUsage = await getTokenUsage();

  if (uptime < 0.999) {
    await sendTelegramAlert("⚠ Uptime below 99.9%: " + uptime);
  }

  if (syncSuccess < 0.99) {
    await sendTelegramAlert("🔴 GHL sync failing: " + syncSuccess);
  }

  if (tokenUsage > 0.7) {
    await sendTelegramAlert("⚠ Token usage at " + (tokenUsage * 100) + "%");
  }
};
```

**Health Check Endpoint:**
```typescript
// api/health.ts
export default async function handler(req, res) {
  const checks = {
    convex: await checkConvex(),
    ghl: await checkGHL(),
    storage: await checkStorage(),
    timestamp: new Date().toISOString(),
  };

  res.json(checks);
}

// Used by: Healthcheck monitoring (e.g., Ping, UptimeRobot)
// URL: https://pdbm.infratek.ai/api/health
```

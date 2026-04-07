# I5: Portal Scraper Infrastructure

## Overview
PDBM Command Central scrapes 8 government and private RFP portals daily at 6 AM ET. Scrapers are built with Anthropic's Agent SDK running on a Mac Mini, outputting to Convex via batch mutations. Deduplication, classification, and BIM scoring happen in-pipeline.

**Stack:** Anthropic Agent SDK | Claude 3.5 Sonnet | Mac Mini scheduler | Convex batch mutations | PostgreSQL (temp staging)

## Portals

### 1. SAM.gov (sam.gov)
**URL:** https://www.sam.gov/
**Type:** Federal contracting (FBO)
**Data:** RFPs, contract modifications, award notices
**Update Frequency:** Daily, real-time feeds

**Scrape Target:**
- Search for "BIM" + "construction" + airport keywords
- Extract: Title, agency, deadline, description, link
- Classification: Look for airport codes (ATL, LAX, MIA, etc.)

**Parser Output:**
```json
{
  "source": "sam.gov",
  "title": "Airport Terminal Expansion - BIM Services",
  "agency": "General Services Administration",
  "description": "...",
  "deadline": "2026-05-15",
  "link": "https://sam.gov/...",
  "identified_airport": "ATL",
  "bim_relevance_score": 8
}
```

### 2. MIA (Miami-Dade Aviation Department)
**URL:** https://www.miamidade.gov/business/procurement
**Type:** Local government RFPs (Miami-Dade)
**Data:** Construction, engineering, services
**Update Frequency:** Weekly

**Scrape Target:**
- Portal login (credentials in env)
- Search active RFPs
- Extract: Title, deadline, requirements, contact
- Classification: Auto-match MIA/Miami-Dade

**Parser Output:**
```json
{
  "source": "mia",
  "title": "BIM Consultant Services - Terminal 5 Renovation",
  "deadline": "2026-04-30",
  "estimated_value": 500000,
  "airport": "MIA",
  "requirements": "BIM Level 3, MEP coordination",
  "contact": "..."
}
```

### 3. PANYNJ (Port Authority NY/NJ)
**URL:** https://www.panynj.gov/business-opportunities
**Type:** Regional authority (airports, tunnels, ports)
**Data:** LaGuardia (LGA), JFK, Newark (EWR), infrastructure
**Update Frequency:** Weekly

**Scrape Target:**
- Search for "BIM", "engineering", "design"
- Filter for airport codes: LGA, JFK, EWR
- Extract: Project scope, budget, timeline

### 4. MCO / GOAA (Orlando International Airport)
**URL:** https://www.goaa.org/doing-business
**Type:** Local airport authority
**Data:** MCO procurement
**Update Frequency:** Weekly

### 5. Bonfire (bonfire.com)
**URL:** https://www.bonfire.com
**Type:** Procurement platform (used by cities, agencies)
**Data:** Public RFPs + private bids
**Update Frequency:** Real-time

**Scrape Target:**
- API endpoint (Bonfire has public API)
- Search scope: "BIM" + US only
- Extract via API (structured data)

### 6. OpenGov (opengov.com)
**URL:** https://www.opengov.com/bids
**Type:** Procurement platform (cities, agencies)
**Data:** Bids & RFPs by municipality
**Update Frequency:** Real-time

### 7. BidNet (bidnet.com)
**URL:** https://www.bidnet.com
**Type:** Construction bid platform
**Data:** General contracting, construction services
**Update Frequency:** Daily

### 8. USACE Caribbean (usace.army.mil)
**URL:** https://www.usace.army.mil (Caribbean District)
**Type:** Army Corps of Engineers (Puerto Rico, USVI)
**Data:** Engineering, construction, design
**Update Frequency:** Weekly

## Daily Scrape Schedule

```
6:00 AM ET Daily:
  1. Launch Mac Mini Agent (via cron)
  2. Run 8 scrapers in parallel (Agent SDK async)
  3. Each scraper:
     - Fetch portal data
     - Parse with Claude vision (for image-based RFPs)
     - Extract fields: title, deadline, description, etc.
     - Classify: Airport match, BIM relevance
     - Deduplicate: Check against Convex DB
  4. Output: .json array of new opportunities
  5. Push to Convex via batch mutation (max 100 per request)
  6. Log results: portal_scans table
  7. Error notifications: Telegram to @jarvis_alerts

Typical yield:
  - Sam.gov: 2-4 per day
  - MIA: 0-1 per week
  - PANYNJ: 0-1 per week
  - MCO: 0-1 per week
  - Bonfire: 2-5 per day
  - OpenGov: 1-2 per day
  - BidNet: 2-5 per day
  - USACE: 0-1 per week

  Total: 8-20 opportunities per day
```

### Cron Setup (Mac Mini)
```bash
# /etc/crontab or launchd plist
0 6 * * * /usr/local/bin/node /opt/jarvis/scrapers/run-all.js >> /var/log/jarvis-scrape.log 2>&1

# Or via launchd (macOS):
# ~/Library/LaunchAgents/com.jarvis.scrapers.plist
<key>StartCalendarInterval</key>
<array>
  <dict>
    <key>Hour</key>
    <integer>6</integer>
    <key>Minute</key>
    <integer>0</integer>
  </dict>
</array>
```

## Scraper Architecture

### Agent SDK Pattern
```typescript
// scrapers/index.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

async function scrapeAllPortals() {
  const results = {
    sam: await scrapeSAM(),
    mia: await scrapeMIA(),
    panynj: await scrapePANYNJ(),
    mco: await scrapeMCO(),
    bonfire: await scrapeBonfire(),
    opengov: await scrapeOpenGov(),
    bidnet: await scrapeBidNet(),
    usace: await scrapeUSACE(),
  };

  // Collect all new opportunities
  const allOpps = Object.values(results).flat();

  // Deduplicate
  const deduped = await deduplicateOpportunities(allOpps);

  // Push to Convex
  await pushToConvex(deduped);

  // Log results
  await logScanResults(deduped);
}

async function scrapeSAM() {
  // Fetch SAM.gov RFP feed (XML/JSON)
  const feed = await fetch("https://api.sam.gov/...");
  const items = await feed.json();

  // Process each item with Claude
  const parsed = await Promise.all(
    items.map(async (item) => {
      const response = await client.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 500,
        system: `You are an RFP parser. Extract from the provided RFP:
          - Exact title
          - Agency name
          - Deadline date (YYYY-MM-DD)
          - Estimated value if mentioned
          - Is this relevant to airport BIM projects? (yes/no)
          - Which airport(s) mentioned? (2-letter codes)
          - Are there explicit BIM requirements? (yes/no)`,
        messages: [
          {
            role: "user",
            content: `Parse this RFP:\n\n${item.description}`,
          },
        ],
      });

      // Extract JSON from response
      const parsed = JSON.parse(response.content[0].text);
      return {
        source: "sam.gov",
        ...parsed,
        raw_link: item.link,
        scraped_at: new Date(),
      };
    })
  );

  return parsed;
}
```

## Deduplication Logic

### Exact Match (Prevents Duplicates)
```typescript
async function deduplicateOpportunities(newOpps: Opportunity[]) {
  const deduped = [];

  for (const opp of newOpps) {
    // Check 1: Exact title match in Convex
    const existing = await db.query(
      "SELECT id FROM opportunities WHERE title = ? AND source = ?",
      [opp.title, opp.source]
    );

    if (existing.length > 0) {
      console.log(`Skip: ${opp.title} (exact match)`);
      continue;
    }

    // Check 2: Fuzzy title match (similarity > 90%)
    const similar = await db.query(
      "SELECT id FROM opportunities WHERE SIMILARITY(title, ?) > 0.9",
      [opp.title]
    );

    if (similar.length > 0) {
      console.log(`Skip: ${opp.title} (fuzzy match)`);
      continue;
    }

    // Check 3: Same deadline + same airport (likely duplicate from different source)
    const sameDayAirport = await db.query(
      "SELECT id FROM opportunities WHERE airport = ? AND deadline = ?",
      [opp.airport, opp.deadline]
    );

    if (sameDayAirport.length > 0) {
      console.log(`Skip: ${opp.title} (same airport/deadline)`);
      continue;
    }

    // Check 4: Extract domain from link, check for duplicate
    const domain = extractDomain(opp.link);
    const sameLink = await db.query(
      "SELECT id FROM opportunities WHERE link LIKE ?",
      [`%${domain}%`]
    );

    if (sameLink.length > 0) {
      console.log(`Skip: ${opp.title} (same source link)`);
      continue;
    }

    // Passed all checks: add to Convex
    deduped.push(opp);
  }

  return deduped;
}
```

## Classification Rules

### Airport Matching
```typescript
// Opportunity must match one of the 17 target airports
const targetAirports = {
  "ATL": { name: "Hartsfield-Jackson Atlanta", aliases: ["atlanta"] },
  "LAX": { name: "Los Angeles International", aliases: ["la", "los angeles"] },
  "MIA": { name: "Miami International", aliases: ["miami", "miami-dade"] },
  "ORD": { name: "Chicago O'Hare", aliases: ["chicago", "ohare"] },
  "DFW": { name: "Dallas/Fort Worth", aliases: ["dallas", "dfw"] },
  "DEN": { name: "Denver International", aliases: ["denver"] },
  "JFK": { name: "John F. Kennedy", aliases: ["jfk", "new york"] },
  "LGA": { name: "LaGuardia", aliases: ["laguardia", "new york"] },
  "EWR": { name: "Newark Liberty", aliases: ["newark"] },
  "SEA": { name: "Seattle-Tacoma", aliases: ["seattle", "sea-tac"] },
  "SFO": { name: "San Francisco", aliases: ["sf", "san francisco"] },
  "BOS": { name: "Boston Logan", aliases: ["boston"] },
  "IAD": { name: "Washington Dulles", aliases: ["dulles", "washington"] },
  "LIH": { name: "Lihue (Hawaii)", aliases: ["kauai", "lihue"] },
  "OGG": { name: "Maui Kahului", aliases: ["maui", "kahului"] },
  "HNL": { name: "Honolulu International", aliases: ["hawaii", "honolulu"] },
  "SJU": { name: "San Juan, Puerto Rico", aliases: ["san juan", "puerto rico"] },
};

function classifyAirport(description: string): string | null {
  for (const [code, config] of Object.entries(targetAirports)) {
    const patterns = [code, config.name, ...config.aliases];
    if (patterns.some(p => description.toLowerCase().includes(p))) {
      return code;
    }
  }
  return null;
}
```

### BIM Relevance Scoring
```typescript
function scoreBIMRelevance(title: string, description: string): number {
  let score = 0;
  const text = (title + " " + description).toLowerCase();

  // T1 keywords: +3 each
  const t1Keywords = ["bim", "building information model", "revit", "navisworks"];
  score += (text.match(new RegExp(t1Keywords.join("|"), "g")) || []).length * 3;

  // T2 keywords: +2 each
  const t2Keywords = ["cad", "3d model", "coordination", "clash detection"];
  score += (text.match(new RegExp(t2Keywords.join("|"), "g")) || []).length * 2;

  // Aviation keywords: +1 each
  const aviationKeywords = ["airport", "terminal", "runway", "baggage", "taxiway"];
  score += (text.match(new RegExp(aviationKeywords.join("|"), "g")) || []).length * 1;

  // Cap at 10
  return Math.min(score, 10);
}
```

## Error Handling

### Per-Portal Error Resilience
```typescript
async function scrapeWithFallback(portalName, scrapeFunc) {
  try {
    return await scrapeFunc();
  } catch (error) {
    console.error(`${portalName} scrape failed:`, error);

    // Log error for manual review
    await logScapeError({
      portal: portalName,
      error: error.message,
      timestamp: new Date(),
      severity: "warning", // or "critical"
    });

    // Alert if critical
    if (error.code === "AUTH_FAILED" || error.code === "SERVICE_DOWN") {
      await notifyTelegram(`@jarvis_alerts: ${portalName} scraper failed - manual review needed`);
    }

    // Return empty array; continue with other portals
    return [];
  }
}
```

### Retry Logic
```typescript
async function fetchWithRetry(url, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fetch(url);
    } catch (error) {
      if (attempt < maxRetries - 1) {
        const backoff = 1000 * Math.pow(2, attempt);
        await new Promise(r => setTimeout(r, backoff));
      } else {
        throw error;
      }
    }
  }
}
```

## Portal Credentials

```bash
# Store in .env (Mac Mini)
SAM_GOV_API_KEY=...
MIA_USERNAME=...
MIA_PASSWORD=...
PANYNJ_USERNAME=...
PANYNJ_PASSWORD=...
MCO_API_KEY=...
BONFIRE_API_KEY=...
OPENGOV_API_KEY=...
BIDNET_API_KEY=...
USACE_API_KEY=...
```

## Output & Logging

### Success Log (portal_scans table)
```json
{
  "portal_name": "sam.gov",
  "scan_date": "2026-04-07",
  "scan_start": "2026-04-07T10:00:00Z",
  "scan_end": "2026-04-07T10:03:45Z",
  "items_found": 15,
  "items_imported": 3,
  "items_skipped": 12,
  "errors": [],
  "status": "success",
  "next_scheduled": "2026-04-08T10:00:00Z",
  "extraction_quality": {
    "title": 100,
    "deadline": 100,
    "description": 95,
    "airport": 80
  }
}
```

### Error Log
```
2026-04-07T10:05:23Z [ERROR] MIA portal: Authentication failed
2026-04-07T10:05:24Z [WARN]  Bonfire API timeout after 30s; retry in 1 hour
2026-04-07T10:05:25Z [INFO]  USACE Caribbean: 0 new opportunities
```

## Testing Scrapers

### Manual Test (Mac Mini)
```bash
node /opt/jarvis/scrapers/test-single.js sam.gov
# Output: parsed RFPs from SAM.gov

node /opt/jarvis/scrapers/test-all.js
# Output: all 8 portals, summary counts
```

### Local Development
```bash
npm run scraper:dev
# Connects to local Convex dev, writes to local DB
# Useful for schema testing
```

## Future Enhancements

- **Vision parsing:** Handle scanned PDF RFPs via Claude vision
- **Custom email alerts:** Subscribe to portal keywords
- **Archive access:** Query historical RFPs (backfill)
- **Source consolidation:** Merge opportunities from multiple portals
- **Keyword extraction:** Auto-tag teaming needs, specialty areas

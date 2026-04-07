# Scoring Algorithm: BIM Relevance & Opportunity Quality

## Overview
PDBM Command Central scores every opportunity 0-10 based on BIM keyword relevance and contextual factors. Jarvis auto-calculates on opportunity creation; Gonzalo can manually review/adjust. Scores determine pipeline urgency (HIGH ≥7, MEDIUM 4-6, LOW <4) and guide bidding decisions.

**Model:** Rule-based keyword matching + contextual bonuses | Cap at 10 | Audit trail in scorecard_items table

## Scoring Framework

### Base Score (0-10 from Keywords)

#### Tier 1 Keywords: +3 points each
Explicit BIM/modeling terminology. High confidence of actual BIM work.

```
Keywords:
  "BIM" (any context)
  "Building Information Model" / "Building Information Modeling"
  "Revit" / "Revit model"
  "Navisworks" / "clash detection"
  "Coordination model" / "BIM coordination"
  "IFC" / "Industry Foundation Classes"
  "3D model" (in building/architecture context)
  "CDE" / "Common Data Environment"
  "Level of Detail" / "LOD 300"
  "Federated model"

Example matches:
  - "BIM Services - Airport Terminal" → +3
  - "Revit modeling for MEP coordination" → +3
  - "Clash detection and coordination" → +3
  - "BIM Coordinator position" → +3
```

#### Tier 2 Keywords: +2 points each
Technical/design work that often involves BIM but not explicitly stated.

```
Keywords:
  "3D CAD" / "3D design"
  "Coordination" (in design context)
  "MEP" (mechanical, electrical, plumbing)
  "Structural engineering design"
  "Design model"
  "CAD services" / "CAD design"
  "Architectural services"
  "Engineering design"
  "Modeling services"
  "Technical design"

Example matches:
  - "MEP design services" → +2
  - "Structural coordination model" → +2
  - "3D CAD drafting" → +2
```

#### Aviation Keywords: +1 point each
Presence of airport/aviation context. All PDBM opps should have this.

```
Keywords:
  "Airport" / "Aero" / "Aeronautical"
  "Terminal" / "Terminal building"
  "Runway" / "Taxiway"
  "Baggage" / "Baggage system"
  "Parking" / "Parking structure"
  "Gate" / "Jet bridge"
  "GSE" (ground support equipment)
  "ATC" (air traffic control)
  "Cargo" / "Cargo facility"
  Any 2-letter airport code: ATL, LAX, MIA, ORD, DFW, DEN, JFK, LGA, EWR, SEA, SFO, BOS, IAD, LIH, OGG, HNL, SJU

Example matches:
  - "Atlanta Airport terminal renovation" → +1
  - "LAX baggage handling system" → +1
```

### Scoring Algorithm (Pseudocode)

```
FUNCTION calculateBIMScore(opportunity):
  score = 0
  text = LOWERCASE(title + " " + description)

  # Tier 1 keywords
  FOR EACH t1_keyword IN tier1_keywords:
    count = COUNT_MATCHES(text, t1_keyword)
    score += count * 3
    LOG "T1 match: {t1_keyword} x{count} → +{count*3}"

  # Tier 2 keywords
  FOR EACH t2_keyword IN tier2_keywords:
    count = COUNT_MATCHES(text, t2_keyword)
    score += count * 2
    LOG "T2 match: {t2_keyword} x{count} → +{count*2}"

  # Aviation keywords
  FOR EACH aviation_kw IN aviation_keywords:
    count = COUNT_MATCHES(text, aviation_kw)
    score += count * 1
    LOG "Aviation match: {aviation_kw} x{count} → +{count*1}"

  # Base score before bonuses
  baseScore = MIN(score, 10)  # Cap before bonuses
  LOG "Base score (capped): {baseScore}"

  # Bonuses (applied after cap)
  bonuses = 0

  # Bonus 1: Target airport match
  IF airport IN [targetAirports]:
    bonuses += 2
    LOG "Target airport bonus: +2"

  # Bonus 2: Existing client match
  IF client IN [existingClients]:
    bonuses += 2
    LOG "Existing client bonus: +2"

  # Bonus 3: Deadline proximity
  daysUntilDeadline = (deadline - today).days
  IF daysUntilDeadline < 7:
    bonuses += 1
    LOG "Deadline proximity bonus (<7d): +1"

  # Final score
  finalScore = MIN(baseScore + bonuses, 10)
  LOG "Final score: {finalScore}"

  RETURN {
    base_score: baseScore,
    bonuses: bonuses,
    final_score: finalScore,
    components: [
      { type: "t1_keywords", points: t1_points },
      { type: "t2_keywords", points: t2_points },
      { type: "aviation", points: aviation_points },
      { type: "target_airport", points: 0 or 2 },
      { type: "existing_client", points: 0 or 2 },
      { type: "deadline_proximity", points: 0 or 1 },
    ]
  }
```

### Implementation (TypeScript)

```typescript
interface ScoringResult {
  final_score: number;
  base_score: number;
  bonuses: number;
  components: Array<{
    type: string;
    keyword?: string;
    matches: number;
    points: number;
  }>;
  justification: string;
}

export async function calculateBIMScore(
  opportunity: Opportunity
): Promise<ScoringResult> {
  const text = (opportunity.title + " " + (opportunity.description || ""))
    .toLowerCase()
    .replace(/[^\w\s]/g, " "); // Remove punctuation

  const components: ScoringResult["components"] = [];
  let baseScore = 0;

  // T1 Keywords
  const tier1Keywords = [
    "bim",
    "building information model",
    "building information modeling",
    "revit",
    "navisworks",
    "clash detection",
    "coordination model",
    "ifc",
    "common data environment",
    "cde",
    "lod ",
    "federated model",
  ];

  for (const keyword of tier1Keywords) {
    const matches = countMatches(text, keyword);
    if (matches > 0) {
      baseScore += matches * 3;
      components.push({
        type: "t1_keywords",
        keyword,
        matches,
        points: matches * 3,
      });
    }
  }

  // T2 Keywords
  const tier2Keywords = [
    "3d cad",
    "3d design",
    "coordination",
    "mep",
    "mechanical",
    "electrical",
    "plumbing",
    "structural engineering",
    "design model",
    "cad services",
    "architectural",
    "engineering design",
    "modeling services",
  ];

  for (const keyword of tier2Keywords) {
    const matches = countMatches(text, keyword);
    if (matches > 0) {
      baseScore += matches * 2;
      components.push({
        type: "t2_keywords",
        keyword,
        matches,
        points: matches * 2,
      });
    }
  }

  // Aviation Keywords
  const aviationKeywords = [
    "airport",
    "terminal",
    "runway",
    "baggage",
    "parking",
    "gate",
    "jet bridge",
    "gse",
    "atc",
    "cargo",
  ];

  // Also check for 2-letter airport codes
  const airportCodes = [
    "atl",
    "lax",
    "mia",
    "ord",
    "dfw",
    "den",
    "jfk",
    "lga",
    "ewr",
    "sea",
    "sfo",
    "bos",
    "iad",
    "lih",
    "ogg",
    "hnl",
    "sju",
  ];

  for (const keyword of [...aviationKeywords, ...airportCodes]) {
    const matches = countMatches(text, keyword);
    if (matches > 0) {
      baseScore += matches * 1;
      components.push({
        type: "aviation",
        keyword,
        matches,
        points: matches * 1,
      });
    }
  }

  // Cap base score at 10
  baseScore = Math.min(baseScore, 10);

  // Calculate bonuses
  let bonuses = 0;
  const bonusBreakdown: ScoringResult["components"] = [];

  // Bonus: Target airport
  const targetAirports = [
    "ATL",
    "LAX",
    "MIA",
    "ORD",
    "DFW",
    "DEN",
    "JFK",
    "LGA",
    "EWR",
    "SEA",
    "SFO",
    "BOS",
    "IAD",
    "LIH",
    "OGG",
    "HNL",
    "SJU",
  ];

  if (opportunity.airport && targetAirports.includes(opportunity.airport)) {
    bonuses += 2;
    bonusBreakdown.push({
      type: "target_airport",
      keyword: opportunity.airport,
      matches: 1,
      points: 2,
    });
  }

  // Bonus: Existing client
  const existingClients = [
    "Turner",
    "Bechtel",
    "Skanska",
    "Fluor",
    "Jacobs",
    "AECOM",
    "HDR",
    "Stantec",
    "Aecon",
  ]; // Example

  if (opportunity.description) {
    for (const client of existingClients) {
      if (opportunity.description.includes(client)) {
        bonuses += 2;
        bonusBreakdown.push({
          type: "existing_client",
          keyword: client,
          matches: 1,
          points: 2,
        });
        break; // Count only once
      }
    }
  }

  // Bonus: Deadline proximity
  if (opportunity.deadline) {
    const now = new Date();
    const daysUntilDeadline = Math.ceil(
      (opportunity.deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDeadline < 7 && daysUntilDeadline > 0) {
      bonuses += 1;
      bonusBreakdown.push({
        type: "deadline_proximity",
        keyword: `<7d (${daysUntilDeadline}d)`,
        matches: 1,
        points: 1,
      });
    }
  }

  // Final score: cap at 10
  const finalScore = Math.min(baseScore + bonuses, 10);

  // Build justification
  const justifications: string[] = [];
  for (const comp of components) {
    if (comp.points > 0) {
      justifications.push(
        `${comp.keyword}: ${comp.matches} match(es) = +${comp.points}`
      );
    }
  }
  for (const bonus of bonusBreakdown) {
    justifications.push(`${bonus.type}: +${bonus.points}`);
  }

  return {
    final_score: finalScore,
    base_score: baseScore,
    bonuses,
    components: [...components, ...bonusBreakdown],
    justification: justifications.join("; "),
  };
}

function countMatches(text: string, keyword: string): number {
  const pattern = new RegExp(`\\b${keyword}\\b`, "g");
  const matches = text.match(pattern);
  return matches ? matches.length : 0;
}
```

## Score Interpretation

### Thresholds

| Score | Category | Action | Lead |
|-------|----------|--------|------|
| 9-10 | CRITICAL | Immediate bid decision | Gonzalo |
| 7-8 | HIGH | Schedule proposal meeting | Gonzalo |
| 4-6 | MEDIUM | Monitor, may bid | Gonzalo |
| <4 | LOW | Archive/pass | Auto-archive after 30d |

### Example Scores

**Example 1: "BIM Consulting Services - LAX Terminal Renovation"**
```
T1: "BIM" (+3), "Consulting" (0)
T2: "Services" (0), "Terminal" (already aviation)
Aviation: "LAX" (+1)

Base: 3 + 0 + 1 = 4, capped at 10

Bonuses:
  Target airport "LAX" (+2)
  Deadline 6 days away (+1)

Final: MIN(4 + 2 + 1, 10) = 7

Category: HIGH
```

**Example 2: "Airport Catering Facilities RFP - HNL"**
```
T1: None
T2: None
Aviation: "HNL" (+1)

Base: 1

Bonuses:
  Target airport "HNL" (+2)

Final: 3

Category: MEDIUM (but low-quality opportunity - not BIM-related)
```

**Example 3: "Revit Coordination Model & Clash Detection - Denver"**
```
T1: "Revit" (+3), "Coordination Model" (+3), "Clash Detection" (+3)
T2: None (already in T1)
Aviation: "Denver" → "DEN" (+1)

Base: 3 + 3 + 3 + 1 = 10, capped at 10

Bonuses:
  Target airport (DEN) (+2, but already at cap)
  Deadline (varies)

Final: 10

Category: CRITICAL
```

## Maintenance & Recalibration

### Monthly Review (First Monday)

Analyze scoring accuracy:
```sql
-- Query: Which opportunities did we win/lose, and their scores?
SELECT
  title,
  bim_score,
  status,
  deadline,
  CASE
    WHEN status = 'won' THEN 'won'
    WHEN status = 'lost' THEN 'lost'
    ELSE 'pending'
  END as outcome,
  scorecard_items as audit_trail
FROM opportunities
WHERE deadline >= DATE_SUB(NOW(), INTERVAL 30 DAY)
ORDER BY bim_score DESC;
```

**Review Questions:**
- Did we win HIGH-scored opportunities? (target: >80%)
- Did we lose LOW-scored opportunities? (target: <20% of lows were won)
- Any misclassifications? (score ≠ actual quality)

**Actions if Needed:**
1. If LOW scores are winning: Increase T2 weights or add new T1 keywords
2. If HIGH scores are losing: Review lost proposals for missing factors (scheduling, budget, team)
3. If aviation keyword missing airport: Add to airline/airport list
4. If client bonus not triggering: Add to existing clients list

### Quarterly Keyword Review (Every 90 days)

Jorge + Julio review keyword list for relevance:

```markdown
## Q2 2026 Scoring Audit

Current Keywords:
- T1 (BIM-specific): 12 keywords
- T2 (Related): 14 keywords
- Aviation: 24 keywords

Proposed Changes:
- [ ] Remove "CDE" from T1 (not always BIM-specific)
- [ ] Add "Tekla" to T1 (steel modeling)
- [ ] Add "OpenBIM" to T1
- [ ] Remove "gate" from aviation (too generic)
- [ ] Add "FBO" to aviation (Fixed Base Operator)
- [ ] Rename "parking" to "parking structure" (too generic)

Impact: Re-score 30 old opportunities, monitor next 20 new ones

Result: Scores shift ±1-2 points on average, better accuracy
```

### Bonus Calibration (Semi-Annual)

Review if bonuses are correctly weighted:

```
Current Weights:
  Target airport: +2 (appropriate - PDBM only pursues 17 airports)
  Existing client: +2 (may be too high - only 7 clients, rare match)
  Deadline <7d: +1 (appropriate - urgency factor)

Proposed Adjustment (Q3 2026):
  Existing client: +1 (lower; too many false positives)
  Deadline <3d: +2 (more urgent deadline)
  Deadline 3-7d: +1 (current)
  Deadline >7d: 0 (no bonus)
```

## Scorer Audit Trail (scorecard_items table)

Every score is logged with components:

```json
{
  "id": "score_123",
  "opportunity_id": "opp_456",
  "score_component": "t1_keywords",
  "keyword_matched": "revit",
  "points": 3,
  "applied_at": "2026-04-07T10:15:00Z",
  "justification": "Explicit Revit modeling requirement",
  "audit_trail": {
    "scorer": "jarvis",
    "method": "auto_calculation",
    "version": "2.1"
  }
}
```

Jorge can audit any opportunity:

```typescript
// In admin panel: View Scoring Breakdown
const breakdownQuery = await ctx.db.query("scorecard_items")
  .filter(q => q.eq(q.field("opportunity_id"), "opp_456"))
  .collect();

// Output:
// Component: t1_keywords, Keyword: "bim", Points: +3
// Component: t1_keywords, Keyword: "revit", Points: +3
// Component: aviation, Keyword: "atl", Points: +1
// Component: target_airport, Keyword: "ATL", Points: +2
// Component: deadline_proximity, Keyword: "<7d", Points: +1
// ───────────────────────────────────────
// Base Score: 7, Bonuses: 3, Final: 10
```

## Manual Score Override

Gonzalo can manually adjust score if AI got it wrong:

```typescript
export const overrideScore = mutation({
  handler: async (ctx, args: { opportunityId: string, newScore: number, reason: string }) => {
    const admin = await verifyAdmin(ctx); // Gonzalo or Jorge only

    const oldScore = await ctx.db.get(args.opportunityId).then(o => o.bim_score);

    await ctx.db.patch(args.opportunityId, {
      bim_score: args.newScore,
    });

    // Log the override
    await ctx.db.insert("activity_log", {
      actor_id: admin.id,
      action: "score_override",
      table_name: "opportunities",
      record_id: args.opportunityId,
      old_value: { bim_score: oldScore },
      new_value: { bim_score: args.newScore },
      details: { reason: args.reason },
      timestamp: new Date(),
    });
  }
});
```

## Future Enhancements

- **Claude classification:** Use Claude to classify BIM relevance (not just keywords)
- **Historical win rate:** Adjust scoring based on past outcomes
- **Team capability matching:** Boost score if we have team for specialty
- **Competitive analysis:** Reduce score if strong competitor likely involved

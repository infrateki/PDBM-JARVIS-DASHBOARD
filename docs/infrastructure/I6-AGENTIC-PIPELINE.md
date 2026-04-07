# I6: Agentic Memory Intake & File Watcher

## Overview
Jarvis runs on a Mac Mini and drops markdown files to `~/Documents/JarvisVault/incoming/` whenever new information is collected (meetings, decisions, research). A local file watcher detects new files, classifies them, and routes to Convex. Processed files move to `processed/` for archival.

**Stack:** Mac Mini | Node.js file watcher | Claude Agent SDK | Convex mutations | Markdown parsing

## File Structure

### Directory Tree
```
~/Documents/JarvisVault/
├── incoming/              # Watch this folder (new files land here)
│   ├── 2026-04-07-meeting-notes-atlanta-airport.md
│   ├── 2026-04-07-competitive-intel-JetBlue-partnership.md
│   └── 2026-04-07-decision-recommend-team-for-lax.md
├── processed/             # Archive (after ingestion)
│   ├── 2026-04-06-*.md
│   └── 2026-04-05-*.md
└── metadata.json          # Cumulative index of all files
```

### File Naming Convention
```
YYYY-MM-DD-[type]-[subject-slug].md

Types: (auto-detected from filename or content)
  - meeting-notes-[location/contact]
  - opportunity-[airport/firm]
  - decision-[decision-type]
  - competitive-intel-[firm/airport]
  - research-[topic]

Examples:
  2026-04-07-meeting-notes-jorge-weekly-standup.md
  2026-04-07-opportunity-mia-baggage-system-rfp.md
  2026-04-07-decision-gonzalo-to-lead-lga-proposal.md
  2026-04-07-competitive-intel-siemens-denver-win.md
  2026-04-07-research-target-airports-q2-review.md
```

## File Watcher Setup

### Installation (Mac Mini)
```bash
# Install Node.js if not present
brew install node@20

# Create JarvisVault structure
mkdir -p ~/Documents/JarvisVault/{incoming,processed}

# Install file watcher service
npm install -g chokidar-cli

# Or via npm in the project:
npm install chokidar dotenv
```

### Watcher Script (`scripts/file-watcher.js`)
```javascript
const chokidar = require("chokidar");
const fs = require("fs");
const path = require("path");
const { parseAndClassify } = require("./classifier");
const { pushToConvex } = require("./convex-client");

const watchDir = path.join(process.env.HOME, "Documents/JarvisVault/incoming");
const processedDir = path.join(process.env.HOME, "Documents/JarvisVault/processed");

// Watch for new files
const watcher = chokidar.watch(watchDir, {
  persistent: true,
  awaitWriteFinish: {
    stabilityThreshold: 2000, // Wait 2 sec for write to complete
    pollInterval: 100,
  },
});

watcher.on("add", async (filePath) => {
  try {
    console.log(`Detected: ${path.basename(filePath)}`);

    // Read file
    const content = fs.readFileSync(filePath, "utf-8");

    // Parse and classify
    const classified = await parseAndClassify(content, filePath);
    console.log(`Classified as: ${classified.type}`);

    // Push to Convex
    const result = await pushToConvex(classified);
    console.log(`Stored in Convex: ${result.id}`);

    // Archive
    const processedPath = path.join(
      processedDir,
      path.basename(filePath)
    );
    fs.renameSync(filePath, processedPath);
    console.log(`Archived to: ${processedPath}`);
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error);
    // On error, file stays in incoming/ for manual review
  }
});

console.log(`File watcher started. Monitoring: ${watchDir}`);
```

### Launch Agent (macOS Autostart)
Create `~/Library/LaunchAgents/com.jarvis.file-watcher.plist`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>Label</key>
    <string>com.jarvis.file-watcher</string>
    <key>ProgramArguments</key>
    <array>
      <string>/usr/local/bin/node</string>
      <string>/Users/jarvis/pdbm-command-central/scripts/file-watcher.js</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/var/log/jarvis-watcher-stdout.log</string>
    <key>StandardErrorPath</key>
    <string>/var/log/jarvis-watcher-stderr.log</string>
  </dict>
</plist>
```

Enable:
```bash
launchctl load ~/Library/LaunchAgents/com.jarvis.file-watcher.plist
launchctl start com.jarvis.file-watcher

# Monitor:
tail -f /var/log/jarvis-watcher-stdout.log
```

## File Classification

### Classifier Algorithm (`scripts/classifier.ts`)

```typescript
import Anthropic from "@anthropic-ai/sdk";

interface ClassifiedFile {
  type: "contact" | "opportunity" | "intel" | "meeting" | "decision";
  title: string;
  content: string;
  related_airports: string[];
  related_contacts: string[];
  related_opportunities: string[];
  summary: string;
  extracted_data: object;
  confidence: number;
}

async function parseAndClassify(
  fileContent: string,
  filePath: string
): Promise<ClassifiedFile> {
  const client = new Anthropic();

  // First pass: filename-based classification
  const filename = extractFilename(filePath);
  const type = detectTypeFromFilename(filename);

  // Second pass: Claude analyzes content
  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1000,
    system: `You are a metadata extractor for PDBM Command Central. Analyze the provided text and extract:
      1. Document type: contact, opportunity, intel, meeting, or decision
      2. Title/headline
      3. Related airports (2-letter codes)
      4. Related contacts (names)
      5. Related opportunities (project names)
      6. Executive summary (2-3 sentences)
      7. Any structured data (dates, values, decisions)

      Return as JSON.`,
    messages: [
      {
        role: "user",
        content: `Analyze this file:\n\nFilename: ${filename}\n\nContent:\n${fileContent.substring(0, 5000)}`,
      },
    ],
  });

  const parsed = JSON.parse(response.content[0].text);

  return {
    type: parsed.type || type,
    title: parsed.title || filename.replace(/\.md$/, ""),
    content: fileContent,
    related_airports: parsed.related_airports || [],
    related_contacts: parsed.related_contacts || [],
    related_opportunities: parsed.related_opportunities || [],
    summary: parsed.summary || "",
    extracted_data: parsed.structured_data || {},
    confidence: parsed.confidence || 0.8,
  };
}

function detectTypeFromFilename(filename: string): string {
  if (filename.includes("meeting") || filename.includes("notes"))
    return "meeting";
  if (filename.includes("opportunity") || filename.includes("rfp"))
    return "opportunity";
  if (filename.includes("decision")) return "decision";
  if (filename.includes("intel") || filename.includes("competitive"))
    return "intel";
  if (filename.includes("contact") || filename.includes("firm"))
    return "contact";
  return "meeting"; // default
}
```

## Routing to Convex

### Type-Specific Handlers

#### Meeting Notes → open_threads + jarvis_messages
```typescript
async function routeMeeting(classified: ClassifiedFile) {
  // 1. Find or create thread for the meeting
  const thread = await convex.mutations.createOpenThread({
    context_type: "meeting",
    context_id: `meeting_${Date.now()}`,
    title: classified.title,
    tags: classified.related_airports,
  });

  // 2. Store as message
  await convex.mutations.createMessage({
    thread_id: thread.id,
    role: "system",
    content: classified.content,
    message_type: "meeting_notes",
  });

  // 3. Extract action items and escalate if needed
  const actionItems = extractActionItems(classified.content);
  for (const action of actionItems) {
    if (action.assigned_to === "Jorge") {
      // Create T3 escalation
      await escalateToJorge(action.description);
    }
  }
}
```

#### Opportunity → opportunities table
```typescript
async function routeOpportunity(classified: ClassifiedFile) {
  const opp = await convex.mutations.createOpportunity({
    title: classified.title,
    source: "jarvis",
    description: classified.content,
    airport: classified.related_airports[0] || null,
    deadline: extractDeadline(classified.extracted_data),
    estimated_value: classified.extracted_data.value || null,
    bim_score: await calculateBIMScore(classified.content),
    created_at: new Date(),
  });

  // Link related contacts
  for (const contactName of classified.related_contacts) {
    const contact = await findOrCreateContact(contactName);
    await linkContactToOpportunity(contact.id, opp.id);
  }

  return opp;
}
```

#### Competitive Intel → competitive_intel table
```typescript
async function routeIntel(classified: ClassifiedFile) {
  await convex.mutations.createCompetitiveIntel({
    type: classified.extracted_data.intel_type || "market_trend",
    title: classified.title,
    description: classified.summary,
    source: classified.extracted_data.source || "jarvis",
    related_airports: classified.related_airports,
    related_competitors: classified.extracted_data.competitors || [],
    confidence: classified.confidence > 0.8 ? "high" : "medium",
    discovered_at: new Date(),
    impact_level: classified.extracted_data.impact || "medium",
    created_by: "jarvis",
  });
}
```

#### Decision → open_threads + escalations
```typescript
async function routeDecision(classified: ClassifiedFile) {
  // 1. Create decision thread
  const thread = await convex.mutations.createOpenThread({
    context_type: "decision",
    context_id: `decision_${Date.now()}`,
    title: classified.title,
    status: "active",
  });

  // 2. Store decision details as message
  await convex.mutations.createMessage({
    thread_id: thread.id,
    role: "system",
    content: classified.content,
    message_type: "decision",
  });

  // 3. If decision impacts Jorge, escalate to T2
  if (
    classified.extracted_data.assigned_to === "Jorge" ||
    classified.extracted_data.priority === "high"
  ) {
    await convex.mutations.escalate({
      thread_id: thread.id,
      from_level: "T1",
      to_level: "T2",
      trigger_rule: "Decision requires Jorge approval",
    });
  }
}
```

#### Contact → contacts table
```typescript
async function routeContact(classified: ClassifiedFile) {
  const contact = await convex.mutations.createContact({
    name: classified.title,
    email: classified.extracted_data.email || null,
    phone: classified.extracted_data.phone || null,
    company: classified.extracted_data.company || null,
    role: classified.extracted_data.role || null,
    source: "jarvis",
    notes: classified.content,
    tags: [...(classified.extracted_data.tags || [])],
  });

  // Link to opportunity if mentioned
  if (classified.related_opportunities.length > 0) {
    const opp = await findOpportunityByName(
      classified.related_opportunities[0]
    );
    if (opp) {
      await linkContactToOpportunity(contact.id, opp.id);
    }
  }

  return contact;
}
```

## File Examples

### Example 1: Meeting Notes
```markdown
# Weekly Standup - Jorge & Gonzalo

**Date:** 2026-04-07
**Attendees:** Jorge (CEO), Gonzalo (Manager)
**Duration:** 30 min

## Topics Discussed

1. **LAX Proposal Status** (LAX airport project)
   - Gonzalo to submit proposal by 2026-04-15
   - BIM coordination with Julio starting next week
   - Expected decision: 2026-05-01

2. **MIA Pipeline Review**
   - 3 new opportunities discovered this week (SAM.gov, Bonfire)
   - All scored ≥6 (HIGH quality)
   - Recommend assigning Julio to CDE review

3. **Teaming Strategy**
   - Siemens expressed interest in LAX (competitive threat)
   - Proposed teaming with AECOM for MEP scope
   - Jorge approved: proceed with AECOM discussions

## Action Items

- [ ] Gonzalo: Submit LAX proposal (Due: 2026-04-15)
- [ ] Julio: Start BIM coordination for LAX (Start: 2026-04-10)
- [ ] Jorge: Call AECOM PM (Due: 2026-04-08)

## Next Meeting

2026-04-14 (same time)
```

**Extracted:**
- Type: meeting
- Airports: LAX, MIA
- Contacts: Gonzalo, Julio, AECOM PM
- Action items (escalate assignment to Jorge: "Call AECOM PM")
- Decision: Approved AECOM teaming

### Example 2: Competitive Intel
```markdown
# Competitive Intelligence: Siemens at LAX

**Date:** 2026-04-07
**Source:** Gonzalo conversation with airport contact
**Confidence:** High

## Summary

Siemens has approached Los Angeles International Airport (LAX) with a proposal for the Terminal Modernization project. Their offering includes integrated building controls and automation, which directly competes with our BIM-centric approach.

## Details

- **Competitor:** Siemens
- **Project:** LAX Terminal Modernization
- **Scope:** Building controls, MEP automation
- **Estimated Value:** $2-3M (estimated)
- **Timeline:** Decision by Q3 2026

## Threat Assessment

- Siemens has strong automation credentials
- LAX likely to evaluate both traditional MEP + our BIM approach
- Recommend teaming with MEP partner to strengthen position

## Recommended Actions

1. Accelerate LAX proposal timeline
2. Contact AECOM (proposed teaming partner) this week
3. Research Siemens' recent LAX references

---

**Risk Level:** Medium
**Impact on PDBM:** Potential deal loss if not addressed
```

**Extracted:**
- Type: intel
- Competitor: Siemens
- Related airport: LAX
- Impact: Medium
- Recommendations logged for escalation

## Processing Checklist

When a file lands in `incoming/`:

1. **File watcher detects** → Logs filename
2. **Content read** → Parsed as markdown
3. **Classified** → Type detected (meeting, opportunity, intel, decision, contact)
4. **Related records extracted** → Airports, contacts, opportunities
5. **Routed to Convex** → Stored in appropriate table + threads
6. **Activity logged** → activity_log entry created
7. **Escalations triggered** → If T2+ needed (Jorge alerts)
8. **Archived** → Moved to `processed/YYYY-MM-DD/`
9. **Index updated** → metadata.json includes reference

## Error Handling

### If File Stays in `incoming/`
Problem: Parser failed or unsupported format

**Solution:**
1. Check `/var/log/jarvis-watcher-stderr.log`
2. Manually review file content
3. Fix and move to `processed/` if OK, delete if spam
4. Or re-run parser with updated rules

### If Convex Push Fails
Problem: Network error or schema mismatch

**Solution:**
1. File stays in `incoming/`, watcher logs error
2. Check Convex dashboard for schema issues
3. Retry via: `node scripts/retry-failed.js filename.md`

## Manual Ingestion (Backfill)

To ingest existing files from Obsidian vault or desktop:
```bash
# Copy files to incoming/
cp ~/Obsidian/vault/*.md ~/Documents/JarvisVault/incoming/

# Watcher auto-processes them
# Monitor: tail -f /var/log/jarvis-watcher-stdout.log
```

## Metrics & Monitoring

Monitor via Convex dashboard:
- Files processed per day (query activity_log)
- Classification accuracy (manual spot-check)
- Escalations triggered (open_threads count)
- Processing latency (<5 sec per file)

Alert if:
- 0 files processed in 24 hours (watcher may be down)
- >5 errors in /var/log/ (schema or API issues)
- Escalation queue grows >10 items (needs Jorge attention)

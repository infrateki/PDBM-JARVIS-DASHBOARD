# Migration Plan: From Legacy Systems to Convex

## Overview
Migrate ~150 unique data objects from 4 sources into PDBM Command Central. Sources: Supabase (pdbm-jarvis), GHL (9 opportunities), Obsidian Vault (40 items), Desktop files (78 files). Plan spans 2 weeks, completed before Phase 1 launch.

**Timeline:** Week 1 (Apr 8-12) data extraction, Week 2 (Apr 13-19) import + validation

## Data Inventory

### Source 1: Supabase (pdbm-jarvis project)
**What:** Existing pipeline data
**Count:** ~50 records
**Contents:**
- 9 opportunities (early-stage leads)
- 15 contacts (relationships)
- 20 document references (PDFs, spreadsheets)
- 6 archived threads (past discussions)

**Status:** Owned by Jarvis, migrating to Convex
**Priority:** HIGH (production data)
**Complexity:** Medium (schema mapping needed)

### Source 2: GoHighLevel (app.masterleads.pro)
**What:** Sales pipeline
**Count:** 9 opportunities
**Contents:**
- Pipeline stage data
- Contact fields (name, email, phone)
- Custom fields (BIM score, client notes)
- Activity timeline

**Status:** Live; read via GHL API
**Priority:** CRITICAL (current deals)
**Complexity:** High (bidirectional sync setup)

### Source 3: Obsidian Vault
**What:** Unstructured knowledge base
**Count:** ~40 files
**Contents:**
- 18 airport profiles (ATL, LAX, MIA, etc.)
- 11 firm profiles (competitors, partners)
- 11 opportunity notes (early research)
- Decision logs, meeting notes

**Status:** Archived; Jorge owns
**Priority:** MEDIUM (reference data)
**Complexity:** High (manual review + classification)

### Source 4: Desktop Files
**What:** Downloads, documents, spreadsheets
**Count:** ~83 files
**Contents:**
- 78 PDF files (RFPs, proposals, past performance)
- 5 spreadsheets (contact lists, scoring data)

**Status:** Unorganized; various locations
**Priority:** MEDIUM (supporting docs)
**Complexity:** High (dedup + organization)

### Summary
```
Source               | Count | Type       | Effort  | Risk
Supabase            | 50    | Structured | Medium  | Low
GHL                 | 9     | API        | Medium  | Medium
Obsidian            | 40    | Unstructured| High   | Medium
Desktop Files       | 83    | Unstructured| High   | High
─────────────────────────────────────────────────────
TOTAL               | 182   | Mixed      | High   | Medium
```

Estimated unique records after dedup: ~150

## Week 1: Data Extraction (Apr 8-12)

### Day 1-2: Supabase Export
**Owner:** Julio

```bash
# Export full Supabase project
pg_dump postgres://user:pwd@db.supabase.co:5432/postgres \
  --data-only \
  --table=opportunities \
  --table=contacts \
  --table=documents \
  > supabase_dump.sql

# Convert to JSON for transformation
psql -h localhost -d temp_db -f supabase_dump.sql
# Then export as JSON

# Map to Convex schema
# Input: supabase_opportunities → Output: convex_opportunities.jsonl
```

**Output Files:**
- `data/supabase_opportunities.jsonl` (9 opps)
- `data/supabase_contacts.jsonl` (15 contacts)
- `data/supabase_documents.jsonl` (20 refs)
- `data/migration_log.md` (mapping notes)

### Day 2: GHL API Export
**Owner:** Julio

```javascript
// scripts/export-ghl.js
const fetch = require('node-fetch');

const GHL_API_KEY = process.env.GHL_API_KEY;
const LOCATION_ID = 'qEBUCUfMOYfwnWI8huL6';

async function exportGHL() {
  // 1. Fetch all contacts from GHL
  const response = await fetch(
    `https://api.gohighlevel.com/v2/contacts?locationId=${LOCATION_ID}&limit=200`,
    { headers: { Authorization: `Bearer ${GHL_API_KEY}` } }
  );
  const data = await response.json();

  // 2. Filter for opportunities (has pipeline association)
  const opps = data.contacts
    .filter(c => c.pipelineId)
    .map(c => ({
      ghl_id: c.id,
      title: c.firstName + ' ' + c.lastName, // Opp name
      stage: c.stage,
      probability: c.probability || 0,
      value: c.customFields?.find(f => f.id === 'value')?.value || null,
      deadline: c.customFields?.find(f => f.id === 'deadline')?.value || null,
      notes: c.notes || '',
      contacts: [c.email, c.phone],
    }));

  // 3. Output JSONL
  const fs = require('fs');
  fs.writeFileSync(
    'data/ghl_opportunities.jsonl',
    opps.map(o => JSON.stringify(o)).join('\n')
  );

  return opps;
}

exportGHL();
```

**Output Files:**
- `data/ghl_opportunities.jsonl` (9 opps)
- `data/ghl_opportunities_raw.json` (full GHL API response, for reference)

### Day 3-4: Obsidian Vault Export
**Owner:** Gonzalo

```bash
# Export Obsidian vault as markdown files
# Location: ~/Obsidian/PDBM Vault

cd ~/Obsidian/PDBM\ Vault
find . -name "*.md" | xargs -I {} cp {} /tmp/obsidian-export/{}

# Total: ~40 files
ls -la /tmp/obsidian-export/ | wc -l
# Output: 40

# Create index
cat > /tmp/obsidian-export/INDEX.md << EOF
# Obsidian Vault Export - $(date)

Airports: 18 files (ATL, LAX, MIA, ...)
Firms: 11 files (AECOM, Siemens, ...)
Opportunities: 11 files (research, early stage)
Meeting Notes: varies
Decision Logs: varies

Total: ~40 files
EOF

# Copy to data directory
cp -r /tmp/obsidian-export data/obsidian-vault-export/
```

**Output Files:**
- `data/obsidian-vault-export/` (40 .md files)
  - `airports/` (18 files: ATL.md, LAX.md, etc.)
  - `firms/` (11 files: AECOM.md, etc.)
  - `opportunities/` (11 files)
  - `meetings/` (varies)
  - `decisions/` (varies)
- `data/obsidian_index.json` (manifest with file types)

### Day 4-5: Desktop Files Organization
**Owner:** Julio

```bash
# Scan Downloads, Documents, Desktop
find ~/Downloads -type f \( -name "*.pdf" -o -name "*.xlsx" -o -name "*.doc*" \) | head -100
find ~/Documents -type f \( -name "*.pdf" -o -name "*.xlsx" \) | head -50

# Create local mirror
mkdir -p data/desktop-files-{downloads,documents,desktop}
cp ~/Downloads/*.pdf data/desktop-files-downloads/ 2>/dev/null
cp ~/Downloads/*.xlsx data/desktop-files-downloads/ 2>/dev/null
cp ~/Documents/*.pdf data/desktop-files-documents/ 2>/dev/null
# etc.

# Generate manifest with file info
cd data/desktop-files-*
for file in *; do
  echo "$file | $(stat -f%z $file bytes) | $(file -b $file)"
done > manifest.txt

# Total inventory
find data/desktop-files-* -type f | wc -l
# Expected: ~83 files
```

**Output Files:**
- `data/desktop-files-downloads/` (52 files)
- `data/desktop-files-documents/` (21 files)
- `data/desktop-files-manifest.txt` (inventory + file info)

### Deduplication (End of Week 1)

```javascript
// scripts/find-duplicates.js
const fs = require('fs');
const crypto = require('crypto');

function getDirFiles(dir) {
  let files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile()) {
      files.push({
        path: `${dir}/${entry.name}`,
        name: entry.name,
        size: fs.statSync(`${dir}/${entry.name}`).size,
        hash: hashFile(`${dir}/${entry.name}`),
      });
    } else if (entry.isDirectory()) {
      files = files.concat(getDirFiles(`${dir}/${entry.name}`));
    }
  }
  return files;
}

function hashFile(path) {
  const buffer = fs.readFileSync(path);
  return crypto.createHash('md5').update(buffer).digest('hex');
}

// Find duplicates by hash
const allFiles = getDirFiles('data/desktop-files-*');
const byHash = {};
allFiles.forEach(f => {
  if (!byHash[f.hash]) byHash[f.hash] = [];
  byHash[f.hash].push(f);
});

const duplicates = Object.values(byHash).filter(g => g.length > 1);

console.log(`Total files: ${allFiles.length}`);
console.log(`Duplicates found: ${duplicates.length} groups`);
duplicates.forEach(group => {
  console.log(`  Hash ${group[0].hash}:`);
  group.forEach(f => console.log(`    - ${f.path} (${f.size} bytes)`));
});

// Output for manual review
fs.writeFileSync('data/duplicates-report.json', JSON.stringify(duplicates, null, 2));
```

**Output:**
- `data/duplicates-report.json` (manual review list)
- Remove 5-10 obvious duplicates (same filename, same hash)
- Keep unique files: ~75 files

## Week 2: Data Import & Validation (Apr 13-19)

### Day 1: Schema Mapping

Create transformation scripts for each source:

```javascript
// Transform: Supabase → Convex Schema
// File: scripts/transform-supabase.js

const supabaseOpp = {
  id: "opp_123",
  title: "LAX Terminal Modernization",
  description: "...",
  created_at: "2026-03-15",
  deadline: "2026-05-30",
  value: 1500000,
  // ... other fields
};

const convexOpp = {
  title: supabaseOpp.title,
  description: supabaseOpp.description,
  source: "supabase_migration",
  deadline: new Date(supabaseOpp.deadline),
  value: supabaseOpp.value,
  airport: classifyAirport(supabaseOpp.title), // "LAX"
  bim_score: calculateScore(supabaseOpp), // Auto-score based on description
  status: "open",
  created_at: new Date(supabaseOpp.created_at),
  updated_at: new Date(),
  ghl_id: null, // Will link during GHL sync
};

function classifyAirport(title) {
  const codes = ['LAX', 'ATL', 'MIA', ...];
  for (const code of codes) {
    if (title.toUpperCase().includes(code)) return code;
  }
  return null;
}

function calculateScore(opp) {
  // Use existing scoring algorithm
  // Result: 0-10
  return 6; // placeholder
}
```

### Day 2-3: Batch Import (Development)

**Step 1: Test in local dev environment**

```bash
# Start Convex dev
npx convex dev

# In parallel terminal: Run import script
node scripts/import-all.js --env=dev --dry-run
# Output: "Would import 150 records, found 23 conflicts"

# Fix conflicts, re-run without --dry-run
node scripts/import-all.js --env=dev
# Output: "Imported 150 records successfully"

# Validation checks
npm run test:migration
# Tests: duplicate detection, referential integrity, score calculation
```

**Step 2: Import into Staging (Vercel preview)**

```bash
# Deploy staging build
vercel deploy --prebuilt --prod=false

# In staging:
npx convex env set IMPORT_ENABLED true
# Trigger import via API
curl -X POST https://pdbm-staging.vercel.app/api/admin/import \
  -H "X-API-Key: $ADMIN_KEY"

# Monitor: Check activity_log for import entries
```

**Step 3: Validate in Staging**

```bash
# Checklist:
# ✓ All 150 records imported
# ✓ No duplicate opportunities (by title)
# ✓ All contacts linked to opportunities
# ✓ All documents linked to opportunities
# ✓ Airport classifications correct (random spot check)
# ✓ BIM scores calculated (range 0-10)
# ✓ Activity log shows "import_batch" entries
# ✓ No referential integrity errors

# Run validation script
npm run validate:migration --env=staging

# Check counts
curl https://pdbm-staging.convex.cloud/api/opportunities/count
# Expected: 150
```

### Day 4: GHL Sync Linking

Connect imported opportunities to GHL records:

```javascript
// scripts/link-ghl.js
async function linkGHLRecords() {
  const ghlOpps = await fetchFromGHL();

  for (const ghlOpp of ghlOpps) {
    // Match by email or title
    const convexOpp = findOpportunitiesByContact(ghlOpp.contactEmail);

    if (convexOpp.length === 1) {
      // Perfect match: link
      await ctx.db.patch(convexOpp[0]._id, {
        ghl_id: ghlOpp.id,
      });
      console.log(`Linked: ${convexOpp[0].title} ↔ GHL ${ghlOpp.id}`);
    } else if (convexOpp.length > 1) {
      // Ambiguous: flag for manual review
      console.warn(`Ambiguous match for ${ghlOpp.id}: ${convexOpp.map(o => o.title).join(', ')}`);
    } else {
      // No match: create new in Convex from GHL
      await createFromGHL(ghlOpp);
      console.log(`Created: ${ghlOpp.name} from GHL`);
    }
  }
}
```

### Day 5: Obsidian Vault Classification

Process Obsidian files through Jarvis file watcher:

```bash
# Copy Obsidian vault to file watcher input
cp -r data/obsidian-vault-export/* ~/Documents/JarvisVault/incoming/

# Monitor file watcher
tail -f /var/log/jarvis-watcher-stdout.log

# Expected output:
# - 18 airport files → contacts table (location records)
# - 11 firm files → teaming_relationships table
# - 11 opportunity files → open_threads + jarvis_messages
# - Meeting notes → open_threads + jarvis_messages

# Wait for all files to be processed
# Check: ~/Documents/JarvisVault/processed/ should have all files

# Verify counts
curl -X POST https://pdbm.infratek.ai/api/admin/count-by-source \
  -H "Authorization: Bearer $JWT"
# Expected: source="jarvis" count ≈ 40
```

### Day 6: Desktop Files Ingestion

Upload and link desktop files to opportunities:

```javascript
// scripts/ingest-desktop-files.js
const fs = require('fs');
const path = require('path');

async function ingestDesktopFiles() {
  const filesDir = 'data/desktop-files-*';
  const files = findAllFiles(filesDir);

  for (const file of files) {
    // 1. Classify by name and type
    const meta = classifyFile(file);
    console.log(`Processing: ${file.name} → ${meta.type}`);

    // 2. Link to opportunity if mentioned in filename
    const opportunityId = findOpportunityInFilename(file.name);
    if (opportunityId) {
      // Upload to documents table
      const doc = await uploadDocument(file, opportunityId, meta);
      console.log(`  → Linked to opportunity: ${opportunityId}`);
    } else {
      // Store as general document
      const doc = await uploadDocument(file, null, meta);
      console.log(`  → Stored as general document`);
    }
  }
}

function classifyFile(file) {
  const ext = path.extname(file.path);
  if (ext === '.pdf') return { type: 'rfp_or_proposal', mime: 'application/pdf' };
  if (ext === '.xlsx') return { type: 'spreadsheet', mime: 'application/vnd.ms-excel' };
  if (ext === '.docx') return { type: 'proposal', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  return { type: 'other', mime: 'application/octet-stream' };
}

ingestDesktopFiles();
```

### Day 7: Final Validation & Go-Live

**Final Checklist:**

```markdown
## Migration Validation Checklist

### Data Counts
- [ ] Opportunities: 150 ✓
- [ ] Contacts: 50+ ✓
- [ ] Documents: 75+ ✓
- [ ] Activity logs: All import entries present ✓

### Data Integrity
- [ ] No duplicate opportunities (by title) ✓
- [ ] All contacts have at least one opp link ✓
- [ ] All documents have opportunity link or are general ✓
- [ ] BIM scores in range 0-10 ✓
- [ ] Dates are valid (no future deadlines >1 year) ✓

### Links & References
- [ ] GHL opportunities linked (9 records) ✓
- [ ] Obsidian vault fully processed ✓
- [ ] Desktop files organized & linked ✓
- [ ] Teaming relationships imported ✓

### Performance
- [ ] Dashboard loads <2s ✓
- [ ] Opportunity search works ✓
- [ ] Weekly digest generation works ✓
- [ ] No orphaned records in DB ✓

### Backup & Rollback
- [ ] Pre-migration snapshot taken ✓
- [ ] Supabase backup available ✓
- [ ] Rollback procedure documented ✓

### User Testing
- [ ] Jorge: Can view all opportunities ✓
- [ ] Gonzalo: Can add notes ✓
- [ ] Julio: Can view documents ✓

**Status:** READY FOR PRODUCTION
**Approved by:** Jorge
**Date:** 2026-04-19
**Rollback plan:** Restore Convex snapshot from Apr 12
```

## Rollback Procedure (If Needed)

**If data corruption detected post-migration:**

1. **Immediate:** Disable GHL sync (pause cron)
2. **Convex dashboard:** Select April 7 snapshot, click "Restore"
3. **Wait:** 2-3 minutes for restore to complete
4. **Verify:** Check dashboard, confirm data is from Apr 7
5. **Investigation:** Review migration logs for what went wrong
6. **Re-run:** Fix issue in import script, re-migrate (skip already-imported)
7. **Notify:** Email to Jorge with summary

**Estimated recovery time:** 10-15 minutes

## Post-Migration Monitoring

**Week 1 Post-Launch:**
- Daily health check: All tables have expected row counts
- Monitor GHL sync: Ensure new opportunities import correctly
- Watch activity logs: Spot any import-related issues

**Monthly Review:**
- Archive old Supabase data (after 30 days, if stable)
- Review scorecard items for accuracy
- Spot-check 10 random opportunities for data quality

## Known Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|-----------|
| Duplicate opps not caught | Medium | Low (manual dedup in Week 3) | Fuzzy matching in dedup script |
| GHL link mismatches | Low | Medium (manual linking) | Human review + approval |
| Missing deadlines | Medium | Low (dates auto-filled or null) | Validation rule + alerts |
| Orphaned documents | Low | Low (searchable, not linked) | Quarterly cleanup task |
| File encoding issues | Low | Low (corrupt files excluded) | Skip unreadable files |

## Success Criteria

- [ ] 150+ unique records migrated
- [ ] 0 referential integrity errors
- [ ] <2s page load time on dashboard
- [ ] GHL sync functional and tested
- [ ] Jorge approves data quality
- [ ] Rollback procedure documented

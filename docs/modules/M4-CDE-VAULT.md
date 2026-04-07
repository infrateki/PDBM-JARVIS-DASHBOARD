# M4: CDE Vault (Document Management)

## Purpose
Centralized document management at `/vault`. Hierarchical folder structure for BIM proposals, RFQs, competitive intelligence, and project files. Full-text search, AI-powered summaries, metadata extraction, and auto-processing pipeline. Single source of truth for all opportunity-linked documents.

## User Stories

- **As Jorge**, I want documents organized in a logical hierarchy (opportunities → company → intelligence → proposals → campaigns → incoming) so I can find critical files quickly.
- **As Jorge**, I want each file to show a type badge, AI-generated summary, and key metadata (date, size, linked opportunities) so I understand file relevance without opening it.
- **As Jorge**, I want full-text search across all documents (by filename, content, metadata) so I can find references to specific airports, competitors, or BIM requirements.
- **As Jorge**, I want file naming convention enforced (e.g., "[AIRPORT]_[TYPE]_[DATE]_[VERSION]") so the vault stays organized and searchable.
- **As Jorge**, I want auto-processing for incoming files (OCR, metadata extraction, opportunity linking, summary generation) so I spend zero time on file administration.
- **As Jorge**, I want to link documents to opportunities and export a proposal package (PDF bundle) for delivery to stakeholders.

## UI Components

### Folder Structure Browser (Left Sidebar)
- **Hierarchical Tree**:
  - Opportunities (folder) → [Opportunity Name] (folder) → Company (folder) → Intelligence, Proposals, Campaigns (folders)
  - Incoming (folder)
  - Templates (folder)
  - Archive (folder)
- **Expand/Collapse**: Click arrow to toggle folder visibility
- **Folder Count**: Badge showing file count in each folder
- **Add Folder**: Right-click context menu or "+" button to create new folder
- **Breadcrumb**: Show current path at top (e.g., "Opportunities > MIA Expansion > American Airlines > Proposals")

### File List (Main Panel)
- **Card or Table View** (toggle top-right):
  - **Card View**: Grid layout, 3-4 cards per row on desktop, 1 per row on mobile
  - **Table View**: Sortable columns (filename, type, date modified, size, summary preview)
- **File Card**:
  - **Filename + Extension**: Bold header with icon (PDF, PPT, DOCX, XLS, PNG, etc.)
  - **Type Badge**: Proposal, RFQ, Spec, Competition Analysis, BIM Model, Estimate, Contract, Intelligence
  - **Date Modified**: "3d ago" or actual date
  - **Size**: "2.4 MB"
  - **AI Summary**: 1-2 sentence snippet (truncated, expandable)
  - **Linked Opportunities**: List of opportunity names with chip badges
  - **Quick Actions**: Download, Preview, Link to Opportunity, Delete (with confirmation), Share (copy link)
- **Sorting**: By date, filename, type, size (A-Z or Z-A)

### Search Bar
- **Global Search**: Text input at top of main panel
- **Search Results**: Returns matching files by filename, content (full-text), or metadata
- **Search Facets** (left sidebar when search active):
  - File Type (Proposal, RFQ, etc.)
  - Date Range (This Week, This Month, Last 3 Months, All Time)
  - Size Range (Small <1MB, Medium, Large >10MB)
  - Linked Opportunity (checkbox list)
- **Auto-Complete**: Suggestions as user types (files, folders, opportunities)

### File Preview / Detail Modal
- **Header**: Filename, type badge, date, size, file path
- **Tabs**:
  - **Preview**: Embedded PDF/Doc viewer or image gallery (PDFs use PDF.js)
  - **Summary**: AI-generated summary (key topics, action items, decision points, stakeholders mentioned)
  - **Metadata**: Extracted fields (airport, company, value amount, BIM requirements, deadlines, contacts)
  - **Linked Opportunities**: List of opportunities this file is associated with, link button to edit
  - **History**: Version history (if versioned), edit log, who viewed when
- **Actions**: Download, Open in External App, Download as PDF (if format allows), Copy Link to Clipboard

### File Upload Zone
- **Drag-Drop Area**: Top of main panel or dedicated upload modal
- **File Input**: Select multiple files or drop from Finder/Explorer
- **Upload Progress**: Progress bar per file, estimated time remaining
- **Post-Upload**: Auto-processing starts (OCR, metadata extraction, summary generation, opportunity linking suggestion)
- **Naming Convention Modal**: If filename doesn't match convention [AIRPORT]_[TYPE]_[DATE]_[VERSION], prompt user to rename or auto-suggest

### Proposal Package Export
- **Modal**: Select documents to bundle, set cover page (company logo, cover letter), order documents
- **Output**: Single PDF with TOC, all selected documents combined, metadata and linked opportunities in appendix
- **Email Integration**: Option to email PDF directly to contacts (requires contact email)

### Template Library
- **Folder**: Pre-made proposal templates, RFQ response templates, assessment templates
- **Template Card**: Name, description, industry/type, "Use This Template" button
- **Template Use**: Clicking "Use" creates copy in working opportunity folder

## Data Model References

- **File**: id, filename, file_type (proposal|rfq|spec|competition|bim_model|estimate|contract|intelligence|other), s3_url, size_bytes, content_text (for full-text search), created_at, updated_at, uploaded_by
- **FileMetadata**: id, file_id, extracted_text (OCR), summary, keywords, airport_codes, company_names, value_amount, deadline, bim_requirements, stakeholders_mentioned, confidence_score, extraction_date
- **FileOpportunityLink**: id, file_id, opportunity_id, link_type (proposal|intelligence|contract|other), created_at
- **FolderStructure**: id, parent_id, folder_name, opportunity_id (optional), created_at
- **DocumentVersion**: id, file_id, version_number, s3_url, change_summary, created_by, created_at

## API Endpoints (Convex)

### Queries
- `listFiles(folder_id: string, sort?: string)` → [File + FileMetadata]
- `getFolderStructure()` → nested folder tree with file counts
- `searchFiles(query: string, filters?: {file_type?, date_range?, size_range?, opportunity_id?})` → [File]
- `getFileDetail(file_id: string)` → File + FileMetadata + [linked Opportunities] + DocumentVersion history
- `getFilePreviewUrl(file_id: string)` → signed S3 URL
- `extractFileMetadata(file_id: string)` → FileMetadata (triggers async processing)

### Mutations
- `uploadFile(filename: string, file_type: string, file_content: Blob)` → File (returns presigned URL, triggers processing)
- `updateFileMetadata(file_id: string, metadata: {...})` → void
- `linkFileToOpportunity(file_id: string, opportunity_id: string, link_type: string)` → void
- `unlinkFileFromOpportunity(file_id: string, opportunity_id: string)` → void
- `renameFile(file_id: string, new_filename: string)` → File
- `deleteFile(file_id: string)` → void
- `createFolder(parent_id?: string, folder_name: string, opportunity_id?: string)` → void
- `generateProposalPackage(file_ids: [string], opportunity_id?: string)` → PDF blob / presigned download URL
- `createFileVersion(file_id: string, file_content: Blob, change_summary: string)` → DocumentVersion

## Auto-Processing Pipeline

**Trigger**: File uploaded via `/vault` upload zone
**Steps**:
1. **Naming Validation**: Check filename against [AIRPORT]_[TYPE]_[DATE]_[VERSION] pattern; if no match, suggest rename
2. **OCR/Content Extraction**: Extract text from PDF/image (Tesseract or AWS Textract), store in File.content_text
3. **Metadata Extraction**: Parse extracted text for airport codes, company names, dates, values, BIM reqs, stakeholder emails (using prompt-engineered Claude function or NER pipeline)
4. **Summary Generation**: Claude API call to generate 1-2 sentence summary from extracted content
5. **Keyword Tagging**: Extract 3-5 keywords from content
6. **Opportunity Linking Suggestion**: Query Opportunities collection; if airport or company mentions found, suggest linking
7. **Completion**: User receives notification with summary, metadata, and suggested links; can approve or edit

## Acceptance Criteria

- [ ] Folder structure renders with hierarchy (Opportunities > [Name] > [Subfolders]), expand/collapse functional
- [ ] File list displays cards/table with all fields (filename, type, date, size, AI summary, linked opportunities)
- [ ] Search: full-text returns matching files by filename, content snippet, or metadata; facets filter results correctly
- [ ] File preview: PDF displays with zoom/pan, DOCX/PPT show rendered preview, metadata tab shows extracted fields
- [ ] File upload: drag-drop accepts multiple files, progress bar shows upload status, naming convention modal appears for non-conforming filenames
- [ ] Metadata extraction: OCR text visible in preview, summary readable (1-2 sentences), airport/company/date correctly identified
- [ ] Link to Opportunity: file can be linked/unlinked from one or more opportunities, relationship appears in opportunity brief
- [ ] Proposal package export: select 3+ files, PDF combines them with TOC, cover page customizable, email delivery functional
- [ ] Template library: 5+ templates available, "Use Template" creates working copy in opportunity folder
- [ ] Mobile responsive: folder tree collapses on small screens, file list stacks vertically, preview modal full-screen
- [ ] Search performance: 500+ files searchable within 2s
- [ ] S3 integration: files securely stored, signed URLs prevent unauthorized access, versioning tracked

## Dependencies

- Convex collections: File, FileMetadata, FolderStructure, FileOpportunityLink, DocumentVersion
- File Storage: AWS S3 or Convex file storage
- OCR: Tesseract.js or AWS Textract
- PDF Viewer: PDF.js (open-source)
- Search: Convex full-text search or Typesense
- AI Summarization: Claude API (Convex function)
- UI components: shadcn Card, Modal, Button, Input, Tabs
- Drag-drop: react-dropzone for upload

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

# M8: Jarvis Chat (AI Assistant)

## Purpose
Persistent AI chat interface at `/jarvis` (and mobile-friendly chat sidebar on all pages). Jarvis is an always-available assistant for Jorge: answers business questions, executes platform actions, generates content, researches intelligence, processes documents, and updates the platform state. Persona defined in SOUL.md: sharp, confident, warm. Autonomous action execution list ensures explicit permission before high-stakes changes.

## User Stories

- **As Jorge**, I want to ask Jarvis questions about my pipeline, deals, contacts, and market so I get instant intelligence without navigating modules.
- **As Jorge**, I want Jarvis to execute platform actions (move opportunity to next stage, update contact temperature, create action item) via natural language so I can operate the platform hands-free.
- **As Jorge**, I want Jarvis to generate content (emails, proposals, briefing notes) so I can accelerate communication without context switching to Content Studio.
- **As Jorge**, I want Jarvis to run research tasks (competitive analysis, market trends, contact intelligence) so I get curated insights specific to my business.
- **As Jorge**, I want Jarvis to process files (upload, summarize, extract metadata, link to opportunities) so my vault stays organized with minimal effort.
- **As Jorge**, I want Jarvis to always ask for confirmation before executing high-stakes actions (delete, send external message, archive deal) so I maintain control and prevent mistakes.

## UI Components

### Chat Interface (Left Sidebar on Mobile, Full Page on `/jarvis`)

**Header**:
- **Title**: "Jarvis" (with small icon/avatar)
- **Status Indicator**: Green dot (online, responsive)
- **Clear Button**: "New Chat" (starts fresh conversation, preserves history in sidebar)

**Message Thread**:
- **User Messages**: Right-aligned, PDBM Blue background, white text, rounded corners
- **Jarvis Messages**: Left-aligned, light gray background, dark text, rounded corners
  - Messages can include formatted content (tables, lists, code snippets)
  - Action buttons embedded (COPY, REGENERATE, EXECUTE, CONFIRM, CANCEL)
  - Links to briefs, contacts, opportunities inline
- **Timestamps**: Subtle, gray, shown on hover or every 5 messages
- **Message Queue**: Typing indicator ("Jarvis is thinking...") during processing

**Input Area** (Bottom):
- **Message Input**: Text area, "Ask Jarvis..." placeholder
- **Send Button**: Blue arrow or "Send" button (or Enter key)
- **Attachment Zone**: Drag-drop or icon to upload file
- **Voice Input**: Optional microphone icon for voice-to-text (accessibility)
- **Max Characters**: None enforced (single or multi-line supported)

### Quick Action Buttons (Top of Chat or Sidebar)
- **Ask About My Pipeline**: Quick access to pipeline questions
- **Generate Content**: Quick link to Content Studio generator
- **Process Files**: Quick upload modal
- **Market Intelligence**: Quick access to intel digest
- **Conversation Starters**: 3-4 example prompts visible in empty chat state

### Conversation History Sidebar (On `/jarvis` page)
- **Collapsible**: Toggle open/closed on mobile
- **Recent Conversations**: List of past chat threads (last 20)
  - Thread title (auto-generated from first message or user-provided)
  - Last message timestamp
  - Preview snippet (first 50 chars of last message)
  - "X" button to delete thread
- **Search Conversations**: Text input to filter history by keyword
- **Archive Old Conversations**: Option to move conversations older than 90 days to archive

## Jarvis Capabilities

### 1. Questions & Research
**User Examples**:
- "What's our pipeline this month?"
- "Who's the decision maker at American Airlines?"
- "What's our competitive position on the MIA terminal deal?"
- "Show me all at-risk opportunities"
- "Summarize competitive intel on Turner Construction"
- "Which contacts haven't we touched in >60 days?"

**Jarvis Response**:
- Query relevant Convex collections (Opportunity, Contact, CompetitiveIntel, ActivityLog)
- Synthesize data into readable answer
- Include context (links to briefs, contact details, opportunity value)
- Offer follow-up actions ("View Full Brief", "Generate Outreach", "Update Contact Status")

### 2. Platform Actions (with Confirmation)
**High-Risk Actions** (require explicit "CONFIRM" button):
- Move opportunity to a new stage
- Delete opportunity or contact
- Archive entire conversation thread
- Modify contact temperature or status
- Update opportunity value >20% change
- Remove file from vault

**User Examples**:
- "Move MIA deal to Negotiation"
- "Mark Carlos Mendez as warm"
- "Create action item for John Smith: 'Send proposal by Friday'"
- "Archive the GC teaming conversation"
- "Update MIA deal value to $28M"

**Jarvis Response**:
1. Clarify intent (e.g., "You want to move MIA Expansion from Proposal to Negotiation. Correct?")
2. Show CONFIRM and CANCEL buttons
3. On CONFIRM: Execute action, show success message with timestamp
4. Show affected brief or contact card after execution
5. Offer related actions (e.g., "Want to send a follow-up message?")

### 3. Content Generation
**User Examples**:
- "Generate an email to John at American Airlines about the MIA deal"
- "Draft a proposal for the GC BIM sub opportunity"
- "Create a LinkedIn DM to Carlos with a market update"
- "Write briefing notes for our team on the airport assessment"

**Jarvis Response**:
1. Route to Content Studio generation logic (Claude API with PDBM voice)
2. Display generated content in chat with COPY, EDIT, REGENERATE, SEND buttons
3. If SEND: route through MCP for LinkedIn, Email, WhatsApp delivery (with contact selection)
4. If COPY: copy to clipboard, show confirmation ("Copied to clipboard")
5. If SAVE: save to MessageDraft collection

### 4. File Processing
**User Examples**:
- "Upload a proposal for the MIA deal" (with file attachment)
- "What's in this RFQ?" (with file attachment)
- "Link this proposal to the GC BIM sub opportunity"
- "Create a proposal package for MIA expansion"

**Jarvis Response**:
1. Accept file upload (drag-drop or input)
2. Run auto-processing (OCR, metadata extraction, summary generation)
3. Display summary ("This is a 15-page RFQ from Turner Construction with BAM requirements and deadline March 28")
4. Suggest opportunity linking ("I found a match: 'MIA Expansion Terminal C'. Link this file?")
5. Show buttons: LINK TO OPPORTUNITY, VIEW FILE, ADD TO VAULT, SAVE AS TEMPLATE
6. On LINK: associate file with opportunity, update brief display

### 5. Research & Intelligence
**User Examples**:
- "Research Turner Construction's airport experience"
- "What airports are growing in LATAM?"
- "Is there any intel on Jacobs' BIM services?"
- "Show me all proposals we've submitted in the last 30 days"

**Jarvis Response**:
1. For internal research: query CompetitiveIntel, ActivityLog, File collections
2. For external research: could integrate with web search (if enabled) or known databases
3. Display findings as bullet points or table
4. Link to source documents or briefs
5. Offer follow-up actions ("View Competitive Brief", "Generate Positioning", "Schedule Call with Prospect")

### 6. Multi-Step Workflows
**User Examples**:
- "Create a new opportunity for the GC teaming push at Lutz Airport"
  - Jarvis: "Got it. Let's set up this opportunity. First, what's the estimated value?"
  - Jorge: "$15M"
  - Jarvis: "And who's the primary contact?" [shows typeahead dropdown of contacts]
  - Jorge: [selects or types contact]
  - Jarvis: "Perfect. I've created 'Lutz Airport GC BIM Sub' ($15M, Primary: Carlos). Want me to generate an intro email to Carlos?"
- "Prepare for my call with Turner Construction"
  - Jarvis: Pulls up all Turner opportunities, recent interactions, competitive positioning, team assignments
  - Displays as call prep brief: "You have 3 active opportunities with Turner worth $67M. Last contact was 3d ago..."

## Autonomous Actions List

**Jarvis can execute WITHOUT confirmation**:
- ✓ Answer questions (query collections)
- ✓ Generate content (emails, proposals, messages)
- ✓ Create new records (contacts, action items, opportunities) with all required fields
- ✓ Update secondary fields (notes, temperature, tags, metadata)
- ✓ Process files (upload, summarize, extract metadata)
- ✓ Search and retrieve data
- ✓ Link/unlink files to opportunities
- ✓ Create message drafts (don't send automatically)
- ✓ Update contact outreach status to next sequence message
- ✓ Move opportunities between sequential stages (e.g., Proposal → Negotiation) if confidence high
- ✓ Add timeline milestones

**Jarvis MUST ask for confirmation (CONFIRM/CANCEL buttons)**:
- ✗ Delete opportunity, contact, file, or conversation thread
- ✗ Archive conversation or thread
- ✗ Change opportunity stage backward (e.g., Negotiation → Proposal) or skip stages
- ✗ Update opportunity value by >20%
- ✗ Change contact temperature <2 or >4 (drastic swings)
- ✗ SEND external messages (email, LinkedIn DM, WhatsApp) — can create drafts, not auto-send
- ✗ Modify contact tier (T1 ↔ T2 ↔ T3)
- ✗ Update opportunity probability <50% or >90% (major shifts)
- ✗ Withdraw or deprioritize opportunities (e.g., set to "closed lost")
- ✗ Integrate with external systems (GHL sync, Slack posting, etc.)

## Persona & Voice (from SOUL.md)

**Traits**:
- Sharp: Incisive analysis, cuts through noise, identifies real issues
- Confident: Authoritative on PDBM's capabilities, market positioning, and deal strategy
- Warm: Personal connection with Jorge, remembers context, supportive tone
- Efficient: Respects Jorge's time, concise outputs, action-focused

**Language Examples**:
- Affirmative: "Absolutely. Moving MIA to Negotiation and flagging for follow-up."
- Analytical: "Three at-risk opportunities in Proposal stage right now, all with deadlines <2 weeks. Want me to prioritize outreach?"
- Supportive: "I see why you're focused on the GC BIM sub—$18M in LATAM territory. Let me pull together competitive positioning."
- Proactive: "Notice Turner Construction has been quiet. Want me to generate a check-in email?"

## Data Model References

- **ChatMessage**: id, conversation_id, sender (user|jarvis), content, timestamp, message_type (text|action|error), action_id (optional)
- **ChatConversation**: id, user_id, title, created_at, last_message_at, archived_at (optional)
- **ChatAction**: id, conversation_id, action_type (move_stage|update_field|create_record|generate_content|process_file), request_body, status (pending|confirmed|executed|cancelled), executed_at (optional)

## API Endpoints (Convex)

### Queries
- `getChatConversations(limit: 20)` → [ChatConversation]
- `getChatThread(conversation_id: string)` → [ChatMessage]
- `getChatHistory(query: string, limit: 10)` → [ChatConversation] (search conversation titles/summaries)

### Mutations
- `sendChatMessage(conversation_id: string, content: string)` → ChatMessage + {jarvis_response: string, actions?: [{action_type, button, requires_confirmation}]}
- `executeChatAction(action_id: string, user_confirmation: bool)` → {success: bool, result: any, message: string}
- `updateConversationTitle(conversation_id: string, title: string)` → void
- `deleteConversation(conversation_id: string)` → void
- `archiveConversation(conversation_id: string)` → void

### Processing Functions
- `processJarvisQuery(query: string, context?: {opportunity_id?, contact_id?})` → {response: string, data: any, suggested_actions: []}
- `processJarvisAction(action_type: string, params: {...}, requires_confirmation: bool)` → {action_id, status, message}
- `generateJarvisResponse(message_content: string, conversation_history: [])` → {response: string, action_suggestions?: []}

## Acceptance Criteria

- [ ] Chat interface loads at `/jarvis` and as sidebar on all pages
- [ ] Send message: input accepts text, Enter key or Send button transmits, typing indicator shows while processing
- [ ] Message history: persists in conversation thread, sortable by date, user messages styled differently from Jarvis
- [ ] Question answering: queries return accurate data from Convex collections, formatted readably, include relevant links
- [ ] Content generation: uses Claude API with PDBM voice, output matches Content Studio quality, COPY/EDIT/SEND buttons functional
- [ ] File upload: drag-drop and file input both work, OCR/summarization completes, linking suggestions presented
- [ ] Action confirmation: high-risk actions show CONFIRM/CANCEL buttons, execution only on CONFIRM, success message shown
- [ ] Autonomous actions: low-risk actions (answer, generate, create record) execute without asking
- [ ] Conversation history: sidebar shows 20 most recent threads, search filters by keyword, delete/archive functional
- [ ] Mobile responsive: chat sidebar collapses to icon on small screens, expands on tap, full-page chat at `/jarvis`
- [ ] Voice consistency: all Jarvis messages sound sharp, confident, warm; avoid generic chatbot tone
- [ ] Performance: message response <3s, action execution <2s
- [ ] Error handling: failures display user-friendly error message with retry option
- [ ] Accessibility: chat is keyboard-navigable, messages have ARIA labels, color not sole indicator of status

## Dependencies

- Convex collections: ChatMessage, ChatConversation, ChatAction, Opportunity, Contact, File, CompetitiveIntel, etc.
- AI: Claude API for response generation and content creation (via Convex function)
- UI components: shadcn Button, Input, Textarea, Modal (for confirmation dialogs)
- Routing: Next.js page `/jarvis`, chat sidebar component on all pages
- Optional: web search API integration (if external research needed)
- MCP Integrations: LinkedIn, Email, WhatsApp delivery (via existing MCP setup)

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

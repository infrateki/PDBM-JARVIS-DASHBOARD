# M3: Contacts & Outreach Engine

## Purpose
Contact management and AI-driven outreach at `/contacts`. Unified contact list with intelligent channel-specific message generation from a 48-message library. Sequence tracking (MSG 1→2→3→4). All messaging respects Jorge's voice, tone, and strategic intent. Powers relationship velocity and deal acceleration.

## User Stories

- **As Jorge**, I want to see all contacts (name, title, company, airports they influence, tier, temperature) in one view so I can prioritize relationship investment.
- **As Jorge**, I want outreach status (cold, engaged, active, closed) and last contact date so I know who needs follow-up.
- **As Jorge**, I want the AI to generate channel-specific messages (LinkedIn DM, Email, WhatsApp) tailored to each contact and opportunity so I can accelerate relationships without custom writing.
- **As Jorge**, I want a 48-message library curated for PDBM voice (confident, strategic, warm) so every message aligns with brand and intent.
- **As Jorge**, I want to track outreach sequences (MSG 1→2→3→4) so I know exactly where each contact stands and when to escalate.
- **As Jorge**, I want to edit, approve, and send generated messages through Jarvis Chat MCP integrations so I maintain control and brand integrity.

## UI Components

### Contact List
- **Card Layout**: Horizontal cards or rows in scrollable list
- **Contact Card Fields**:
  - **Name + Title**: Bold header (e.g., "Carlos Mendez, VP Operations")
  - **Company**: Gray subtext
  - **Airports Influenced**: Comma-separated codes (e.g., "MIA, GIG, BOG")
  - **Tier Badge**: T1 (red), T2 (amber), T3 (blue)
  - **Temperature Gauge**: Visual indicator (cold ❄️ blue, warm 🔥 red, hot ☀️ orange)
  - **Outreach Status**: Badge (Cold, Engaged, Active, Closed)
  - **Last Contact**: Relative date (e.g., "2d ago", "3w ago")
  - **Quick Actions**: Dropdown menu or button row (Generate Outreach, View History, Add Note, Edit Contact)
- **Sort Options**: By last contact, by temperature, by tier, by company
- **Search**: Full-text search by name, company, or title
- **Pagination**: 20 contacts per page

### Generate Outreach Modal
- **Context Panel** (left side):
  - Contact name (read-only)
  - Relevant opportunities (checkboxes, multi-select)
  - Campaign context (if part of coordinated push)
  - Purpose dropdown: "Introduction", "Follow-up", "Collaboration Pitch", "Value-Add Update"
  - Tone selector: "Professional", "Warm", "Direct" (Jorge's voice + option flavor)
- **Channel Selection** (top):
  - Three buttons: LinkedIn DM, Email, WhatsApp
  - Inline preview of character limits and channel norms
- **Output Panel** (right side):
  - AI-generated message (pulls from 48-message library, customizes with contact/opportunity data)
  - Personalization placeholders highlighted: [ContactName], [CompanyName], [AirportCode], [OpportunityValue]
  - Confidence score (1-5 stars, based on message fit)
- **Action Buttons**:
  - COPY (copy to clipboard)
  - EDIT (enable inline edit)
  - REGENERATE (create alternative message from library)
  - SEND VIA MCP (route to Jarvis Chat for delivery via GHL, Slack, or MCP)
  - SAVE AS DRAFT (save to library variation)

### Outreach Sequence Tracker
- **Timeline Visualization**: Contact card expands to show:
  - MSG 1 (Initial outreach): timestamp, channel, content snippet, status (✓ sent, ✓ opened, ✓ replied, ○ no reply)
  - MSG 2 (Value-add follow-up): timestamp, channel, status
  - MSG 3 (Opportunity-specific): timestamp, channel, status
  - MSG 4 (Collaboration proposal): timestamp, channel, status
- **Next Action**: Button or recommended message to continue sequence
- **Notes Panel**: Contact notes with timestamps, threaded with outreach messages

### Message Library Browser
- **Modal or Sidebar**: Browse the 48-message templates organized by:
  - **Purpose**: Introduction, Follow-up, Value-Add, Collaboration, Closing
  - **Channel**: LinkedIn DM (150 char), Email (subject + body), WhatsApp (160 char)
  - **Industry Context**: BIM/AEC, Airport, GC, etc.
- **Template Card**:
  - Template name/label
  - Placeholders visible: [ContactName], [AirportCode], [Value], etc.
  - Personalization difficulty (Low, Medium, High)
  - Usage count (times used from Jorge's account)
- **Search**: Filter templates by keyword, purpose, channel, or industry

### Contact History Panel
- **Modal**: Timeline of all interactions with contact
  - Sent messages (channel, date, content, read status)
  - Opportunity associations (active deals)
  - Notes (created by Jorge or Jarvis)
  - Calls logged (if integrated with calendar)
- **Export**: Download conversation thread as PDF or email

## Data Model References

- **Contact**: id, name, title, company, email, phone, linkedin_url, ghl_contact_id, tier (T1|T2|T3), temperature (1-5), outreach_status (cold|engaged|active|closed), last_contact_at, notes, airports_influenced: [codes], created_at, updated_at
- **Message**: id, channel (linkedin|email|whatsapp), purpose (intro|followup|value_add|collab|close), template_name, body, placeholders: [string], industry_context, usage_count
- **OutreachSequence**: id, contact_id, opportunity_id, msg_1_sent_at, msg_1_channel, msg_1_status, msg_2_sent_at, msg_2_channel, msg_2_status, msg_3_sent_at, msg_3_channel, msg_3_status, msg_4_sent_at, msg_4_channel, msg_4_status
- **ContactHistory**: id, contact_id, event_type (message|note|call), timestamp, channel, content, status

## API Endpoints (Convex)

### Queries
- `listContacts(filters: {company?, tier?, temperature_min?, outreach_status?, search?}, sort: string)` → [Contact]
- `getContactDetail(id: string)` → Contact + OutreachSequence + ContactHistory
- `getMessageLibrary(filters: {purpose?, channel?, industry?})` → [Message]
- `generateOutreachMessage(contact_id: string, opportunity_ids: [string], purpose: string, channel: string, tone?: string)` → {message: string, confidence: 1-5, placeholders: [string]}
- `getContactHistory(contact_id: string)` → [ContactHistory]

### Mutations
- `createContact(data: {...})` → Contact (sync to GHL)
- `updateContact(id: string, updates: {...})` → Contact (sync to GHL)
- `updateTemperature(contact_id: string, new_temp: 1-5)` → void
- `updateOutreachStatus(contact_id: string, status: cold|engaged|active|closed)` → void
- `logOutreachMessage(contact_id: string, opportunity_ids?: [string], message: string, channel: string, msg_sequence: 1|2|3|4)` → OutreachSequence
- `addContactNote(contact_id: string, content: string)` → ContactHistory
- `generateAlternativeMessage(original_message_id: string, channel: string)` → {message: string, confidence: 1-5}

## Message Library

**Sample 48-message structure** (8 purposes × 3 channels × 2 industry contexts):
- Introductions (6): warm opening, value proposition hint
- Follow-ups (6): light touch, reference previous outreach
- Value-Adds (6): specific market intel, competitive positioning
- Collaboration (6): teaming proposal, complementary services
- Opportunity-Specific (12): pitch angle for airport/infrastructure projects
- Closings (6): call-to-action, meeting request
- Emergency/Crisis (0, reserved)

Each message includes placeholders for: ContactName, CompanyName, AirportCode, AirportName, OpportunityValue, PDMBTeamMember, Value Proposition

## Acceptance Criteria

- [ ] Contact list loads with 20+ contacts, fields render correctly (name, title, company, airports, tier, temperature, status, last contact)
- [ ] Sort by last contact, temperature, tier, company all functional
- [ ] Search returns contacts matching name, company, or title (full-text)
- [ ] Generate Outreach modal: contact and opportunities pre-filled, channel toggle switches message, output displays AI-generated message
- [ ] Message generation: placeholders correctly filled with contact and opportunity data, confidence score displayed (1-5)
- [ ] COPY button copies message to clipboard; EDIT allows inline modification; REGENERATE produces alternative from library
- [ ] SEND VIA MCP routes to Jarvis Chat for delivery (LinkedIn DM, Email, WhatsApp)
- [ ] Outreach Sequence Tracker: shows all 4 messages with timestamps, channels, delivery status
- [ ] Contact History: displays all interactions (sent messages, notes, opportunity links) in chronological timeline
- [ ] Message Library: 48 templates browse-able by purpose/channel/industry, searchable by keyword
- [ ] Mobile responsive: contact list scrollable, modals stack vertically, buttons touch-friendly
- [ ] GHL sync: contact creation/updates sync within 30s, temperature and status changes tracked
- [ ] Accessibility: ARIA labels on buttons, color not sole indicator (temperature and tier have text labels too)

## Dependencies

- Convex collections: Contact, Message, OutreachSequence, ContactHistory
- UI components: Card, Modal, Button, Badge, Dropdown, Slider (for temperature)
- GHL Integration: Contact sync, message delivery via MCP
- Jarvis Chat: MCP integrations for LinkedIn, Email, WhatsApp delivery
- Message templates: 48-message library (maintained in Convex or hardcoded initially)
- AI: Convex function or external API for message generation (Claude, GPT, or prompt-engineered)

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

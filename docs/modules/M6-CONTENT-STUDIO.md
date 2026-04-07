# M6: Content Studio

## Purpose
AI-powered content generation at `/content`. Studio UI for creating channel-specific messages (emails, LinkedIn DMs, proposals, presentations). Input panel accepts channel, recipient, context, purpose, tone. Output panel delivers generated content with personalization. Pre-loaded templates for recurring pitch types (MIA PG6, GC BIM sub, Airport BIM assessment). All output respects PDBM voice and can be sent via MCP integrations.

## User Stories

- **As Jorge**, I want to input a few details (recipient, opportunity, channel, purpose) and get a fully drafted message so I can communicate faster without writer's block.
- **As Jorge**, I want templates for my most-used pitches (MIA PG6 pitch, GC BIM sub proposal, Airport BIM assessment) so I don't start from scratch every time.
- **As Jorge**, I want to preview the message with personalization (contact name, airport, opportunity value) before sending so I can verify accuracy.
- **As Jorge**, I want the generated content to match my voice (confident, strategic, warm) so every communication reinforces brand.
- **As Jorge**, I want to COPY, EDIT, REGENERATE, or SEND the output via MCP so I have control and flexibility.

## UI Components

### Left Panel: Input Controls

**Channel Selection** (Top, horizontal buttons):
- Email
- LinkedIn DM
- WhatsApp
- Proposal / Presentation
- (Icons + labels)
- **Active state**: Filled PDBM Blue, others outline

**Contact / Recipient Section**:
- **Search Input**: "Select a contact..." (typeahead dropdown, searches Contact collection)
- **Contact Preview**: Shows selected contact (name, title, company) with avatar
- **Clear Button**: "x" to deselect

**Opportunity Context** (Optional):
- **Search Input**: "Link opportunity (optional)" (typeahead dropdown, searches Opportunity collection)
- **Opportunity Preview**: Shows selected opportunity (name, airport, value, stage)
- **Clear Button**: "x" to deselect

**Campaign / Purpose Section**:
- **Purpose Dropdown**:
  - Introduction / Outreach
  - Follow-up / Check-in
  - Value-Add Update
  - Collaboration / Partnership Pitch
  - Closing / Call-to-Action
  - Custom (allows free-form input)
- **Template Suggestions** (if available for selected channel + purpose):
  - Horizontal cards below dropdown, each showing:
    - Template name (e.g., "MIA PG6 Pitch")
    - Preview snippet (1 line)
    - "Use This Template" button

**Tone Selection**:
- **Radio Buttons or Toggle**:
  - Professional (default)
  - Warm
  - Direct
- **Description** (small text): "Professional = formal, clear. Warm = friendly, personal. Direct = concise, action-focused"

**Custom Prompt Field** (Optional):
- **Text Area**: "Add additional context or instructions..." (placeholder)
- **Max Characters**: 500
- **Examples**:
  - "Emphasize our expertise in terminal design"
  - "Keep it under 150 words"
  - "Include a question to start conversation"

**Generate Button**:
- Large, PDBM Blue, full-width
- "Generate Message" or "Regenerate" (if already generated)

### Right Panel: Output / Preview

**Generated Message Section**:
- **Channel Label** (top-left): "Email" or "LinkedIn DM", etc.
- **Message Content**:
  - For Email: Subject line (bold) + body (normal)
  - For LinkedIn: Message body (160-300 chars visible)
  - For WhatsApp: Message body (160-1000 chars visible)
  - For Proposal: Title + sections (expandable)
- **Personalization Highlights**: Placeholders like [ContactName], [AirportCode], [OpportunityValue] shown in light blue so user can spot them
- **Character/Word Count**: "234 words" (Email), "142 characters" (LinkedIn), etc.
- **Confidence Score**: 1-5 stars (e.g., "AI Confidence: 4/5 — Good fit for recipient and context")

**Message Stats** (small text, below content):
- Tone applied: "Professional"
- Contact personalized: "Yes, [ContactName] will see their name"
- Opportunity context: "MIA Expansion ($24.5M)"

**Action Buttons** (Below message, horizontal row):
- **COPY**: Copy full message to clipboard (email includes subject)
- **EDIT**: Toggle edit mode, allow inline editing of message
- **REGENERATE**: Keep same inputs, generate alternative version (e.g., more concise, warmer, different angle)
- **SEND VIA MCP**: Route to Jarvis Chat (opens dialog with delivery channel options)
- **SAVE DRAFT**: Save message to opportunity notes or personal drafts folder

### Edit Mode
- **Inline Text Editor**: Message body becomes editable text area
- **Save / Cancel Buttons**: "Save Changes" and "Discard"
- **Character count**: Live update as user types

### Template Library Modal
- **Trigger**: "Browse Templates" link in input panel
- **Modal Layout**:
  - **Filters** (left sidebar):
    - Channel: Email, LinkedIn, WhatsApp, Proposal, Presentation
    - Purpose: Introduction, Follow-up, Value-Add, Collaboration, Closing, Assessment
    - Industry: BIM/AEC, Airport, GC, etc.
  - **Template Grid** (main area): Cards showing:
    - Template name
    - Channel + Purpose badges
    - Preview snippet (1-2 lines)
    - Usage count ("Used 12 times")
    - "Use This Template" button
  - **Search**: Text search by template name or keywords
- **Template Card Click**: Load template into input panel (auto-populate channel, purpose, tone settings)

### Template Details Modal
- **Template Name + Description**
- **Full Template Content**: Multi-section proposal/presentation templates show outline
- **Placeholders**: List of available placeholders ([ContactName], [AirportCode], [Value], [OpportunityName], [PDMBTeam], etc.)
- **Usage Stats**: Times used by Jorge, average personalization time
- **Edit / Duplicate**: Buttons to fork or customize template

## Data Model References

- **ContentTemplate**: id, name, channel (email|linkedin|whatsapp|proposal|presentation), purpose (intro|followup|value_add|collab|closing|assessment), tone_default (professional|warm|direct), body, placeholders: [string], industry_context, usage_count, created_at, updated_at
- **GeneratedMessage**: id, template_id (optional), channel, contact_id, opportunity_id (optional), prompt_input, tone, generated_at, message_body, confidence_score, was_sent, sent_via_channel (optional)
- **MessageDraft**: id, user_id, contact_id, opportunity_id (optional), channel, content, saved_at, expires_at (optional)

## API Endpoints (Convex)

### Queries
- `getContentTemplates(filters: {channel?, purpose?, industry?})` → [ContentTemplate]
- `getContentTemplate(id: string)` → ContentTemplate
- `getMessageDrafts()` → [MessageDraft]
- `getMessageDraft(id: string)` → MessageDraft
- `generateMessage(channel: string, contact_id: string, opportunity_id?: string, purpose: string, tone: string, custom_prompt?: string, template_id?: string)` → {message_body: string, confidence: 1-5, personalization: [string]}

### Mutations
- `saveMessageDraft(contact_id: string, opportunity_id?: string, channel: string, content: string)` → MessageDraft
- `updateMessageDraft(draft_id: string, content: string)` → MessageDraft
- `deleteMessageDraft(draft_id: string)` → void
- `sendMessageViaMCP(message_body: string, contact_id: string, channel: string)` → {success: bool, delivery_status: string}
- `logGeneratedMessage(channel: string, contact_id: string, opportunity_id?: string, message_body: string, tone: string)` → GeneratedMessage
- `recordMessageSent(generated_message_id: string, delivery_status: string)` → void
- `createContentTemplate(name: string, channel: string, purpose: string, body: string, placeholders: [string])` → ContentTemplate (admin only)

## Pre-Loaded Templates

**Email Templates** (5):
1. MIA PG6 Pitch: "Subject: BIM Coordination Opportunity – MIA Terminal C Expansion" + body
2. GC BIM Sub Proposal: "Subject: PDBM – Structural Coordination Services Proposal" + body
3. Airport BIM Assessment: "Subject: Proposed BIM Coordination Services – [AirportName]" + body
4. Introduction Cold Outreach: "Subject: BIM Expertise for [ProjectName]" + body
5. Collaboration / Teaming: "Subject: Partnership Opportunity – [Opportunity]" + body

**LinkedIn DM Templates** (4):
1. GC Warm Intro: "Hi [ContactName], saw your posting about [Project]..."
2. Consultant Positioning: "Hey [ContactName], we specialize in..."
3. Follow-up After Meeting: "Great to connect at [Event]..."
4. Collaboration Request: "I think we could..."

**WhatsApp Templates** (3):
1. Quick Follow-up: "Hi [ContactName], quick question on [Opportunity]..."
2. Meeting Confirmation: "Confirming call tomorrow at [Time]..."
3. Document Share: "Sending over the proposal..."

**Proposal Templates** (4):
1. BIM Services Proposal: Multi-section (Executive Summary, Scope, Team, Deliverables, Pricing)
2. Subcontractor Proposal: Similar structure, emphasis on specialty
3. Assessment Proposal: Focus on discovery and deliverables
4. Continuing Services: Scope extension or renewal

**Presentation Templates** (2):
1. PDBM Services Overview: 8-10 slides on BIM, AEC, airport expertise
2. Project-Specific Presentation: Customizable deck structure

## Acceptance Criteria

- [ ] Channel selection: 5 buttons functional, visual feedback on active channel
- [ ] Contact search: typeahead works, displays matching contacts, selection shows preview
- [ ] Opportunity context: optional, typeahead works, selection shows preview
- [ ] Purpose dropdown: 6 options, template suggestions appear for matching channel + purpose
- [ ] Tone selection: Professional/Warm/Direct toggle, description accurate
- [ ] Custom prompt: text area accepts 500 chars, input visible in generation request
- [ ] Generate button: generates message in <5s, displays on right panel with confidence score
- [ ] Message display: shows full content (email has subject + body, LinkedIn shows message, etc.), character/word count accurate
- [ ] Personalization: placeholders [ContactName], [AirportCode], etc. filled correctly, highlighted in light blue
- [ ] Edit mode: message body becomes editable, Save/Discard buttons functional
- [ ] COPY button: message (with subject for email) copied to clipboard
- [ ] REGENERATE: creates alternative version, keeps same inputs
- [ ] SEND VIA MCP: routes to Jarvis Chat, delivery options presented
- [ ] SAVE DRAFT: saves to MessageDraft collection, retrievable in new session
- [ ] Template library: modal displays templates, filters by channel/purpose/industry, search functional
- [ ] Template usage: "Use This Template" loads template into input panel, pre-fills channel, purpose, tone
- [ ] Mobile responsive: input and output stack vertically on small screens, buttons touch-friendly
- [ ] Performance: message generation <5s, UI responds immediately to user input
- [ ] Voice consistency: generated messages sound professional, warm, strategic (audited by Jorge)

## Dependencies

- Convex collections: ContentTemplate, GeneratedMessage, MessageDraft, Contact, Opportunity
- AI: Claude API for message generation (via Convex function, with system prompt enforcing PDBM voice)
- UI components: shadcn Button, Dropdown, Input, Textarea, Badge, Modal, Radio Group
- MCP Integration: Jarvis Chat for delivery (LinkedIn, Email, WhatsApp via GHL or other channels)
- Clipboard: clipboard-copy library or browser Clipboard API

---

**Owner**: Jarvis AI
**Status**: To Build
**Last Updated**: 2026-04-07

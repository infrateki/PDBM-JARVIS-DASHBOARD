# Escalation Engine: T0-T5 Autonomous Decision Framework

## Overview
Jarvis makes decisions autonomously from T0 (no escalation needed) through T5 (requires strategic human decision). Each level has clear triggers, decision criteria, and response SLAs. All escalations logged in escalation_audit_log for compliance.

**Philosophy:** Maximize automation (T0-T2) while ensuring human oversight on strategic decisions (T3-T5).

## Escalation Levels

### T0: Autonomous (No Notification)
**Trigger:** Routine operational decisions
**Action:** Jarvis decides + executes alone
**Notification:** None (logged in activity_log only)
**SLA:** N/A (immediate)

**Examples:**
- Create new opportunity from scraper (always)
- Update opportunity with GHL data sync (always)
- Recalculate BIM score on update (always)
- Add meeting notes to thread (always)
- Archive old opportunities (>30 days, LOW score)
- Classify incoming file to contact/opportunity/intel (always)

**Decision Rules:**
```typescript
export const shouldEscalate = async (context: Context): Promise<EscalationLevel> => {
  // T0: Routine operations, no escalation needed
  if (context.action === 'sync_from_ghl') return 'T0';
  if (context.action === 'score_calculate') return 'T0';
  if (context.action === 'archive_old_opp') return 'T0';
  if (context.action === 'classify_file') return 'T0';
  if (context.action === 'add_notes') return 'T0';

  // Continue to T1 check...
};
```

---

### T1: Autonomous + Log
**Trigger:** Operations with minor business impact
**Action:** Jarvis decides + executes + logs decision
**Notification:** Activity log entry (human review optional)
**SLA:** N/A (immediate)

**Examples:**
- Stage an opportunity from "Prospecting" to "Qualified" (if score ≥4)
- Mark opportunity as "Lost" (if deadline passed)
- Suggest a contact to a firm (based on specialty match)
- Create a new thread for important decision

**Decision Rules:**
```typescript
// T1: Auto-execute but log decision
if (context.action === 'stage_to_qualified' && context.opp.bim_score >= 4) {
  await ctx.db.patch(context.opp._id, { stage: 'qualified' });
  await logActivity({
    action: 'stage_to_qualified',
    escalation: 'T1',
    reason: `Score ${context.opp.bim_score} >= 4 threshold`,
  });
  return 'T1';
}

if (context.action === 'mark_lost' && isPastDeadline(context.opp)) {
  await ctx.db.patch(context.opp._id, { status: 'lost' });
  await logActivity({
    action: 'mark_lost',
    escalation: 'T1',
    reason: `Deadline passed: ${context.opp.deadline}`,
  });
  return 'T1';
}
```

---

### T2: Handle + Notify Jorge
**Trigger:** Business decisions with moderate impact
**Action:** Jarvis handles + notifies Jorge in-app + via Telegram
**Notification:** Dashboard alert + Telegram message (waits 5 min for response, then auto-proceeds)
**Response Required:** No (proceeds after timeout), but Jorge can override
**SLA:** Jorge reviews within 30 minutes (responds yes/no/maybe)

**Examples:**
- Create proposal brief (needs QA, but Jarvis can draft)
- Assign Julio to a CDE project (staff needs confirmation)
- Recommend teaming partner (business relationship decision)
- Escalate opportunity to "Proposal" stage (needs Gonzalo input, but Jarvis can suggest)

**Decision Rules:**
```typescript
// T2: Handle, notify, proceed if no response
if (context.action === 'create_brief' && context.opp.score >= 7) {
  // Generate draft brief
  const brief = await generateBrief(context.opp);

  // Notify Jorge
  await createEscalation({
    from_level: 'T1',
    to_level: 'T2',
    trigger_rule: 'High-score opportunity needs brief review',
    context_record_id: context.opp._id,
    details: {
      brief_text: brief,
      confidence: 0.85,
      decision_needed: 'Approve brief for proposal team?',
    },
  });

  // Send Telegram alert
  await notifyTelegram({
    channel: '@jarvis_alerts',
    message: `📋 Brief needed for ${context.opp.title} (score ${context.opp.score})\nReview: https://pdbm.infratek.ai/escalations/${escalation.id}`,
  });

  // Auto-proceed after 5 min if Jorge hasn't responded
  await scheduleAutoProceed({
    escalation_id: escalation.id,
    delay: 300, // 5 minutes
    action: 'auto_approve_brief',
  });

  return 'T2';
}

if (context.action === 'assign_staff' && context.opp.has_cde_work) {
  // Suggest Julio assignment
  const assignment = {
    staff_member: 'julio',
    role: 'BIM Coordinator',
    allocation: 50, // 50% of his time
  };

  // Notify Jorge
  await createEscalation({
    to_level: 'T2',
    trigger_rule: 'CDE project needs staff assignment',
    context_record_id: context.opp._id,
    details: assignment,
    decision_needed: 'Confirm Julio assignment?',
  });

  // Auto-proceed after 30 min
  await scheduleAutoProceed({
    escalation_id: escalation.id,
    delay: 1800, // 30 minutes
    action: 'auto_confirm_assignment',
  });

  return 'T2';
}
```

---

### T3: Draft + Ask Jorge
**Trigger:** Decisions requiring human judgment + approval
**Action:** Jarvis prepares options + waits for Jorge's decision
**Notification:** Dashboard + Telegram + Email
**Response Required:** YES (must respond, no auto-proceed)
**SLA:** Jorge decides within 2 hours (urgent decisions)

**Examples:**
- Create a competitive intelligence alert (flag high-risk competitor)
- Suggest teaming with new partner (new business relationship)
- Recommend pausing an opportunity (low probability, cost/benefit)
- Escalate contact to decision-maker level (strategic relationship)
- Trigger hiring decision (need more BIM staff)

**Decision Rules:**
```typescript
// T3: Prepare options, ask Jorge, wait for decision
if (context.action === 'competitive_alert' && context.threat_level === 'high') {
  const alert = {
    title: `Competitive threat: Siemens pursuing ${context.opp.airport}`,
    description: context.analysis,
    threat_level: 'high',
    impact: 'Could lose $X opportunity',
    options: [
      {
        option: 'A',
        text: 'Accelerate our proposal timeline (aggressive)',
        cost: 'Julio works weekends',
        upside: 'First-mover advantage',
      },
      {
        option: 'B',
        text: 'Team with MEP partner (reduce risk)',
        cost: 'Share margin with partner',
        upside: 'Stronger comprehensive proposal',
      },
      {
        option: 'C',
        text: 'Pass on opportunity (conservative)',
        cost: 'Lose potential $X',
        upside: 'Focus resources elsewhere',
      },
    ],
  };

  // Create escalation (requires Jorge response)
  await createEscalation({
    to_level: 'T3',
    trigger_rule: 'High-threat competitive situation',
    context_record_id: context.opp._id,
    details: alert,
    decision_needed: 'Choose option A/B/C',
    requires_response: true, // No auto-proceed
  });

  // Multi-channel notification
  await notifyJorge({
    dashboard: true,
    telegram: '🚨 URGENT: Competitive threat, need decision',
    email: true,
  });

  return 'T3';
}

if (context.action === 'new_partner_teaming' && context.partner_new) {
  const proposal = {
    partner_name: context.partner,
    specialty: context.specialty,
    past_relationships: 'None (new partner)',
    due_diligence: await runDueDiligence(context.partner),
    risk_level: 'Medium (unknown track record)',
    financial_terms: 'TBD',
  };

  // Require Jorge decision
  await createEscalation({
    to_level: 'T3',
    details: proposal,
    decision_needed: 'Approve new teaming partnership?',
    requires_response: true,
  });

  return 'T3';
}
```

---

### T4: Escalate to Sergio/Dani
**Trigger:** Decisions beyond Jarvis + Jorge authority
**Action:** Escalate to domain experts (Sergio for finance, Dani for operations)
**Notification:** All 3 (Jorge, Sergio/Dani, Jarvis) + Telegram
**Response Required:** YES (expert must approve)
**SLA:** Expert decides within 4 hours

**Examples:**
- Significant contract variance (>20% change in terms)
- New market/airport expansion (requires strategic review)
- Resource/staffing constraint (need operations input)
- Budget overrun on project (needs Sergio approval)
- Client dispute or escalation (needs domain expert)

**Decision Rules:**
```typescript
// T4: Escalate to domain expert
if (context.action === 'contract_variance' && context.variance > 0.2) {
  const variance_details = {
    original_terms: context.original,
    proposed_terms: context.proposed,
    variance_pct: context.variance * 100,
    financial_impact: context.impact,
    risk_assessment: 'Significant deviation from template',
  };

  // Escalate to Sergio (finance expert)
  await createEscalation({
    to_level: 'T4',
    escalate_to: 'sergio',
    trigger_rule: `Contract variance ${context.variance * 100}% > 20% threshold`,
    context_record_id: context.contract_id,
    details: variance_details,
    requires_response: true,
  });

  // Notify all
  await notifyAll({
    jorge: { dashboard: true, telegram: true },
    sergio: { email: true, telegram: true },
    jarvis_log: true,
  });

  return 'T4';
}

if (context.action === 'expand_to_new_airport' && !targetAirports.includes(context.airport)) {
  const expansion_proposal = {
    airport: context.airport,
    market_analysis: await analyzeMarket(context.airport),
    resource_needs: await estimateResources(context.airport),
    strategic_fit: 'Medium (adjacent market)',
  };

  // Escalate to Jorge + Sergio
  await createEscalation({
    to_level: 'T4',
    escalate_to: ['jorge', 'sergio'],
    decision_needed: 'Approve expansion to new airport market?',
    requires_response: true,
  });

  return 'T4';
}
```

---

### T5: Strategic Escalation to Jorge
**Trigger:** Organization-level strategic decisions
**Action:** Escalate to CEO (Jorge) for final decision
**Notification:** All channels + external if needed
**Response Required:** YES (CEO decision)
**SLA:** Jorge decides within 24 hours

**Examples:**
- Major acquisition opportunity (>$5M contract)
- Pivot business model decision
- Hiring/restructuring decision (affects team)
- Significant vendor/technology change
- Crisis management (major client escalation, security breach)
- Ethical dilemma or compliance issue

**Decision Rules:**
```typescript
// T5: CEO decision (strategic)
if (context.action === 'major_contract' && context.value > 5_000_000) {
  const contract_proposal = {
    opportunity_name: context.opp.title,
    value: context.value,
    strategic_fit: context.fit,
    resource_impact: 'Requires 2+ full-time staff for 12 months',
    profitability_forecast: context.forecast,
    risk_level: 'High (new client, large scope)',
  };

  // Create T5 escalation
  await createEscalation({
    to_level: 'T5',
    escalate_to: 'jorge',
    trigger_rule: `Major contract $${context.value} exceeds $5M threshold`,
    context_record_id: context.opp._id,
    details: contract_proposal,
    decision_needed: 'Pursue major contract? (CEO decision)',
    requires_response: true,
    priority: 'high',
  });

  // CEO notification (multiple channels)
  await notifyJorge({
    dashboard: true,
    telegram: '🔴 MAJOR DECISION NEEDED: $' + context.value + ' contract',
    email: true,
    phone: true, // Optional: SMS if offline
  });

  // Log as critical decision
  await logCriticalDecision({
    type: 'T5_strategic',
    value: context.value,
    timestamp: new Date(),
  });

  return 'T5';
}

if (context.action === 'crisis_escalation' && context.severity === 'critical') {
  // E.g., major client threatens lawsuit, security breach, key person quits
  await createEscalation({
    to_level: 'T5',
    escalate_to: 'jorge',
    trigger_rule: 'Critical crisis: CEO decision required',
    context_record_id: context.incident_id,
    details: context.incident,
    decision_needed: 'How to respond to crisis?',
    requires_response: true,
    priority: 'critical',
  });

  // Immediate notification
  await notifyJorge({
    dashboard: true,
    telegram: '🚨 CRITICAL: ' + context.incident.title,
    email: true,
    phone: true,
  });

  return 'T5';
}
```

---

## Decision Tree (Score-Based Routing)

```
DECISION TRIGGERED
├─ Routine operation? (sync, score, archive, classify)
│  └─ YES → T0 (no escalation)
│
├─ Auto-executable + low business impact?
│  └─ YES → T1 (log only)
│
├─ Medium impact + needs notification?
│  │  (brief, staff assignment, stage change)
│  └─ YES → T2 (notify Jorge, proceed if no response)
│
├─ Strategic decision + options needed?
│  │  (competitive response, new partnership, pause opportunity)
│  └─ YES → T3 (ask Jorge, wait for decision)
│
├─ Domain expert decision?
│  │  (contract variance, expansion, budget overrun)
│  └─ YES → T4 (escalate to Sergio/Dani)
│
├─ CEO-level strategic?
│  │  (major contract, crisis, restructuring)
│  └─ YES → T5 (escalate to Jorge)
│
└─ DEFAULT → T2 (when in doubt, notify Jorge)
```

## Emergency Protocols

### Immediate Escalation to T5 (Bypass T0-T4)

**Triggers (auto-escalate directly to Jorge):**
- Security breach (unauthorized access, data leak)
- Major data loss (>50 records deleted unexpectedly)
- Client initiated legal action
- Key staff emergency/resignation
- Platform outage (Convex/Vercel down >30 min)
- Critical bug causing revenue loss

**Example:**
```typescript
// Security breach detected
if (event.type === 'security_breach') {
  await createEscalation({
    to_level: 'T5',
    escalate_to: 'jorge',
    trigger_rule: 'CRITICAL: Security breach detected',
    priority: 'critical',
    requires_response: true,
    no_timeout: true, // Jorge must manually respond
  });

  // Immediate notification (all channels)
  await notifyJorge({
    dashboard: true,
    telegram: '🚨 SECURITY BREACH - IMMEDIATE ACTION REQUIRED',
    email: true,
    phone: true,
    sms: true, // Out-of-band notification
  });

  // Defensive action: Lock down system
  await lockdownSystem();

  return 'T5_EMERGENCY';
}
```

## Escalation Response SLAs

| Level | Decision Needed | Response SLA | Auto-Proceed | Owner |
|-------|-----------------|--------------|--------------|-------|
| T0 | No | N/A | N/A | Jarvis |
| T1 | No (logged) | N/A | N/A | Jarvis |
| T2 | Preferred (not required) | 30 min | YES (after 5 min) | Jorge |
| T3 | YES (required) | 2 hours | NO (wait) | Jorge |
| T4 | YES (required) | 4 hours | NO (wait) | Sergio/Dani |
| T5 | YES (required) | 24 hours | NO (wait) | Jorge |
| T5-EMERGENCY | YES (URGENT) | 5 minutes | NO (critical) | Jorge |

## Logging & Compliance

Every escalation logged in escalation_audit_log:

```json
{
  "id": "esc_123",
  "escalation_id": "esc_456",
  "from_level": "T1",
  "to_level": "T2",
  "trigger_rule": "High-score opportunity needs brief review",
  "context_record_id": "opp_789",
  "initiated_by": "jarvis",
  "escalation_time": "2026-04-07T10:15:00Z",
  "assigned_to": "jorge",
  "resolution_time": "2026-04-07T10:25:00Z",
  "resolution": "Approved brief, proceed with proposal",
  "status": "resolved",
  "details": {
    "opportunity_score": 8,
    "brief_text": "...",
    "jorge_decision": "approved",
    "notes": "Strong fit for team, recommend 60/40 split with partner"
  }
}
```

Jorge can audit all escalations:
- By level (T0-T5)
- By resolution status (pending, resolved, abandoned)
- By time range
- By outcome (approved, rejected, needs more info)

## Future Enhancements

- **Learning:** Track which escalation decisions led to wins/losses
- **Predictive:** Use historical outcomes to adjust escalation thresholds
- **Delegation:** Allow Gonzalo to approve T2 decisions (non-critical)
- **Async:** Support async decisions (Jorge responds in off-hours)
- **Pattern matching:** Recognize similar escalations, suggest decisions based on past patterns

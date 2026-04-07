# Token & LLM Usage Strategy
**Version:** 1.0 | **Date:** April 7, 2026

---

## Principles

1. **Sonnet by default.** Opus only when analysis depth justifies 5x cost.
2. **Cache aggressively.** Identical prompts (scoring, templates) use prompt caching.
3. **Batch operations.** Score 10 opportunities in one call, not 10 separate calls.
4. **Budget per agent.** Each agent has a monthly token ceiling.
5. **Monitor weekly.** Token usage reviewed every Monday.

---

## Model Selection Matrix

| Operation | Model | Reasoning |
|-----------|-------|-----------|
| Outreach message generation | Sonnet | Templated, fast, high volume |
| Document classification | Sonnet | Simple categorization |
| BIM keyword scoring | **No LLM** | Rule-based algorithm, zero tokens |
| RFP deep analysis | Opus | Complex multi-page extraction |
| Weekly digest | Sonnet | Structured summarization |
| Jarvis chat (simple) | Sonnet | Quick answers, context lookup |
| Jarvis chat (complex analysis) | Opus | Strategic questions, multi-source |
| Competitive intel analysis | Opus | Nuanced market interpretation |
| Email/LinkedIn content | Sonnet | Jorge's voice templates |
| Compliance matrix extraction | Opus | Legal/technical precision |

---

## Monthly Token Budget (Estimated)

### Baseline Operations (Daily)
| Operation | Calls/Day | Input Tokens | Output Tokens | Model | Daily Cost |
|-----------|-----------|-------------|---------------|-------|------------|
| Portal scan classification | 10 | 2,000 | 500 | Sonnet | ~$0.05 |
| BIM scoring | 0 | 0 | 0 | None | $0.00 |
| Follow-up checks | 1 | 1,000 | 200 | Sonnet | ~$0.01 |
| **Daily baseline** | | | | | **~$0.06** |

### Weekly Operations
| Operation | Calls/Week | Input | Output | Model | Weekly Cost |
|-----------|-----------|-------|--------|-------|-------------|
| Weekly digest generation | 1 | 10,000 | 3,000 | Sonnet | ~$0.05 |
| Outreach messages (15/week) | 15 | 1,500 | 500 | Sonnet | ~$0.08 |
| **Weekly total** | | | | | **~$0.13** |

### On-Demand Operations
| Operation | Est/Month | Input | Output | Model | Monthly Cost |
|-----------|-----------|-------|--------|-------|-------------|
| RFP analysis | 5 | 15,000 | 5,000 | Opus | ~$2.25 |
| Jarvis chat sessions | 100 | 2,000 | 500 | Sonnet | ~$0.90 |
| Complex chat (Opus) | 10 | 5,000 | 2,000 | Opus | ~$1.05 |
| Content generation | 30 | 1,500 | 800 | Sonnet | ~$0.21 |
| Document processing | 20 | 5,000 | 1,000 | Sonnet | ~$0.36 |
| **On-demand monthly** | | | | | **~$4.77** |

### Monthly Total Estimate
| Category | Monthly Cost |
|----------|-------------|
| Daily operations (30 days) | ~$1.80 |
| Weekly operations (4 weeks) | ~$0.52 |
| On-demand operations | ~$4.77 |
| **Buffer (20%)** | ~$1.42 |
| **Total estimated** | **~$8.50/month** |

### Budget Ceiling
- **Soft limit:** $15/month (alert at 75%)
- **Hard limit:** $25/month (pause non-critical operations)
- **Emergency reserve:** $10/month (for incident response)

---

## Optimization Techniques

### 1. Prompt Caching
- Cache the system prompt for Jarvis chat (saves ~50% on repeated conversations)
- Cache the scoring criteria prompt (identical for every opportunity)
- Cache Jorge's voice rules (SOUL.md) as a cached prefix

### 2. Batching
- Score all new opportunities from a portal scan in a single call
- Classify all incoming agentic memory files in a batch
- Generate multiple outreach messages in one session

### 3. Progressive Escalation
- Start with Sonnet for all requests
- Only escalate to Opus if Sonnet's confidence is below threshold
- For chat: first response always Sonnet, user can request "deep analysis" for Opus

### 4. Structured Outputs
- Use JSON mode for all classification tasks (faster parsing, fewer tokens)
- Use tool_use for structured extraction (deadlines, contacts, BIM requirements)
- Constrain output tokens: messages max 500 tokens, briefs max 2000 tokens

### 5. Context Window Management
- Jarvis chat: sliding window of last 20 messages + system context
- Don't send entire opportunity database as context — query relevant records only
- For digest: pre-aggregate data in Convex, send summary not raw records

---

## Monitoring & Alerts

### Daily Dashboard (Convex table: `token_usage`)
```typescript
export const token_usage = defineTable({
  date: v.string(),           // ISO date
  agent: v.string(),          // which agent
  model: v.string(),          // sonnet / opus
  operation: v.string(),      // what was done
  input_tokens: v.number(),
  output_tokens: v.number(),
  cost_usd: v.number(),
  cached_tokens: v.number(),  // tokens saved by caching
});
```

### Alerts
- **75% budget:** Slack/Telegram notification to Jarvis
- **90% budget:** Pause non-critical operations (digest, classification)
- **100% budget:** Only critical operations (Jorge's direct chat requests)

---

## Quarterly Review Checklist
- [ ] Review actual vs estimated token usage
- [ ] Identify top 3 cost drivers
- [ ] Evaluate if any Opus operations can move to Sonnet
- [ ] Check prompt caching hit rates
- [ ] Update budget if usage patterns changed
- [ ] Benchmark new model releases for cost/quality tradeoffs

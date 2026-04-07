# I2: Authentication & Authorization

## Overview
PDBM Command Central uses Clerk for identity and role-based access control (RBAC). Four user types with distinct permissions: Admin (Jorge), Manager (Gonzalo), Engineer (Julio), and System (Jarvis API).

**Stack:** Clerk (auth provider) | Next.js middleware | Convex custom roles | Environment variables

## Clerk Configuration

### Instance Setup
- **Clerk Frontend API:** `pk_live_[key]` (from INFRATEK Clerk dashboard)
- **Clerk Secret Key:** `CLERK_SECRET_KEY` (environment variable, Vercel secret)
- **JWT Secret:** `CLERK_JWT_KEY` (for validating tokens)
- **Sign-up:** Disabled (invite-only via Clerk dashboard)
- **Multi-factor:** Not enforced for MVP, available per-user
- **Session duration:** 24 hours (auto-refresh with refresh token)

### Clerk Integration
```javascript
// middleware.ts: Protect routes
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const protectedRoutes = createRouteMatcher([
  "/app(.*)",
  "/api/.*",
]);

export default clerkMiddleware((auth, req) => {
  if (protectedRoutes.test(req)) {
    auth().protect();
  }
});
```

```javascript
// In Convex functions: Verify Clerk token
import { getAuth } from "@clerk/nextjs/server";

export const myMutation = mutation(async (ctx, args) => {
  const { userId } = await getAuth(ctx);
  if (!userId) throw new Error("Unauthorized");
  // Process...
});
```

## User Roles & Permissions

### Role Matrix

| Role | Access | Permissions |
|------|--------|-------------|
| Admin (Jorge) | Full | Create/read/update/delete all records. Invite users. View audit logs. Configure sync. |
| Manager (Gonzalo) | Partial | Read opportunities/briefs/digests. Write notes. Cannot modify scores, contacts, or escalations. |
| Engineer (Julio) | Partial | Read/write CDE documents. Read opportunities/briefs. Cannot write pipeline, delete records. |
| Jarvis (System) | API | Autonomous mutations: create opportunities, update scores, escalate. No UI access. |

### Role Details

#### Admin: Jorge
```json
{
  "user_id": "jorge@pdbm.com",
  "clerk_role": "admin",
  "permissions": [
    "opportunities:read",
    "opportunities:write",
    "opportunities:delete",
    "contacts:read",
    "contacts:write",
    "contacts:delete",
    "documents:read",
    "documents:write",
    "documents:delete",
    "activity_log:read",
    "weekly_digests:read",
    "escalations:read",
    "escalations:write",
    "system:configure_sync",
    "system:invite_users",
    "system:view_audit"
  ],
  "features": ["full_dashboard", "admin_panel", "audit_view", "backup_control"]
}
```

**Responsibilities:**
- Invite/remove users
- Configure GHL sync parameters
- Review escalations and make strategic decisions
- Monitor system health and token usage
- Approve/reject competitive intelligence

#### Manager: Gonzalo
```json
{
  "user_id": "gonzalo@pdbm.com",
  "clerk_role": "manager",
  "permissions": [
    "opportunities:read",
    "contacts:read",
    "documents:read",
    "weekly_digests:read",
    "opportunity_notes:write",
    "activity_log:read"
  ],
  "features": ["pipeline_view", "brief_reader", "digest_view", "notes_editor"],
  "read_only_fields": ["score", "stage", "probability"]
}
```

**Restrictions:**
- Cannot create/delete opportunities (prevents accidental removes)
- Cannot modify BIM scores (only async via Jarvis)
- Cannot change GHL sync settings
- Cannot escalate issues (notified only)
- Cannot invite users

**Responsibilities:**
- Monitor weekly digests for action items
- Add notes/context to opportunities
- Review briefs for compliance
- Report blockers to Jorge

#### Engineer: Julio
```json
{
  "user_id": "julio@pdbm.com",
  "clerk_role": "engineer",
  "permissions": [
    "opportunities:read",
    "documents:read",
    "documents:write",
    "cde_projects:read",
    "cde_projects:write",
    "activity_log:read",
    "staff_aug:read"
  ],
  "features": ["cde_dashboard", "document_manager", "project_view"],
  "write_scope": ["cde_documents_only"]
}
```

**Restrictions:**
- Cannot modify opportunity fields (no stage/score changes)
- Cannot create opportunities
- Cannot write contact information
- Cannot access pipeline/sales data beyond read
- Cannot escalate

**Responsibilities:**
- Upload/manage CDE documents for active projects
- Update project progress status
- Track deliverables timeline
- Read-only access to opportunity context

#### Jarvis (System)
```json
{
  "user_id": "jarvis-system",
  "auth_type": "api_key",
  "api_key": "sk_convex_jarvis_[key]",
  "permissions": [
    "opportunities:write",
    "opportunities:score_update",
    "contacts:write",
    "documents:read",
    "jarvis_messages:write",
    "activity_log:write",
    "escalations:write",
    "weekly_digests:write",
    "open_threads:write"
  ],
  "restrictions": ["no_ui_access", "no_user_deletion", "no_sync_config_changes"]
}
```

**Autonomous Actions:**
- Ingest opportunities from portals (via scraper)
- Create/update contacts from GHL sync
- Compute BIM scores
- Create escalation threads
- Generate weekly digests
- Log all activity

**API Key Protection:**
- Store in Vercel secrets as `JARVIS_API_KEY`
- Rotate monthly
- Rate-limited to 100 requests/min
- Only accessible from Convex backend mutations

## Permission Checks in Code

### Middleware Pattern
```javascript
// In Convex mutation/query
export const updateOpportunity = mutation(
  async (ctx, args) => {
    const userId = ctx.auth.getUserIdentity()?.tokenIdentifier;
    const userRole = await getRole(ctx, userId);

    // Check role
    if (userRole !== "admin" && userRole !== "manager") {
      throw new Error("Insufficient permissions");
    }

    // Check field permissions
    if (userRole === "manager" && args.score !== undefined) {
      throw new Error("Managers cannot modify scores");
    }

    // Proceed
    return await ctx.db.patch(args.id, args);
  }
);
```

### Frontend Guards
```typescript
// In React components
import { useAuth } from "@clerk/nextjs";

export const OpportunityForm = () => {
  const { sessionClaims } = useAuth();
  const role = sessionClaims?.role;

  return (
    <>
      {(role === "admin" || role === "manager") && (
        <NotesEditor />
      )}
      {role === "engineer" && (
        <DocumentUploader scope="cde_only" />
      )}
    </>
  );
};
```

## Authorization Rules

### By Table
| Table | Admin | Manager | Engineer | Jarvis |
|-------|-------|---------|----------|--------|
| opportunities | CRUD | R + notes | R | CW |
| contacts | CRUD | R | - | CW |
| documents | CRUD | R | R + (CDE) | CR |
| activity_log | R | R | R | W |
| open_threads | CRUD | R | R | CRW |
| jarvis_messages | CRUD | R | R | CRW |
| weekly_digests | R | R | - | W |
| escalation_audit_log | R | - | - | W |
| scorecard_items | R | - | - | W |

**Legend:** C=Create, R=Read, W=Write, D=Delete, CW=Create+Write

## Session Management

### Token Lifecycle
1. User signs in via Clerk (Google OAuth)
2. Clerk creates session + JWT
3. Frontend stores in secure cookie (httpOnly, Secure, SameSite=Strict)
4. Next.js middleware verifies on every request
5. Convex receives Clerk token, validates with Clerk public key
6. Auto-refresh at 24hr expiry (transparent to user)

### Logout
- Clerk clears session cookie
- Active mutations/subscriptions end gracefully
- Redirect to login page

### Session Timeout
- Idle timeout: 8 hours (auto-logout)
- Configured in Clerk dashboard
- Warning popup at 7.5 hours

## Multi-factor Authentication (MFA)

### Available (Optional)
- TOTP (Google Authenticator, Authy)
- Backup codes
- Not required for MVP; can be enforced per-org after launch

### Enable for Admins (Recommended)
```bash
# In Clerk dashboard: Users > Jorge > Security > TOTP
# Jorge must enable TOTP during first login
```

## API Key Management (Jarvis)

### Generating
```bash
# Via Convex CLI (one-time, store in .env.local)
npx convex env set JARVIS_API_KEY "sk_convex_jarvis_[...]"

# Then in Vercel Secrets (production)
vercel env add JARVIS_API_KEY
```

### Rotating
**Monthly rotation schedule (first Monday of month):**
1. Generate new key in Convex dashboard
2. Set `JARVIS_API_KEY_NEW` in Vercel
3. Deploy code that tries new key first, falls back to old
4. Monitor logs for successful new key usage (48 hours)
5. Delete old key
6. Remove fallback code

### Revoking
If compromised:
1. Delete key in Convex dashboard immediately
2. Regenerate and update Vercel secret
3. Redeploy
4. Check activity logs for abuse
5. Notify Jorge via Telegram

## Audit & Compliance

### Activity Logging
Every action is logged to `activity_log`:
```json
{
  "actor_id": "user_id or 'jarvis'",
  "action": "updated_opportunity",
  "record_id": "opp_123",
  "timestamp": "2026-04-07T10:30:00Z",
  "old_value": { "score": 5 },
  "new_value": { "score": 8 },
  "ip_address": "192.168.1.1"
}
```

### Audit View (Admin Only)
- Last 90 days of activity
- Filter by user, action, table
- Export to CSV for compliance

### Session History
- View active sessions in Clerk dashboard
- Revoke sessions remotely if needed

## OAuth Providers

### Google (Primary)
- Managed via Clerk
- Email as identifier
- Auto-match to existing user if same email

### Future: GitHub (Optional)
- For engineer onboarding
- Link to GitHub account (optional, for document context)

## Testing Authentication

### Development
```bash
# Use Clerk test mode: pass __clerk_test_tokens=true to requests
# Clerk Dev Browser shows sign-in options

# In .env.local:
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### Staging
- Separate Clerk instance (staging app)
- Test users: test.admin@pdbm.dev, test.manager@pdbm.dev
- Full OAuth flow

### Production
- Enforce MFA for Jorge
- Monitor failed login attempts
- Alert if suspicious activity detected

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Missing credentials" | Check Clerk env vars in Vercel |
| User locked out | Reisland in Clerk dashboard or email reset |
| API key rejected | Verify JARVIS_API_KEY in Convex env, rotate if needed |
| Role not updating | Convex query cache (wait 5 min) or clear browser cache |
| Session expired early | Check idle timeout settings in Clerk |

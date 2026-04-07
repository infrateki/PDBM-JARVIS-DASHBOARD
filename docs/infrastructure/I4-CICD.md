# I4: CI/CD Pipeline & GitHub Actions

## Overview
PDBM Command Central uses GitHub Actions for automated testing, linting, type checking, and deployment. Code flows through PR validation → merge to main → Vercel + Convex production deploy.

**Stack:** GitHub Actions | Vercel | Convex | Next.js 14 | TypeScript | Conventional Commits

## GitHub Workflow Files

### `.github/workflows/pr-checks.yml` — On Pull Request

```yaml
name: PR Checks

on:
  pull_request:
    branches: [main, develop]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run lint:fix --check
      - uses: reviewdog/action-eslint@v1
        if: failure()

  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run typecheck

  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run test -- --coverage
      - uses: codecov/codecov-action@v3

  convex-schema:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npx convex export --snapshot
      - run: npm run validate:schema

  vercel-preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Vercel Preview
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}
```

### `.github/workflows/deploy.yml` — On Merge to Main

```yaml
name: Deploy Production

on:
  push:
    branches: [main]

jobs:
  convex-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - name: Deploy Convex
        env:
          CONVEX_DEPLOYMENT: pdbm-prod
        run: npx convex deploy --prod
      - name: Notify
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: 'Convex deployed'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}

  vercel-deploy:
    needs: convex-deploy
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Vercel Production
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}
          prod: true
      - name: Notify
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: 'Vercel deployed'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

## Branch Strategy

### Branch Naming
```
Feature:  feat/feature-name             (e.g., feat/ghl-sync-retry)
Bugfix:   fix/bug-description           (e.g., fix/score-calculation-off-by-one)
Chore:    chore/task-name               (e.g., chore/update-deps)
Hotfix:   hotfix/critical-fix           (for main branch critical issues)
```

### Workflow
1. **Create feature branch from main:**
   ```bash
   git checkout main && git pull
   git checkout -b feat/awesome-feature
   ```

2. **Make commits** (follow conventional commits below)

3. **Push and create PR:**
   ```bash
   git push -u origin feat/awesome-feature
   # Then on GitHub: Create PR
   ```

4. **PR must pass all checks:**
   - Lint: ESLint (auto-fixable issues fail PR)
   - Typecheck: TypeScript strict mode
   - Unit tests: >80% coverage on changed files
   - Convex schema validation (no breaking changes)
   - Vercel preview deploy (link in PR)

5. **Code review** (Jorge or Julio):
   - Approve if all checks pass + logic sound
   - Request changes for issues

6. **Merge:** Squash merge to main (one commit per feature)

### Example PR Sequence
```bash
# Create feature
git checkout -b feat/email-notifications

# Make changes
echo "console.log('test')" > src/notifications.ts
git add .
git commit -m "feat: add email notification system

- Integrate Resend API
- Add template selection
- Implement queue with Convex cron

Closes #42"

# Push and create PR
git push -u origin feat/email-notifications
```

## Conventional Commits

Every commit message follows the format:
```
<type>(<scope>): <subject>

<body (optional)>

<footer (optional)>
```

### Types
- `feat:` New feature
- `fix:` Bug fix
- `refactor:` Code restructuring (no behavior change)
- `perf:` Performance improvement
- `test:` Test additions/updates
- `docs:` Documentation changes
- `chore:` Dependencies, build, tooling
- `style:` Code formatting (spaces, semicolons)

### Scopes
```
Core scopes:
- ghl-sync
- scoring-algorithm
- ui-dashboard
- auth
- escalations
- convex-schema
- api

Examples:
feat(ghl-sync): retry failed contact syncs
fix(scoring-algorithm): cap score at 10
refactor(ui-dashboard): extract OpportunityCard component
```

### Examples
```
feat(ghl-sync): implement bidirectional custom field sync

- Push bim_score back to GHL every 15 min
- Handle conflicts with timestamp comparison
- Add conflict logging to activity_log

Closes #18

feat(scoring-algorithm): add deadline proximity bonus

- Score +1 if deadline < 7 days
- Update scorecard_items with reasoning
- Recalculate all existing opportunities

BREAKING CHANGE: Score now capped at 10 (was 15)

fix(auth): prevent API key exposure in logs

- Redact JARVIS_API_KEY from console output
- Add security audit to CI pipeline

Closes #42
```

## Merge Strategy: Squash Merge

When PR is approved:
1. Click "Squash and merge" (not "Create a merge commit")
2. Edit commit message to follow conventional commits
3. Merge button → triggers deploy workflow

**Why squash?**
- Main branch history is clean
- Each feature = 1 commit
- Easier rollback (git revert one commit)
- Better bisect for bug hunting

## Deployment Pipeline

### PR Deploy → Vercel Preview
- Automatic on push to PR branch
- Unique URL: `https://pdbm-pr-42.vercel.app`
- Expires when PR is closed
- Full env vars (same as staging)
- **Used for:** QA, stakeholder review, testing

### Main Deploy → Production
Only when merged to main:

```
1. PR merged to main
   ↓
2. GitHub Actions: pr-checks.yml
   - Lint ✓
   - Typecheck ✓
   - Unit tests ✓
   - Convex schema validate ✓
   ↓
3. GitHub Actions: deploy.yml
   - Convex deploy --prod (schema + functions)
   - Wait for success
   ↓
4. Vercel deploy (with CONVEX_URL pointing to prod)
   - Next.js build
   - Preview → Production
   ↓
5. Notifications
   - Slack: "Production deployed"
   - Incident tracker: deployment logged
```

### Deployment Rollback
**If production deploy fails:**

**Vercel:** Click "Previous Deployment" → Redeploy
**Convex:** Use Convex dashboard → Schema Rollback (if schema changes)

**If deployed and broken:**
- Revert PR commit: `git revert HEAD`
- Create new PR with revert
- Merge to main
- Redeploy

## Environment Variables

### Vercel Secrets
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
CONVEX_DEPLOYMENT=pdbm-prod
JARVIS_API_KEY=sk_convex_jarvis_...
GHL_API_KEY=sk_ghl_...
GHL_LOCATION_ID=qEBUCUfMOYfwnWI8huL6
```

### Convex Env (via Convex dashboard or CLI)
```bash
npx convex env set GHL_API_KEY "sk_ghl_..."
npx convex env set GHL_LOCATION_ID "qEBUCUfMOYfwnWI8huL6"
npx convex env set JARVIS_API_KEY "sk_convex_jarvis_..."
```

## Local Development Setup

### Prerequisites
```bash
node -v           # v20.x
npm -v            # v10.x
npx convex -v     # Latest
```

### First-time Setup
```bash
git clone https://github.com/INFRATEK/pdbm-command-central.git
cd pdbm-command-central
npm install
npx convex auth login

# Create .env.local for development
echo "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_..." >> .env.local
echo "CLERK_SECRET_KEY=sk_test_..." >> .env.local
echo "CONVEX_DEPLOYMENT=pdbm-dev" >> .env.local

npm run dev          # Next.js on http://localhost:3000
# In another terminal:
npx convex dev       # Convex local backend
```

### Pre-commit Hook
```bash
# Enable pre-commit checks to catch lint errors early
npx husky install    # One-time setup
# Now npm run lint + typecheck runs before each commit
```

## Testing Requirements

### Coverage Targets
- Unit tests: >80% on modified files
- Integration tests: Critical paths (auth, GHL sync, scoring)
- E2E tests: Main user workflows (create opp, assign staff, generate brief)

### Running Tests Locally
```bash
npm run test                     # Run all tests
npm run test -- --watch         # Watch mode
npm run test -- --coverage      # Coverage report
npm run test:e2e                # E2E tests (requires Vercel preview)
```

## CI/CD Failure Handling

| Failure | Fix | Impact |
|---------|-----|--------|
| Lint | Run `npm run lint:fix`, commit, push | PR blocked |
| Typecheck | Fix TS errors, re-read file, commit, push | PR blocked |
| Unit tests | Debug test locally, fix, commit, push | PR blocked |
| Convex schema | Check schema validity, no breaking changes | PR blocked |
| Vercel preview | Check build logs in Vercel dashboard | PR preview fails |
| Convex deploy | Revert schema changes, retry | Deploy blocked |
| Vercel deploy | Check build/env vars, Vercel dashboard | Production blocked |

## Monitoring Deployments

### Vercel Dashboard
- https://vercel.com/infratek/pdbm-command-central
- Recent deployments, build logs, errors

### Convex Dashboard
- https://dashboard.convex.dev
- Active deployments, schema changes, cron jobs

### Slack Notifications
- Deploy successes: #deployments channel
- Deploy failures: @jarvis_alerts + email

## Security in CI/CD

- **No secrets in code:** All secrets in Vercel/Convex env
- **PR review required:** Cannot merge without approval
- **Signed commits recommended:** `git config commit.gpgsign true`
- **Branch protection:** main branch requires all checks + review
- **Deploy audit:** Logged in activity_log with actor_id

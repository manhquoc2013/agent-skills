---
name: ci-cd-and-automation
description: Automates CI/CD pipeline setup. Use when setting up or modifying build and deployment pipelines. Use when you need to automate quality gates, configure test runners in CI, or establish deployment strategies.
---

# CI/CD and Automation

## Overview

Automate quality gates so that no change reaches production without passing tests, lint, type checking, and build. CI/CD is the enforcement mechanism for every other skill — it catches what humans and agents miss, and it does so consistently on every single change.

**Shift Left:** Catch problems as early in the pipeline as possible. A bug caught in linting costs minutes; the same bug caught in production costs hours. Move checks upstream — static analysis before tests, tests before staging, staging before production.

**Faster is Safer:** Smaller batches and more frequent releases reduce risk, not increase it. A deployment with 3 changes is easier to debug than one with 30. Frequent releases build confidence in the release process itself.

## When to Use

- Setting up a new project's CI pipeline
- Adding or modifying automated checks
- Configuring deployment pipelines
- When a change should trigger automated verification
- Debugging CI failures

**When NOT to use:** Debugging a test failure on your own machine — feed that to `debugging-and-error-recovery` first. CI work begins where local verification ends.

## The Quality Gate Pipeline

Every change goes through these gates before merge:

```
Pull Request Opened
    │
    ▼
┌─────────────────┐
│   LINT CHECK     │  eslint, prettier
│   ↓ pass         │
│   TYPE CHECK     │  tsc --noEmit
│   ↓ pass         │
│   UNIT TESTS     │  jest/vitest
│   ↓ pass         │
│   BUILD          │  npm run build
│   ↓ pass         │
│   INTEGRATION    │  API/DB tests
│   ↓ pass         │
│   E2E (optional) │  Playwright/Cypress
│   ↓ pass         │
│   SECURITY AUDIT │  npm audit
│   ↓ pass         │
│   BUNDLE SIZE    │  bundlesize check
└─────────────────┘
    │
    ▼
  Ready for review
```

**No gate can be skipped.** If lint fails, fix lint — don't disable the rule. If a test fails, fix the code — don't skip the test.

## The Deterministic Design-Detector Gate

A design or architecture rule that matters is enforced by a deterministic detector in the pipeline — a script or linter that gives the same verdict on the same commit, with no reviewer or model judgment in the loop. The gate is only as useful as its findings are actionable, so every finding carries three parts:

```
DESIGN-004  src/components/Card.tsx:42   raw hex color — use a design token (tokens.color.surface)
DESIGN-011  src/pages/Dashboard.tsx:118  clickable div with no role — use <button>
```

| Part | Requirement |
|---|---|
| **Rule id** | Stable and unique (`DESIGN-004`), so a waiver, a ticket, or a PR comment can name the exact rule. Never renumber an id once it has shipped. |
| **Location** | `file:line` of the offending construct — the span when it is multi-line. A finding with no location cannot be fixed without hunting. |
| **Fix** | The concrete replacement, not the category: "use `tokens.color.surface`", not "follow the design system". |

**The exit code is the gate.** The detector exits non-zero when any unwaived rule fires; CI reads that as a failed job and blocks merge. Zero findings — or every finding waived — exits 0. A detector that prints violations and exits 0 is a report, not a gate.

**Waivers expire.** A waiver lives in a tracked file, never in an inline silence comment:

```yaml
# design-detector.waivers.yml
- rule: DESIGN-004
  path: src/legacy/Chart.tsx
  reason: "Third-party canvas legend; tokenizing tracked in DES-221"
  expires: 2026-06-30
```

- Every waiver needs a **reason** and an **expiry date**. A waiver missing either is rejected by the detector and reported as a finding.
- An expired waiver stops suppressing its finding on the next run — the gate goes red again. Renewing means a new expiry and a new reason, so stale silences resurface instead of accumulating.
- Waive the narrowest scope: one rule on one path, one entry per rule. No global rule waivers.

## GitHub Actions Configuration

### Basic CI Pipeline

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npx tsc --noEmit

      - name: Test
        run: npm test -- --coverage

      - name: Build
        run: npm run build

      - name: Security audit
        run: npm audit --audit-level=high
```

### With Database Integration Tests

```yaml
  integration:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: testdb
          POSTGRES_USER: ci_user
          POSTGRES_PASSWORD: ${{ secrets.CI_DB_PASSWORD }}
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - name: Run migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://ci_user:${{ secrets.CI_DB_PASSWORD }}@localhost:5432/testdb
      - name: Integration tests
        run: npm run test:integration
        env:
          DATABASE_URL: postgresql://ci_user:${{ secrets.CI_DB_PASSWORD }}@localhost:5432/testdb
```

> **Note:** Even for CI-only test databases, use GitHub Secrets for credentials rather than hardcoding values. This builds good habits and prevents accidental reuse of test credentials in other contexts.

### E2E Tests

```yaml
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - name: Install Playwright
        run: npx playwright install --with-deps chromium
      - name: Build
        run: npm run build
      - name: Run E2E tests
        run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

## Feeding CI Failures Back to Agents

The power of CI with AI agents is the feedback loop. When CI fails:

```
CI fails
    │
    ▼
Copy the failure output
    │
    ▼
Feed it to the agent:
"The CI pipeline failed with this error:
[paste specific error]
Fix the issue and verify locally before pushing again."
    │
    ▼
Agent fixes → pushes → CI runs again
```

**Key patterns:**

```
Lint failure → Agent runs `npm run lint --fix` and commits
Type error  → Agent reads the error location and fixes the type
Test failure → Agent follows debugging-and-error-recovery skill
Build error → Agent checks config and dependencies
```

**Classify every CI failure before feeding it back.** The right response depends on which class the failure belongs to — treat an environment failure as a code bug and the agent will "fix" what isn't broken:

| Class | Signature | Agent response |
|-------|-----------|----------------|
| Flake | Same commit, different result | Quarantine on first fail-then-pass with no code change (ticket attached); investigate if it repeats after quarantine |
| Regression | A change in the diff plausibly caused it | Reproduce locally, fix, guard with a test |
| Environment | Credentials, secrets, service outage, infrastructure | Escalate to a human — do not "fix" with code changes |
| Config | Pipeline, dependency, or script definition changed | Fix the config, not the product code |

**Guardrails for automated triage:**

- **Cap fix attempts at 3 per failure.** Record the attempt count (commit, failing job, action taken) and re-classify before each retry. On the third failed attempt, stop and escalate with the failure context — do not loop on the same failure.
- **Quarantine flakes; don't chase them.** A test that failed and passed on retry without a code change is a flake: move it to a quarantine list with a tracking ticket rather than auto-fixing or silently disabling it. Investigate only if it repeats after quarantine.
- **Hand off to a human when:** the failure is infrastructure (runner OOM, registry down, missing secrets); the fix would touch more than ~5 files or core architecture; the failure is security-sensitive; the attempt cap is reached; a flaky test needs quarantine; or the available signals cannot establish whether the PR is safe.

**Missing signals are not passing signals.** Zero checks on a PR means `absent/unknown`, not `passing`. A `mergeable` label says nothing about readiness. When policy cannot be established from the available signals, report the PR as not ready and escalate rather than guessing.

## Deployment Strategies

### Preview Deployments

Every PR gets a preview deployment for manual testing:

```yaml
# Deploy preview on PR (Vercel/Netlify/etc.)
deploy-preview:
  runs-on: ubuntu-latest
  if: github.event_name == 'pull_request'
  steps:
    - uses: actions/checkout@v4
    - name: Deploy preview
      run: npx vercel --token=${{ secrets.VERCEL_TOKEN }}
```

### Feature Flags

Feature flags decouple deployment from release: code merges early and is enabled later, and disabling the flag rolls the feature back without a redeploy. Pipeline-side flag configuration:

- **Default OFF in config, explicit per environment.** The pipeline deploys the artifact; environment config decides whether the flag is on, so enabling never requires a redeploy.
- **Test both states in CI.** Exercise the flag-off and flag-on paths so neither branch rots before rollout.
- **One flag-check helper per surface**, typed with a safe default; keep flag checks out of core business logic.
- **Never nest flags.** Nested flags multiply the state matrix the pipeline must test.

Flag lifecycle (ownership, expiration, cleanup) and rollout/rollback policy live in `shipping-and-launch`.

### Staged Rollouts

Promote one built artifact through environments — staging first, then production — with the same artifact at each stage and an automated gate between stages:

- **Staging gate:** full test suite and a smoke check of critical flows pass before any production deploy.
- **Production stages:** deploy with the flag off, verify the health gate, then widen exposure in stages, re-verifying the gate before each advance.
- **Automated advance/hold decision:** the pipeline reads the gate (health check, error rate, latency) at each stage and stops advancing when it fails.
- **Keep the previous deployable artifact or commit identified** so rollback is a single pipeline action.

The launch rollout sequence, advance/hold/roll-back thresholds, and the rollback plan are owned by `shipping-and-launch`.

### Rollback Plan

`shipping-and-launch` owns the launch and rollback plan — trigger conditions, rollback steps, database considerations, and time-to-rollback expectations. CI/CD's part is mechanical: make disabling the feature flag and redeploying the previous artifact runnable pipeline actions, and confirm that path works before the first production stage.

## Environment Management

```
.env.example       → Committed (template for developers)
.env                → NOT committed (local development)
.env.test           → Committed (test environment, no real secrets)
CI secrets          → Stored in GitHub Secrets / vault
Production secrets  → Stored in deployment platform / vault
```

CI should never have production secrets. Use separate secrets for CI testing.

## Automation Beyond CI

### Dependabot / Renovate

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    open-pull-requests-limit: 5
```

### Build Cop Role

Designate someone responsible for keeping CI green. When the build breaks, the Build Cop's job is to fix or revert — not the person whose change caused the break. This prevents broken builds from accumulating while everyone assumes someone else will fix it.

### PR Checks

- **Required reviews:** At least 1 approval before merge
- **Required status checks:** CI must pass before merge
- **Branch protection:** No force-pushes to main
- **Auto-merge:** If all checks pass and approved, merge automatically

## CI Optimization

When the pipeline exceeds 10 minutes, apply these strategies in order of impact:

```
Slow CI pipeline?
├── Cache dependencies
│   └── Use actions/cache or setup-node cache option for node_modules
├── Run jobs in parallel
│   └── Split lint, typecheck, test, build into separate parallel jobs
├── Only run what changed
│   └── Use path filters to skip unrelated jobs (e.g., skip e2e for docs-only PRs)
├── Use matrix builds
│   └── Shard test suites across multiple runners
├── Optimize the test suite
│   └── Remove slow tests from the critical path, run them on a schedule instead
└── Use larger runners
    └── GitHub-hosted larger runners or self-hosted for CPU-heavy builds
```

**Example: caching and parallelism**
```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'npm' }
      - run: npm ci
      - run: npm run lint

  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'npm' }
      - run: npm ci
      - run: npx tsc --noEmit

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'npm' }
      - run: npm ci
      - run: npm test -- --coverage
```

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "CI is too slow" | Optimize the pipeline (see CI Optimization below), don't skip it. A 5-minute pipeline prevents hours of debugging. |
| "This change is trivial, skip CI" | Trivial changes break builds. CI is fast for trivial changes anyway. |
| "The test is flaky, just re-run" | Re-running hides the failure. Classify it as a flake, quarantine it with a ticket, and investigate only if it repeats. |
| "Let the agent retry the fix until CI is green" | Cap automated fix attempts at 3 per failure. Beyond that you are loop-fixing symptoms — escalate with context. |
| "We'll add CI later" | Projects without CI accumulate broken states. Set it up on day one. |
| "Manual testing is enough" | Manual testing doesn't scale and isn't repeatable. Automate what you can. |
| "Reviewers catch design drift, a detector is overkill" | Reviewers are inconsistent and miss the third occurrence. A deterministic detector reports the same rule id, location, and fix for every occurrence, on every PR. |
| "We'll just waive that finding, no need for a date" | A waiver with no reason and no expiry is a permanent disable with extra steps. Reason + expiry per waiver, or the gate is not a gate. |

## Red Flags

- No CI pipeline in the project
- CI failures ignored or silenced
- Tests disabled in CI to make the pipeline pass
- Production deploys without staging verification
- No rollback mechanism
- Secrets stored in code or CI config files (not secrets manager)
- Long CI times with no optimization effort
- The same failure retried past the attempt cap without escalation
- A flaky test silenced with a skip or retry loop instead of quarantined with a ticket
- A design-rule detector that prints findings but exits 0
- Findings with no rule id or no `file:line` location, or a fix that only names a category
- A waiver with no reason or no expiry date, an inline silence comment instead of a tracked waiver, or an expired waiver still suppressing its finding

## Verification

After setting up or modifying CI:

- [ ] All quality gates are present (lint, types, tests, build, audit)
- [ ] Pipeline runs on every PR and push to main
- [ ] Failures block merge (branch protection configured)
- [ ] CI results feed back into the development loop
- [ ] Secrets are stored in the secrets manager, not in code
- [ ] Deployment has a rollback mechanism
- [ ] Pipeline runs in under 10 minutes for the test suite
- [ ] Automated fix attempts are capped per failure and exhausted attempts escalate to a human with context
- [ ] Flaky tests are quarantined with a ticket rather than re-run repeatedly or disabled
- [ ] The design-detector gate runs in CI; every finding carries a stable rule id, a `file:line` location, and a concrete fix
- [ ] An unwaived finding exits non-zero and blocks merge
- [ ] Every waiver carries a reason and an expiry date, and expired waivers no longer suppress findings
- [ ] Human-handoff triggers are documented (infrastructure, >5 files or architecture, security-sensitive, attempt cap, missing signals)

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `shipping-and-launch`
- `debugging-and-error-recovery`
- `test-driven-development`
- `security-and-hardening`
- `code-review-and-quality`

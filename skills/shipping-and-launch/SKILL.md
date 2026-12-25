---
name: shipping-and-launch
description: Prepares production launches. Use when preparing to deploy to production, or when asking what needs to be in place before shipping. Use when you need a pre-launch checklist, a launch-readiness monitoring and alerting gate, a staged rollout plan, or a rollback strategy.
---

# Shipping and Launch

## Overview

Ship with confidence. The goal is not just to deploy — it's to deploy safely, with monitoring in place, a rollback plan ready, and a clear understanding of what success looks like. Every launch should be reversible, observable, and incremental.

## When to Use

- Deploying a feature to production for the first time
- Releasing a significant change to users
- Migrating data or infrastructure
- Opening a beta or early access program
- Any deployment that carries risk (all of them)

**When NOT to use:** The change is still being built — `incremental-implementation` and `git-workflow-and-versioning` own that. This skill starts when the code is ready to face production.

## The Pre-Launch Checklist

### Code Quality

- [ ] All tests pass (unit, integration, e2e)
- [ ] Build succeeds with no warnings
- [ ] Lint and type checking pass
- [ ] Code reviewed and approved
- [ ] No TODO comments that should be resolved before launch
- [ ] No `console.log` debugging statements in production code
- [ ] Error handling covers expected failure modes

### Security

- [ ] No secrets in code or version control
- [ ] The ecosystem's dependency audit (`npm audit`, `pip-audit`, `cargo audit`, ...) shows no critical or high vulnerabilities
- [ ] Input validation on all user-facing endpoints
- [ ] Authentication and authorization checks in place
- [ ] Security headers configured (CSP, HSTS, etc.)
- [ ] Rate limiting on authentication endpoints
- [ ] CORS configured to specific origins (not wildcard)

### Performance

- [ ] Core Web Vitals within "Good" thresholds
- [ ] No N+1 queries in critical paths
- [ ] Images optimized (compression, responsive sizes, lazy loading)
- [ ] Bundle size within budget
- [ ] Database queries have appropriate indexes
- [ ] Caching configured for static assets and repeated queries

### Accessibility & UI Polish

- [ ] Keyboard navigation works for all interactive elements with visible focus rings
- [ ] Screen reader can convey page content and structure
- [ ] Color contrast meets WCAG 2.2 AA (4.5:1 for normal text) in **both** light and dark themes
- [ ] Touch targets meet 24×24px AA minimum (44×44px recommended) with ≥8px spacing
- [ ] No horizontal overflow on mobile viewports (375px)
- [ ] Vector SVGs used for all UI icons (no raw emojis)
- [ ] All animations respect `prefers-reduced-motion`
- [ ] Focus management correct for modals and dynamic content
- [ ] Error messages are descriptive and associated with form fields
- [ ] No accessibility warnings in axe-core or Lighthouse

### Infrastructure

- [ ] Environment variables set in production
- [ ] Database migrations applied (or ready to apply)
- [ ] DNS and SSL configured
- [ ] CDN configured for static assets
- [ ] Logging and error reporting configured
- [ ] Health check endpoint exists and responds

### Documentation

- [ ] README updated with any new setup requirements
- [ ] API documentation current
- [ ] ADRs written for any architectural decisions
- [ ] Changelog updated
- [ ] User-facing documentation updated (if applicable)

## Broken-Windows Ledger (WINDOWS.md)

Broken windows — stubs, skipped tests, suppressed errors, mock fallbacks, unrun verifies — accumulate across a release and silently degrade maintainability. Track them in a **persistent ledger** at `.planning/WINDOWS.md` (or the project's designated planning directory) rather than auditing them once at launch. The ledger is cumulative across phases and releases.

**Boundary:** persistent `shortcut:` markers and the debt ledger belong to `technical-debt-and-shortcuts`; this `WINDOWS.md` ledger is distinct — it is the ship-gate ledger for unresolved broken windows in a release diff. A deliberate design shortcut with a ceiling and upgrade trigger is marked in code, not recorded as a WINDOWS.md row; a skipped test or suppressed error belongs here even if it also carries a marker.

### Recording Entries

Scan the release diff (`git diff origin/main...HEAD`) for:

1. **Stubs and unresolved markers:** `TODO`, `FIXME`, `HACK`, `STUB`, `XXX`, `TEMP`
2. **Skipped or disabled tests:** `it.skip`, `describe.skip`, `test.skip`, `@unittest.skip`, `#[ignore]`
3. **Suppressed quality checks:** `@ts-ignore`, `@ts-nocheck`, `eslint-disable`, `noqa`
4. **Hardcoded mock fallbacks:** `mockData`, `dummyResult`, `placeholder` in production paths
5. **Unrun verifies and unmet truths:** a verification step that was skipped, or a stated requirement that was not proven

Append every hit as a row with an ID, location, what it is, status, milestone, and reason:

| ID | Location | Window | Status | Milestone | Reason / Owner / Follow-up |
|----|----------|--------|--------|-----------|----------------------------|
| W-001 | `src/checkout/retry.ts:42` | TODO: retry backoff | open | 2026-Q4 | — |

- **Status is `open`, `waived`, or `fixed`.** `fixed` entries leave the blocking set (verify the fix landed, then keep the row for audit or remove it).
- **`waived` requires a recorded reason.** A waiver is valid only with a recorded reason, an owner, a follow-up issue, and a mitigation plan; an entry with no reason stays `open` and blocks.
- **Milestone attribution.** Stamp each entry with the milestone or release train it was recorded under. Phase numbers get reused once a milestone closes, so the milestone field is what keeps an entry attributable to the release that introduced it.

### The Ship Gate

- **Block ship while any entry is `open`.** The launch decision is NO-GO until every open entry is fixed or formally `waived` with its reason recorded.
- **Report the counts.** State open and waived counts in the ship decision; a waiver buried in the release note is not a waiver.
- **No ledger means zero open.** A project with no ledger file ships cleanly; the gate activates once entries are recorded. Don't create an empty ledger where none exists.

## Feature Flag Strategy

Ship behind feature flags to decouple deployment from release:

**Boundary:** feature-flag mechanics — flag config, CI coverage of both states, typed flag-check helpers — live in `ci-cd-and-automation`, and the thin-slice habit of merging behind a flag lives in `incremental-implementation`. This skill keeps the launch gate and kill-switch: lifecycle, ownership, expiration, cleanup, and the decision to disable a flag during a rollout.

```typescript
// Feature flag check
const flags = await getFeatureFlags(userId);

if (flags.taskSharing) {
  // New feature: task sharing
  return <TaskSharingPanel task={task} />;
}

// Default: existing behavior
return null;
```

**Feature flag lifecycle:**

```
1. DEPLOY with flag OFF     → Code is in production but inactive
2. ENABLE for team/beta     → Internal testing in production environment
3. GRADUAL ROLLOUT          → 5% → 25% → 50% → 100% of users
4. MONITOR at each stage    → Watch error rates, performance, user feedback
5. CLEAN UP                 → Remove flag and dead code path after full rollout
```

**Rules:**
- Every feature flag has an owner and an expiration date
- Clean up flags within 2 weeks of full rollout
- Don't nest feature flags (creates exponential combinations)
- Test both flag states (on and off) in CI

## Staged Rollout

### The Rollout Sequence

```
1. DEPLOY to staging
   └── Full test suite in staging environment
   └── Manual smoke test of critical flows

2. DEPLOY to production (feature flag OFF)
   └── Verify deployment succeeded (health check)
   └── Check error monitoring (no new errors)

3. ENABLE for team (flag ON for internal users)
   └── Team uses the feature in production
   └── 24-hour monitoring window

4. CANARY rollout (flag ON for 5% of users)
   └── Monitor error rates, latency, user behavior
   └── Compare metrics: canary vs. baseline
   └── 24-48 hour monitoring window
   └── Advance only if all thresholds pass (see table below)

5. GRADUAL increase (25% -> 50% -> 100%)
   └── Same monitoring at each step
   └── Ability to roll back to previous percentage at any point

6. FULL rollout (flag ON for all users)
   └── Monitor for 1 week
   └── Clean up feature flag
```

### Rollout Decision Thresholds

Use these thresholds to decide whether to advance, hold, or roll back at each stage:

| Metric | Advance (green) | Hold and investigate (yellow) | Roll back (red) |
|--------|-----------------|-------------------------------|-----------------|
| Error rate | Within 10% of baseline | 10-100% above baseline | >2x baseline |
| P95 latency | Within 20% of baseline | 20-50% above baseline | >50% above baseline |
| Client JS errors | No new error types | New errors at <0.1% of sessions | New errors at >0.1% of sessions |
| Business metrics | Neutral or positive | Decline <5% (may be noise) | Decline >5% |

### When to Roll Back

Roll back immediately if:
- Error rate increases by more than 2x baseline
- P95 latency increases by more than 50%
- User-reported issues spike
- Data integrity issues detected
- Security vulnerability discovered

## Monitoring and Observability

### What to Monitor

```
Application metrics:
├── Error rate (total and by endpoint)
├── Response time (p50, p95, p99)
├── Request volume
├── Active users
└── Key business metrics (conversion, engagement)

Infrastructure metrics:
├── CPU and memory utilization
├── Database connection pool usage
├── Disk space
├── Network latency
└── Queue depth (if applicable)

Client metrics:
├── Core Web Vitals (LCP, INP, CLS)
├── JavaScript errors
├── API error rates from client perspective
└── Page load time
```

### Error Reporting

```typescript
// Set up error boundary with reporting
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Report to error tracking service
    reportError(error, {
      componentStack: info.componentStack,
      userId: getCurrentUser()?.id,
      page: window.location.pathname,
    });
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback onRetry={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}

// Server-side error reporting
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  reportError(err, {
    method: req.method,
    url: req.url,
    userId: req.user?.id,
  });

  // Don't expose internals to users
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
  });
});
```

### Post-Launch Verification

In the first hour after launch:

```
1. Check health endpoint returns 200
2. Check error monitoring dashboard (no new error types)
3. Check latency dashboard (no regression)
4. Test the critical user flow manually
5. Verify logs are flowing and readable
6. Confirm rollback mechanism works (dry run if possible)
```

## Error Budget Release Gate

Your service's error budget — the fraction of requests or time your SLO allows to fail — determines whether it's safe to ship. Use it as an objective gate — not a negotiation:

```
Budget remaining > 20%  →  Ship normally; monitor closely
Budget remaining 0–20%  →  Slow rollouts only; no high-risk changes
Budget exhausted        →  Freeze feature work; focus entirely on reliability
Budget resets           →  Resume normal pace; bake in the fix that recovered it
```

A high burn rate during a canary (consuming budget faster than the baseline pace) is a **hold** signal in the rollout thresholds table above — treat it the same as an elevated error rate.

## Rollback Strategy

Every deployment needs a rollback plan before it happens:

```markdown
## Rollback Plan for [Feature/Release]

### Trigger Conditions
- Error rate > 2x baseline
- P95 latency > [X]ms
- User reports of [specific issue]

### Rollback Steps
1. Disable feature flag (if applicable)
   OR
1. Deploy previous version: `git revert <commit> && git push`
2. Verify rollback: health check, error monitoring
3. Communicate: notify team of rollback

### Database Considerations
- Migration [X] has a rollback: <verified command or runbook link>
- Data inserted by new feature: [preserved / cleaned up]

### Time to Rollback
- Feature flag: < 1 minute
- Redeploy previous version: < 5 minutes
- Database rollback: < 15 minutes
```
## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It works in staging, it'll work in production" | Production has different data, traffic patterns, and edge cases. Monitor after deploy. |
| "We don't need feature flags for this" | Every feature benefits from a kill switch. Even "simple" changes can break things. |
| "Monitoring is overhead" | Not having monitoring means you discover problems from user complaints instead of dashboards. |
| "We'll add monitoring later" | Add it before launch. You can't debug what you can't see. |
| "Rolling back is admitting failure" | Rolling back is responsible engineering. Shipping a broken feature is the failure. |
| "The error rate looks fine, let's keep shipping" | Check the burn rate, not just the current error rate. Consuming budget faster than baseline is a hold signal even when individual thresholds are green. |
| "We can leave this TODO and fix it next sprint" | Broken windows compound into silent regressions. Record it in the WINDOWS.md ledger; the ship gate blocks while it stays `open`. Either fix it now or record an explicit waiver with a reason, owner, follow-up, and milestone. |

## Red Flags

- Deploying without a rollback plan
- No monitoring or error reporting in production
- Big-bang releases (everything at once, no staging)
- Feature flags with no expiration or owner
- No one monitoring the deploy for the first hour
- Production environment configuration done by memory, not code
- "It's Friday afternoon, let's ship it"
- Error budget exhausted but feature work continues unchanged
- Unresolved TODOs, disabled tests (`it.skip`), or suppressed compiler warnings in the release diff that are not in the WINDOWS.md ledger as `fixed` or `waived` with a reason
- Shipping with `open` entries in the WINDOWS.md ledger
- Ledger entries with no milestone attribution, or waivers with no recorded reason and owner

## Verification

Before deploying:

- [ ] Pre-launch checklist completed (all sections green)
- [ ] WINDOWS.md ledger blocks ship: zero `open` entries remain; every `waived` entry records a reason, owner, follow-up, and milestone; every `fixed` entry is verified resolved
- [ ] Every stub, skipped test, suppressed check, mock fallback, or unrun verify in the release diff is recorded in the ledger (or none exist)
- [ ] Feature flag configured (if applicable)
- [ ] Rollback plan documented
- [ ] Monitoring dashboards set up
- [ ] Team notified of deployment

After deploying:

- [ ] Health check returns 200
- [ ] Error rate is normal
- [ ] Latency is normal
- [ ] Critical user flow works
- [ ] Logs are flowing
- [ ] Rollback tested or verified ready

For every shipped service:

- [ ] Error budget policy in place: know what action to take when budget drops below 20% and when it's exhausted

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- For the project-wide Definition of Done that every change must clear before this checklist, see `../../references/definition-of-done.md`
- For security pre-launch checks, see `../../references/security-checklist.md`
- For performance pre-launch checklist, see `../../references/performance-checklist.md`
- For accessibility verification before launch, see `../../references/accessibility-checklist.md`
- For the alerting rules and SLO-tied thresholds, see `observability-and-instrumentation`
- For pipeline-side deploy, staged-rollout automation, and flag mechanics, see `ci-cd-and-automation`
- For merging the change in thin slices behind a flag, see `incremental-implementation`
- For persistent `shortcut:` markers and the debt ledger (distinct from WINDOWS.md), see `technical-debt-and-shortcuts`
- For the evidence gate before declaring the launch safe, see `verification-before-completion`

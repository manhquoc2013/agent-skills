---
description: Run the pre-launch checklist via parallel fan-out to specialist personas, then synthesize a go/no-go decision
---

Invoke the agent-skills:shipping-and-launch skill.

`/s-ship` is a **fan-out orchestrator**. It runs three specialist personas in parallel against the current change, then merges their reports into a single go/no-go decision with a rollback plan. The personas operate independently — no shared state, no ordering — which is what makes parallel execution safe and useful here.

## Phase A — Parallel fan-out

Spawn three subagents concurrently using the harness's subagent mechanism. Where the harness exposes each custom subagent in `agents/` as a tool with the same name, `code-reviewer.md` becomes a `code-reviewer` tool the main agent can call, and `@code-reviewer` works as an explicit invocation in the prompt. **Issue all three subagent calls in a single assistant turn so they execute in parallel** — sequential calls defeat the purpose of this command.

Dispatch each persona by tool name:

1. **`code-reviewer`** — Run a five-axis review (correctness, readability, architecture, security, performance) on the staged changes or recent commits. Output the standard review template.
2. **`security-auditor`** — Run a vulnerability and threat-model pass. Check OWASP Top 10, secrets handling, auth/authz, dependency CVEs. Output the standard audit report.
3. **`test-engineer`** — Analyze test coverage for the change. Identify gaps in happy path, edge cases, error paths, and concurrency scenarios. Output the standard coverage analysis.

If the harness has no subagent mechanism, invoke each persona's system prompt sequentially in the main context and treat their outputs as if returned in parallel — the merge phase still works.

Constraints (from the subagent model):
- Subagents run in isolated context loops and return only their report to this main session.
- Do not let one persona delegate to another — keep the fan-out flat.
- For richer multi-agent collaboration where teammates talk to each other instead of just reporting back, see `../references/orchestration-patterns.md` (repo-root `references/orchestration-patterns.md`).

**Persona resolution.** If you've defined your own `code-reviewer`, `security-auditor`, or `test-engineer` in your project's agent directory (e.g. `.claude/agents/`, `.gemini/agents/`) or your user-level configuration, those take precedence over this plugin's versions — `/s-ship` picks up your customizations automatically. This is intentional: plugin subagents sit at the bottom of the harness's scope priority table, so user-level definitions win by design.

## Phase B — Merge in main context

Once all three reports are back, the main agent (not a sub-persona) synthesizes them:

1. **Broken-Windows & Stub Audit** — Scan staged changes or release diff for unaddressed `TODO`, `FIXME`, `HACK`, `STUB`, skipped tests (`it.skip`), or suppressed linter/compiler checks (`@ts-ignore`). Any detected broken window must be resolved or explicitly cataloged under "Acknowledged risks" with owner and issue; otherwise, it is an automatic launch blocker.
2. **Code Quality** — Aggregate Must fix findings from `code-reviewer` and any failing tests, lint, or build output. Resolve duplicates between reviewers.
3. **Security** — Promote any Critical/High `security-auditor` findings to launch blockers. Cross-reference with `code-reviewer`'s security axis.
4. **Performance** — Pull from `code-reviewer`'s performance axis; cross-check Core Web Vitals if applicable.
5. **Accessibility** — `code-reviewer`'s UI/UX axis already covers contrast and touch targets; still verify keyboard nav, screen reader support, and WCAG 2.2 conformance directly here or via the accessibility checklist.
6. **Infrastructure** — Env vars, migrations, monitoring, feature flags. Verify directly.
7. **Documentation** — README, ADRs, changelog. Verify directly.

## Phase C — Decision and rollback

Produce a single output:

```markdown
## Ship Decision: GO | NO-GO

### Blockers (must fix before ship)
- [Source persona: Critical finding + file:line]

### Recommended fixes (should fix before ship)
- [Source persona: Important finding + file:line]

### Acknowledged risks (shipping anyway)
- [Risk + mitigation]

### Rollback plan
- Trigger conditions: [what signals would prompt rollback]
- Rollback procedure: [exact steps]
- Recovery time objective: [target]

### Specialist reports (full)
- [code-reviewer report]
- [security-auditor report]
- [test-engineer report]
```

## Rules

1. The three Phase A personas run in parallel — never sequentially.
2. Personas do not call each other. The main agent merges in Phase B.
3. The rollback plan is mandatory before any GO decision.
4. If any persona returns a Critical finding (a Must fix finding from `code-reviewer`, or Critical/High from `security-auditor`), the default verdict is NO-GO unless the user explicitly accepts the risk.
5. **Skip the fan-out only if all of the following are true:** the change touches 2 files or fewer, the diff is under 50 lines, and it does not touch auth, payments, data access, or config/env. Otherwise, default to fan-out. `/s-ship` is designed for production-bound changes — when the blast radius is non-trivial, run the parallel review even if the diff looks small.

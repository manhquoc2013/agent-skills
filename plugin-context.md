# agent-skills — Runtime Contract

This file is the runtime contract loaded by installed plugins and extensions.
It is not a contributor guide. It tells you, the agent, how to route work,
which engineering rules always apply, and how to verify before claiming done.

## What agent-skills Is

A catalog of engineering workflow skills under `skills/<skill-name>/SKILL.md`.
Each skill encodes a concrete process: when to use it, the steps in order,
common rationalizations to reject, red flags, and a verification checklist.
Skills are mandatory hops when a task matches — not optional reading.

- Skill = the *how* (`skills/<name>/SKILL.md`)
- Persona = the *who* (`agents/<role>.md`)
- Command = the *when* (`/s-*` slash commands or the namespaced skill invocation)
- Checklists = the project-wide bar (`references/*.md`)

## How to Route

1. Before your first response — and before asking clarifying questions or
   exploring the codebase — check which skill applies.
2. Match the request against the skill descriptions. Each description states
   what the skill does and when to use it; activate the skill whose triggers fit.
3. When unsure, or when the work spans phases, invoke **`using-agent-skills`**
   (`skills/using-agent-skills/SKILL.md`). It holds the decision tree, the
   trigger-term clusters, and the Quick Reference table for every skill.
4. Follow the chosen skill's steps in order. Do not skip its verification.
5. Multiple skills usually apply in sequence (define → plan → build → verify →
   review → ship). Hand off explicitly when the work moves phase.
6. **Conflict rule: the narrower, nearer skill wins.** Precedence order:
   (1) the active skill's explicit instruction, (2) a task-specific skill over
   a general one, (3) this pack-level contract and `references/definition-of-done.md`,
   (4) default behavior. If two skills still conflict, surface the conflict and
   ask rather than guessing.

## Lifecycle at a Glance

| Phase | Primary skill | Command | Supporting skills |
|---|---|---|---|
| DEFINE | `spec-driven-development` | `/s-spec` | `interview-me`, `idea-refine`, `document-clarification`, `constraint-driven-development` (`/s-guard`) |
| PLAN | `planning-and-task-breakdown` | `/s-plan` | `spec-driven-development` when no spec exists yet |
| BUILD | `incremental-implementation` | `/s-build` | `test-driven-development` (`/s-test`), `api-and-interface-design`, `frontend-ui-engineering`, `source-driven-development`, `doubt-driven-development`, `context-engineering`, `dispatching-parallel-agents`, `dependency-upgrades`, `animation-with-gsap` |
| VERIFY | `test-driven-development` | `/s-test` | `debugging-and-error-recovery` (`/s-debug`), `browser-testing-with-devtools`, `verification-before-completion` |
| REVIEW | `code-review-and-quality` | `/s-review` | `receiving-code-review`, `code-simplification` (`/s-simplify`), `security-and-hardening` (`/s-security`), `performance-optimization` (`/s-perf`), `accessibility-engineering`, `technical-debt-and-shortcuts` (`/s-debt`) |
| SHIP | `shipping-and-launch` | `/s-ship` | `git-workflow-and-versioning` (`/s-commit`), `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs` (`/s-doc`), `observability-and-instrumentation` |

Cross-cutting skills: `codebase-onboarding` explains existing code and impact ("what breaks if I change X"); `incident-response` runs a live outage (mitigate first, then postmortem); `skill-authoring` writes or revises a skill, command, persona, or rule; `autonomous-agent-workflow` (`/s-agent`) chains the phases end to end.

For end-to-end autonomous work, invoke `autonomous-agent-workflow` (`/s-agent`),
which chains the phases with an independent verifier.

## The 6-Rung Lazy Ladder (Anti-Bloat, Minimum Diff)

Before writing code, stop at the first rung that completely holds:

1. **Does it need to exist?** Skip speculative options, flags, and flexibility
   nobody asked for.
2. **Already in this codebase?** Reuse existing helpers, components, services,
   and patterns.
3. **Standard library or platform native?** Native runtime/browser
   capabilities beat external widgets.
4. **Installed dependency?** Reuse existing packages; never add a dependency
   for a few lines.
5. **Can it be one line?** If readable at a glance, write the clear one-liner.
6. **Otherwise: minimum code that works**, leaving exactly one targeted test
   for risky logic.

*Lazy about the solution, never about reading:* trace all callers, tests, and
untouched files your change touches before modifying code.

## Non-Negotiable Invariants

Never cut or compromise:

- Validation at trust boundaries (APIs, user inputs, external configs).
- Error handling that prevents data loss or corruption (transactions, rollbacks).
- Security controls (auth, parameterization, secret sanitization).
- Accessibility (labels, ARIA, keyboard interaction).
- Explicit user requirements.

## Deliberate Shortcuts

Any deliberate shortcut or deferral must be marked in this format:

`shortcut: <ceiling / limit>, <upgrade trigger>`

Never commit a shortcut without an upgrade trigger. Run `/s-debt` to audit
active shortcuts and rot risks.

## Evidence Before Done

A task is not complete until verification passes: run the checks, read the
output, and cite the evidence. "Seems right" is never sufficient. See
`references/definition-of-done.md` for the project-wide bar.

## Reference Checklists

Load the relevant checklist when its concern is in scope:

- `references/definition-of-done.md` — completion bar for every change
- `references/security-checklist.md` — auth, input, secrets, dependencies
- `references/accessibility-checklist.md` — labels, keyboard, contrast, ARIA
- `references/performance-checklist.md` — measure first, then optimize
- `references/observability-checklist.md` — logs, metrics, traces, alerts
- `references/testing-patterns.md` — test design and Prove-It pattern
- `references/orchestration-patterns.md` — persona fan-out and merge rules
- `references/state-and-context.md` — `STATE.md`/`CONTEXT.md` persistence and handoff across sessions

## Canonical Router

For the full decision tree, trigger-term clusters, shared operating behaviors,
and the Quick Reference table of every skill, read
`skills/using-agent-skills/SKILL.md`.

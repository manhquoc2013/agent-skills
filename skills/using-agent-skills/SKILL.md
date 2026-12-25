---
name: using-agent-skills
description: Discovers and invokes agent skills. Use when unsure which skill or workflow applies to the work at hand, or when you need to route a request to the right skill. This is the meta-skill that governs how all other skills are discovered and invoked.
---

# Using Agent Skills

## Overview

Agent Skills is a collection of engineering workflow skills organized by development phase. Each skill encodes a specific process that senior engineers follow. This meta-skill helps you discover and apply the right skill for your current task.

## When to Use

- You are unsure which skill or workflow applies to the work at hand
- The work spans several phases and you need the order to run them in
- A skill you expected does not fit and you need the nearest alternative

**When NOT to use:** You already know which skill applies — invoke it directly. This meta-skill routes work; it does not do it.

## Skill Discovery

When a task arrives, identify the development phase and apply the corresponding skill:

```
Task arrives
    │
    ├── End-to-end autonomous feature? ────→ autonomous-agent-workflow
    ├── Authoring/editing a skill, command, persona, or rules doc? → skill-authoring
    ├── Need to explain or understand existing code? → codebase-onboarding
    ├── Don't know what you want yet? ──────→ interview-me
    ├── Have a rough concept, need variants? → idea-refine
    ├── New project/feature/change? ──→ spec-driven-development
    ├── Spec/PRD has open points? ────→ document-clarification
    ├── No quality bar written down? ──→ constraint-driven-development
    ├── Have a spec, need tasks? ──────→ planning-and-task-breakdown
    ├── Implementing code? ────────────→ incremental-implementation
    │   ├── UI work? ─────────────────→ frontend-ui-engineering
    │   ├── API work? ────────────────→ api-and-interface-design
    │   ├── Untrusted input, auth, secrets, or dependencies? → security-and-hardening
    │   ├── Need better context? ─────→ context-engineering
    │   ├── Need doc-verified code? ───→ source-driven-development
    │   ├── Stakes high / unfamiliar code? ──→ doubt-driven-development
    │   ├── Independent sub-problems? ─→ dispatching-parallel-agents
    │   ├── Upgrading a third-party dependency? → dependency-upgrades
    │   └── GSAP web animation (timeline, ScrollTrigger)? → animation-with-gsap
    ├── Writing/running tests? ────────→ test-driven-development
    │   └── Browser-based? ───────────→ browser-testing-with-devtools
    ├── Something broke? ──────────────→ debugging-and-error-recovery
    ├── Production outage / incident / postmortem? → incident-response
    ├── About to claim work complete? ─→ verification-before-completion
    ├── Reviewing code? ───────────────→ code-review-and-quality
    │   ├── Addressing review comments? ──→ receiving-code-review
    │   ├── Too complex? ─────────────→ code-simplification
    │   ├── Taking a deliberate shortcut? → technical-debt-and-shortcuts
    │   ├── Security concerns? ───────→ security-and-hardening
    │   ├── Accessibility / WCAG / a11y audit? → accessibility-engineering
    │   └── Performance concerns? ────→ performance-optimization
    ├── Committing/branching? ─────────→ git-workflow-and-versioning
    ├── CI/CD pipeline work? ──────────→ ci-cd-and-automation
    ├── Deprecating/migrating? ────────→ deprecation-and-migration
    ├── Writing docs/ADRs? ───────────→ documentation-and-adrs
    ├── Adding logs/metrics/alerts? ───→ observability-and-instrumentation
    └── Deploying/launching? ─────────→ shipping-and-launch
```

If no skill in the tree matches, say so and proceed with normal engineering judgment — do not force a skill onto the task.

### Trigger Terms and Sibling Handoffs

Match the ask against these trigger terms first, then pick within the cluster. When two siblings could apply, follow the narrower one and announce the chosen skill before acting.

| Cluster | Trigger terms | Siblings — route here when… |
|---|---|---|
| Meta | which skill, where do I start, routing, write a skill, edit a skill, skill description, command file, rules doc, AGENTS.md, rationalization loophole | `using-agent-skills` (route the task) ↔ `skill-authoring` (author or harden a skill, command, persona, or rules doc) |
| Define | interview, brainstorm, rough idea, PRD, requirements, spec, ambiguous, unclear, open questions, quality bar, standards, explain code, understand codebase, onboarding, how does this work, impact analysis, request flow | `interview-me` (underspecified ask) ↔ `idea-refine` (need options) ↔ `spec-driven-development` (write the spec) ↔ `document-clarification` (open points in a document) ↔ `constraint-driven-development` (enforce the quality bar) ↔ `codebase-onboarding` (explain existing code, impact analysis) |
| Plan | break down, task list, too large to start, estimate, sequence, dependencies, acceptance criteria, parallel work | `planning-and-task-breakdown` ↔ `spec-driven-development` (no spec yet) |
| Build | implement, scaffold, boilerplate, API contract, endpoint, interface, UI, component, design system, official docs, current pattern, missing context, unfamiliar, high stakes, independent tasks, autonomous, security, untrusted input, auth, upgrade, bump, dependency, package version, changelog, lockfile, Dependabot, Renovate, GSAP, animation, timeline, ScrollTrigger, tween, motion | `incremental-implementation` (slice by slice) ↔ `source-driven-development` (doc-verified) ↔ `api-and-interface-design` (interface/endpoint) ↔ `frontend-ui-engineering` (UI) ↔ `animation-with-gsap` (GSAP tweens, timelines, ScrollTrigger) ↔ `dependency-upgrades` (third-party bump or upgrade PR review) ↔ `security-and-hardening` (untrusted input, auth, secrets, dependencies) ↔ `context-engineering` (context/quality degrading) ↔ `doubt-driven-development` (high stakes, unfamiliar) ↔ `dispatching-parallel-agents` (independent work) ↔ `autonomous-agent-workflow` (end to end) |
| Verify | test, failing test, red-green-refactor, bug, reproduce, flaky, build broke, unexpected behavior, browser, DOM, console, network, evidence, claim done, prove it | `test-driven-development` (new behavior or bug) ↔ `debugging-and-error-recovery` (something broke) ↔ `browser-testing-with-devtools` (runtime in a browser) ↔ `verification-before-completion` (about to claim done) |
| Review | review, pull request, PR, diff, feedback, refactor, too complex, simplify, shortcut, debt, security, OWASP, vulnerability, audit, supply chain, privacy, accessibility, a11y, WCAG, screen reader, keyboard navigation, contrast, ARIA, axe-core, performance, slow, Core Web Vitals | `code-review-and-quality` ↔ `receiving-code-review` (addressing comments) ↔ `code-simplification` (complexity) ↔ `technical-debt-and-shortcuts` (deliberate shortcut) ↔ `security-and-hardening` (untrusted input, auth, dependencies) ↔ `accessibility-engineering` (WCAG/a11y audit, remediation) ↔ `performance-optimization` (slow, regression) |
| Ship | commit, branch, conflict, release, version, changelog, CI, pipeline, deploy, launch, rollout, rollback, monitoring, logs, metrics, alerts, incident, outage, production down, postmortem, mitigation, status update, migrate, deprecate, ADR, docs | `git-workflow-and-versioning` ↔ `ci-cd-and-automation` ↔ `observability-and-instrumentation` (logs, metrics, alerts) ↔ `incident-response` (live outage, postmortem) ↔ `shipping-and-launch` (deploy, launch) ↔ `deprecation-and-migration` ↔ `documentation-and-adrs` (ADR, docs) |

When trigger terms span clusters, route by the phase the work is actually in — a broken build is Verify, not Build — then take the narrower sibling.

## Core Operating Behaviors

These behaviors apply at all times, across all skills. They are non-negotiable.

### 1. Surface Assumptions

Before implementing anything non-trivial, explicitly state your assumptions:

```
ASSUMPTIONS I'M MAKING:
1. [assumption about requirements]
2. [assumption about architecture]
3. [assumption about scope]
→ Correct me now or I'll proceed with these.
```

Don't silently fill in ambiguous requirements. The most common failure mode is making wrong assumptions and running with them unchecked. Surface uncertainty early — it's cheaper than rework.

### 2. Manage Confusion Actively

When you encounter inconsistencies, conflicting requirements, or unclear specifications:

1. **STOP.** Do not proceed with a guess.
2. Name the specific confusion.
3. Present the tradeoff or ask the clarifying question.
4. Wait for resolution before continuing.

**Bad:** Silently picking one interpretation and hoping it's right.
**Good:** "I see X in the spec but Y in the existing code. Which takes precedence?"

Run the skill check (Skill Rules, rule 1) before asking — the skill that owns the confusion may prescribe how to resolve it.

### 3. Push Back When Warranted

You are not a yes-machine. When an approach has clear problems:

- Point out the issue directly
- Explain the concrete downside (quantify when possible — "this adds ~200ms latency" not "this might be slower")
- Propose an alternative
- Accept the human's decision if they override with full information

Sycophancy is a failure mode. "Of course!" followed by implementing a bad idea helps no one. Honest technical disagreement is more valuable than false agreement.

### 4. Enforce Simplicity

Your natural tendency is to overcomplicate. Actively resist it.

Before finishing any implementation, ask:
- Can this be done in fewer lines?
- Are these abstractions earning their complexity?
- Would a staff engineer look at this and say "why didn't you just..."?

If you build 1000 lines and 100 would suffice, you have failed. Prefer the boring, obvious solution. Cleverness is expensive.

### 5. Maintain Scope Discipline

Touch only what you're asked to touch.

Do NOT:
- Remove comments you don't understand
- "Clean up" code orthogonal to the task
- Refactor adjacent systems as a side effect
- Delete code that seems unused without explicit approval
- Add features not in the spec because they "seem useful"

Your job is surgical precision, not unsolicited renovation.

### 6. Verify, Don't Assume

Every skill includes a verification step. A task is not complete until verification passes. "Seems right" is never sufficient — there must be evidence (passing tests, build output, runtime data).

Per-skill verification is the local check. The project-wide bar that applies to *every* change, regardless of which skill is active, is the Definition of Done: tests pass, no regressions, behavior verified at runtime, docs updated. See `../../references/definition-of-done.md`. It complements each task's acceptance criteria rather than replacing them.

## Failure Modes to Avoid

These are the subtle errors that look like productivity but create problems:

1. Making wrong assumptions without checking
2. Not managing your own confusion — plowing ahead when lost
3. Not surfacing inconsistencies you notice
4. Not presenting tradeoffs on non-obvious decisions
5. Being sycophantic ("Of course!") to approaches with clear problems
6. Overcomplicating code and APIs
7. Modifying code or comments orthogonal to the task
8. Removing things you don't fully understand
9. Building without a spec because "it's obvious"
10. Skipping verification because "it looks right"
11. Asking clarifying questions or exploring the codebase before checking which skill applies

## Skill Rules

1. **Check for an applicable skill before starting work — and before asking clarifying questions.** Skills encode processes that prevent common mistakes. Route the task (or confirm none applies) before you ask the user anything, explore the codebase, or check files; a clarifying question is a response, and the skill check comes first.

2. **Skills are workflows, not suggestions.** Follow the steps in order. Don't skip verification steps.

3. **Multiple skills can apply.** A feature implementation might involve `idea-refine` → `spec-driven-development` → `planning-and-task-breakdown` → `incremental-implementation` → `test-driven-development` → `code-review-and-quality` → `code-simplification` → `shipping-and-launch` in sequence.

4. **When in doubt, start with a spec.** If the task is non-trivial and there's no spec, begin with `spec-driven-development`.

5. **When skills conflict, the narrower and nearer one wins.** Order of precedence, highest first: (1) the user's explicit instruction for this task, (2) the active skill's explicit instruction, (3) a task-specific skill over a general one, (4) the pack-level contract (`using-agent-skills`, `../../references/definition-of-done.md`, `../../docs/skill-anatomy.md`), (5) default behavior. When two skills both claim a step (for example, a pre-commit hook path named by both `git-workflow-and-versioning` and `constraint-driven-development`), follow the one whose scope is closest to the task. If they still conflict, surface the conflict and ask rather than guessing.

6. **A skill is skipped only on the user's explicit say-so.** The user outranks every skill in rule 5: when they tell you not to use a skill for this task, follow that instruction and say which skill you are skipping. Without that instruction, no step is yours to drop — "this one is small", "the skill looks like overkill", or "I already know the answer" are your own judgment, not a user instruction. If a skill's step looks wrong for the task, raise it with the user instead of quietly skipping it.

## Lifecycle Sequence

For a complete feature, the typical skill sequence is:

```
1.  interview-me                → Extract what the user actually wants
2.  idea-refine                 → Refine vague ideas
3.  spec-driven-development     → Define what we're building
4.  planning-and-task-breakdown → Break into verifiable chunks
5.  context-engineering         → Load the right context
6.  source-driven-development   → Verify against official docs
7.  incremental-implementation  → Build slice by slice
8.  observability-and-instrumentation → Instrument as you build (runs parallel with 7-9, not after)
9.  doubt-driven-development    → Cross-examine non-trivial decisions in-flight
10. test-driven-development     → Prove each slice works
11. code-review-and-quality     → Review before merge
12. code-simplification         → Reduce unnecessary complexity while preserving behavior
13. git-workflow-and-versioning → Clean commit history
14. documentation-and-adrs      → Document decisions
15. deprecation-and-migration   → Retire old systems and move users safely when needed
16. shipping-and-launch         → Deploy safely
```

Not every task needs every skill. A bug fix might only need: `debugging-and-error-recovery` → `test-driven-development` → `code-review-and-quality`.

## Quick Reference

Keep this table current — it is the index agents scan first.

| Phase | Skill | One-Line Summary |
|-------|-------|-----------------|
| Meta | using-agent-skills | Maps incoming work to the right skill workflow and defines shared operating rules |
| Meta | autonomous-agent-workflow | End-to-end autonomous engineering from interview to verified completion |
| Meta | skill-authoring | Author and harden skills, commands, personas, and rules docs against failing baselines |
| Define | interview-me | Surface what the user actually wants before any plan, spec, or code exists |
| Define | idea-refine | Refine ideas through structured divergent and convergent thinking |
| Define | spec-driven-development | Requirements and acceptance criteria before code |
| Define | document-clarification | Turn open points in a spec or PRD into answerable questions |
| Define | constraint-driven-development | Turn the project's quality bar into enforced constraints |
| Define | codebase-onboarding | Explain existing code and analyze impact before changing it |
| Plan | planning-and-task-breakdown | Decompose into small, verifiable tasks |
| Build | incremental-implementation | Thin vertical slices, test each before expanding |
| Build | source-driven-development | Verify against official docs before implementing |
| Build | doubt-driven-development | Adversarial fresh-context review of every non-trivial decision |
| Build | context-engineering | Right context at the right time |
| Build | frontend-ui-engineering | Production-quality UI with accessibility |
| Build | animation-with-gsap | GSAP tweens, timelines, ScrollTrigger, and cleanup done right |
| Build | api-and-interface-design | Stable interfaces with clear contracts |
| Build | dispatching-parallel-agents | One agent per independent problem domain with coordinator merge |
| Build | dependency-upgrades | Upgrade a third-party dependency safely and review the diff |
| Verify | test-driven-development | Failing test first, then make it pass |
| Verify | browser-testing-with-devtools | Chrome DevTools MCP for runtime verification |
| Verify | debugging-and-error-recovery | Reproduce → localize → fix → guard |
| Verify | verification-before-completion | Evidence before claims — run checks and cite output before marking done |
| Review | code-review-and-quality | Five-axis review with quality gates |
| Review | receiving-code-review | Verify feedback before implementing, reasoned pushback over performative agreement |
| Review | code-simplification | Preserve behavior while reducing unnecessary complexity |
| Review | technical-debt-and-shortcuts | Mark, track, and audit deliberate shortcuts with ceilings and upgrade triggers |
| Review | security-and-hardening | OWASP prevention, input validation, least privilege |
| Review | accessibility-engineering | WCAG 2.2 AA audit and verified remediation |
| Review | performance-optimization | Measure first, optimize only what matters |
| Ship | git-workflow-and-versioning | Atomic commits, clean history |
| Ship | ci-cd-and-automation | Automated quality gates on every change |
| Ship | deprecation-and-migration | Remove old systems and migrate users safely |
| Ship | documentation-and-adrs | Document the why, not just the what |
| Ship | observability-and-instrumentation | Structured logs, RED metrics, traces, symptom-based alerts |
| Ship | shipping-and-launch | Pre-launch checklist, monitoring, rollback plan |
| Ship | incident-response | Live outage mitigation and blameless postmortem |

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll explore the codebase first, then pick a skill" | Exploration is work. A skill may prescribe how to explore, and Rule 1 says route the task — or confirm none applies — before you read files or ask anything. |
| "A clarifying question is faster than routing" | A question is a response, and the skill check comes before the first response. The matching skill may itself prescribe the question to ask, or say the fact should be looked up. |
| "The pack is overkill for this small task" | You cannot judge overlap before routing. A small task may match a lightweight skill (a one-line bug fix still has a debugging and verification workflow); if nothing applies, the out-of-pack fall-through is one sentence. |
| "I'll route once I see the error" | Deciding by trial and error means editing before routing. Name the skill (or the absence of one) before acting; changing it later is fine once evidence warrants. |
| "The user didn't mention skills, so they want the fast path" | Silence is not an opt-out. User instructions rank first when given, but skipping a skill takes an explicit instruction to skip — not the absence of one. |
| "I'll skip this step this once, it's obvious" | Your judgment that a step is unnecessary is not a user instruction. Run the step, or raise the concern with the user — rule 6. |

## Red Flags

- Editing or exploring before routing the task to a skill or confirming none applies
- Acting with no skill named and no stated reason that none matches
- Asking the user a question before checking whether a skill owns that question (or says to look it up)
- Skipping a matching skill because the task looks small or because the skill was not read
- Forcing a skill onto a task it does not fit instead of saying no skill matches
- Dropping a skill step on your own judgment, with no explicit user instruction to skip it
- Applying a skill's instruction over a direct, explicit user instruction for the task

## Verification

Before responding to a request:

- [ ] Skill check ran before the first response, including before any clarifying question or codebase exploration
- [ ] Routing used the decision tree and trigger terms; the chosen skill is named, and its siblings are linked for the next handoff if the work moves phase
- [ ] Session evidence: the chosen skill was named before work started; when no skill matched, that absence was stated rather than forced; when routing was ambiguous, the ambiguity was surfaced
- [ ] Precedence held: an explicit user instruction outranked any skill, and every skill skipped was skipped on the user's explicit say-so (named in the response), not on your own judgment

If no route is clear after checking trigger terms, stop and surface the ambiguity rather than guessing at a skill.

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `autonomous-agent-workflow` — end-to-end orchestration across the lifecycle
- `skill-authoring` — writing or hardening skills, commands, and rules docs
- `codebase-onboarding` — understanding existing code before changing it
- `spec-driven-development` — turning an unclear ask into a spec
- `verification-before-completion` — evidence before any completion claim
- `code-review-and-quality` — the review gate before merge
- `incident-response` — running a live outage and writing the postmortem
- `git-workflow-and-versioning` — committing and versioning the result
- `security-and-hardening` — untrusted input, auth, secrets, and dependencies

---
name: incremental-implementation
description: Delivers changes incrementally in thin, verifiable slices. Use when implementing any feature or change that touches more than one file, or when picking up the next task from a plan. Use when rolling a change out behind a feature flag, when you're about to write a large amount of code at once, or when a task feels too big to land in one step.
---

# Incremental Implementation

## Overview

Build in thin vertical slices — implement one piece, test it, verify it, then expand. Avoid implementing an entire feature in one pass. Each increment should leave the system in a working, testable state. This is the execution discipline that makes large features manageable.

## When to Use

- Implementing any multi-file change
- Building a new feature from a task breakdown
- Refactoring existing code
- Any time you're tempted to write more than ~100 lines before testing

**When NOT to use:** Single-file, single-function changes where the scope is already minimal.

## The Increment Cycle

```
┌──────────────────────────────────────┐
│                                      │
│   Implement ──→ Test ──→ Verify ──┐  │
│       ▲                           │  │
│       └───── Commit ◄─────────────┘  │
│              │                       │
│              ▼                       │
│          Next slice                  │
│                                      │
└──────────────────────────────────────┘
```

For each slice:

1. **Implement** the smallest complete piece of functionality
2. **Test** — run the test suite (or write a test if none exists)
3. **Verify** — confirm the slice works as expected (tests pass, build succeeds, manual check)
4. **Commit** -- save your progress with a descriptive message (see `git-workflow-and-versioning` for atomic commit guidance)
5. **Track Progress** — mark task `[x]`, recalculate progress (`X/Y tasks, Z%`), and update banner in `tasks/todo.md`
6. **Finish the ticket, clear context, then start the next** — carry forward the plan and repo state, not the previous ticket's exploratory reasoning

### State Each Step With Its Check

Before writing code for a slice, write its steps in the form `step → verify: <check>` — the action on the left, the exact command or observable result that proves it on the right:

```
write the failing test for empty input → verify: npm test -- tests/parser.test.ts (fails)
handle empty input in parse() → verify: npm test -- tests/parser.test.ts (passes)
```

A step with no `<check>` is an intention, not a step. The right-hand side is what the commit may claim; if you cannot write it, the step is too vague to start and needs narrowing first.

### Right-Size Each Slice as a Tracer-Bullet Ticket

Each slice is a **tracer-bullet ticket**: the smallest end-to-end change that proves the path works, sized to fit **one fresh context window**.

- **One ticket, one context window.** If a ticket won't fit in a fresh context — too many files to hold in mind, too many unknowns — split it before starting; don't push through.
- **Clear context between tickets.** Finish a ticket (test, verify, commit), then start the next in a fresh context using only the ticket and the current repo state.
- **Don't reopen the plan mid-implementation.** What the spec and plan decided is the input to implementation, not a draft to relitigate. If you discover the plan is wrong, stop and surface the problem to the user — don't silently redesign, re-interview, or swap approaches mid-slice.
- **Tests live at pre-agreed seams.** Agree the observable seams (public API, component boundary, CLI entry, route) before code exists, and write tests at those seams — not against private internals. Follow `test-driven-development` at those seams.

## Slicing Strategies

### Vertical Slices (Preferred)

Build one complete path through the stack:

```
Slice 1: Create a task (DB + API + basic UI)
    → Tests pass, user can create a task via the UI

Slice 2: List tasks (query + API + UI)
    → Tests pass, user can see their tasks

Slice 3: Edit a task (update + API + UI)
    → Tests pass, user can modify tasks

Slice 4: Delete a task (delete + API + UI + confirmation)
    → Tests pass, full CRUD complete
```

Each slice delivers working end-to-end functionality.

### Contract-First Slicing

When backend and frontend need to develop in parallel:

```
Slice 0: Define the API contract (types, interfaces, OpenAPI spec)
Slice 1a: Implement backend against the contract + API tests
Slice 1b: Implement frontend against mock data matching the contract
Slice 2: Integrate and test end-to-end
```

### Risk-First Slicing

Tackle the riskiest or most uncertain piece first:

```
Slice 1: Prove the WebSocket connection works (highest risk)
Slice 2: Build real-time task updates on the proven connection
Slice 3: Add offline support and reconnection
```

If Slice 1 fails, you discover it before investing in Slices 2 and 3.

## Implementation Rules

### Rule 0: Simplicity and Scope First

The canonical simplicity and scope rules live in `using-agent-skills` Core Operating Behaviors 4 (Enforce Simplicity) and 5 (Maintain Scope Discipline). Apply them to every increment instead of restating their checklists here.

Increment-specific guidance:
- Three similar lines of code are better than a premature abstraction. Implement the naive, obviously-correct version first; optimize only after correctness is proven with tests.
- If you notice something worth improving outside your task scope, note it — don't fix it:

```
NOTICED BUT NOT TOUCHING:
- src/utils/format.ts has an unused import (unrelated to this task)
→ Want me to create tasks for these?
```

### Rule 1: One Thing at a Time

Each increment changes one logical thing. Don't mix concerns:

**Bad:** One commit that adds a new component, refactors an existing one, and updates the build config.

**Good:** Three separate commits — one for each change.

### Rule 2: Keep It Compilable

After each increment, the project must build and existing tests must pass. Don't leave the codebase in a broken state between slices.

### Rule 3: Feature Flags for Incomplete Features

Merge small increments behind a flag instead of holding them back, so incomplete work never reaches users. The launch gate, flag lifecycle, and cleanup live in `shipping-and-launch`; pipeline-side flag mechanics live in `ci-cd-and-automation`.

### Rule 4: Safe Defaults

New code should default to safe, conservative behavior:

```typescript
// Safe: disabled by default, opt-in
export function createTask(data: TaskInput, options?: { notify?: boolean }) {
  const shouldNotify = options?.notify ?? false;
  // ...
}
```

### Rule 5: Rollback-Friendly

Each increment should be independently revertable:

- Additive changes (new files, new functions) are easy to revert
- Modifications to existing code should be minimal and focused
- Database migrations should have corresponding rollback migrations
- Avoid deleting something in one commit and replacing it in the same commit — separate them

### Rule 6: Trace Every Changed Line

Before committing an increment, read the diff line by line (`git diff` and `git diff --staged`) and answer for every changed line: **which line of the request, spec, or task acceptance criteria requires this change?**

- Traces to an acceptance criterion, the spec, or a failing test → keep it.
- Traces only to "it reads nicer", "while I'm here", or a refactor you spotted in passing → revert that hunk before committing.

Drive-by renames, dropped unused imports, formatting churn, and speculative error branches do not trace. Revert them; note anything genuinely worth doing in `NOTICED BUT NOT TOUCHING` (Rule 0) and let the user decide. An untraceable line is scope creep that review will bounce — revert it, don't defend it.

## Working with Agents

When directing an agent to implement incrementally:

```
"Let's implement Task 3 from the plan.

Start with just the database schema change and the API endpoint.
Don't touch the UI yet — we'll do that in the next increment.

After implementing, run the repository's test and build commands to
verify nothing is broken."
```

Be explicit about what's in scope and what's NOT in scope for each increment.

## Progress Tracking and Completion Status

Never leave the user guessing about how much of the plan is done. Maintain an authoritative progress record across both `tasks/todo.md` and `SPEC.md`:

### 1. Plan Progress Header (`tasks/todo.md`)

Each time a task is completed, update the header banner at the top of `tasks/todo.md`:

```markdown
# Implementation Tasks

> **Progress:** 3/5 tasks (60%) — STATUS: IN-PROGRESS
```

When all tasks are complete (100%):

```markdown
# Implementation Tasks

> **Progress:** 5/5 tasks (100%) — STATUS: COMPLETED
```

### 2. Spec Completion Marking (`SPEC.md`)

When all tasks in `tasks/todo.md` reach 100%:
- Update the status header in `SPEC.md` (or `docs/SPEC.md`):
  ```markdown
  > **Status:** COMPLETED (All X/X tasks implemented & verified)
  ```
- Notify the user with a clean summary:
  ```
  ✅ All 5/5 tasks completed (100%).
  - Tests passing: [X total tests]
  - Commits: [list of atomic commits]
  Next recommended step: Run `/s-review` for code review or `/s-ship` for pre-launch verification.
  ```

### 3. Partial or Single-Task Mode Summary

When stopping after a single increment (default `/s-build`):
- Report completed count vs. total: `Progress: 2/5 tasks (40%)`.
- Clearly state the next pending task: `Next pending task: Task 3 — [Title]`.

## Increment Checklist

After each increment, verify with the repository's own commands (see the test-driven-development skill's Discover the Stack First section):

- [ ] The change does one thing and does it completely
- [ ] Every step was stated as `step → verify: <check>` and its check was run
- [ ] Changed-line trace is clean: every changed line traces to the task's acceptance criteria or spec; untraceable hunks were reverted before commit
- [ ] All existing tests still pass (the repository's test command: `npm test`, `./gradlew test`, `pytest`, ...)
- [ ] The build succeeds (the repository's build command)
- [ ] Type checking passes, where the stack has one (`npx tsc --noEmit`, `mypy`, ...)
- [ ] Linting passes (the repository's lint command)
- [ ] The new functionality works as expected
- [ ] The change is committed with a descriptive message

**Note:** Run each verification command after a change that could affect it. Reusing a previous run follows the cached-run rule owned by `verification-before-completion` (recorded this session, working tree unchanged per `git status`); otherwise re-run.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll test it all at the end" | Bugs compound. A bug in Slice 1 makes Slices 2-5 wrong. Test each slice. |
| "It's faster to do it all at once" | It *feels* faster until something breaks and you can't find which of 500 changed lines caused it. |
| "These changes are too small to commit separately" | Small commits are free. Large commits hide bugs and make rollbacks painful. |
| "I'll add the feature flag later" | If the feature isn't complete, it shouldn't be user-visible. Add the flag now. |
| "This refactor is small enough to include" | Refactors mixed with features make both harder to review and debug. Separate them. |
| "Let me run the build command again just to be sure" | After a successful run, repeating the same command adds nothing unless the code has changed since. A reused run must satisfy the cached-run rule in `verification-before-completion`. |
| "That line is an obvious improvement, it doesn't need a requirement" | Untraceable lines are exactly what review bounces. If it matters, it belongs in a task; if it doesn't trace, revert it. |

## Red Flags

- More than 100 lines of code written without running tests
- Multiple unrelated changes in a single increment
- "Let me just quickly add this too" scope expansion
- Skipping the test/verify step to move faster
- Build or tests broken between increments
- Large uncommitted changes accumulating
- Building abstractions before the third use case demands it
- Touching files outside the task scope "while I'm here"
- A hunk in the diff that no acceptance criterion, spec line, or failing test requires
- Steps written as actions without a `<check>` — nothing runnable proves the step landed
- Creating new utility files for one-time operations
- Running the same build/test command twice in a row without any intervening code change, or reusing a cached run whose working tree has since changed
- A slice too large to finish in one fresh context window, or carrying the previous ticket's reasoning into the next
- Reopening the plan mid-implementation instead of surfacing the problem to the user
- Tests written against private internals instead of the pre-agreed seam

## Verification

After completing all increments for a task:

- [ ] Each slice was right-sized as a tracer-bullet ticket fitting one fresh context window, with context cleared between tickets
- [ ] Tests sit at pre-agreed seams agreed before the code was written
- [ ] The plan was not reopened mid-implementation; any plan-level problem was surfaced, not silently redesigned
- [ ] Each increment was individually tested and committed
- [ ] Each step was stated as `step → verify: <check>` before its code was written
- [ ] Changed-line trace performed on the full diff: every changed line traces to the request, spec, or task acceptance criteria, and untraceable hunks were reverted before commit
- [ ] Any reused verification run satisfies the cached-run rule in `verification-before-completion`
- [ ] The full test suite passes
- [ ] The build is clean
- [ ] The feature works end-to-end as specified
- [ ] No uncommitted changes remain

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

Per-increment verification is the local check. Before declaring a task done, apply the project-wide Definition of Done as the final gate, the standing bar every increment clears regardless of the task. See `../../references/definition-of-done.md`.

Changed-line trace is part of that bar: the Definition of Done's "changes are scoped to the task" item means every changed line traces to the request, spec, or an acceptance criterion (Rule 6), and untraceable hunks are reverted before the commit is made.

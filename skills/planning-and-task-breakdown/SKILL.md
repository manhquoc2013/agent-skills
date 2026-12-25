---
name: planning-and-task-breakdown
description: Breaks a spec or PRD into an ordered task list of verifiable tasks, each with acceptance criteria and dependencies, ready to execute. Use when you have a spec or clear requirements and need to break work into implementable tasks, when a task feels too large to start, when you need to estimate scope or sequence dependencies, or when parallel work is possible.
---

# Planning and Task Breakdown

## Overview

Decompose work into small, verifiable tasks with explicit acceptance criteria. Good task breakdown is the difference between an agent that completes work reliably and one that produces a tangled mess. Every task should be small enough to implement, test, and verify in a single focused session.

## When to Use

- You have a spec and need to break it into implementable units
- A task feels too large or vague to start
- Work needs to be parallelized across multiple agents or sessions
- You need to communicate scope to a human
- The implementation order isn't obvious

**When NOT to use:** Single-file changes with obvious scope, or when the spec already contains well-defined tasks.

## The Planning Process

### Step 0: Pre-Flight Spec Check & Auto-Archival

Before decomposing work, inspect existing specifications and plan state:

1. **Missing Spec**: If no `SPEC.md` (or `docs/SPEC.md`, `spec/*`) exists:
   - **Do NOT guess or invent tasks.**
   - Immediately switch to the `spec-driven-development` skill (which clarifies requirements through the available interactive question capability).
   - Resume planning once the spec is generated and approved.

2. **Completed Prior Work (Auto-Archival)**:
   - If an existing `SPEC.md` exists and its corresponding tasks in `tasks/todo.md` are **100% complete** (all tasks marked `[x]` or status marked `COMPLETED`):
   - Archive the completed spec and plan to avoid stale requirement contamination:
     ```bash
     mkdir -p docs/specs/archive/YYYY-MM-DD-<initiative-name>
     mv SPEC.md tasks/plan.md tasks/todo.md docs/specs/archive/YYYY-MM-DD-<initiative-name>/
     ```
   - Inform the user: *"Previous initiative is 100% complete and archived to `docs/specs/archive/`. Starting `spec-driven-development` to define requirements for your new feature."*
   - Seamlessly start `spec-driven-development` with the interactive question capability.

3. **In-Progress Work (Conflict Guard)**:
   - If `tasks/todo.md` exists with pending/unchecked tasks (`- [ ]`), do NOT overwrite.
   - Stop and confirm with the user: Are you modifying the current plan in-flight, or discarding/archiving the unfinished work to start a new initiative?

### Step 1: Enter Plan Mode

Before writing any code, operate in read-only mode:

- Read the spec and relevant codebase sections
- Identify existing patterns and conventions
- Map dependencies between components
- Note risks and unknowns

**Do NOT write code during planning.** The output is a plan document saved to `tasks/plan.md` and a task list recorded in the task list target (see Output Files; default `tasks/todo.md`), not implementation.

### Step 2: Identify the Dependency Graph

Map what depends on what:

```
Database schema
    │
    ├── API models/types
    │       │
    │       ├── API endpoints
    │       │       │
    │       │       └── Frontend API client
    │       │               │
    │       │               └── UI components
    │       │
    │       └── Validation logic
    │
    └── Seed data / migrations
```

Implementation order follows the dependency graph bottom-up: build foundations first.

### Step 3: Slice Vertically

Instead of building all the database, then all the API, then all the UI — build one complete feature path at a time:

**Bad (horizontal slicing):**
```
Task 1: Build entire database schema
Task 2: Build all API endpoints
Task 3: Build all UI components
Task 4: Connect everything
```

**Good (vertical slicing):**
```
Task 1: User can create an account (schema + API + UI for registration)
Task 2: User can log in (auth schema + API + UI for login)
Task 3: User can create a task (task schema + API + UI for creation)
Task 4: User can view task list (query + API + UI for list view)
```

Each vertical slice delivers working, testable functionality.

### Step 4: Write Tasks

Each task follows this structure, whether it lands in the markdown task list or as an item in an external tracker (see Output Files):

````markdown
## Task [N]: [Short descriptive title]

```yaml
id: T[N]
depends_on: [T[earlier ids], or [] for none]
files_modified:                  # every file this task writes
  - src/path/to/file.ts
  - tests/path/to/test.ts
wave: 2                          # execution wave: 1, 2, or 3
autonomous: true                 # true only when the task needs no human decision to finish
verify: <one runnable command that proves this task>
```

**Description:** One paragraph explaining what this task accomplishes.

**Acceptance criteria:**
- [ ] [Specific, testable condition]
- [ ] [Specific, testable condition]

**Verification:**
- [ ] Tests pass: [the repository's focused-test command]
- [ ] Build succeeds: [the repository's build command]
- [ ] Manual check: [description of what to verify]

**Dependencies:** [Task numbers this depends on, or "None"]

**Interfaces:**
- Consumes: [exact names and signatures from earlier tasks this task uses]
- Produces: [exact function names, parameter and return types later tasks rely on]

**Estimated scope:** [Small: 1-2 files | Medium: 3-5 files | Large: 5+ files]
````

The six fields are machine-checked by the plan checker (Step 7): `id` names the task, `depends_on` lists the ids it waits on, `files_modified` lists every file it writes (the replacement for a prose "files touched" list), `wave` places it in an execution wave, `autonomous: false` marks a task that needs a human decision before an unattended run may take it, and `verify` is the command that proves the task. The prose describes intent; the fields are what the gate enforces, so a field left out is a plan defect even when the description covers it.

#### Step Granularity

Each step is one action with a checkable result:

- "Write the failing test" — step
- "Run it and confirm it fails" — step
- "Implement the minimal code to make it pass" — step
- "Run the tests and confirm they pass" — step
- "Commit" — step

A step that bundles several actions or has no observable result hides where the work stopped.

#### Compact Format for XS/S Tasks (Token Efficiency)

To keep `tasks/todo.md` concise (<100 lines) and avoid burning tokens re-reading boilerplate across turns, small tasks (single function, minor config, simple component) can use this streamlined 3-4 line checklist format:

```markdown
- [ ] **Task [N]: [Title]** ([XS/S]) — `id: T[N]` · `depends_on: [T[ids]]` · `wave: [1|2|3]` · `autonomous: true|false`
  - **Scope**: [One sentence explaining behavior and changes]
  - **Verify**: [Focused test command or verification step]
  - **Files** (`files_modified`): `path/to/source.ts`, `path/to/test.ts`
```

Compactness removes prose, not fields: a compact entry still declares the same six fields in inline form. Reserve the detailed block structure above for M/L architectural tasks or multi-module wave boundaries.

### Step 5: Order, Checkpoint, and Group into Waves

Arrange tasks so that dependencies are satisfied, high-risk items fail fast, and parallelization opportunities are explicit:

1. **Group into Execution Waves:**
   - **Wave 1 (Foundation & Contracts):** Data models, interfaces, migrations, core schemas. Tasks here must complete first.
   - **Wave 2 (Parallel Implementation):** Independent feature slices, components, services. Tasks within Wave 2 touch disjoint files and are safe for concurrent sub-agent dispatch without git merge conflicts.
   - **Wave 3 (Integration & Verification):** End-to-end integration, consumer wiring, and final system validation.
2. **Add Checkpoints between Waves:**
   - Checkpoint after each wave verifying compilation, test passing, and contract adherence before dispatching subsequent waves.

Add explicit checkpoints to the task list target:

```markdown
## Checkpoint: After Wave 1
- [ ] All tests pass
- [ ] Application builds without errors
- [ ] Core interfaces verified before Wave 2 dispatch
```

### Step 6: Plan Convergence & Self-Review

Before presenting the plan for human approval, run a convergence audit to eliminate planning flaws:

1. **Spec coverage:** Every requirement in the spec maps directly to at least one task; list gaps and add tasks for them.
2. **Disjoint file sets:** Confirm tasks scheduled within the same execution wave declare disjoint file sets to prevent sub-agent git collisions.
3. **Step scan:** Every task must let an implementer write exactly one reasonable thing — a task that decides nothing is a gap; one that prescribes the whole body is a transcript.
4. **Type consistency:** Names and signatures used in later tasks match what earlier tasks define — `clearLayers()` in one task and `clearFullLayers()` in the next is a bug.
5. **Concrete verification:** Every task specifies exact test or validation commands rather than vague "verify it works".
6. **Review Focus:** Name the input classes or failure modes the spec implies but no task's tests exercise — one line each, naming the input or condition and the behavior a reasonable person would expect, most likely first. The spec says what the software must do, not everything it will meet; its silence on an input is not permission for that input to break the program. Put the list in the plan's Review Focus block and add the pinning test to the task that owns the code.

Fix what you find inline. A spec requirement with no task gets a task.

### Step 7: Plan Checker (Gate Before Execution)

Run this gate after Step 6 and before dispatching the first task or wave. It reads the declared task fields, not the prose. A plan that fails any check is not executable — fix the plan; do not "adjust in flight".

1. **All six fields present:** every task declares `id`, `depends_on`, `files_modified`, `wave`, `autonomous`, and `verify`. A missing field is a plan defect, not a default.
2. **Disjoint file sets within each wave:** for every pair of tasks sharing a `wave`, their `files_modified` sets must be disjoint — no shared file, and no directory/file overlap (a task listing a directory owns the files under it for this check). Two same-wave tasks naming the same file cannot be dispatched concurrently: move one to a later wave, or split the file's ownership between them.
3. **No task without `verify`:** `verify` must be a concrete runnable command (focused test, build, lint). Empty or prose-only ("make sure it works") blocks execution — return to Step 4 and write the command.
4. **Dependencies point backward:** every id in `depends_on` exists in the plan and sits in an earlier wave. A same-wave dependency is a plan defect — move the dependent task to a later wave, or merge the pair into one task.
5. **Autonomy is honest:** every `autonomous: false` task names the decision or human input it needs. It runs one wave at a time and pauses for a human decision between waves — never a fully unattended run.

Mechanical check: walk the fields task by task, count violations per check, and list the failing task ids with their wave. Fix each violation in the plan, then re-run the checks until the count is zero. Zero violations is the entry condition for execution.

## Task Sizing Guidelines

| Size | Files | Scope | Example |
|------|-------|-------|---------|
| **XS** | 1 | Single function or config change | Add a validation rule |
| **S** | 1-2 | One component or endpoint | Add a new API endpoint |
| **M** | 3-5 | One feature slice | User registration flow |
| **L** | 5-8 | Multi-component feature | Search with filtering and pagination |
| **XL** | 8+ | **Too large — break it down further** | — |

If a task is L or larger, it should be broken into smaller tasks. An agent performs best on S and M tasks.

### Task Right-Sizing

A task is the smallest unit that carries its own test cycle and is worth a fresh reviewer's gate. When drawing task boundaries:

- **Fold in supporting work.** Setup, configuration, scaffolding, and documentation steps belong to the task whose deliverable needs them — not in separate tasks.
- **Split at review boundaries.** Split only where a fresh reviewer could meaningfully reject one task while approving its neighbor.
- **End with an independently testable deliverable.** Each task closes with a result its own tests can prove.

### SPIDR Size Triggers

Check every task against these size signals. If any fires, split the task using one SPIDR axis — Spike (unknown research first), Paths (happy path before edge cases), Interfaces (one interface first), Data (smallest scope first), Rules (minimum viable rules first):

1. **Compound capabilities** — names two or more independent actions joined by "and"; each "and" is a candidate split point.
2. **Multi-actor** — names more than one role (e.g. "user or admin"); each role is a candidate split.
3. **Length** — the task statement exceeds ~120 characters on one line.
4. **Vague capability** — a noun phrase rather than a verb-noun pair (e.g. "use the dashboard" needs *which interaction*).

One axis per split; split on one, then re-evaluate the result.

**When to break a task down further:**
- It would take more than one focused session (roughly 2+ hours of agent work)
- You cannot describe the acceptance criteria in 3 or fewer bullet points
- It touches two or more independent subsystems (e.g., auth and billing)
- You find yourself writing "and" in the task title (a sign it is two tasks)

## Output Files

- **Plan document:** Save the implementation plan to `tasks/plan.md`. This is always a markdown file — design decisions, risks, and open questions don't map cleanly onto individual tracker issues.
- **Task list:** Record each task in the **task list target** (defined below).

**Durable project substrate:** read `STATE.md` (current position, decisions already made, active blockers) and `CONTEXT.md` (decisions settled before planning) before writing the plan, and update them when the plan is approved, a decision is made, or a blocker appears. Every workflow reads and writes these files, and subagents trust what is on disk rather than what was said in chat. See [`../../references/state-and-context.md`](../../references/state-and-context.md) for the full contract and compact templates.

Create the `tasks/` directory if it does not exist.

**Never overwrite an incomplete plan.** Before writing `tasks/plan.md` or `tasks/todo.md`, check whether they already exist and still contain unchecked tasks:

- Same work being replanned (the user asked to revise or extend this plan) → update the existing files in place.
- Different work → **stop and ask.** The unchecked tasks may be mid-build in another session. Do not delete, overwrite, or rename the existing files on your own; present the conflict and let the user decide (finish the old plan first, explicitly discard it, or tell you where the new plan should go).

The same rule applies to an external task list target: never bulk-close or delete another plan's open tracker items to make room for new ones.

### Task List Target

The task list target is where tasks and checkpoints are recorded. It is defined once, here; every other reference in this skill defers to it.

- **Default: a checklist-style markdown file at `tasks/todo.md`.** This is the convention the `/s-build` command and other downstream tooling expect. Use it unless the project says otherwise.
- **External tracker:** if the project's agent rules (`CLAUDE.md`, `AGENTS.md`, etc.) or the user designate an issue tracker (e.g. GitHub Issues, Jira, Linear, `bd`/beads), create one tracker item per task instead of writing `tasks/todo.md`. Map the Step 4 structure onto the tracker's fields: acceptance criteria and verification steps in the item body, dependencies via the tracker's linking mechanism (`bd dep add`, "blocked by", etc.). Record Step 5 checkpoints as tracker items too, or as a checklist in the plan document if the tracker has no natural equivalent.

When using an external tracker, note it in `tasks/plan.md` (e.g. "Tasks tracked in Linear project FOO") so downstream steps and future sessions know where to look, and keep the plan document's Task List section as an ordered index of tracker item IDs or links rather than a duplicate checklist.

## Plan Document Template

```markdown
# Implementation Plan: [Feature/Project Name]

## Overview
[One paragraph summary of what we're building]

## Review Focus
[Input classes or failure modes the spec implies but no task's tests exercise — one line each, most likely first, each pinned by a test in its owning task]

## Architecture Decisions
- [Key decision 1 and rationale]
- [Key decision 2 and rationale]

## Task List

### Phase 1: Foundation
- [ ] Task 1: ...
- [ ] Task 2: ...

### Checkpoint: Foundation
- [ ] Tests pass, builds clean

### Phase 2: Core Features
- [ ] Task 3: ...
- [ ] Task 4: ...

### Checkpoint: Core Features
- [ ] End-to-end flow works

### Phase 3: Polish
- [ ] Task 5: ...
- [ ] Task 6: ...

### Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] Ready for review

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| [Risk] | [High/Med/Low] | [Strategy] |

## Open Questions
- [Question needing human input]
```

When tasks live in an external tracker, keep the Task List section above as an ordered index of tracker item IDs or links instead of a duplicate checklist.

## Parallelization Opportunities

When multiple agents or sessions are available:

- **Safe to parallelize:** Independent feature slices, tests for already-implemented features, documentation
- **Must be sequential:** Database migrations, shared state changes, dependency chains
- **Needs coordination:** Features that share an API contract (define the contract first, then parallelize)

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll figure it out as I go" | That's how you end up with a tangled mess and rework. 10 minutes of planning saves hours. |
| "The tasks are obvious" | Write them down anyway. Explicit tasks surface hidden dependencies and forgotten edge cases. |
| "Planning is overhead" | Planning is the task. Implementation without a plan is just typing. |
| "I can hold it all in my head" | Context windows are finite. Written plans survive session boundaries and compaction. |
| "The old `tasks/plan.md` is stale, I'll just replace it" | Unchecked tasks may be mid-build in another session. Overwriting them destroys work state that exists nowhere else. Stop and ask. |
| "The spec doesn't mention that input, so it's out of scope" | The spec is a vision document: silence on an input is not permission for that input to break the program. Name the untested failure mode in Review Focus and pin it with a test. |
| "The task description already says what to verify and which files it touches" | The plan checker reads fields, not prose. An undeclared `verify`, `wave`, or file set is invisible to the gate and fails it. |

## Red Flags

- Starting implementation without a written task list
- Overwriting a `tasks/plan.md` or `tasks/todo.md` that still has unchecked tasks for different work, without asking
- Writing `tasks/todo.md` when the project has designated an external tracker (or scattering tasks across both)
- Tasks that say "implement the feature" without acceptance criteria
- A task missing any of the six declared fields (`id`, `depends_on`, `files_modified`, `wave`, `autonomous`, `verify`)
- Two tasks in the same wave listing the same file in `files_modified`
- A task whose `verify` is empty or prose ("verify it works") rather than a runnable command
- Tasks that bundle two independent actions or roles without applying SPIDR
- Steps that hide several actions with no checkable result
- No Review Focus block naming the failure modes no task's tests exercise
- No verification steps in the plan
- All tasks are XL-sized
- No checkpoints between tasks
- Dependency order isn't considered

## Verification

Before starting implementation, confirm:

- [ ] Every task has acceptance criteria
- [ ] Every task has a verification step
- [ ] Each task is the smallest unit that carries its own test cycle and a fresh-reviewer gate; supporting work is folded into the task that needs it
- [ ] Steps are one action each with a checkable result
- [ ] SPIDR size triggers checked (compound "and", multi-actor, ~120 chars, vague capability); any that fired were split on one axis
- [ ] Tasks grouped into explicit Execution Waves (Wave 1: Foundation → Wave 2: Parallel → Wave 3: Integration)
- [ ] Plan convergence self-critique completed: 100% spec coverage with disjoint file sets for parallel tasks
- [ ] Plan checker passed before execution: every task declares `id`, `depends_on`, `files_modified`, `wave`, `autonomous`, and a runnable `verify`; same-wave tasks have pairwise-disjoint `files_modified` sets; no task lacks a `verify` command
- [ ] Plan includes a Review Focus block naming untested failure modes, each pinned by a test in its owning task
- [ ] Task dependencies are identified and ordered correctly
- [ ] Tasks are recorded in the task list target (default `tasks/todo.md`)
- [ ] No pre-existing incomplete plan was overwritten without explicit user confirmation
- [ ] No task touches more than ~5 files
- [ ] Checkpoints exist between major phases
- [ ] The human has reviewed and approved the plan
- [ ] `STATE.md` and `CONTEXT.md` were read before planning and updated when the plan, a decision, or a blocker changed

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

Acceptance criteria are per-task and answer "did we build the right thing?". They sit on top of the project-wide Definition of Done, the standing bar every task clears before it counts as done. See `../../references/definition-of-done.md`.

---
description: Run autonomous end-to-end engineering — interactive clarification, spec & plan, sub-agent dispatch, self-healing TDD, independent verifier, and final verification.
---

Invoke the agent-skills:autonomous-agent-workflow skill.

## Autonomous End-to-End Execution Flow

When invoked, execute the complete 5-phase engineering lifecycle without stopping:

1. **Clarify via the Interactive Question Channel:**
   - Detect all open ambiguities, architectural decisions, and unknown constraints in `$ARGUMENTS`.
   - When the harness provides an interactive question channel (modal or prompt), use it to ask focused questions with explicit options and a write-in answer; otherwise present numbered questions and wait for answers.
   - Continue questioning until zero gaps or unverified assumptions remain.

2. **Generate Spec & Decompose Tasks:**
   - Synthesize `SPEC.md` covering Objective, Commands, Architecture, Code Style, Testing Strategy, and Boundaries.
   - If user-facing screens or UI are required, run the repo-root design-intelligence search script (under `scripts/`) to persist `.agents/design-system/<project>/MASTER.md`; do not hard-code a cwd-relative invocation.
   - Produce vertical slices in `tasks/plan.md` and dependency-ordered tasks in `tasks/todo.md`.
   - Proceed directly into implementation without pausing for redundant confirmation. If any gap, unexpected ambiguity, or architectural decision emerges at any point in the workflow, use the interactive question channel to clarify with the user.

3. **Dispatch Parallel Sub-Agents (When applicable):**
   - For independent problem domains (e.g. API backend vs UI components vs test harnesses), invoke agent-skills:dispatching-parallel-agents to spawn specialized sub-agents concurrently.
   - The coordinator agent oversees integration and serializes git commits.

4. **Self-Healing Test-Driven Implementation & Attempt Ledger:**
   - Execute each task following RED → GREEN → Refactor.
   - If tests fail or builds break, invoke agent-skills:debugging-and-error-recovery to inspect stack traces, localize the root cause, and self-heal automatically rather than stopping prematurely.
   - Record every attempt in `tasks/attempts.md` (attempt #, task, error signature, change tried, outcome). Stop, write `tasks/handoff.md`, and escalate when 3 attempts hit the same error signature, 5 consecutive attempts fail, or one task reaches 10 iterations.
   - When the harness can run unattended work in an isolated git worktree, do each attempt in its own worktree.
   - If execution must pause or context nears exhaustion, write a durable checkpoint to `tasks/handoff.md`.
   - Create one atomic git commit per completed task.

5. **Independent Verification & Final Review:**
   - Spawn a fresh-context verifier sub-agent that does not trust the implementer's claim: it re-runs tests and build itself, checks that only the expected scope changed, and returns exactly one of `APPROVE | REJECT | ESCALATE` (default stance: REJECT until evidence).
   - Fan-out evaluation across Code Reviewer, Security Auditor, and Test Engineer personas.
   - Verify Pre-Delivery UI Polish checklist (4.5:1 contrast, 44px touch targets, prefers-reduced-motion) for frontend changes.
   - Extract institutional learnings into `tasks/learnings.md` to preserve architectural decisions across sessions.
   - Summarize completed tasks, tests added, and commits made.

---
name: verification-before-completion
description: Enforces evidence before completion claims — proof from freshly run checks and their output, not assertion. Use when about to report work as done, passing, or fixed; when asked to verify or prove a status or run the checks again; before committing, opening a PR, or handing off to the next task.
---

# Verification Before Completion

## Overview

Evidence before claims, always. The moment you report work as complete, passing, or fixed, you are making a factual claim — and a claim without a fresh verification run is an assertion wearing a status.

## When to Use

- Before ANY success or completion claim
- Before committing, opening a PR, or marking a task done
- Before moving to the next task or delegating work
- When a delegate reports success and you are about to relay it

**When NOT to use:** When you are mid-work and stating a plan or asking a question — a plan is not a claim about the state of the code.

## Critical Rules

- Never claim a check passed without running it yourself this session and reading its output — the command output is the evidence, not your memory of it.
- Never treat a previous-session run, a delegate's report, or "it should pass" as evidence.
- Never express satisfaction or completion ("done", "fixed", "passes") before the verification step has run.
- The implementer's own verification is a working check, never the closing one — see `../../references/definition-of-done.md`.
- Stop conditions must be checkable by something other than the agent's own claim — a check the agent writes and grades itself can always pass.

## Process

Before claiming any status:

1. **Identify** the command that proves the claim.
2. **Run** the full command — fresh, complete, in this session. A cached result is acceptable only when it was recorded in this session and `git status` shows the working tree unchanged since; otherwise re-run.
3. **Read** the output: exit code, failure counts, the lines that matter.
4. **Verify** the output confirms the claim.
   - If NO: state the actual status with the evidence you have.
   - If YES: state the claim with the evidence.
5. Only then make the claim.

## What Counts as Evidence

| Claim | Requires | Not Sufficient |
|---|---|---|
| Tests pass | Test command output: 0 failures | Previous run, "should pass" |
| Linter clean | Linter output: 0 errors | Partial check, extrapolation |
| Build succeeds | Build command: exit 0 | Linter passing, "logs look good" |
| Bug fixed | The original symptom reproduced, then gone | "Code changed, assumed fixed" |
| Regression test works | Red-green cycle: fails without the fix, passes with it | The test passing once |
| Delegate completed the work | The diff, read by you | The delegate's report |
| Requirements met | Each requirement checked against the artifact | "Tests pass" alone |

## How to State a Claim

| Claim | ✅ State it with | ❌ Never |
|---|---|---|
| Tests | `[test command]` → 34/34 pass, then "All tests pass" | "Should pass now" / "Looks correct" |
| Regression test | Write → run (pass) → revert fix → run (must fail) → restore → run (pass) | "I've written a regression test" |
| Build | `[build command]` → exit 0, then "Build passes" | "Linter passed" |
| Requirements | Re-read the plan → checklist → verify each item → report gaps or completion | "Tests pass, phase complete" |
| Delegated work | Agent reports success → read the VCS diff → re-run checks → report actual state | "The agent said it's done" |

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It should work now" | Run the verification. "Should" is a hypothesis. |
| "I'm confident" | Confidence is not evidence. |
| "Just this once" | The exception is the rule you keep. |
| "The linter passed" | A linter does not run your tests or build. |
| "The agent said it was done" | Verify independently — read the diff and re-run the checks. |
| "A partial check is enough" | Partial verification proves a partial claim, nothing more. |
| "I'm out of time" | Then report unverified work as unverified — that is the honest status. |

## Red Flags

- "Should", "probably", "seems to" in a status report
- Satisfaction expressed before verification ("all green!" with no run in the transcript)
- About to commit, push, or open a PR with no verification in the transcript
- Relaying a delegate's success report without reading its diff
- Relying on the previous session's run for today's claim

## Verification

Before declaring this skill satisfied:

- [ ] The claim is stated only after the command run, with its output cited — a fresh run, or a same-session cached run whose working tree is unchanged
- [ ] The evidence matches the claim (a test run for a test claim, not a lint run)
- [ ] Unverified work, if any, is reported as unverified
- [ ] If any check cannot be evidenced: stop and state the actual status — never smooth it over

### When someone else finishes

Verify as a skeptical reviewer — reject unless the evidence is strong:

- [ ] **Scope:** only the relevant files changed; no unrelated edits
- [ ] **Intent:** the change addresses the stated target, not a different problem
- [ ] **Tests:** you ran the checks yourself and can cite the command and an output snippet
- [ ] **No cheating:** no disabled tests, skipped assertions, or commented-out checks
- [ ] **Residual risk:** for medium or higher risk, recommend human review even if tests pass
- [ ] If scope, intent, or tests fail: reject with specific reasons and the next step — never approve on the report alone

## See Also

- `../../references/definition-of-done.md` — the standing checklist and the independent-verification rule
- `test-driven-development` — the red-green loop the regression claim above refers to

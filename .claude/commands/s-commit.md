---
description: Shape the working tree into clean trunk-based commits and an optional pull request description
---

Invoke the agent-skills:git-workflow-and-versioning skill.

## Scope

Parse the arguments (or the user's prompt) to see what is in scope: a specific set of files, the whole working tree, or "commit and open a PR". If nothing is specified, inspect the whole working tree first and propose a commit plan before staging anything.

### Step 1: Inspect before staging
- Run `git status --short` and `git diff --stat` (plus `git diff` for the changed hunks you intend to commit).
- Check for secrets, credentials, `.env` files, local caches, generated build output, and unrelated edits that do not belong in this change. Never commit a secret; tell the user what was excluded and why.
- Check the current branch and upstream state (`git log --oneline -5`, `git status -sb`) so the commit sits on the expected branch.

### Step 2: Verify before claiming the commit is safe
- Run the checks that cover the changed files (scoped tests, type check or build) and keep the real output. If a check fails, do not commit a "done" claim — commit only as a clearly labelled work-in-progress if the user asks for it, or stop and report the failure.
- Do not bypass hooks with `--no-verify`; if a hook fails, read the cause and fix it.

### Step 3: Split into logical commits
- One intent per commit: a bug fix, a refactor, a feature slice, a docs change. Do not mix unrelated changes in one commit.
- Stage only the files for the current commit (`git add <paths>`), never `git add -A` blindly.
- Write a subject line in the imperative mood, under ~72 characters, followed by a body that explains why this change exists and anything a reviewer must know (trade-offs, follow-ups, tests run). Reference an issue when one was given.
- Follow the repository's existing convention when `.gitignore`, commit history, or CONTRIBUTING documents one.

### Step 4: Optional push / pull request
- If the user asked to push or open a PR: push the branch (never force-push a shared branch without explicit confirmation), then write a PR description with a summary of what changed and why, a short test plan (commands run + results), risks, and screenshots or notes only when the repo expects them.

### Output
Report: each commit hash + subject created, what was intentionally left uncommitted, the verification commands that were actually run with their key output, and any follow-up the reviewer should know.

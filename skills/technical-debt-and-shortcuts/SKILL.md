---
name: technical-debt-and-shortcuts
description: Tracks deliberate shortcuts and technical debt across the codebase. Use when marking intentional deferrals, temporary shortcuts, a temporary workaround or hack, or a TODO(debt) marker; when scanning for tech debt or technical debt; when auditing shortcut markers, ceilings, and upgrade triggers; when compiling the debt ledger; auditing shortcut hygiene during code review; preventing forgotten shortcuts from rotting; or running /s-debt.
---

# Technical Debt and Shortcuts

## Overview

Manage deliberate technical shortcuts and deferrals with accountability. Deliberate shortcuts are a valid engineering tool to ship quickly and avoid over-engineering. However, an unrecorded shortcut silently becomes permanent rot. This skill establishes a standardized marker convention, automated grep-driven ledger scanning, and ceiling-trigger tracking so every intentional shortcut is visible, bounded, and actionable.

## When to Use

- When implementing a minimal or temporary solution to defer non-essential complexity
- When writing a simplified implementation with known limitations (rate limits, in-memory storage, un-sharded tables)
- When auditing a repository to discover deferred work or shortcuts before a release
- When running `/s-debt` or reviewing shortcut hygiene during code review
- When checking if expected user load crosses an existing shortcut's ceiling

**When NOT to use:**

- To justify sloppy, untested, or insecure code (shortcuts never compromise security or data integrity)
- For generic task management or unrefined roadmap ideas (use issue trackers or `spec-driven-development` instead)
- For temporary debug statements (use `debugging-and-error-recovery` and remove them before commit)

---

## The Shortcut Marker Convention

Every deliberate shortcut must be marked with a single-line comment specifying both its **ceiling** (the boundary where it breaks or becomes insufficient) and its **upgrade trigger** (the exact event or metric that demands replacing it).

### Syntax

```text
// shortcut: <ceiling / operational limit>, <upgrade trigger>
# shortcut: <ceiling / operational limit>, <upgrade trigger>
/* shortcut: <ceiling / operational limit>, <upgrade trigger> */
```

*(Legacy markers using `ponytail:` or `TODO(debt):` are recognized by scanners for compatibility. `TODO(debt):` takes the same comment prefixes (`//`, `#`, `/* ... */`) and requires the trailing colon — a plain `TODO:` or `TODO(debt)` is not a marker).*

### Good vs. Bad Markers

| Style | Example | Verdict |
|---|---|---|
| **Actionable** | `// shortcut: in-memory Map holds up to 10k active sessions, switch to Redis when multi-replica deployed` | **Good**: Clear limit and unambiguous trigger. |
| **Actionable** | `# shortcut: sequential file sync fine for <50 files, switch to worker pool when batch import feature launches` | **Good**: Clear scale ceiling and product trigger. |
| **Rot Risk** | `// shortcut: temporary hack for now` | **Bad (`no-trigger`)**: No ceiling, no upgrade trigger. Will silently rot. |
| **Lazy TODO** | `// TODO: make this faster` | **Bad**: Vague complaint without boundary or criteria. |

---

## The Debt Audit Process

### Step 0: Baseline the Shortcut Gain Ledger

At the start of any task that will add, edit, or delete code, capture the debt baseline before the first edit:

```bash
node scripts/scan-debt.js --json > <scratch>/debt-before.json
```

Write it to the session scratch or temp directory — never into the tracked tree. This baseline is the "before" half of the shortcut gain ledger; a task without it cannot state its net debt change at the end.

### Step 1: Scan the Codebase

Scan all tracked source files, respecting `.gitignore` and skipping vendor or build directories. The scanner ships as repo-root tooling — run the shell wrapper, or the Node CLI directly for JSON output:

```bash
bash scripts/scan-debt.sh
# or, machine-readable JSON:
node scripts/scan-debt.js --json
```

`/s-debt` invokes this skill. If the wrapper or Node is unavailable, run the same search as raw `git grep`:

```bash
git grep --no-index --exclude-standard -nE '(#|//|/[*])[[:space:]]*(shortcut|ponytail|TODO\(debt\)):'
```

Both forms match `shortcut:`, `ponytail:`, and `TODO(debt):` after a `//`, `#`, or `/*` comment prefix.

### Step 2: Categorize and Inspect Ceilings

First, discard false positives. The scanner excludes the paths that legitimately describe the convention (`skills/technical-debt-and-shortcuts`, `scripts/scan-debt*`, `knowledges/`), but a raw `git grep` still hits them, and prose elsewhere (READMEs, command docs, code comments) can hit too. Drop any scan hit that merely **mentions** the convention rather than marking code — such as documentation explaining the marker syntax, or the English word "keyboard shortcut". Only actual marker comments belong in the ledger.

For each remaining marker:
1. **Identify the ceiling**: What input size, user count, or architectural state causes this shortcut to fail?
2. **Identify the upgrade trigger**: Has this trigger been reached by recent changes or expected load?
   - If the expected load **now crosses the ceiling**, elevate this immediately to a **Must Fix** issue.
   - If the marker lacks an upgrade trigger, flag it with the `[no-trigger]` tag.
3. **Verify caller context**: Does neighboring code rely on this shortcut without realizing its ceiling?

### Step 3: Compile the Debt Ledger

Generate a structured debt ledger grouped by file. Attach an optional **Owner** to each row from `git blame -L<line>,<line> -- <file>` (the author of the commit that introduced the marker) so accountability is attached to each row; omit it when blame is unavailable or the line is uncommitted.

```markdown
# Technical Debt Ledger: [Project Name]

## Active Shortcuts

### `src/auth/session.ts`
- **Line 42**: In-memory Map for active sessions.
  - **Ceiling**: Up to 10k concurrent sessions on a single instance.
  - **Upgrade Trigger**: Switch to Redis when horizontal scaling is enabled.
  - **Owner**: Alice Smith <alice@example.com> (`git blame -L42,42 -- src/auth/session.ts`)
  - **Status**: Healthy (current load: ~200 sessions).

### `src/importer/csv.py`
- **Line 115**: Synchronous row-by-row insertion.
  - **Ceiling**: Batches under 1,000 rows.
  - **Upgrade Trigger**: `[no-trigger]` ⚠️ Rot Risk: Needs defined volume trigger.
  - **Owner**: (optional — omitted when blame is unavailable)

## Summary
- **Total Markers**: 2
- **Rot Risks (no-trigger)**: 1
- **Ceilings Exceeded**: 0
```

### Step 4: Act on Debt

When resolving debt:
- Apply the smallest complete replacement conforming to the 6-Rung Ladder (`skills/code-simplification/SKILL.md`).
- Remove the `shortcut:` comment and add a targeted test asserting that the new boundary holds.

### Step 5: Report the Net Debt Change

At the end of the task — after the last edit, before reporting completion — scan again and diff against the baseline:

```bash
node scripts/scan-debt.js --json > <scratch>/debt-after.json
```

Match markers on `file` + `ceiling` text, not `line`: line numbers shift whenever code above them moves. Classify every difference:

| Class | Meaning |
|---|---|
| **opened** | a marker in the after scan that was not in the baseline — a shortcut this task introduced |
| **closed** | a baseline marker gone after the task — debt paid down (the `shortcut:` comment was removed because the full solution landed) |
| **advanced** | a baseline marker whose `ceiling` or `upgrade` text was rewritten in this task — the boundary moved (tightened or loosened) |

State one line with the evidence: `Net debt change: +2 opened, -1 closed, 1 advanced (net +1 marker)`. Unchanged markers are not listed. A baseline marker that vanished without a matching `closed` change means a `shortcut:` comment was deleted without payment — restore it or record where the debt went (Boundaries: never silently delete a shortcut comment).

---

## Boundaries

- **Always**: Require both a ceiling and an upgrade trigger in every new shortcut comment.
- **Always**: Run the debt scan before major milestones or shipping releases.
- **Always**: Capture the `scan-debt.js` baseline before the first edit and report the net debt change (`opened` / `closed` / `advanced`) at task end.
- **Never**: Commit shortcuts that bypass authentication, user input sanitization, or transaction rollbacks.
- **Never**: Silently delete a shortcut comment without either implementing the full solution or formally transferring it to a tracked issue.
- **Two ledgers, two jobs:** `WINDOWS.md` (owned by `shipping-and-launch`) is the ship-gate ledger for stubs, skipped tests, suppressed checks, mock fallbacks, and unrun verifies in a release. Persistent `shortcut:` markers and the debt ledger are owned here: a deliberate design shortcut with a ceiling and upgrade trigger is marked in code, not recorded as a WINDOWS.md row, and a skipped test or suppressed error belongs in WINDOWS.md even if it also carries a marker.

---

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "I'll remember to upgrade this next week" | You won't. Unrecorded shortcuts become invisible technical debt within 48 hours. |
| "A plain TODO is enough" | Plain TODOs have no ceiling or trigger, so they are routinely ignored for years. |
| "Writing the trigger takes too much time" | It takes 10 seconds to write what scale will break your shortcut. |
| "This is just an internal script, who cares?" | Internal scripts frequently get promoted to production pipelines without refactoring. |
| "The deadline is tomorrow, I'll skip the comment" | The deadline is exactly when unrecorded shortcuts get frozen in. Record the `shortcut: <ceiling>, <upgrade trigger>` marker now — silent shortcuts are the debt multiplier. |
| "I only touched one file — a starting scan is overkill" | Without the before scan you cannot separate a shortcut you added from one that was already there. The diff is two commands, and it is the only evidence the task left debt unchanged. |

---

## Red Flags

- Markers written as `// shortcut: fix later` without specific conditions
- Shortcuts that handle money, passwords, or personal data with known security gaps
- A codebase with more than 20% `no-trigger` rot-risk markers
- Disabling tests to make a shortcut pass without a documented ceiling
- A task that added or removed code with no before/after `scan-debt.js` baseline, so its net debt change is unknown

---

## Verification

Before completing a task that introduces or audits shortcuts, verify:

- [ ] Every shortcut added includes both a ceiling and an upgrade trigger
- [ ] No shortcut compromises security, data integrity, or accessibility
- [ ] `bash scripts/scan-debt.sh` (or `node scripts/scan-debt.js --json`) runs cleanly and parses all markers
- [ ] Any markers whose ceiling has been crossed are resolved or escalated
- [ ] The debt ledger accurately reflects the current repository state
- [ ] Shortcut gain ledger reported in Verification: `node scripts/scan-debt.js --json` ran at task start (baseline) and at task end, the results were diffed, and the `opened` / `closed` / `advanced` counts plus the net change are stated

**Stop condition:** If the scan errors (e.g. git unavailable) or a ledger row cannot be tied to a line: mark the ledger incomplete and stop.

---

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `code-simplification` — the 6-Rung Ladder for replacing a shortcut with the smallest complete fix
- `code-review-and-quality` — review checks for shortcut hygiene
- `verification-before-completion` — evidence requirements before declaring debt resolved

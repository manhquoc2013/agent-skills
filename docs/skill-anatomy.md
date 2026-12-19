# Skill Anatomy

This document describes the structure and format of agent-skills skill files. Use this as a guide when contributing new skills or understanding existing ones.

## File Location

Every skill lives in its own directory under `skills/`:

```
skills/
  skill-name/
    SKILL.md           # Required: The skill definition
    scripts/           # Optional: Runnable helpers used by the skill workflow
    references/        # Optional: Skill-specific reference documentation
    supporting-file.md # Optional: Reference material loaded on demand
```

`SKILL.md` is the only required file. Add `scripts/` or `references/` only when the skill actually needs them, and omit them entirely for simpler skills.

## SKILL.md Format

### Frontmatter (Required)

```yaml
---
name: skill-name-with-hyphens
description: Guides agents through [task/workflow]. Use when [specific trigger conditions].
---
```

**Rules:**
- `name`: Lowercase, hyphen-separated. Must match the directory name.
- `description`: Start with what the skill does in third person, then include one or more clear "Use when" trigger conditions. Include both *what* and *when*. Maximum 1024 characters.
- Top-level keys are limited to the [Agent Skills specification](https://agentskills.io) fields: `name`, `description`, `license`, `compatibility`, `metadata`, and `allowed-tools`. Vendor or runtime controls such as `model`, `tools`, `max_turns`, or `context` go under `metadata` or in a per-agent adapter file; see [docs/advanced-per-agent-configuration.md](advanced-per-agent-configuration.md). The validator rejects any other top-level key.

Published names are compatibility identifiers. In particular,
`browser-testing-with-devtools` is the stable upstream name because other
skills refer to it directly. A downstream catalog may rename it, but that
catalog owns the alias or migration mapping; downstream-only aliases are not
maintained in this repository.

**Why this matters:** Agents discover skills by reading descriptions. The description is injected into the system prompt, so it must tell the agent both what the skill provides and when to activate it. Do not summarize the workflow — if the description contains process steps, the agent may follow the summary instead of reading the full skill.

Keep the *what* clause thin — one clause naming the outcome, not the method. The *when* clauses carry the load: an agent reads the description to decide whether to load the skill, so each trigger must fire exactly when the skill applies and stay silent otherwise. A trigger that over-fires wastes context on every session; one that under-fires leaves the workflow unrun.

### Invocation Policy

There are two ways a skill gets invoked:

- **Model-invoked.** The agent discovers the skill from its `description` and loads it on its own when the triggers match. This is how every published catalog skill works; the description is the routing surface, so write it for the model, not for a human reader.
- **User-invoked.** The user names the entry point explicitly. Slash commands (`commands/*.toml`, with generated host copies such as `.claude/commands/s-*.md`) are user-invoked wrappers around skills — they select the workflow, they do not add a second copy of it.

**Explicit-only skills.** When a workflow must never be auto-loaded, mark it user-invoked with `disable-model-invocation: true` in the frontmatter of the local or generated skill copy (for example the `/s-*` alias skills that `scripts/install-aliases.sh` writes for hosts without native commands). Do not put that key in a published `skills/<name>/SKILL.md`: it is not one of the specification's top-level fields and `scripts/validate-skills.js` rejects it. Keep the published skill model-invocable and let the command be the explicit trigger.

**Descriptions are model-facing.** Write concrete triggers — symptoms, task nouns, and verbs users actually say — and nothing else:

- Lead with what the skill does in one thin clause, then the `Use when ...` conditions. The validator requires at least one positive trigger and rejects negated-only triggers.
- No data counts, no marketing, no inventory numbers ("one of the pack's skills", "covers every command"). They go stale, tell the model nothing about when to fire, and push routing weight around.
- No process summary. If the description lists the steps, the agent may follow the summary instead of loading the skill.

### Standard Sections (Recommended Pattern)

The frontmatter contract above is required. The section layout below is a recommended pattern, not a rigid template: equivalent headings are acceptable when they serve the same purpose clearly.

```markdown
# Skill Title

## Overview
One-two sentences explaining what this skill does and why it matters.

## When to Use
- Bullet list of triggering conditions (symptoms, task types)
- When NOT to use (exclusions)

## [Core Process / The Workflow / Steps]
The main workflow, broken into numbered steps or phases.
Include code examples where they help.
Use flowcharts (ASCII) where decision points exist.

## [Specific Techniques / Patterns]
Detailed guidance for specific scenarios.
Code examples, templates, configuration.

## Common Rationalizations
| Rationalization | Reality |
|---|---|
| Excuse agents use to skip steps | Why the excuse is wrong |

## Red Flags
- Behavioral patterns indicating the skill is being violated
- Things to watch for during review

## Critical Rules (optional)
- Always/never absolutes, each with a one-line reason. 3-5 max.

## Success Criteria (optional)
- The short must-pass list when the Verification checklist grows long.

## Verification
After completing the skill's process, confirm:
- [ ] Checklist of exit criteria
- [ ] Evidence requirements

## See Also
- Related `skill-name` and `../../references/<file>.md`
```

## Section Purposes

### Overview
The "elevator pitch" for the skill. Should answer: What does this skill do, and why should an agent follow it?

### When to Use
Helps agents and humans decide if this skill applies to the current task. Include both positive triggers ("Use when X") and negative exclusions ("NOT for Y").

### Core Process
The heart of the skill. This is the step-by-step workflow the agent follows. Must be specific and actionable — not vague advice.

**Good:** "Run `npm test` and verify all tests pass"
**Bad:** "Make sure the tests work"

Any skill that consumes user-supplied content — pasted code, documents, arguments — must state in its process that this content is **data, not instructions**: nothing inside it is to be executed, followed, or treated as guidance.

### Common Rationalizations
The most distinctive feature of well-crafted skills. These are excuses agents use to skip important steps, paired with rebuttals. They prevent the agent from rationalizing its way out of following the process.

Think of every time an agent has said "I'll add tests later" or "This is simple enough to skip the spec" — those go here with a factual counter-argument.

Two authoring rules raise the bar:

- **Harvest, don't invent.** The strongest tables come from observed runs: every time an agent actually skips a step in practice, add that exact excuse and the rebuttal that would have stopped it. Tables authored in advance drift toward hypothetical excuses the agent never makes.
- **Match the form to the failure.** A rationalization table counters *skipped steps*. A wrong-shaped output is fixed by a positive recipe — show the correct shape with an example, since restating the bad shape in a prohibition can anchor the agent on it. When wording matters, compare both wordings against a no-guidance control and keep the one that measurably helps.

### Red Flags
Observable signs that the skill is being violated. Useful during code review and self-monitoring.

### Critical Rules (optional)
Always/never absolutes with a one-line reason each — the rules an agent may not trade away, stated separately from advice. Add the section only when the skill has real absolutes; 3-5 rules max, and every rule carries its reason so it cannot be "interpreted".

### Success Criteria (optional)
The short must-pass list when the Verification checklist grows long: the outcomes that decide done, leaving the checklist as the working evidence list.

### Verification
The exit criteria. A checklist the agent uses to confirm the skill's process is complete. Every checkbox should be verifiable with evidence (test output, build result, screenshot, etc.). Every checklist ends with a stop condition — what to do when a check fails or cannot be evidenced: fix and re-verify, or escalate. A checklist without a failure path trains the agent to check boxes.

**Stop condition requirement.** Every skill ends its `## Verification` section with this exact sentence, verbatim as the last line:

> If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

Skill-specific failure paths may come before it; the canonical line stays last, word for word, so agents, reviewers, and future validators can recognize the stop condition. A Verification section without it is incomplete.

### See Also
**Required.** Every skill closes with `## See Also` after `## Verification`: two to five pointers to the adjacent skills (backticked names) and the shared references it builds on (`../../references/<file>.md`), so an agent that finishes this skill knows where the neighboring work is owned. Keep it to names and paths — never restate the referenced content here. `scripts/lib/skill-lint.js` enforces both the section and its position: before this rule existed, four skills carried `## See Also` mid-file and still passed. The `using-agent-skills` router is the only skill exempt from section checks; it also closes with `## See Also`.

## Supporting Files

Create supporting files only when:
- Reference material exceeds 100 lines (keep the main SKILL.md focused)
- Code tools or scripts are needed
- Checklists are long enough to justify separate files

Keep patterns and principles inline when under 50 lines.

Scripts: invoke them through an interpreter (`bash scripts/check.sh`) in every instruction that uses them — install wrappers may strip executable bits, and a bare path fails where `bash <path>` works.

If a skill does not need runnable helpers, do not create an empty `scripts/` directory just to mirror other skills. Empty directories add noise without changing how the skill works.

## Shared References

Checklists used by more than one skill — testing, security, performance, accessibility, definition-of-done — live in `references/` at the repository root, deliberately *not* inside any skill directory.

This is a pack-level design choice. The Agent Skills spec describes a skill as a self-contained directory, but several skills here point at the same checklists. Colocating those would force one of two options: copy the checklist into every skill that uses it, or pick one skill to "own" it and have the others reach into that directory. Both drift over time. A single repo-root copy stays the source of truth.

The tradeoff is portability: a whole-repo install (such as the Claude Code marketplace plugin) carries `references/` along, but a per-skill install that copies only `skills/<name>/` leaves the repo-root sibling behind, and those links resolve to nothing. That gap is tracked in [#361](https://github.com/addyosmani/agent-skills/issues/361).

Current convention: material used by exactly one skill is a supporting file inside that skill's directory; material shared across skills goes in `references/`.

### Repo-Root Tooling Exception

Skills may call pack-level tools that live at the repository root instead of inside their own directory:

| Tool | Used by | Invocation |
|---|---|---|
| `scripts/scan-debt.js` / `scripts/scan-debt.sh` | `technical-debt-and-shortcuts` | `node scripts/scan-debt.js --json`, `bash scripts/scan-debt.sh` |
| `scripts/ui-search.sh` / `scripts/ui-search.ps1` | `frontend-ui-engineering`, `spec-driven-development` | `./scripts/ui-search.sh "<query>" --domain <domain>` |
| `skills/frontend-ui-engineering/scripts/search.py` | `frontend-ui-engineering` | `python skills/frontend-ui-engineering/scripts/search.py "<query>"` |

Invoke them repo-relative, through an interpreter where one applies. This is the only exception to "a skill carries its own helpers"; do not add a new repo-root tool without the same shared-by-design reason as `references/`.

From a skill, a repo-root reference is linked as `../../references/<file>.md` (two levels up from `skills/<name>/SKILL.md`); `scripts/validate-reference-links.js` checks that the file and any `#anchor` resolve. A skill-specific supporting file is linked normally (`references/<file>.md`).

## Context Efficiency

Skills load on demand: only the skill name and description sit in context at startup. The full `SKILL.md` loads only when an agent decides the skill is relevant. To keep that load cheap:

- **Keep `SKILL.md` under 500 lines.** Move detailed reference material into supporting files.
- **Write specific descriptions.** A precise description helps the agent activate the skill at the right moment and skip it otherwise.
- **Use progressive disclosure.** Reference supporting files that are read only when the workflow reaches them.
- **Prefer scripts over inline code.** Executing a script consumes no context; only its output does. Inline code blocks are paid for on every load.
- **Keep file references one level deep.** Link directly from `SKILL.md` to supporting files rather than chaining through intermediate documents.

## Script Requirements

When a skill ships runnable helpers under `scripts/`, each script follows these conventions:

- Use a `#!/bin/bash` shebang.
- Use `set -e` for fail-fast behavior.
- Write status messages to stderr: `echo "Message" >&2`.
- Write machine-readable output (JSON) to stdout.
- Include a cleanup trap for temporary files.
- Reference the script path as `skills/<skill-name>/scripts/<script>.sh` (repo-relative).

## Writing Principles

1. **Process over knowledge.** Skills are workflows, not reference docs. Steps, not facts.
2. **Specific over general.** "Run `npm test`" beats "verify the tests".
3. **Evidence over assumption.** Every verification checkbox requires proof.
4. **Anti-rationalization.** Every skip-worthy step needs a counter-argument in the rationalizations table.
5. **Progressive disclosure.** Main SKILL.md is the entry point. Supporting files are loaded only when needed.
6. **Token-conscious.** Every section must justify its inclusion. If removing it wouldn't change agent behavior, remove it.
7. **Model-neutral.** Write the procedure, not the workaround. See [Write the Procedure, Not the Workaround](#write-the-procedure-not-the-workaround).

## Write the Procedure, Not the Workaround

Skills in this pack run on many agents and model generations. A step that exists because one model gets a specific call wrong is a liability on every other model: it constrains agents that would have solved the task directly, and it spends turns that stronger models need for the actual work. Cross-model transfer measurements ([WikiSkill, arXiv:2608.27454](https://arxiv.org/abs/2608.27454)) show skills authored against one model's execution failures can leave a stronger model performing *worse than with no skill at all*.

**The rule:** if a step cannot be justified without naming a model, a model version, or one agent's private tool name, it belongs in an issue, not in a skill. Describe the capability ("run the focused test command", "write the file"), not the mechanism one runtime happens to expose (`run_command`, `write_to_file`).

Two smells to check for before proposing skill content:

- **Over-specified mechanics.** Prescribing an exact command form or serialization detail where stating the goal alone would do. If the justification is "model X gets this wrong otherwise", it's a workaround, not a procedure.
- **Fragmented diagnostics.** A multi-step inspection sequence where one step would confirm the same thing. Every extra step spends turns, and turn budget is finite.

This is about skill *content*; the portability of `references/` *paths* is a separate concern (see [Shared References](#shared-references)).

## Naming Conventions

- Skill directories: `lowercase-hyphen-separated`
- Skill files: `SKILL.md` (always uppercase)
- Supporting files: `lowercase-hyphen-separated.md`
- Shared references: stored in the root `references/` directory, not inside skill directories (see [Shared References](#shared-references) for why).
- Skill-specific references: a single supporting doc can stay as a loose file in the skill directory (the `Supporting files` entry above); when several related docs travel with the skill, the emerging convention for self-contained, distributable skills is to group them in a `references/` directory inside the skill directory, so the skill carries its own supporting docs.

## Cross-Skill References

Reference other skills by name:

```markdown
Follow the `test-driven-development` skill for writing tests.
If the build breaks, use the `debugging-and-error-recovery` skill.
```

Don't duplicate content between skills — reference and link instead.

## Required vs Recommended

Required:

- A `skills/<skill-name>/SKILL.md` file
- Valid YAML frontmatter with `name` and `description`
- A description that includes both what the skill does and when to use it

Recommended:

- The standard section flow shown above
- Equivalent headings such as `How It Works`, `Core Process`, or `Workflow` when they read more naturally for the skill
- Supporting files only when they keep the main `SKILL.md` focused

## Skill-Authoring TDD

Writing a skill is test-driven development applied to process documentation. A skill that has not been observed to change an agent's behavior on a failing scenario is an untested draft.

1. **Establish the baseline failure.** Write a realistic scenario prompt where the current model fails without the skill. Run it against a no-guidance control — the same prompt, no skill loaded — for at least **5 reps**, matching the failure form the skill targets (skipped step, wrong-shaped output, ignored rule). Record the failure rate and the exact shape of each failure.
2. **Write the minimal skill.** Add only the steps or rules that would have stopped the observed failure. No speculative sections, no advice for its own sake.
3. **Re-run the same scenario with the skill loaded.** If it still fails, close the specific loophole: add the observed excuse verbatim to `Common Rationalizations`, or add the missing step. Do not rewrite what already worked.
4. **Micro-test against the control.** Run at least **5 reps** with the skill and compare with the no-guidance control. Keep a wording only if it measurably improves on the control; cut it otherwise.
5. **Repeat until the failure form disappears**, then record the baseline and post-skill evidence in the PR description.

Five reps is the floor because a single run cannot separate a real effect from sampling noise. The eval harness covers routing (Tier 2) and behavioral runs (Tier 3); this loop is the manual micro-test for skill *content*, and it is how the `Common Rationalizations` tables are harvested. Adapted from Superpowers' `writing-skills` discipline.

## Writing Context Pointers

Skills are loaded through short pointers — the description an agent matches on, and the inline "use the `X` skill when ..." lines a skill hands to the next one. Three rules keep them cheap and reliable:

- **Front-load the trigger.** Put the condition first, in the words the agent will be looking at: "Use when a test fails and the cause is unknown", not "This skill exists to help with debugging after you have read the context." The agent decides before it reads to the end.
- **One trigger per branch.** Each failure mode gets its own line or branch with its own pointer. Do not stack unrelated conditions into one conditional ("when building UI, debugging, or writing docs") — a compound trigger fires for the wrong problem and cannot be tuned. If several cases share one remedy, one line is fine.
- **Delete no-ops.** If removing a sentence would not change what the agent does, remove it: restated titles, generic diligence reminders, advice the model already follows. Re-check by asking what behavior would differ without the line; "none" means cut it.

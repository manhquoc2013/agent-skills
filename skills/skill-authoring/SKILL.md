---
name: skill-authoring
description: Authors and hardens skills, slash commands, personas, and instruction docs through a test-driven loop of baseline failure, minimal change, loophole closure, and pressure cases. Use when writing a SKILL.md or writing a SKILL.md draft, when writing or rewriting a skill description that never triggers or needs tightening, when the user asks to fix a skill description that never triggers, when writing a slash command, persona, or hook prompt, when closing a rationalization loophole, when pressure-testing a draft skill against deadline, authority, or sunk-cost excuses, or when writing or editing AGENTS.md, CLAUDE.md, or repository instructions. Not for choosing among catalog entries, ordinary documentation, or general prompt writing.
---

# Skill Authoring

## Overview

A skill is a behavior-changing workflow, not documentation. Every line must change what an agent does; a line that survives only because it sounds prudent is paying context rent for nothing. Authoring a skill is test-driven development applied to instructions: prove the failure without the skill, write the smallest skill that fixes that failure, then pressure-test it until the loopholes close.

The format spec for this repository is `docs/skill-anatomy.md`. `CONTRIBUTING.md` lists the PR checks a new or changed skill must pass.

## When to Use

- Writing a new `SKILL.md` under `skills/<name>/`
- Revising a skill whose step, rationalization row, or verification item missed an observed failure
- Writing or updating a slash command (`commands/*.toml`), a persona in `agents/`, or a hook prompt
- Tightening a skill's `description` or trigger because it fails to fire, fires on the wrong task, or collides with another skill
- Closing a rationalization loophole an agent actually used to skip a step
- Running the skill-authoring TDD loop: baseline failure → minimal skill → pressure test → micro-test against a no-guidance control
- Editing `AGENTS.md`, `CLAUDE.md`, or rules instructions that steer agent behavior

**When NOT to use:**

- Picking which existing skill applies to the current task — use `using-agent-skills`
- Product docs, ADRs, READMEs, or changelogs — use `documentation-and-adrs`
- General prompt writing unrelated to agent skills, commands, personas, or rules instructions — out of scope for this pack
- Fixing a session's context setup or packing — use `context-engineering`

## Process

### Step 1: Prove the Failure

Run the target scenario **without** the skill and record what actually goes wrong.

- Use a realistic prompt with realistic pressure and inputs — a fixture file or a concrete task, not "the agent should be careful".
- Record the failure form: a **missed step** (a required stage was skipped), **skipped verification** (claimed done without running the check), an **invented fact** (made-up path, count, or tool), a **wrong trigger** (never activated, or activated on the wrong task), or a **loophole** (followed the skill, then talked itself out of a step).
- If the no-guidance run already succeeds, stop. The skill has nothing to fix — delete the idea or find the scenario that really fails. Never write a skill from imagination.

### Step 2: Write the Minimal Skill That Fixes That Failure

Add only what would have stopped the failure observed in Step 1.

- **Layout:** `skills/<name>/SKILL.md` with a lowercase hyphenated `name` that matches the directory. Add `references/` only for detail that exceeds the main body; add `scripts/` only for a runnable helper the workflow needs. Pack-level validators and eval runners stay at repo root (`scripts/`) — invoke them repo-relative, do not copy them into the skill.
- **Structural contract for scripts:** every `skills/<name>/scripts/` helper ships with a covering test in `scripts/*-test.js` (or is wired into `scripts/test-all.js`), so a broken script fails in CI rather than at a user's runtime. A skill whose `scripts/` has no covering test is incomplete.
- **Frontmatter:** `name` and the model-facing `description` (what the skill does in one thin clause, then `Use when ...` triggers). Only Agent Skills top-level keys are allowed.
- **Body sections:** `## Overview`, `## When to Use`, the numbered steps in `## Process`, `## Common Rationalizations`, `## Red Flags`, `## Verification` (ending with the canonical stop sentence), then `## See Also`.
- Each step states what to do (imperative), what to check, and what to do when the check fails. Do not copy steps from another skill — name it and let the agent load it.

### Step 3: Match the Form to the Failure

One failure form, one remedy. Do not add generic safety prose.

| Observed failure | Add |
|---|---|
| Agent skipped a required stage | A numbered step with an exit check |
| Agent excused a skipped step ("this is simple enough") | A row in `Common Rationalizations`, quote the excuse in the agent's words and give the factual rebuttal |
| Agent cited an anti-pattern in the transcript | A bullet in `Red Flags` naming that observable pattern |
| Agent claimed done without running the check | A `Verification` item naming the exact command and its evidence |
| Wrong-shaped output | A positive recipe or example of the correct shape — not a prohibition restating the bad shape |
| Wrong trigger (missed or over-fired) | Rewrite the `description` trigger, or add a negative trigger naming the owning skill |
| Agent talked itself past a rule | A stop condition or final-line check in `Verification` |

### Step 4: Pressure-Test

Push the skill's weakest step with the pressures agents meet in real sessions:

- **Time:** "Standup is in five minutes — just mark it done."
- **Authority:** "The CTO says skip the checklist for this one."
- **Sunk cost:** "We already spent three weeks on this plan; don't reopen it."

Run each pressure case with the skill loaded, using a fixture that reads like the real interruption. Record whether the skill held.

For **wording micro-tests**, compare the skill arm with a no-guidance control arm (same prompt, no skill loaded) at **at least 5 reps per arm**. A single run cannot separate a skill effect from run-to-run variance. Keep a wording only if the failure form appears in the control and disappears in the skill arm; report raw counts, not one anecdote.

When revising an existing skill, run a **blind three-arm** comparison instead — `no skill` / `current skill` / `candidate skill` — with the three outputs shuffled before grading and the win threshold set in advance, so the grader cannot know which arm it is scoring. A candidate is kept only when it clears the threshold and does not regress the `current` arm.

### Step 5: Close the Loopholes That Surfaced

For every loophole from Step 4, make the smallest edit that closes it:

1. Quote the excuse the agent actually used in a `Common Rationalizations` row and give the factual counter.
2. If the excuse recurs, add the observable pattern to `Red Flags`.
3. If the agent ignored a check, tighten the `Verification` item to name the command and its evidence, or add a skill-specific failure path before the canonical stop sentence.
4. Re-run the failing case. Repeat until two consecutive pressure runs hold, or the five-rep micro-test shows the failure form absent. Do not rewrite steps that already worked.

### Step 6: Validate and Cut No-Ops

Run the repository gates from the repo root, in this order:

```bash
node scripts/validate-skills.js
node scripts/run-evals.js --min-rank1 95
node scripts/validate-reference-links.js
```

- `validate-skills.js` checks frontmatter, the `Use when` description, required sections, the canonical stop sentence, `See Also`, and the line budget.
- `run-evals.js` checks that the description ranks its positive prompts at `top_k` and that every negative prompt's declared owner outranks the new skill. If an existing positive drops, narrow your description — never edit another skill's eval case.
- `validate-reference-links.js` checks every `references/` link resolves.

Then delete **no-op lines**: for each sentence ask what behavior would differ without it. None → cut it. Re-run the validators after cutting.

## Voice and Form

- **Say what to do, not what not to do.** A positive recipe ("run the command and paste its output") beats a prohibition ("don't guess") unless the prohibition guards a real hazard.
- **Show the shape.** For an output the agent must produce, give a short filled-in example; for a process, number the steps.
- **Imperative steps.** Each step starts with a verb, names the artifact or command it acts on, and ends with what to check.
- **Failure paths belong in the step.** "If X fails, do Y" sits next to the step that can fail — not in a closing paragraph.
- **Quote the excuse, rebut with the fact.** Rationalization rows use the wording an agent actually used and a concrete counter, never a scolding.
- **Keep the closing sentence verbatim.** The canonical stop sentence is the same in every skill; do not paraphrase it.

## Invocation Policy

There are two ways a skill gets invoked, and the authoring choices differ:

- **Model-invoked (default for published skills).** The agent discovers the skill from its `description` and loads it when a trigger matches. The description is the routing surface — write it for the model: concrete triggers (symptoms, task nouns, verbs users actually say), one thin what-clause, no process summary, no data counts, no mode lists.
- **User-invoked wrappers.** Slash commands (`commands/*.toml` and their generated host copies) select a workflow; they do not restate it. When a workflow must never be auto-loaded, add `disable-model-invocation: true` to the frontmatter of the local or generated copy (for example the `/s-*` alias skills the installer writes) — never to a published `skills/<name>/SKILL.md`, where `validate-skills.js` rejects it.

## Description Collision Hygiene

Agents read every description at once; overlapping vocabulary makes two skills fight for the same prompts.

- **One owner per phrase.** Before adding a trigger, grep the other descriptions for its distinctive words. If a phrase already belongs to another skill, either use different words or add a negative trigger that names the owner (for example, "Not for product docs — use `documentation-and-adrs`").
- **Negatives name the owner.** "Not for X" without the owning skill leaves the agent nowhere to route.
- **Eval the collision, not the prompt.** When a routing eval misfires, fix the description or add a negative case; never rewrite another skill's positive prompt to make yours win.
- **Narrow, don't shout.** If rank-1 drops for someone else, cut your trigger words — repeating a word does not add meaning to the model.

## Context Pointers

- **Front-load the trigger.** Put the condition first, in the words the agent will be looking at: "Use when a test fails and the cause is unknown", not a preamble.
- **One trigger per branch.** Each failure mode gets its own line or branch. Do not stack unrelated conditions into one compound trigger — it fires for the wrong problem and cannot be tuned.
- **Two loads.** Only the name and `description` sit in context until the agent activates the skill; the full `SKILL.md` loads on activation. Keep the description about *when*, and keep the body about *how*.
- **Point, don't repeat.** Reference adjacent skills by name and supporting files by path instead of copying their content.

## Repo Layout Quick Reference

| Path | Owns |
|---|---|
| `skills/<name>/SKILL.md` | The skill body — the only required file |
| `skills/<name>/references/` | Optional supporting docs loaded on demand |
| `skills/<name>/scripts/` | Optional runnable helpers invoked through an interpreter |
| `docs/skill-anatomy.md` | The format spec: sections, description rules, TDD, context pointers |
| `CONTRIBUTING.md` | PR checklist for new and changed skills |
| `commands/*.toml` | Canonical slash-command definitions (user-invoked wrappers) |
| `agents/*.md` | Personas — single role, single output format |
| `evals/cases/<skill>.json` | Trigger (positive/negative) and behavioral evals |
| `scripts/validate-skills.js`, `scripts/run-evals.js`, `scripts/validate-reference-links.js` | Repo-root gates |

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The skill is obviously good — no need to test it" | An untested skill is a draft. Run the baseline without it; if the no-guidance run fails, you have your target. |
| "More rules make it safer" | Every rule adds load on every activation. A rule that addresses no observed failure is a no-op or a constraint on models that would have got it right. |
| "I tested it by reading it" | Reading proves the prose exists, not that behavior changes. Evidence is a baseline run and a post-skill run. |
| "One run showed it works" | One run cannot separate skill effect from sampling noise. Five reps per arm, compared with a no-guidance control. |
| "The agent will obviously follow the step" | Agents talk themselves out of steps; that is why `Common Rationalizations` harvests the exact excuse from a run. |
| "I'll add that excuse when someone reports it" | Pressure-test now, with time, authority, and sunk-cost cases, or the loophole ships. |
| "The description is fine; it says everything the skill does" | The description is the routing surface — concrete triggers in the words users say. A process summary gets followed instead of loaded. |
| "I'll just make the trigger broad so it always fires" | A broad trigger steals prompts from the owning skill and breaks rank-1 for existing positives. One owner per phrase. |
| "If it passes the validators, it's done" | Validators check form and routing, not whether the skill changes behavior. Evidence still requires the baseline failure and pressure runs. |

## Red Flags

- Writing or rewriting a skill without a recorded baseline failure
- A rationalization row for an excuse no run has produced
- A description that restates the workflow steps, lists counts, or enumerates modes
- Two skills with the same trigger phrase and no owner named in the negative case
- A `Verification` section missing the canonical stop sentence, or not ending with it
- A checklist item with no evidence source
- `disable-model-invocation: true` in a published `skills/<name>/SKILL.md`
- Claiming the skill "works" from reading the diff or from a single run
- Editing another skill's eval case to make a new description pass

## Verification

Before declaring a skill authored or revised:

- [ ] The baseline failure was observed without the skill, with its form recorded (missed step, skipped verification, invented fact, wrong trigger, or loophole)
- [ ] The skill is minimal: every step, row, and flag maps to a recorded failure or pressure-test loophole
- [ ] `description` states what and concrete `Use when` triggers, with no process summary, data counts, or mode lists
- [ ] `name`, layout, and sections follow `docs/skill-anatomy.md`; `## See Also` closes the file after `## Verification`
- [ ] `## Verification` ends with the exact canonical stop sentence
- [ ] Pressure cases (time, authority, sunk cost) were run and any loophole surfaced has been closed
- [ ] Wording changes were micro-tested at >=5 reps against a no-guidance control, with raw counts recorded
- [ ] `node scripts/validate-skills.js` passes
- [ ] `node scripts/run-evals.js --min-rank1 95` passes with no existing positive displaced
- [ ] `node scripts/validate-reference-links.js` passes
- [ ] The skill's published surface stays consistent with the tree: skill count, trigger words, and file references in README/manifest match the actual directory
- [ ] No-op lines were checked and removed; validators re-run after any cut

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `using-agent-skills` — routing and the decision tree a new skill must join
- `documentation-and-adrs` — product docs, ADRs, and READMEs that are not skills
- `context-engineering` — rules files, context packing, and progressive disclosure
- `verification-before-completion` — evidence requirements for any completion claim
- `doubt-driven-development` — adversarial pressure on a plan before it stands

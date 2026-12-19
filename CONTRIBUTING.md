# Contributing to Agent Skills

Thanks for your interest in contributing! This project is a collection of production-grade engineering skills for AI coding agents.

New here? [docs/developer-onboarding.md](docs/developer-onboarding.md) is a guided tour of how the repo fits together (the five layers, the verification loop, and the contribution paths) and tells you when to read this document, [skill-anatomy.md](docs/skill-anatomy.md), and [evals/README.md](evals/README.md). This file is the authoritative rulebook; the onboarding guide is the map.

## Adding a New Skill

### Before proposing a new skill

This pack already covers most of the development lifecycle, and many proposals overlap with an existing skill or another open PR. Before opening one, do these checks so reviewers aren't triaging duplicates:

1. **Search the catalog.** Browse [the skill list in the README](README.md) and skim `skills/` for an existing skill that covers your idea, whole or in part.
2. **Check open PRs.** Run `gh pr list --state open` (or browse the PRs tab) and look for proposals on the same topic. Clusters of near-duplicate skills already exist; don't add to them.
3. **Check rejected proposals.** Search the [skill-change rejection ledger](evals/skill-impact.md) for earlier proposals that overlap with your idea and review their eval evidence before repeating the work.
4. **Read the anatomy.** Confirm your idea fits the format in [docs/skill-anatomy.md](docs/skill-anatomy.md), an actionable workflow with verification, not vague advice.
5. **Justify the gap in your PR description.** State explicitly why this isn't covered by an existing skill, open PR, or previously rejected proposal. If it overlaps, propose extending the existing skill instead of adding a new one.
6. **Strip model-specific workarounds.** If a step can't be justified without naming a model, a model version, or one agent's private tool name, it doesn't belong in a skill — describe the capability instead (see [Write the Procedure, Not the Workaround](docs/skill-anatomy.md#write-the-procedure-not-the-workaround)).

If your idea is a refinement of an existing skill, prefer a focused edit to that skill over a new directory.

### Creating the skill

1. Create a directory under `skills/` with a kebab-case name
2. Add a `SKILL.md` following the format in [docs/skill-anatomy.md](docs/skill-anatomy.md)
3. Include YAML frontmatter with `name` and `description` fields, and no vendor or runtime keys at the top level (those go under `metadata` or in a per-agent adapter file; see [docs/advanced-per-agent-configuration.md](docs/advanced-per-agent-configuration.md))
4. Ensure the `description` starts with what the skill does (third person), then includes one or more `Use when` trigger conditions

### Skill-Authoring TDD

A skill is a behavior change, so author it the way you would author a fix: prove the failure first, then make the smallest change that removes it (adapted from Superpowers' `writing-skills`).

1. **Baseline fails without the skill.** Run a realistic request or scenario through an agent with no skill loaded and record the actual failure — the skipped step, the invented fact, the wrong trigger, the rationalization. If nothing fails, you do not yet have a skill.
2. **Write the minimal skill.** Add only the instructions that fix that failure; keep the description concrete and narrow so it fires on the task and stays quiet elsewhere.
3. **Match the form to the failure.** An observed excuse earns a `Common Rationalizations` row; an observed anti-pattern earns a `Red Flag`; a missing proof earns a `Verification` item. Do not add generic rules the baseline never broke.
4. **Pressure-test.** For discipline skills, add pressure cases (time, authority, sunk cost) to the eval file. For wording changes to a skill, run a micro-test of at least 5 repetitions against a no-guidance control and keep only wording that changes behavior.
5. **Close loopholes and delete no-ops.** Every new rationalization the pressure test surfaces gets closed; every line that does not change behavior is removed.
6. **Run the gates.** `node scripts/validate-skills.js`, `node scripts/validate-reference-links.js`, `node scripts/validate-catalog.js`, and `node scripts/run-evals.js --min-rank1 95`. A description that displaces another skill's positive trigger or fails its own is fixed in the description, not by weakening the eval.

### Routing surfaces

`skills/using-agent-skills/SKILL.md` is the router. When you add, rename, or extend a skill, update its Quick Reference row, its branch in the decision tree, and the Trigger Terms cluster in the same change — `scripts/validate-catalog.js` requires every skill name to appear there and in `README.md` and `CLAUDE.md`. Run `node scripts/sync-commands.js` (or the build) when you add a command so `.claude/commands/` and `.gemini/commands/` stay generated from `commands/*.toml`.

Every `## Verification` section ends with the closing stop condition: “If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.” `scripts/validate-skills.js` rejects a skill without it.

### Skill Quality Bar

Skills should be:

- **Specific** — Actionable steps, not vague advice
- **Verifiable** — Clear exit criteria with evidence requirements
- **Battle-tested** — Based on real engineering workflows, not theoretical ideals
- **Minimal** — Only the content needed to guide the agent correctly

### Structure

Every new skill must have:

- `SKILL.md` in the skill directory
- YAML frontmatter with valid `name` and `description`
- An eval case file at `evals/cases/<skill-name>.json` — at least 3 positive triggers, 2 negative triggers (with `owner` where possible), and 1 behavioral eval. Execution evals must be backed by real files under `evals/fixtures/`; conversation-shaped skills may use a reviewer-gated `kind: "dialogue"` eval instead (see [evals/README.md](evals/README.md)). CI enforces these requirements.

New skills should generally follow the standard anatomy:

- **Overview** — What this skill does and why it matters
- **When to Use** — Triggering conditions
- **Process** — Step-by-step workflow
- **Common Rationalizations** — Excuses agents use to skip steps, with rebuttals
- **Red Flags** — Warning signs that the skill is being applied incorrectly
- **Verification** — How to confirm the skill was applied correctly

The frontmatter fields above are required. The section anatomy is a recommended pattern: equivalent headings such as `How It Works`, `Workflow`, or `Core Process` are fine when they preserve the same intent and keep the skill easy to follow.

### What Not to Do

- Don't duplicate content between skills — reference other skills instead
- Don't add skills that are vague advice instead of actionable processes
- Don't create supporting files unless content exceeds 100 lines
- Don't create an empty `scripts/` directory just to match another skill — add `scripts/` only when the skill includes runnable helpers
- Don't put reference material inside skill directories — use `references/` instead

## Modifying Existing Skills

Before proposing a change, search the [skill-change rejection ledger](evals/skill-impact.md) for previous attempts affecting the same skill and review their eval evidence.

- Keep changes focused and minimal
- Preserve the existing structure and tone
- Test that YAML frontmatter remains valid after edits

If a skill or description change is rejected based on eval results, add one row to the ledger with the date, affected skill, concise attempted change, before-to-after rank-1 score, and rejected PR link and outcome. Land that ledger-only update separately on the default branch; do not leave it only on the rejected proposal branch, where closing or force-pushing the proposal could discard the record.

## Adding a Host Guide

The README install section lists only hosts a maintainer has installed and run the current release on. Every other host gets one line in [docs/other-hosts.md](docs/other-hosts.md): the host name and its install command. No dedicated setup page, vendor links, logos, emoji, or screenshots.

- If you work for the company behind the host, say so in the PR.
- A host moves into the README once a maintainer has run it and is willing to keep its entry current.
- Host guides are reviewed in the order they were opened.

## Repo-scoped files

`AGENTS.md` and `CLAUDE.md` at the repo root configure agents working on the [`manhquoc2013/agent-skills`](https://github.com/manhquoc2013/agent-skills) repository itself. When writing setup guides or docs, do not instruct users to copy these files into their own projects or into a global agent configuration; the reusable assets are the skills in `skills/`.

Installed plugins and extensions load [`plugin-context.md`](plugin-context.md) from the repo root as their runtime contract and route through [`skills/using-agent-skills/SKILL.md`](skills/using-agent-skills/SKILL.md). `AGENTS.md` and `CLAUDE.md` are the contributor guides for this repository; `plugin-context.md` is the file to keep aligned with runtime-facing guidance.

## Translations

We don't accept translations of the documentation (README, `docs/`) or of skills and their content. Translated copies drift out of sync as skills and docs evolve, and we have no way to maintain them long-term without leaning on agent translations plus community corrections, which adds maintenance cost for limited value. Keep all skills, docs, and contributions in English.

Documented exception: `INDEX.md` and `KNOWLEDGE_BASE.md` are maintained in Vietnamese as knowledge-base index and module notes for the gitignored `knowledges/` study library. Every other doc, skill, and contribution stays in English.

## Testing Hooks

The Claude Code plugin registers a `SessionStart` hook through `hooks/hooks.json` that runs `hooks/session-start.js` and injects the `using-agent-skills` router; Cursor's `.cursor/hooks.json` sessionStart hook runs the same Node script. `hooks/session-start.sh` is the shell/`jq` variant for hosts without native skill routing. A regression test at `hooks/session-start-test.sh` validates the shell script's JSON payload — both when `jq` is available and when it isn't.

Run it before opening any PR that touches:

- `hooks/session-start.sh`
- `hooks/session-start.js`
- `hooks/hooks.json`
- `.cursor/hooks.json`
- `skills/using-agent-skills/SKILL.md` (the meta-skill content embedded by the hook)

```bash
bash hooks/session-start-test.sh
```

Expected output: `session-start JSON payload OK`. The script exits non-zero on any assertion failure.

### Reproducing the no-jq fallback

The hook still emits the same `hookSpecificOutput` envelope when `jq` isn't on `PATH`, with `additionalContext` explaining that `jq` is required. To exercise that branch locally, strip `jq`'s directory from `PATH` for the test invocation:

```bash
JQ_DIR=$(dirname "$(command -v jq)")
PATH=$(echo "$PATH" | tr ':' '\n' | grep -v "^${JQ_DIR}$" | tr '\n' ':' | sed 's/:$//') \
  bash hooks/session-start-test.sh
```

This works cleanly when `jq` lives in its own directory (e.g. `/opt/homebrew/bin` from Homebrew, `/usr/local/bin` from a manual install). If your `jq` shares a system bin with other tools the test depends on (such as `mktemp` in `/usr/bin`), the simpler approach is to install `jq` via a separate package manager so it has its own bin directory, then re-run.

The hook's `command -v jq` check fails under the stripped `PATH`, the jq-missing fallback runs, and the test asserts the `jq is required` guidance in `additionalContext` instead of the meta-skill body.

## Reporting Issues

Open an issue if you find:

- A skill that gives incorrect or outdated guidance
- Missing coverage for a common engineering workflow
- Inconsistencies between skills

If a skill's guidance was wrong, outdated, or did not apply in your project
(for example, it assumed `npm test` in a Maven or Gradle repo), use the
[Skill gap](https://github.com/addyosmani/agent-skills/issues/new?template=skill-gap.yml)
issue form. It asks for the affected skill, the relevant excerpt, your project
context, and what you did instead — enough for maintainers to triage without a
freeform write-up.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

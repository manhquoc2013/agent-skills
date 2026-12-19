# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, Cursor, Copilot, Antigravity, etc.) when working with code in this repository.

> **Scope:** This file configures agents working on the [`manhquoc2013/agent-skills`](https://github.com/manhquoc2013/agent-skills) repository itself. It is not meant to be copied into other projects or into a global agent configuration; the reusable assets are the skills in `skills/`, not this file.

This is the contributor guide for the repository. Installed plugins and extensions load [`plugin-context.md`](plugin-context.md) as their runtime contract instead; routing starts at [`skills/using-agent-skills/SKILL.md`](skills/using-agent-skills/SKILL.md).

## Repository Overview

A collection of skills for Claude.ai and Claude Code for senior software engineers. Skills are packaged instructions and scripts that extend Claude and your coding agents capabilities.

Third-party study material lives in `knowledges/` (not tracked by git). Restore or update it with `powershell -File scripts/fetch-knowledges.ps1`. Read `INDEX.md` for the map. Do not copy code from `knowledges/` into `skills/`.

## OpenCode Integration

OpenCode uses a **skill-driven execution model** powered by the `skill` tool and this repository's `/skills` directory.

OpenCode does not natively read `.claude/commands` or `commands/*.toml` as slash commands. The repo installer writes short `/s-*` alias skills for OpenCode (see [README.md](README.md)); in a skill-only install, OpenCode follows the same lifecycle through `skills/using-agent-skills/SKILL.md`.

### Core Rules

- If a task matches a skill, you MUST invoke it
- Skills are located in `skills/<skill-name>/SKILL.md`
- Never implement directly if a skill applies
- Always follow the skill instructions exactly (do not partially apply them)

### Intent → Skill Mapping

[`skills/using-agent-skills/SKILL.md`](skills/using-agent-skills/SKILL.md) is the mandatory router. Open it for every request and follow its intent → skill decision tree; do not rely on a partial list maintained here.

### Lifecycle Mapping (Implicit Commands)

The seven-phase lifecycle the router implements:

- DEFINE → `spec-driven-development` (+ `codebase-onboarding` to understand existing code first) (`/s-spec`, `/s-guard`)
- PLAN → `planning-and-task-breakdown` (`/s-plan`)
- BUILD → `incremental-implementation` + `test-driven-development` (+ `dependency-upgrades` for third-party bumps, `animation-with-gsap` for UI motion) (`/s-build`, `/s-test`)
- VERIFY → `debugging-and-error-recovery` (`/s-debug`)
- DEBT → `technical-debt-and-shortcuts` (`/s-debt`)
- REVIEW → `code-review-and-quality` (+ `accessibility-engineering` for WCAG/a11y audits) (`/s-review`, `/s-simplify`, `/s-security`)
- SHIP → `shipping-and-launch` (+ `incident-response` for live outages and postmortems) (`/s-ship`, `/s-perf`, `/s-commit`, `/s-doc`)
- META → `skill-authoring` when authoring or editing skills, commands, personas, or rules docs

### Execution Model

For every request:

1. Open `skills/using-agent-skills/SKILL.md` and determine which skill(s) apply (even 1% chance)
2. Invoke the appropriate skill using the `skill` tool
3. Follow the skill workflow strictly
4. Only proceed to implementation after required steps (spec, plan, etc.) are complete

### Anti-Rationalization

The following thoughts are incorrect and must be ignored:

- "This is too small for a skill"
- "I can just quickly implement this"
- "I’ll gather context first"

Correct behavior:

- Always check for and use skills first

This ensures OpenCode behaves similarly to Claude Code with full workflow enforcement.

## Orchestration: Personas, Skills, and Commands

This repo has three composable layers. They have different jobs and should not be confused:

- **Skills** (`skills/<name>/SKILL.md`) — workflows with steps and exit criteria. The *how*. Mandatory hops when an intent matches.
- **Personas** (`agents/<role>.md`) — roles with a perspective and an output format. The *who*.
- **Slash commands** (`.claude/commands/*.md`, generated from the canonical `commands/*.toml`) — user-facing entry points. The *when*. The orchestration layer.

Composition rule: **the user (or a slash command) is the orchestrator. Personas do not invoke other personas.** A persona may invoke skills.

The only multi-persona orchestration pattern this repo endorses is **parallel fan-out with a merge step** — used by `/s-ship` to run `code-reviewer`, `security-auditor`, and `test-engineer` concurrently and synthesize their reports. Do not build a "router" persona that decides which other persona to call; that's the job of slash commands and the `using-agent-skills` router.

See [docs/agents.md](docs/agents.md) for the decision matrix and [references/orchestration-patterns.md](references/orchestration-patterns.md) for the full pattern catalog.

**Claude Code interop:** the personas in `agents/` work as Claude Code subagents (auto-discovered from this plugin's `agents/` directory) and as Agent Teams teammates (referenced by name when spawning). Two platform constraints align with our rules: subagents cannot spawn other subagents, and teams cannot nest. Plugin agents silently ignore the `hooks`, `mcpServers`, and `permissionMode` frontmatter fields.

## Creating a New Skill

> **Before you start:** run the pre-flight checks in [CONTRIBUTING.md](CONTRIBUTING.md#before-proposing-a-new-skill), search the catalog, check open PRs (`gh pr list --state open`), confirm the idea fits [docs/skill-anatomy.md](docs/skill-anatomy.md), and justify the gap in your PR description. Most new-skill ideas overlap an existing skill or an open PR; prefer extending an existing skill over adding a near-duplicate. CONTRIBUTING.md is the single source of truth for this workflow.

Skills in this repo are markdown-first: each lives at `skills/<kebab-case-name>/SKILL.md` with YAML frontmatter (`name`, `description`) and follows the section anatomy (Overview, When to Use, Process, Common Rationalizations, Red Flags, Verification). Add a `scripts/` directory only when the skill ships runnable helpers; most skills are markdown only, and there are no per-skill zip packages.

For the full format, naming conventions, frontmatter rules, supporting-file thresholds, and writing principles, see [docs/skill-anatomy.md](docs/skill-anatomy.md), the single source of truth for skill structure. Do not restate that guidance here, link to it.

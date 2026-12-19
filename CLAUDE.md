# agent-skills

This is the agent-skills project — a collection of production-grade engineering skills for AI coding agents.

> **Scope:** This file configures agents working on the [`manhquoc2013/agent-skills`](https://github.com/manhquoc2013/agent-skills) repository itself, not other projects. Don't copy it into another project or a global agent configuration; the reusable assets are the skills in `skills/`.

`skills/using-agent-skills/SKILL.md` is the canonical router. `plugin-context.md` is the runtime contract that installed plugins/extensions load instead of `AGENTS.md`; `AGENTS.md` and this file remain the contributor guides for the repository itself.

## Project Structure

```
skills/       → Core skills (SKILL.md per directory)
agents/       → Reusable agent personas (code-reviewer, test-engineer, security-auditor, web-performance-auditor, accessibility-auditor)
hooks/        → Session lifecycle hooks (hooks/hooks.json registers SessionStart → hooks/session-start.js, which injects using-agent-skills)
commands/     → Canonical TOML slash-command sources (15 commands)
.claude/commands/ → Generated Claude slash commands (/s-agent, /s-spec, /s-plan, /s-guard, /s-build, /s-test, /s-debug, /s-debt, /s-review, /s-simplify, /s-ship, /s-perf, /s-commit, /s-doc, /s-security) generated from commands/*.toml by scripts/sync-commands.js
.gemini/commands/ → Generated Gemini CLI TOML commands (same 15, generated from commands/*.toml by scripts/sync-commands.js)
.cursor/      → Generated Cursor rules (.cursor/rules/agent-skills.mdc) and sessionStart hook (.cursor/hooks.json)
plugin-context.md → Runtime contract loaded by installed plugins/extensions
references/   → Supplementary checklists and shared contracts (testing, performance, security, accessibility, observability, definition-of-done, orchestration-patterns)
evals/        → Skill eval cases + framework (see evals/README.md)
docs/         → Setup guides for different tools
knowledges/   → Third-party reference library (not tracked by git; restore with scripts/fetch-knowledges.ps1)
INDEX.md      → Knowledge index for this repo and knowledges/
KNOWLEDGE_BASE.md → Module notes for the reference library
```

## Skills by Phase

**Meta:** using-agent-skills, autonomous-agent-workflow, skill-authoring
**Define:** interview-me, idea-refine, document-clarification, spec-driven-development, constraint-driven-development, codebase-onboarding
**Plan:** planning-and-task-breakdown
**Build:** incremental-implementation, test-driven-development, context-engineering, source-driven-development, doubt-driven-development, frontend-ui-engineering, animation-with-gsap, api-and-interface-design, dispatching-parallel-agents, dependency-upgrades
**Verify:** browser-testing-with-devtools, debugging-and-error-recovery, verification-before-completion
**Review:** code-review-and-quality, code-simplification, security-and-hardening, accessibility-engineering, performance-optimization, receiving-code-review, technical-debt-and-shortcuts
**Ship:** git-workflow-and-versioning, ci-cd-and-automation, deprecation-and-migration, documentation-and-adrs, observability-and-instrumentation, shipping-and-launch, incident-response

## Conventions

- Every skill lives in `skills/<name>/SKILL.md`
- YAML frontmatter with `name` and `description` fields
- Description starts with what the skill does (third person), followed by trigger conditions ("Use when...")
- Every skill has: Overview, When to Use, Process, Common Rationalizations, Red Flags, Verification
- Shared references are in the root `references/` directory; the emerging convention for self-contained, distributable skills keeps a skill's own references inside `skills/<name>/references/`
- Supporting files only created when content exceeds 100 lines

## Contributing

Before adding a new skill or significantly reworking an existing one, run the pre-flight checks in [CONTRIBUTING.md](CONTRIBUTING.md#before-proposing-a-new-skill): search the catalog, check open PRs, confirm the idea fits [docs/skill-anatomy.md](docs/skill-anatomy.md), and justify the gap. Prefer extending an existing skill over adding a near-duplicate. CONTRIBUTING.md is the single source of truth for this workflow; do not restate its checklist here or elsewhere, link to it.

## Commands

- `npm run build` — `scripts/build-agent-dist.js` regenerates package.json and the host descriptors, and `scripts/sync-commands.js` regenerates `.claude/commands/*.md` and `.gemini/commands/*.toml` from `commands/*.toml`; CI fails on drift.
- `npm test` — `test:gates` (validators + exact-file unit tests + eval floor), then `test:hooks`.
- Exact-file test command: `node --test scripts/lib/skill-lint-test.js scripts/validate-versions-test.js scripts/run-evals-test.js scripts/validate-reference-links-test.js scripts/validate-commands-test.js scripts/validate-artifact-paths-test.js scripts/floor-guard-reference-test.js scripts/validate-catalog-test.js`
- Validators: `node scripts/validate-skills.js` (frontmatter), `node scripts/validate-reference-links.js` (reference links), `node scripts/validate-versions.js` (manifest versions), `node scripts/validate-commands.js` (command parity), `node scripts/validate-artifact-paths.js` (artifact paths), `node scripts/validate-catalog.js` (README catalog + counts), `node scripts/validate-doc-links.js` (relative Markdown links).
- Evals: `node scripts/run-evals.js` — trigger/routing evals for every skill (CI); `--behavioral <skill>` for graded runs

## Pull Requests

PRs target this repository's default branch (`manhquoc2013/agent-skills`). The upstream project (`addyosmani/agent-skills`) is kept for history and upstream issue references only; do not open PRs there unless you intend to contribute upstream.

- Before opening a PR, search this repository's open PRs and issues for work that touches the same files or rules (and check the upstream project when the change mirrors an upstream skill). If any overlaps, coordinate (build on it, align your rules with it, or rebase after it merges) instead of opening a conflicting PR.
- Prefer small, focused PRs over large refactors of widely shared files (for example, files under `scripts/`), which are more likely to collide with in-flight work.

## Boundaries

- Always: Run the CONTRIBUTING.md pre-flight checks before creating a new skill directory
- Always: Follow the skill-anatomy.md format for new skills
- Always: Check this repository's open PRs and issues for overlap before opening a new PR
- Never: Add skills that are vague advice instead of actionable processes
- Never: Duplicate content between skills — reference other skills instead

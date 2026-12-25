# KNOWLEDGE_BASE — agent-skills

> A reading companion for the reference library, broken down into modules for reading/chunking.
> Module code convention: `KB-001` = the agent-skills project; `KB-101..KB-131` = reference projects in `knowledges/`.
> Every module is synthesized only from sources that were read; anything unclear lives in Gaps (INDEX.md §4), with no added inference.
> `knowledges/` is not in git. Fetch it with: `powershell -File scripts/fetch-knowledges.ps1`.

---

## PART A — THE AGENT-SKILLS PROJECT

### [KB-001] Skill catalog overview
- **Reference sources:** `README.md`, `AGENTS.md`, `CLAUDE.md`
- **Tags:** `#agent-skills #lifecycle #skills #references`
- **Core purpose:** Package senior-level engineering workflows as `SKILL.md` so agents follow them consistently across the Define → Plan → Build → Verify → Review → Ship phases.
- **Key technical components:**
  - *Core Logic / Rules:* each skill is a procedure with steps and exit criteria, not reference prose. Shared checklists live in `references/`. Third-party libraries live in `knowledges/` and must not be copied into skills — the only explicitly documented exception is the MIT data of UI UX Pro Max vendored in `skills/frontend-ui-engineering/` with license attribution.
  - *Outputs / Side-effects:* skills, personas, slash commands, eval cases.
- **Notes & Risks:** `references/` (pack-internal) differs from `knowledges/` (external library, not git-tracked).

---

## PART B — THE `knowledges/` REFERENCE LIBRARY (KB-101..KB-131)

> Each module = one vendored open-source project. Sources read: original README + (`AGENTS.md` / `CLAUDE.md` when present) + LICENSE.
> The "Relation to agent-skills" item only states relationships visible from the sources read.

### Adoption status (summary)

Detailed licenses and unique mechanisms: see `INDEX.md` §3. Compared during the 2026-12-19 review. KB-113–KB-131 were added 2026-12-25 as README + LICENSE surveys; none of those 19 were copied into `skills/`.

| Repo | Adopted? | Target files in host | Freshness |
|---|---|---|---|
| `ponytail` | Partial | `skills/code-simplification/`, `skills/technical-debt-and-shortcuts/` | Stable (local clone) |
| `ui-ux-pro-max-skill` | Yes (vendored MIT, attribution kept) | `skills/frontend-ui-engineering/data/`, `scripts/`, `scripts/search.py`, `scripts/ui-search.*` | Aligned: host `catalog-summary.json` = upstream (`verifiedAt 2026-11-26`) — 89 styles (80 searchable), 194 profiles, 141 UX guidelines, 23 stacks, 20 motion presets |
| `superpowers` | Partial | many skills in `skills/`, `references/orchestration-patterns.md`, `docs/skill-anatomy.md` | Stable (local clone) |
| `skills` | Partial | `skills/interview-me/`, `skills/document-clarification/`, `skills/context-engineering/` | Stable (local clone) |
| `loop-engineering` | Partial | `skills/autonomous-agent-workflow/`, `references/orchestration-patterns.md`, `references/state-and-context.md`, `plugin-context.md` | Stable (local clone) |
| `gsd-core` | Partial | `references/state-and-context.md`, `skills/planning-and-task-breakdown/`, `skills/context-engineering/` | Stable (local clone) |
| `claude-code-best-practice` | Partial | `docs/agents.md`, `agents/`, `references/orchestration-patterns.md`, `hooks/` | Stable (local clone) |
| `caveman` | No (reference) | — | Stable (local clone) |
| `playwright-cli` | Partial (fallback) | `skills/browser-testing-with-devtools/` | Stable (local clone) |
| `taste-skill` | No (reference) | — | Stable (local clone) |
| `gsap-skills` | No (reference) | — | Stable (local clone) |
| `agent-skills` | No (comparison) | `skills/`, `agents/`, `references/` of the fork | Snapshot clone `702dac3` |
| `TokenEconomizer` | No (reference) | — | Stable (local clone `7cdeb26`) |
| `andrej-karpathy-skills` | No (reference) | — | Stable (local clone `2c60614`) |
| `BA-Kit` | No (reference; CC BY-NC 4.0) | — | Stable (local clone `8c17ff3`) |
| `Anthropic-Cybersecurity-Skills` | No (reference) | — | Stable (local clone `87435c9`) |
| `system_prompts_leaks` | No (reference) | — | Stable (local clone `b0a3126`) |
| `unslop` | No (reference) | — | Stable (local clone `7b01aa9`) |
| `gemini-skills` | No (reference) | — | Stable (local clone `f4f25e3`) |
| `apple-design-skill` | No (reference) | — | Stable (local clone `1a49b22`) |
| `humanizer` | No (reference) | — | Stable (local clone `772ddef`) |
| `modern-web-guidance` | No (reference) | — | Stable (local clone `f86bda7`) |
| `awesome-design-md` | No (reference) | — | Stable (local clone `990a5dc`) |
| `founder-skill` | No (reference) | — | Stable (local clone `fd9385b`) |
| `anthropic-skills` | No (reference) | — | Stable (local clone `719bc4d`) |
| `impeccable` | No (reference) | — | Stable (local clone `dfc1d23`) |
| `design-skills` | No (reference) | — | Stable (local clone `20401e5`) |
| `scientific-agent-skills` | No (reference; study copy) | — | Stable (local clone `e4e38c1`) |
| `100x-engineer-skill` | No (reference) | — | Stable (local clone `48e3769`) |
| `open-code-review` | No (reference) | — | Stable (local clone `c11be7a`) |
| `spec-kit` | No (reference) | — | Stable (local clone `571736d`) |

---

### [KB-101] Ponytail — Lazy senior dev in coding agents
- **Reference sources:** `knowledges/ponytail/README.md`, `knowledges/ponytail/AGENTS.md`, `knowledges/ponytail/LICENSE`
- **Tags:** `#ponytail #yagni #minimal-diff #review #audit`
- **Core purpose:** Bring "lazy senior dev" thinking into the agent: write only what the task needs, reuse existing foundations/code, and do not cut validation, error handling, security, or accessibility.
- **How it works:** before writing, list affected callers/tests/fixtures → choose the smallest rung that still suffices (no need to exist → already in the repo → stdlib → dependency → one line → minimal code) → review/audit ranks findings.
- **Key technical components:**
  - *Core Logic / Rules:* The README reports the Ponytail 5 benchmark (`-53%` code, `-45%` tokens, `98%` of risky logic tested); `/ponytail-review` reads whole files beyond the diff; `/ponytail-audit` ranks what to fix first. `AGENTS.md` requires shortcuts in the form `shortcut: <limit>, <upgrade trigger>`.
  - *Outputs / Side-effects:* smaller diffs; 4-part review findings (what / problem / fix / if skipped).
  - *Code-level (2026-12-19 survey):* 7 skills + 7 `commands/*.toml`; hooks `hooks/ponytail-activate.js`, `hooks/ponytail-mode-tracker.js`, `hooks/ponytail-subagent.js`, `hooks/ponytail-runtime.js`, gain ledger `hooks/band/ledger.js`; per-host plugin manifests follow the same multi-host pattern as this repo. `ponytail-gain` shows measured savings from the benchmark, `ponytail-audit` audits a whole repo (bugs, security, load risks, untested/slow code, what to delete), `ponytail-review` reviews a change's logic, safety, load, tests and diff. Host already ports the rung ladder, shortcut marker, `scan-debt`, and the mode hook; the gain ledger and bounded review rounds were adopted 2026-12-25 (`technical-debt-and-shortcuts`, `code-review-and-quality`), while `ponytail-audit` is not adopted.
- **Notes & Risks:** MIT (DietrichGebert, 2026). This repo inspired `code-simplification` and the shortcut rule; the Ponytail skill was not copied verbatim.

### [KB-102] UI UX Pro Max — Design intelligence for agents
- **Reference sources:** `knowledges/ui-ux-pro-max-skill/README.md`, `knowledges/ui-ux-pro-max-skill/CLAUDE.md`, `knowledges/ui-ux-pro-max-skill/LICENSE`
- **Tags:** `#ui #ux #design-system #bm25 #search`
- **Core purpose:** Skill/tool providing design intelligence: find styles, palettes, fonts, charts, UX guidelines; the upstream version generates a design system from project requirements.
- **How it works:** `python3 src/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>` (domains: product, style, typography, color, landing, chart, ux, icons, …) → (optional) `--design-system` to generate pattern/style/color/typography.
- **Key technical components:**
  - *Core Logic / Rules:* Upstream `catalog-summary.json` (`verifiedAt 2026-11-26`): 89 UI styles (80 searchable, 51 active, 29 supplemental, 9 deprecated), 194 products/palettes/reasoningProfiles, 141 UX guidelines, 23 stack guides (1346 guidelines), 20 motion presets, 74 font pairings, 1934 Google fonts, 25 chart types. The vendored host copy `skills/frontend-ui-engineering/data/catalog-summary.json` is the **same** `verifiedAt 2026-11-26` data (CSV row counts and stack file sizes match upstream): no drift. `CLAUDE.md` describes BM25 + regex, source of truth `src/ui-ux-pro-max/`, no symlinks because of git-on-Windows. Pre-delivery checklist: no emoji as icons, text contrast 4.5:1, visible focus, `prefers-reduced-motion`.
  - *Outputs / Side-effects:* design recommendations; text design system with pattern/style/color/typography.
- **Notes & Risks:** MIT (Next Level Builder, 2024). Directly related to this repo's `frontend-ui-engineering` (local search + UI checklist). Do not copy datasets from `knowledges/` into agent-skills' git; the only explicitly documented exception is the MIT copy of UI UX Pro Max vendored in `skills/frontend-ui-engineering/data/` + `scripts/` (`data/data-provenance.json`, `data/google-font-licenses.json`), and license attribution must be kept when updating.

### [KB-103] Superpowers — Methodology skills for coding agents
- **Reference sources:** `knowledges/superpowers/README.md`, `knowledges/superpowers/AGENTS.md`, `knowledges/superpowers/LICENSE`
- **Tags:** `#superpowers #tdd #brainstorming #plans #subagent`
- **Core purpose:** A full methodology for coding agents: clarify what needs to be done, write the spec in chunks, make a plan, TDD red/green, then subagent-driven development.
- **How it works:** automatic skill activation → brainstorming/spec → implementation plan → TDD + YAGNI + DRY → execute per plan, with review.
- **Key technical components:**
  - *Core Logic / Rules:* README lists skills by group: Testing (`test-driven-development`), Debugging (`systematic-debugging`, `verification-before-completion`), Collaboration (`brainstorming`, `writing-plans`, `dispatching-parallel-agents`, `requesting-code-review`, `receiving-code-review`, …), Meta (`writing-skills`, `using-superpowers`). Philosophy: TDD, systematic over ad-hoc, complexity reduction, evidence over claims.
  - *Outputs / Side-effects:* spec, plan, tests, review.
- **Notes & Risks:** MIT (Jesse Vincent, 2025). This repo's `docs/comparison.md` compares Superpowers with agent-skills. Superpowers' `AGENTS.md` is *their* contribution rules and does not apply when editing agent-skills.

### [KB-104] Skills For Real Engineers — Matt Pocock
- **Reference sources:** `knowledges/skills/README.md`, `knowledges/skills/AGENTS.md`, `knowledges/skills/package.json`, `knowledges/skills/LICENSE`
- **Tags:** `#skills #grill #glossary #engineering #productivity`
- **Core purpose:** A set of small, easy-to-modify, composable skills for engineers — contrasted with "owns the whole process" systems like GSD.
- **How it works:** install the plugin or `npx skills` → run `/setup-matt-pocock-skills` once per repo → use engineering/productivity skills.
- **Key technical components:**
  - *Core Logic / Rules:* failure mode #1 is misaligned requirements → `/grill-me` or `/grill-with-docs`; failure mode #2 is the agent being too verbose → shared language / glossary. `AGENTS.md` splits into buckets `engineering/`, `productivity/`, `misc/`, `in-progress/`, `deprecated/`. Upstream: `https://github.com/mattpocock/skills`.
  - *Outputs / Side-effects:* installed skills; glossary/ADR when using grill-with-docs.
- **Notes & Risks:** MIT (Matt Pocock, 2026). `docs/comparison.md` also compares this set. The local path is `knowledges/skills/` — do not confuse it with agent-skills' `skills/`.

### [KB-105] Loop Engineering — Patterns for operating agents around a codebase
- **Reference sources:** `knowledges/loop-engineering/README.md`, `knowledges/loop-engineering/AGENTS.md`, `knowledges/loop-engineering/LICENSE`
- **Tags:** `#loop #triage #gate #audit #worktree`
- **Core purpose:** "Stop prompting. Design the loop. Get a score." — a pattern library so agents detect work, get assigned work, verify it, and persist state.
- **How it works:** `npx @cobusgreyling/loop init . --pattern daily-triage --tool claude` → `loop doctor` → first week report-only (L1) → only move to L2/L3 once the verifier is stable.
- **Key technical components:**
  - *Core Logic / Rules:* patterns include Daily Triage, Thin loop, PR Babysitter, CI Sweeper, Dependency Sweeper, Changelog Drafter, Post-Merge Cleanup, Issue Triage. The README warns about token cost and failures when running unattended. `AGENTS.md`: isolate unsupervised changes with git worktrees; new patterns must be registered in `patterns/registry.yaml`.
  - *Outputs / Side-effects:* `STATE.md`, Loop Ready score, PRs.
  - *Code-level (2026-12-19 survey):* 17 packages under `tools/` (`goal-audit`, `goal-init`, `loop`, `loop-action`, `loop-audit`, `loop-context`, `loop-cost`, `loop-drill`, `loop-gate`, `loop-init`, `loop-metrics`, `loop-sandbox`, `loop-swarm`, `loop-sync`, `loop-worktree`, `mcp-server`, `readiness-core`); the `loop` tool CLI (`tools/loop/dist/cli.js doctor|status`, built from `tools/loop`); `loop-audit --suggest`; `patterns/registry.yaml` + `registry.schema.json` validated in CI, 8 pattern files; 7 core skills plus 18 `starters/` entries; `gate.yaml`, `loop-budget.md`, `loop-constraints.md`, `stories/`. Host ports only the concepts (L1→L3 ladder, Ruling ledger, attempt ledger) — none of the tooling.
- **Notes & Risks:** MIT (Cobus Greyling and contributors, 2026). Close to agent-skills' autonomous/loop workflow; the loop CLI is not added to the pack runtime. Highest un-mined code value for P4.3 (`loop-audit`/readiness-core, gate/cost/budget, pattern registry).

### [KB-106] GSD Core — Spec-driven + context engineering
- **Reference sources:** `knowledges/gsd-core/README.md`, `knowledges/gsd-core/LICENSE`
- **Tags:** `#gsd #spec-driven #context-engineering #phase-loop`
- **Core purpose:** A meta-prompting / context engineering / spec-driven system for multiple runtimes; fights context rot with clean-context subagents.
- **How it works:** each milestone repeats 5 steps: Discuss → Plan → Execute (parallel waves, each executor with clean context) → Verify → Ship.
- **Key technical components:**
  - *Inputs / Triggers:* `npx @opengsd/gsd-core@latest`; `/gsd-new-project` or `/gsd-onboard`.
  - *Core Logic / Rules:* README: heavy research/planning/execution runs inside subagents; artifacts `STATE.md` and `CONTEXT.md` persist across sessions; the verify step re-walks what was done before declaring completion. Install via the installer; do not hand-copy `agents/` or `commands/`.
  - *Outputs / Side-effects:* shipped phases, PRs, archived state.
  - *Code-level (2026-12-19 survey):* v1.25.0 — 73 skills (each under `skills/gsd-*`), 73 commands under `commands/gsd/`, 36 agents plus 29 `.compact` variants for clean-context subagents, 50 JS/SH hook scripts including `gsd-secret-read-guard.js` (381 KB), `gsd-agent-isolation-guard.js`, `gsd-context-monitor.js`, injection scanner, autopause, statusline; 1200+ test files, VSCode extension, `.opencode`/`pi`/`.kilo` adapters. Host has only borrowed the `STATE.md`/`CONTEXT.md` ideas.
- **Notes & Risks:** MIT (Open GSD, 2026). Upstream `https://github.com/open-gsd/gsd-core`. Close to `spec-driven-development` and `planning-and-task-breakdown`; the GSD installer is not added to this pack. High churn upstream (1.26 MB CHANGELOG) — port mechanisms selectively, never vendor the repo.

### [KB-107] Claude Code Best Practice — Claude Code configuration and orchestration
- **Reference sources:** `knowledges/claude-code-best-practice/README.md`, `knowledges/claude-code-best-practice/CLAUDE.md`, `knowledges/claude-code-best-practice/LICENSE`
- **Tags:** `#claude-code #subagents #skills #hooks #memory`
- **Core purpose:** A best-practice / reference-implementation library for Claude Code: subagents, commands, skills, workflows, hooks, MCP, plugins, memory.
- **How it works:** the README's CONCEPTS table maps each feature to its location (`.claude/agents/`, `.claude/commands/`, `.claude/skills/<name>/SKILL.md`, …). `CLAUDE.md` describes a Command → Agent → Skill example (weather-orchestrator).
- **Key technical components:**
  - *Core Logic / Rules:* `CLAUDE.md` requires keeping CLAUDE.md under 200 lines; rules with `paths:` are lazy-loaded; a subagent must not call other subagents via bash but uses the Agent tool; settings precedence is managed → command line → local → project → user.
  - *Outputs / Side-effects:* best-practice docs, reference implementations, presentation.
- **Notes & Risks:** MIT (Shayan Rais, 2025-2026). Useful when adjusting this repo's Claude Code adapter (`.claude/commands/`, personas in `agents/`). The "one file per commit" rule belongs only to the reference repo, not to agent-skills conventions.

### [KB-108] Caveman — Say less, read less, keep code intact
- **Reference sources:** `knowledges/caveman/README.md`, `knowledges/caveman/LICENSING.md`, `knowledges/caveman/LICENSE`
- **Tags:** `#caveman #tokens #compress #proxy #skill`
- **Core purpose:** Skill + local proxy for coding agents: shorter answers, smaller tool output, original still recoverable. Code stays byte-for-byte intact.
- **How it works:** `npx @caveman-ai/cli@latest` (requires Node.js 22.13+) or just the skill `npx skills add JuliusBrussee/caveman -g`. Six "rocks": Say less, Read less, Auto, Blocks, Waste fixes, Browse.
- **Key technical components:**
  - *Core Logic / Rules:* README: `/caveman` answers in answer-first structure; does not touch the user's prompt; payload (code/commands/paths/errors) is verbatim. Read less measured 42.9% cheaper across 32 Sonnet 5.5 tasks (32/32 pass). Ships the `caveman`, `ultracave`, and `megacave` skills plus many auxiliary skills under `skills/`.
  - *Outputs / Side-effects:* cheaper sessions; shorter output; local proxy.
  - *Code-level (2026-12-19 survey):* real code, not docs-only — Go proxy/engine/shrink/browse/mem/mcp packages, a `trim-2` local-model inline path in the proxy (`docs/technical/trim-2.md`), cache-aware folding with `caveman_retrieve`; 22 skills, 8 commands. The "Say less" rules (answer-first, one idea per sentence, payload verbatim, never rewrite the user's prompt, drop compression on security warnings) are usable without the proxy.
- **Notes & Risks:** Apache-2.0 since 3.0.0 (`LICENSING.md`); `LICENSE-MIT` keeps the earlier MIT license and `TRADEMARKS.md` restricts trademark use. Caveman Cloud is not in this repo. Related to agent-skills' token budget / progressive disclosure; the proxy is not wired into the pack (and should not be — it intercepts API traffic). The safe memory-compression and narrowest-layer rules were adopted 2026-12-25 into `context-engineering` and `debugging-and-error-recovery`.

### [KB-109] Playwright CLI — Token-efficient browser automation for coding agents
- **Reference sources:** `knowledges/playwright-cli/README.md`, `knowledges/playwright-cli/skills/playwright-cli/SKILL.md`, `knowledges/playwright-cli/LICENSE`
- **Tags:** `#playwright-cli #browser #skill #session #snapshot`
- **Core purpose:** A CLI into Playwright, packaged with a SKILL. The README recommends CLI+SKILL for coding agents because it uses fewer tokens than MCP; MCP still suits long exploratory / self-healing loops.
- **How it works:** `npm install -g @playwright/cli@latest` → `playwright-cli install --skills` → the agent calls `open`/`goto`/`click`/`fill`/`snapshot`/`find`/`screenshot`. Sessions: `-s=name`, `--persistent`, `PLAYWRIGHT_CLI_SESSION`.
- **Key technical components:**
  - *Inputs / Triggers:* Node.js 20+; Claude Code, Copilot, or another agent.
  - *Core Logic / Rules:* headless by default; `--headed` to see the browser. Default profile is in-memory; headless shuts down after 1 hour with no commands. `playwright-cli show` opens the session dashboard.
  - *Outputs / Side-effects:* browser actions, snapshots, screenshots.
  - *Code-level (2026-12-19 survey):* v0.1.27 — the 17.7 KB SKILL ships with 10 reference files (session management, test generation, tracing, request mocking, storage state, video, PR attachments, …); `playwright-cli.js` delegates to `playwright-core` CLI; `skillCheck.js` compares installed skill version; `--json` error contract; skill pins `allowed-tools: Bash(playwright-cli:*)`.
- **Notes & Risks:** Apache-2.0 (© Microsoft; keep attribution and state changes). Related to this pack's `browser-testing-with-devtools`; do not replace the internal skill with this CLI — the 10 references and version check are the cheap port (P4.2).

### [KB-110] Taste Skill — Art direction for coding agents
- **Reference sources:** `knowledges/taste-skill/README.md`, `knowledges/taste-skill/LICENSE`
- **Tags:** `#taste-skill #design #copywriting #browser-check #anti-slop`
- **Core purpose:** Taste Skill 2.6 helps agents design websites, portfolios, and dashboards: take a brief + assets, choose a layout, write copy, check in the browser.
- **How it works:** `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend`. There is a separate `taste-copywriting` skill. Local scripts (`look.mjs`, `style.mjs`, …) need Node 22+ and Chrome/Edge/Chromium.
- **Key technical components:**
  - *Core Logic / Rules:* write the first sentence before the layout; inspect images/fonts/clips before building the page; the style selector comes from the brief + material; check phone layout. The compact ZIP needs no global install.
  - *Outputs / Side-effects:* built pages; `.taste-skill/` previews; copy.
  - *Code-level (2026-12-19 survey):* 2 skills, 43 files in `references/` (99 markdown files repo-wide), 13 JSON libraries in `library/` (`patterns.json` 1.28 MB, `sites.json` 421 KB, `studied-moves.json` 394 KB, `blocks.json` 320 KB), and real scripts (63 files) — `gate.mjs` (Stop hook, `--hook claude`), `look.mjs` (local Chrome check), `style.mjs` (direction from library), `consistency.mjs` (1.13 MB generated blob), `copy-lint`, `pack.mjs`. `SKILL.md` frontmatter wires the Stop hook.
- **Notes & Risks:** MIT (Leonxlnx, 2026). Close to `frontend-ui-engineering` and KB-102; do not copy Taste skills into the pack's `skills/`. Benchmark claims in README are marketing-grade; trust the mechanism, not the numbers. Porting the gate is L-sized (P4.3).

### [KB-111] GSAP Skills — Official GreenSock skills for agents
- **Reference sources:** `knowledges/gsap-skills/README.md`, `knowledges/gsap-skills/LICENSE`
- **Tags:** `#gsap #animation #scrolltrigger #timeline #react`
- **Core purpose:** Official skills teaching agents to use GSAP correctly: core API, timeline, ScrollTrigger, plugins, React/Vue/Svelte, vanilla, performance.
- **How it works:** `npx skills add https://github.com/greensock/gsap-skills` or copy the `skills/` directory.
- **Key technical components:**
  - *Core Logic / Rules:* 8 skills: `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`, `gsap-performance`, `gsap-frameworks`. Canonical patterns: `gsap.registerPlugin`, prefer transform/`autoAlpha`, timelines over delay chains, `useGSAP` + cleanup. README: GSAP and its plugins (including SplitText, MorphSVG) are free in the `gsap` package.
  - *Outputs / Side-effects:* animations using the right API; cleanup on unmount.
- **Notes & Risks:** MIT (GreenSock, 2026). Reference for when UI needs motion; the pack's `frontend-ui-engineering` remains the orchestrating skill, and GSAP is not embedded in the catalog unless requested.

### [KB-112] Addy Osmani agent-skills — Upstream snapshot of the pack
- **Reference sources:** `knowledges/agent-skills/README.md`, `knowledges/agent-skills/AGENTS.md`, `knowledges/agent-skills/CLAUDE.md`, `knowledges/agent-skills/LICENSE`
- **Tags:** `#addyosmani #agent-skills #upstream #lifecycle #a11y`
- **Core purpose:** The original production-grade engineering skills pack for AI coding agents. The current working tree is the fork `manhquoc2013/agent-skills`; this directory is only for comparison with upstream, not the catalog being edited.
- **How it works:** `npx skills add addyosmani/agent-skills`. Claude Code: `/plugin marketplace add addyosmani/agent-skills`. Upstream slash commands: `/spec`, `/plan`, `/build`, `/test`, `/constraints`, `/review`, `/webperf`, `/a11y`, `/code-simplify`, `/ship`.
- **Key technical components:**
  - *Core Logic / Rules:* README: 26 skills (25 lifecycle + `using-agent-skills`). Includes `constraint-driven-development` and `accessibility-engineering`. Personas: `code-reviewer`, `test-engineer`, `security-auditor`, `web-performance-auditor`, `accessibility-auditor`. Lifecycle DEFINE → PLAN → BUILD → VERIFY → REVIEW → SHIP; skills are workflows with steps, anti-rationalization, and verification.
  - *Outputs / Side-effects:* skills, personas, slash commands, checklists in `references/`, eval cases.
- **Notes & Risks:** MIT (Addy Osmani, 2025). The local path is `knowledges/agent-skills/` — do not confuse it with the working tree's `skills/`. Snapshot clone `702dac3`: upstream has 26 skills; the local fork has 37, including `animation-with-gsap`, `autonomous-agent-workflow`, `codebase-onboarding`, `dependency-upgrades`, `dispatching-parallel-agents`, `document-clarification`, `incident-response`, `receiving-code-review`, `skill-authoring`, `technical-debt-and-shortcuts`, and `verification-before-completion`. Do not copy skills from the snapshot into `skills/` unless an explicit sync is requested.

### [KB-113] TokenEconomizer — Experience-driven cost control for coding agents
- **Reference sources:** `knowledges/TokenEconomizer/README.md`, `knowledges/TokenEconomizer/LICENSE`
- **Tags:** `#tokeneconomizer #tokens #cost #micro-skills #tool-pruning`
- **Core purpose:** Plugin that lowers coding-agent cost on repositories used often, without changing the agent. It learns from prior sessions and cuts three kinds of waste: rediscovering repo facts, loading unused tools, and getting stuck in failure loops.
- **How it works:** install as a plugin for Claude Code, Codex, GitHub Copilot CLI, or Pi (experimental hosts listed in the README) → micro-skills states a fact after three confirming sessions → unused tools drop out of later sessions → a judge may redirect a stuck turn at most once, and never stops the turn itself.
- **Key technical components:**
  - *Core Logic / Rules:* defaults in the README: review every `k = 3` sessions; prune after `p = 10` prompts across `m = 2` sessions or `s = 5` sessions; loop-guard confidence `c = 0.7`, redirects `r = 1`. Learned state stays in `~/.tokeneconomizer`. README reports SWE-Bench mean-cost drops of 18.4–30.9% across five agent–model combinations.
  - *Outputs / Side-effects:* cheaper later sessions; one-line announcements; session continues if the plugin fails.
- **Notes & Risks:** MIT (Copyright 2026 Microsoft). Clone is the fork `manhquoc2013/TokenEconomizer` (`7cdeb26`). Related to token budgets and caveman-style waste cutting; the plugin is not wired into this pack. The fact-lifecycle (promote-on-confirmation) and loop-guard rules were adopted 2026-12-25 into `context-engineering` and `debugging-and-error-recovery`.

### [KB-114] Andrej Karpathy skills — Four coding-agent principles
- **Reference sources:** `knowledges/andrej-karpathy-skills/README.md`, `knowledges/andrej-karpathy-skills/CLAUDE.md`
- **Tags:** `#karpathy #think-before-coding #simplicity #surgical-changes #goals`
- **Core purpose:** A single `CLAUDE.md` (plus a Cursor rule and a `karpathy-guidelines` skill) that targets four LLM coding pitfalls: silent assumptions, overcomplication, orthogonal edits, and unverifiable "make it work" tasks.
- **How it works:** install as a Claude Code plugin, copy `CLAUDE.md`, or open the committed Cursor rule. The four principles are Think Before Coding, Simplicity First, Surgical Changes, and Goal-Driven Execution.
- **Key technical components:**
  - *Core Logic / Rules:* state assumptions; minimum code; touch only what the request needs; turn tasks into tests and success criteria. README notes the guidelines bias toward caution over speed on non-trivial work.
  - *Outputs / Side-effects:* fewer drive-by diffs; clarifying questions before implementation.
- **Notes & Risks:** README License section says MIT; the clone has no `LICENSE` file. Clone is the fork `manhquoc2013/andrej-karpathy-skills` (`2c60614`), originally `forrestchang/andrej-karpathy-skills` / Multica. This pack already encodes overlapping operating rules in `using-agent-skills`; do not copy the upstream files into `skills/`.

### [KB-115] BA-Kit — Agent squad for requirements engineering
- **Reference sources:** `knowledges/BA-Kit/README.md`, `knowledges/BA-Kit/LICENSE`
- **Tags:** `#ba-kit #requirements #elicitation #agents #bm25`
- **Core purpose:** An agent squad for requirements engineering on Antigravity IDE, Claude Code, and Claude CoWork. README v3.5.0 lists 44 specialists, a BM25+ knowledge engine (831 entries / 23 domains), Mermaid diagramming, and Jira + Confluence integration.
- **How it works:** `@ba-master` triages and routes → a specialist drafts (System 1) → STOP & REFLECT (System 2) verifies via grep / python / web → handoff. Agents carry anti-rationalization guardrails.
- **Key technical components:**
  - *Core Logic / Rules:* orchestrator + core elicitation/writing + specialized validation, traceability, NFR, process, prioritization, solution, conflict, export, plus advanced metrics/root-cause/innovation agents (full roster is in the README).
  - *Outputs / Side-effects:* requirements artifacts, diagrams, exports.
- **Notes & Risks:** CC BY-NC 4.0 (BA-Kit Contributors, 2026) — NonCommercial. Clone is the fork `manhquoc2013/BA-Kit` (`8c17ff3`). Related to `interview-me` and `document-clarification`; do not vendor BA-Kit into this pack.

### [KB-116] Anthropic Cybersecurity Skills — Mapped security skill library
- **Reference sources:** `knowledges/Anthropic-Cybersecurity-Skills/README.md`, `knowledges/Anthropic-Cybersecurity-Skills/LICENSE`
- **Tags:** `#cybersecurity #attack #nist #skills #authorized-use`
- **Core purpose:** A community library of structured cybersecurity skills for AI agents, following the agentskills.io layout. The local clone's README reports 818 skills and 34 domains (the GitHub About text still says 817 / 29).
- **How it works:** clone and point an agent at `skills/`; each skill maps to the frameworks that fit its type.
- **Key technical components:**
  - *Core Logic / Rules:* six frameworks — MITRE ATT&CK, NIST CSF 2.0, MITRE ATLAS, MITRE D3FEND, NIST AI RMF, MITRE F3. README: "Authorized & lawful use only"; the library includes offensive and dual-use techniques for authorized testing, research, defense, and education. Independent of Anthropic PBC.
  - *Outputs / Side-effects:* investigation and hardening procedures for an agent that loads a skill.
- **Notes & Risks:** Apache-2.0. Clone is the fork `manhquoc2013/Anthropic-Cybersecurity-Skills` (`87435c9`), upstream `mukul975/Anthropic-Cybersecurity-Skills`. Keep as a read-only study copy; do not copy these skills into this pack's `skills/`. Use only on systems you own or have written permission to test.

### [KB-117] System prompts leaks — Documented vendor system prompts
- **Reference sources:** `knowledges/system_prompts_leaks/README.md`, `knowledges/system_prompts_leaks/LICENSE`
- **Tags:** `#system-prompts #leaks #claude #chatgpt #gemini`
- **Core purpose:** A catalog of captured system prompts and related tool/skill dumps from many products (Claude, ChatGPT, Codex, Gemini, Antigravity, Grok, Cursor, and others), organized by vendor with capture dates.
- **How it works:** open the vendor folder listed in the README; the most recent additions table is the changelog.
- **Key technical components:**
  - *Core Logic / Rules:* README presents the collection as documentation of "the conversation that took place before you sent your first message."
  - *Outputs / Side-effects:* prompt text files for study and comparison.
- **Notes & Risks:** collection LICENSE is CC0 1.0; that does not grant rights in the underlying vendor prompts. Clone is the fork `manhquoc2013/system_prompts_leaks` (`b0a3126`), upstream `asgeirtj/system_prompts_leaks`. Study instruction design only; do not paste captured prompts into this pack, and do not treat them as this repo's runtime contract.

### [KB-118] unslop — Turn vibecoded UI into a designed interface
- **Reference sources:** `knowledges/unslop/README.md`, `knowledges/unslop/LICENSE`
- **Tags:** `#unslop #anti-slop #ui #design #redesign`
- **Core purpose:** A skill for Claude Code, Codex, and Antigravity that finds AI-looking UI (purple gradients, glows, emoji labels, shouty copy, uneven spacing), proposes a direction from the product, then fixes the screen pass by pass.
- **How it works:** `/unslop` or `$unslop` → Audit → Direction → Passes (spacing, color, icons, copy, type, layout, details, visuals, motion). Optional live-site snapshot and story video need Playwright (+ ffmpeg for video).
- **Key technical components:**
  - *Core Logic / Rules:* if the screen is already good, suggest small refinements instead of a redesign. Paid image generation is opt-in and asked before each paid call.
  - *Outputs / Side-effects:* edited UI; optional story video.
- **Notes & Risks:** CC BY 4.0 — credit Damir Sokolovsky (@heydamir) and link back. Clone is the fork `manhquoc2013/unslop` (`7b01aa9`), upstream `heydamir/unslop`. Related to `frontend-ui-engineering` and taste-skill; do not copy the skill into this pack.

### [KB-119] Gemini skills — Gemini API, SDK, and model interactions
- **Reference sources:** `knowledges/gemini-skills/README.md`, `knowledges/gemini-skills/LICENSE`
- **Tags:** `#gemini #api #rag #live #embeddings`
- **Core purpose:** Official-style skill library for building apps on the Gemini API, because model training cutoffs miss SDK and best-practice changes.
- **How it works:** install via `npx skills add google-gemini/gemini-skills`, Context7, Claude Code marketplace, Cursor `/add-plugin`, or Codex marketplace.
- **Key technical components:**
  - *Core Logic / Rules:* six skills — `gemini-api-dev`, `gemini-api-cli`, `gemini-embeddings-rag`, `gemini-live-api-dev`, `gemini-omni-flash-api`, `genie-4-live-world`. `vertex-ai-api-dev` moved to `google/skills`. README evals: 87% (Gemini 3 Flash) and 96% (Gemini 3.1 Pro) correct API-code rates with the skill.
  - *Outputs / Side-effects:* Gemini API client code, RAG, live audio/video, video generation, world simulation.
- **Notes & Risks:** Apache-2.0. Disclaimer: not an officially supported Google product. Local clone `f4f25e3`. Reference when a task uses Gemini APIs; this pack does not ship these skills.

### [KB-120] Apple Design Skill — HIG-based UI/UX reviewer
- **Reference sources:** `knowledges/apple-design-skill/README.md`, `knowledges/apple-design-skill/LICENSE`, `knowledges/apple-design-skill/AGENTS.md`
- **Tags:** `#apple #hig #design-review #flutter #react-native`
- **Core purpose:** Independent design reviewer grounded in Apple's Human Interface Guidelines. Audits mobile and desktop UI and translates Apple vocabulary for Flutter, React Native, Tauri, Electron, SwiftUI, UIKit, and AppKit. Not affiliated with Apple.
- **How it works:** `npx skills add dickwu/apple-design-skill` or plugin install; triggers on design-review requests and `/apple-design`.
- **Key technical components:**
  - *Core Logic / Rules:* README: audits against 123 HIG pages from developer.apple.com; marketplace plugin paraphrases rather than quoting Apple's guideline text; full clone includes references, scripts, a contrast checker, and eval prompts. See `NOTICE.md` for provenance.
  - *Outputs / Side-effects:* design review and suggested UI changes.
- **Notes & Risks:** MIT (Peilin Wu, 2026). Local clone `1a49b22`. Related to `frontend-ui-engineering` and `accessibility-engineering`; do not copy into this pack.

### [KB-121] Humanizer — Remove signs of AI-generated writing
- **Reference sources:** `knowledges/humanizer/README.md`, `knowledges/humanizer/LICENSE`
- **Tags:** `#humanizer #writing #prose #voice #ai-tells`
- **Core purpose:** Agent skill that rewrites AI-sounding English so it reads as the author's own prose, or leaves a draft alone when it already works.
- **How it works:** `npx skills add blader/humanizer` or paste `SKILL.md` into a chat. Optional writing sample matches voice; facts still come from the draft.
- **Key technical components:**
  - *Core Logic / Rules:* 26 patterns drawn from Wikipedia's "Signs of AI writing". On files, leave code, data, metadata, and link targets untouched. README warns the skill can add facts that were not in the draft.
  - *Outputs / Side-effects:* rewritten prose; optional edit explanation.
- **Notes & Risks:** MIT (Siqi Chen, 2025). Local clone `772ddef`. Reference for prose quality; this pack's skills are procedures, not a humanizer.

### [KB-122] Modern Web Guidance — Current web-platform guidance for coding agents
- **Reference sources:** `knowledges/modern-web-guidance/README.md`, `knowledges/modern-web-guidance/LICENSE`
- **Tags:** `#modern-web #css #a11y #performance #chrome`
- **Core purpose:** Skills plus a CLI that steer coding agents away from legacy web patterns toward current platform APIs, accessibility, and responsible fallbacks. Stewarded by Chrome, Edge, Firefox, MDN, and the community.
- **How it works:** `npx modern-web-guidance@latest install` (Node.js 22+), or try `search`, `retrieve`, and `legacy-scan` without installing.
- **Key technical components:**
  - *Core Logic / Rules:* token-efficient guides covering UX, CSS layout, performance, forms/UI, accessibility, and built-in AI. Clone ships two skills: `modern-web-guidance` and `chrome-extensions`. Source of truth for issues is `GoogleChrome/modern-web-guidance-src`.
  - *Outputs / Side-effects:* retrieved guides in the agent context; legacy-pattern scan of a codebase.
- **Notes & Risks:** Apache-2.0. Local clone `f86bda7` from `googlechrome/modern-web-guidance`. Related to `frontend-ui-engineering`; the CLI is not added to this pack runtime.

### [KB-123] Awesome DESIGN.md — Brand design-system markdown for agents
- **Reference sources:** `knowledges/awesome-design-md/README.md`, `knowledges/awesome-design-md/LICENSE`
- **Tags:** `#design-md #design-system #tokens #ui-generation`
- **Core purpose:** Curated DESIGN.md files extracted from real brand/developer sites so a coding agent can generate UI that follows a named visual language.
- **How it works:** copy a DESIGN.md into a project root and ask the agent to build a page in that language. README: DESIGN.md is the visual counterpart to AGENTS.md.
- **Key technical components:**
  - *Core Logic / Rules:* README badge: 134 DESIGN.md files. Analyzed patterns, tokens, and rules, not screenshots alone.
  - *Outputs / Side-effects:* a project-level design contract for UI generation.
- **Notes & Risks:** MIT (VoltAgent, 2026). Local clone `990a5dc`. Related to UI UX Pro Max and frontend design work; do not copy brand DESIGN.md files into this pack.

### [KB-124] Founder skill — Test a business before launch
- **Reference sources:** `knowledges/founder-skill/README.md`, `knowledges/founder-skill/LICENSE`
- **Tags:** `#founder #pricing #unit-economics #consumer-panel #business-plan`
- **Core purpose:** Eleven Claude skills plus four stdlib Python tools that walk an idea through board review, competitors, a simulated buyer panel, pricing, offer, CFO math, marketing, brand, ops, launch, and a compiled plan.
- **How it works:** run `board -> competitors -> consumer -> pricing -> offer -> cfo -> marketing -> brand -> ops -> launch -> plan`; artifacts live in a project `founder/` folder. Tools need Python 3.8+, no pip install, no network.
- **Key technical components:**
  - *Core Logic / Rules:* board applies published frameworks and does not impersonate Hormozi, Thiel, or Jobs. Consumer panel is simulated buyers, not a forecast. Plan verdict is computed: Profitable / Not yet / Incomplete.
  - *Outputs / Side-effects:* `founder/` research files and `founder/business-plan.md`.
- **Notes & Risks:** MIT (Jake Schincariol, 2026). Local clone `fd9385b`. Out of scope for this engineering-skills pack; keep as reference only. The computed-verdict and honest-limits ideas were adopted 2026-12-25 into `idea-refine`. Not financial, legal, or tax advice.

### [KB-125] Anthropic skills — Official Claude Agent Skills repository
- **Reference sources:** `knowledges/anthropic-skills/README.md`, `knowledges/anthropic-skills/THIRD_PARTY_NOTICES.md`, `knowledges/anthropic-skills/skills/pdf/LICENSE.txt`
- **Tags:** `#anthropic #skills #spec #template #documents`
- **Core purpose:** Anthropic's public Agent Skills repository: demonstration skills, the Agent Skills spec, a skill template, and the document skills (`docx`, `pdf`, `pptx`, `xlsx`) used as a reference for complex production skills.
- **How it works:** Claude Code marketplace `anthropics/skills`; plugins `document-skills` and `example-skills`. Skills are folders with `SKILL.md` frontmatter (`name`, `description`).
- **Key technical components:**
  - *Core Logic / Rules:* README: skills teach repeatable specialized tasks; many are Apache 2.0; document skills are open source as a production reference. Disclaimer: demonstration and educational purposes; always test in your own environment.
  - *Outputs / Side-effects:* example skills, spec, template.
- **Notes & Risks:** no root `LICENSE`; per-skill `LICENSE.txt` files (read ones sampled are Apache-2.0) plus `THIRD_PARTY_NOTICES.md`. Local path is `knowledges/anthropic-skills/` (`719bc4d`) because `knowledges/skills/` is already Matt Pocock's repo. Do not copy these skills into this pack's `skills/`.

### [KB-126] Impeccable — Design vocabulary and slop checks for coding agents
- **Reference sources:** `knowledges/impeccable/README.md`, `knowledges/impeccable/LICENSE`
- **Tags:** `#impeccable #design #slop #critique #audit`
- **Core purpose:** Give the agent named design moves (`bolder`, `quieter`, `polish`, …) plus scored `critique` and technical `audit`, and catch generic AI UI with a deterministic detector.
- **How it works:** `npx impeccable install`, then `/impeccable init` writes `PRODUCT.md`. Later commands name a target. CLI `npx impeccable detect` scans a directory or URL. Live mode overlays a local dev server.
- **Key technical components:**
  - *Core Logic / Rules:* README: 24 commands across steer, review, finish, live iterate, and setup. Detector: 63 deterministic rules, no LLM. `craft` is a deprecated alias.
  - *Outputs / Side-effects:* edited UI, `PRODUCT.md` / `DESIGN.md`, detector findings (exit 2 = findings).
- **Notes & Risks:** Apache-2.0. Local clone `dfc1d23`. README: started from Anthropic's frontend-design skill. Related to `frontend-ui-engineering`, unslop, and taste-skill; do not copy into this pack.

### [KB-127] design-skills — Brand DESIGN.md systems as Claude skills
- **Reference sources:** `knowledges/design-skills/README.md`, `knowledges/design-skills/LICENSE`
- **Tags:** `#design-skills #design-md #tokens #brand-ui`
- **Core purpose:** Four Claude Code skills that apply captured brand design systems so generated UI follows a named visual language.
- **How it works:** copy `.claude/` and `design-md/` into a project. Skills load `design-md/_index.md`, then one DESIGN.md. Optional Next.js + shadcn starter converts a DESIGN.md into theme CSS.
- **Key technical components:**
  - *Core Logic / Rules:* README: 58 design systems; skills `build-ui`, `redesign`, `create-design-md`, `design-tokens`. Clone has 58 `DESIGN.md` files. DESIGN.md has 9 sections from theme through agent prompt guide.
  - *Outputs / Side-effects:* brand-matched UI, tokens, or a new DESIGN.md.
- **Notes & Risks:** MIT; `LICENSE` copyright is VoltAgent, 2026. README credits DESIGN.md files to awesome-design-md. Local clone `20401e5`. Overlaps KB-123; do not copy brand DESIGN.md files into this pack.

### [KB-128] Scientific Agent Skills — Research-skill library for AI agents
- **Reference sources:** `knowledges/scientific-agent-skills/README.md`, `knowledges/scientific-agent-skills/LICENSE.md`
- **Tags:** `#k-dense #scientific #research #databases #study-only`
- **Core purpose:** A catalog of Agent Skills for scientific packages, databases, and research workflows across biology, chemistry, medicine, physics, engineering, and scientific communication.
- **How it works:** `npx skills add K-Dense-AI/scientific-agent-skills`, or install selected skills. README version 2.72.0: 177 skills; document skills `docx`/`pdf`/`pptx`/`xlsx` are no longer bundled.
- **Key technical components:**
  - *Core Logic / Rules:* README: 100+ databases, 70+ Python package skills, integration and analysis skills. Each skill has `SKILL.md`; skills with `scripts/` have tests. Security disclaimer: review skills before install; do not install the whole collection blindly. Clinical/research skills state they are not patient-specific diagnosis or live clinical decisions.
  - *Outputs / Side-effects:* research workflows, analyses, and scientific documents in the host agent.
- **Notes & Risks:** repo `LICENSE.md` is MIT (K-Dense Inc., 2025). README: each skill may declare its own `license` field. Local clone `e4e38c1` has 177 skill directories. Keep as a read-only study copy; do not copy these skills into this pack.

### [KB-129] 100x Engineer Skill — Prove the work before calling it done
- **Reference sources:** `knowledges/100x-engineer-skill/README.md`, `knowledges/100x-engineer-skill/LICENSE`
- **Tags:** `#100x #verification #judge #receipt #invariants`
- **Core purpose:** A coding-agent skill that builds the requested work, uses it, and withholds "done" until checks and an independent judge support a ship verdict.
- **How it works:** Node.js 22+. Install a pinned release, `/100x-setup`, then `/100x` or `/100x-cook`. Evidence lives in `.100x/` and `verify/ledger.tsv`. Report: `.100x/REPORT.html`.
- **Key technical components:**
  - *Core Logic / Rules:* README: fix / feature / app sizing; `/100x-cook` loops judge rounds until ship, three empty reviews, or 15 rounds. Formal checks model six properties as invariants. Clone ships 14 skills under `skills/`.
  - *Outputs / Side-effects:* working change plus a receipt of commands run and checks that passed.
- **Notes & Risks:** MIT (Dead Internet Studios, 2026). Local clone `48e3769`; README release 0.2.0 beta. Related to `verification-before-completion`; not added to this pack runtime.

### [KB-130] Open Code Review — Hybrid review CLI from Alibaba
- **Reference sources:** `knowledges/open-code-review/README.md`, `knowledges/open-code-review/LICENSE`
- **Tags:** `#ocr #code-review #alibaba #delegate #scan`
- **Core purpose:** Review Git diffs or whole files with a deterministic pipeline for file selection, bundling, and rules, plus an LLM agent for context and line-level comments.
- **How it works:** Git >= 2.41 and `ocr` (`npm install -g @alibaba-group/open-code-review`). Native mode needs `ocr config provider`. Delegation mode lets the host agent review with OCR's file/rule pipeline. Skills: `npx skills add alibaba/open-code-review`.
- **Key technical components:**
  - *Core Logic / Rules:* clone has two skills: `open-code-review` and `open-code-review-delegate`. Commands: `ocr review`, `ocr scan`, `ocr delegate`. README positions the hybrid design against incomplete coverage and line drift in prompt-only review.
  - *Outputs / Side-effects:* structured review comments, optional JSON output, session cache.
- **Notes & Risks:** Apache-2.0 (Copyright 2026 Alibaba). Local clone `c11be7a`. Related to `code-review-and-quality`; not added to this pack runtime.

### [KB-131] Spec Kit — Spec-driven and adjacent processes for coding agents
- **Reference sources:** `knowledges/spec-kit/README.md`, `knowledges/spec-kit/LICENSE`
- **Tags:** `#spec-kit #sdd #specify #constitution #converge`
- **Core purpose:** GitHub's toolkit that gives coding agents structured processes, templates, and documented outcomes for building from a spec, fixing a bug, or assessing an idea.
- **How it works:** Python 3.11+ and `uv`. `uv tool install specify-cli`, then `specify init`. SDD chat flow: constitution → specify → plan → tasks → implement → converge. Bug and assessment flows are extensions.
- **Key technical components:**
  - *Core Logic / Rules:* README: integrations, extensions, presets, workflows, bundles, catalogs. Community catalog listings are not audits. Windows PowerShell scripts require PowerShell 7+.
  - *Outputs / Side-effects:* `.specify/` artifacts, specs, plans, bug reports, assessment decisions (`go` / `needs-clarification` / `kill`).
- **Notes & Risks:** MIT (GitHub, Inc.). Local clone `571736d`. Related to `spec-driven-development` and `planning-and-task-breakdown`; this pack keeps its own `/s-spec` lifecycle rather than adopting Spec Kit.

---

### Part B Gaps Summary
- The index is README-based plus a 2026-12-19 directory/code survey (package lists, hooks, scripts, tests) for the libraries whose value sits in code: ponytail, loop-engineering, gsd-core, caveman, playwright-cli, taste-skill. KB-113–KB-131 (added 2026-12-25) are README + LICENSE surveys only. Deep source reading and running upstream tests has not been done for every library.
- All 31 libraries are git clones. `fetch-knowledges.ps1` updates via shallow fetch + hard reset; it only skips non-git-clone directories when `-Force` is absent.
- Licenses read: MIT, Apache-2.0, CC BY 4.0, CC BY-NC 4.0, or CC0 depending on the library; still, read each library's LICENSE before reuse, and do not copy code into `skills/` — the only explicitly documented exception: UI UX Pro Max MIT data vendored in `skills/frontend-ui-engineering/`, keeping license attribution.
- `knowledges/agent-skills/` is Addy Osmani's upstream; the catalog under maintenance lives in the fork's `skills/`.
- `knowledges/anthropic-skills/` is `anthropics/skills`; `knowledges/skills/` is Matt Pocock.
- `BA-Kit` is NonCommercial; `Anthropic-Cybersecurity-Skills` is authorized-use only; `system_prompts_leaks` holds captured vendor prompts; `scientific-agent-skills` is a scientific/research catalog. All four stay read-only study copies.

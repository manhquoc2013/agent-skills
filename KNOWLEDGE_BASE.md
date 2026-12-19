# KNOWLEDGE_BASE — agent-skills

> A reading companion for the reference library, broken down into modules for reading/chunking.
> Module code convention: `KB-001` = the agent-skills project; `KB-101..KB-112` = reference projects in `knowledges/`.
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

## PART B — THE `knowledges/` REFERENCE LIBRARY (KB-101..KB-112)

> Each module = one vendored open-source project. Sources read: original README + (`AGENTS.md` / `CLAUDE.md` when present) + LICENSE.
> The "Relation to agent-skills" item only states relationships visible from the sources read.

### Adoption status (summary)

Detailed licenses and unique mechanisms: see `INDEX.md` §3. Compared during the 2026-12-19 review.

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
| `agent-skills` | No (comparison) | `skills/`, `agents/`, `references/` of the fork | Snapshot clone `57d90c8` |

---

### [KB-101] Ponytail — Lazy senior dev in coding agents
- **Reference sources:** `knowledges/ponytail/README.md`, `knowledges/ponytail/AGENTS.md`, `knowledges/ponytail/LICENSE`
- **Tags:** `#ponytail #yagni #minimal-diff #review #audit`
- **Core purpose:** Bring "lazy senior dev" thinking into the agent: write only what the task needs, reuse existing foundations/code, and do not cut validation, error handling, security, or accessibility.
- **How it works:** before writing, list affected callers/tests/fixtures → choose the smallest rung that still suffices (no need to exist → already in the repo → stdlib → dependency → one line → minimal code) → review/audit ranks findings.
- **Key technical components:**
  - *Core Logic / Rules:* The README reports the Ponytail 5 benchmark (`-53%` code, `-45%` tokens, `98%` of risky logic tested); `/ponytail-review` reads whole files beyond the diff; `/ponytail-audit` ranks what to fix first. `AGENTS.md` requires shortcuts in the form `shortcut: <limit>, <upgrade trigger>`.
  - *Outputs / Side-effects:* smaller diffs; 4-part review findings (what / problem / fix / if skipped).
  - *Code-level (2026-12-19 survey):* 7 skills + 7 `commands/*.toml`; hooks `hooks/ponytail-activate.js`, `hooks/ponytail-mode-tracker.js`, `hooks/ponytail-subagent.js`, `hooks/ponytail-runtime.js`, gain ledger `hooks/band/ledger.js`; per-host plugin manifests follow the same multi-host pattern as this repo. `ponytail-gain` shows measured savings from the benchmark, `ponytail-audit` audits a whole repo (bugs, security, load risks, untested/slow code, what to delete), `ponytail-review` reviews a change's logic, safety, load, tests and diff. Host already ports the rung ladder, shortcut marker, `scan-debt`, and the mode hook; gain ledger/audit/review are not adopted.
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
- **Notes & Risks:** Apache-2.0 since 3.0.0 (`LICENSING.md`); `LICENSE-MIT` keeps the earlier MIT license and `TRADEMARKS.md` restricts trademark use. Caveman Cloud is not in this repo. Related to agent-skills' token budget / progressive disclosure; the proxy is not wired into the pack (and should not be — it intercepts API traffic).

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
- **Notes & Risks:** MIT (Addy Osmani, 2025). The local path is `knowledges/agent-skills/` — do not confuse it with the working tree's `skills/`. Snapshot clone `57d90c8`: upstream has `accessibility-engineering`; the local fork additionally has `autonomous-agent-workflow`, `dispatching-parallel-agents`, `document-clarification`, `receiving-code-review`, `technical-debt-and-shortcuts`, `verification-before-completion`. Do not copy skills from the snapshot into `skills/` unless an explicit sync is requested.

---

### Part B Gaps Summary
- The index is README-based plus a 2026-12-19 directory/code survey (package lists, hooks, scripts, tests) for the libraries whose value sits in code: ponytail, loop-engineering, gsd-core, caveman, playwright-cli, taste-skill. Deep source reading and running upstream tests has not been done for every library.
- All 12 libraries are now git clones (fixing the earlier extracted-snapshot state). `fetch-knowledges.ps1` updates via shallow fetch + hard reset; it only skips non-git-clone directories when `-Force` is absent.
- Licenses read: MIT or Apache-2.0 depending on the library; still, read each library's LICENSE before reuse, and do not copy code into `skills/` — the only explicitly documented exception: UI UX Pro Max MIT data vendored in `skills/frontend-ui-engineering/`, keeping license attribution.
- `knowledges/agent-skills/` is Addy Osmani's upstream; the catalog under maintenance lives in the fork's `skills/`.

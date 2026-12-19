# INDEX — agent-skills — Knowledge Index

> Central index for humans and AI Agents.
> Document pair: `INDEX.md` (navigation + lookup) ↔ `KNOWLEDGE_BASE.md` (detailed modules, codes `KB-xxx`).
> Generated 2026-12-19 from actual workspace data (git HEAD `7e5c352`; updated the same day after the P0–P3 review round).
> The `knowledges/` library is **not tracked by git**. Fetch it for reference with `scripts/fetch-knowledges.ps1`.

---

## 1. System Map

```text
agent-skills/  (workspace — engineering skill catalog for AI coding agents)
│
├── INDEX.md                 ◄── you are here (master index)
├── KNOWLEDGE_BASE.md        (detailed modules: KB-001 project; KB-101..KB-112 reference libraries)
│
├── skills/                  (SKILL.md workflows — reusable assets)
├── agents/                  (review personas)
├── references/              (shared pack checklists — DIFFERENT from knowledges/)
├── docs/                    (setup guide, spec, onboarding)
│
├── knowledges/              (reference libraries — 12 open-source projects, vendored, not git-tracked)
│   ├── ponytail/                      ── lazy senior-dev: less code, review/audit, shortcut ledger
│   ├── ui-ux-pro-max-skill/           ── design intelligence: BM25 search + design system
│   ├── superpowers/                   ── skill methodology: spec → plan → TDD → review
│   ├── skills/                        ── Matt Pocock skills: grill, glossary, engineering/productivity
│   ├── loop-engineering/              ── pattern library for operating agents around a codebase
│   ├── gsd-core/                      ── spec-driven + context engineering, phase loop
│   ├── claude-code-best-practice/     ── Claude Code best practices: agents/commands/skills/hooks
│   ├── caveman/                       ── skill + proxy: say less, read less, recoverable tokens
│   ├── playwright-cli/                ── token-efficient Playwright CLI for coding agents
│   ├── taste-skill/                   ── art direction + copy + browser check, anti-generic UI
│   ├── gsap-skills/                   ── official GSAP skills: timeline, ScrollTrigger, React
│   └── agent-skills/                  ── upstream snapshot addyosmani/agent-skills (not the working tree)
│
├── scripts/fetch-knowledges.ps1
└── scripts/knowledges-sources.json
```

`references/` (repo root) is the pack's internal checklists. `knowledges/` is a third-party library for reading only. The two directories do not replace each other.

---

## 2. Master Lookup Table

| Code / Topic | File path | One-line summary (Core Purpose) | Retrieval keywords | Dependencies |
|---|---|---|---|---|
| INDEX.md | `INDEX.md` | Workspace knowledge navigation index | `index map glossary conventions` | — |
| KNOWLEDGE_BASE.md | `KNOWLEDGE_BASE.md` | Detailed modules for reading/chunking the reference library | `knowledge-base kb-101 kb-112` | INDEX.md |
| Skill catalog | `skills/` | Production workflows for agents | `skills skill.md lifecycle` | — |
| Pack checklists | `references/` | Shared checklists (testing, security, DoD, …) | `references checklists` | skills/ |
| Fetch reference library | `scripts/fetch-knowledges.ps1` | Clone/update `knowledges/` from GitHub, not committed to git | `fetch knowledges clone dry-run` | `scripts/knowledges-sources.json` |
| Upstream sources | `scripts/knowledges-sources.json` | Manifest of the 12 GitHub repos in the reference library | `knowledges-sources manifest` | — |
| KB-101 — Ponytail | `knowledges/ponytail/` | Skill/lazy senior-dev: less code, 4-part review, audit, shortcut | `ponytail lazy yagni review audit` | (see KB-101) |
| KB-102 — UI UX Pro Max | `knowledges/ui-ux-pro-max-skill/` | Design intelligence: find style/color/font/UX + generate design system | `ui ux design-system bm25 search` | (see KB-102) |
| KB-103 — Superpowers | `knowledges/superpowers/` | Methodology for coding agents: brainstorm, plan, TDD, review | `superpowers tdd brainstorming plan` | (see KB-103) |
| KB-104 — Matt Pocock skills | `knowledges/skills/` | Small, composable skills: grill, glossary, engineering/productivity | `mattpocock grill glossary skills` | (see KB-104) |
| KB-105 — Loop Engineering | `knowledges/loop-engineering/` | Patterns for operating agents around a codebase (triage, PR, gate) | `loop triage gate audit worktree` | (see KB-105) |
| KB-106 — GSD Core | `knowledges/gsd-core/` | Spec-driven + context engineering via phase loop | `gsd spec context phase verify` | (see KB-106) |
| KB-107 — Claude Code Best Practice | `knowledges/claude-code-best-practice/` | Claude Code best practices: subagent, command, skill, hook, memory | `claude-code agents skills hooks` | (see KB-107) |
| KB-108 — Caveman | `knowledges/caveman/` | Skill + local proxy: shorter answers, smaller tool output, recoverable original | `caveman token compress proxy` | (see KB-108) |
| KB-109 — Playwright CLI | `knowledges/playwright-cli/` | Playwright CLI + skill for coding agents, more token-efficient than MCP | `playwright-cli browser snapshot session` | (see KB-109) |
| KB-110 — Taste Skill | `knowledges/taste-skill/` | Art direction, copy, browser checks for websites/dashboards | `taste-skill design copywriting browser` | (see KB-110) |
| KB-111 — GSAP Skills | `knowledges/gsap-skills/` | Official GSAP skills: core, timeline, ScrollTrigger, React/Vue/Svelte | `gsap animation scrolltrigger timeline` | (see KB-111) |
| KB-112 — Addy Osmani agent-skills | `knowledges/agent-skills/` | Upstream snapshot: 26 lifecycle skills, 10 commands, a11y persona | `addyosmani upstream agent-skills a11y` | (see KB-112) |

---

## 3. How to Fetch the Reference Library

```powershell
powershell -File scripts/fetch-knowledges.ps1 -DryRun
powershell -File scripts/fetch-knowledges.ps1
powershell -File scripts/fetch-knowledges.ps1 -Only ponytail
```

- All 12 libraries in `knowledges/` are currently **git clones** (shallow, single-branch). Script behavior: missing directory → fresh clone; already a git clone → shallow fetch + hard reset to the new tip; directory exists but is not a git clone → **skipped**, unless run with `-Force` (deletes and re-clones). A clone pointing at the wrong URL also needs `-Force`.
- **Vendoring policy:** do not copy code from `knowledges/` into `skills/`; read it only to compare designs. The only explicitly documented exception: the **MIT** data of UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`) is vendored in `skills/frontend-ui-engineering/` (`data/`, `scripts/`, `scripts/search.py`), together with `data/data-provenance.json` and `data/google-font-licenses.json`; when updating, keep the MIT license attribution (Next Level Builder).
- Each repo in `knowledges/` keeps its own LICENSE. Licenses read: MIT (ponytail, ui-ux-pro-max-skill, superpowers, skills, loop-engineering, gsd-core, claude-code-best-practice, taste-skill, gsap-skills, agent-skills); Apache-2.0 (caveman since 3.0.0, which also keeps `LICENSE-MIT` and `TRADEMARKS.md`; playwright-cli, © Microsoft — keep attribution/NOTICE). Still open `LICENSE` in the clone before reusing code from a library not listed as read.

### Adoption status

Compared during the 2026-12-19 review and re-checked the same day against the local clones. "Freshness" compares upstream data/commit against the workspace copy: **no library has a recorded drift**. `ui-ux-pro-max-skill` is aligned — the host `skills/frontend-ui-engineering/data/catalog-summary.json` (`verifiedAt 2026-11-26`) matches upstream counts, CSV row counts and stack files. `gsap-skills` is stable but dormant upstream (last commit 2026-04-21).

| Repo | License | Unique mechanism | Adopted? | Target files in host | Freshness |
|---|---|---|---|---|---|
| `ponytail` | MIT | Lazy senior-dev: the smallest rung that still suffices, 4-part review, ledger `shortcut: <ceiling>, <upgrade trigger>`; 7 skills, `hooks/band/ledger.js` gain ledger, `hooks/ponytail-activate.js` + `ponytail-mode-tracker.js` hooks, `ponytail-audit` | Partial (rung ladder, shortcut marker, mode hook; gain ledger/review not adopted) | `skills/code-simplification/SKILL.md`, `skills/technical-debt-and-shortcuts/SKILL.md`, `hooks/agent-mode-hook.js`, `scripts/scan-debt.js` | Stable (local clone) |
| `ui-ux-pro-max-skill` | MIT | BM25 search + design system generation from project requirements | Yes (vendored MIT, with attribution) | `skills/frontend-ui-engineering/data/`, `skills/frontend-ui-engineering/scripts/`, `skills/frontend-ui-engineering/scripts/search.py`, `scripts/ui-search.*` | Aligned: host `catalog-summary.json` (`verifiedAt 2026-11-26`) = upstream — 89 styles (80 searchable), 194 profiles, 141 UX guidelines, 23 stacks, 20 motion presets; generated `data-provenance.json` 2026-08-13 on both sides |
| `superpowers` | MIT | Brainstorm → spec → plan → TDD; subagent-driven development; writing-skills (TDD for skills) | Partial | `skills/test-driven-development/`, `skills/verification-before-completion/`, `skills/dispatching-parallel-agents/`, `skills/receiving-code-review/`, `skills/doubt-driven-development/`, `references/orchestration-patterns.md` (pattern 6), `docs/skill-anatomy.md` (Skill-Authoring TDD) | Stable (local clone) |
| `skills` (Matt Pocock) | MIT | Grill requirements + glossary/shared language against misalignment | Partial | `skills/interview-me/SKILL.md`, `skills/document-clarification/SKILL.md`, `skills/context-engineering/SKILL.md` (glossary `CONTEXT.md`) | Stable (local clone) |
| `loop-engineering` | MIT | Operating loop around a codebase: triage/gate, isolated worktrees, L1→L3 ladder, `STATE.md`; **code-level**: 17 packages under `tools/` (`loop-audit`/`readiness-core` scorer, `loop-gate`, `loop-cost`, `loop-worktree`, `loop-sandbox`, `loop-metrics`, `mcp-server`, …), `patterns/registry.yaml` + `registry.schema.json`, 8 patterns | Partial — concepts only (autonomy ladder, attempt ledger); no tooling ported | `skills/autonomous-agent-workflow/SKILL.md`, `references/orchestration-patterns.md` (autonomy ladder), `references/state-and-context.md`, `plugin-context.md` | Stable (local clone; commit 2026-12-19) |
| `gsd-core` | MIT | Phase loop Discuss → Plan → Execute → Verify → Ship; `STATE.md`/`CONTEXT.md` persist across sessions. **Code-level**: 73 skills, 73 commands, 36 agents + 29 `.compact` variants, 50 hook scripts (`gsd-secret-read-guard.js`, injection scanner, context-monitor, autopause), 1200+ test files | Partial — STATE/CONTEXT ideas only; hooks and `.compact` agents not adopted | `references/state-and-context.md`, `skills/planning-and-task-breakdown/SKILL.md`, `skills/context-engineering/SKILL.md` | Stable (local clone; v1.25.0, commit 2026-12-19) |
| `claude-code-best-practice` | MIT | Claude Code best practices: subagent/command/skill/hook/memory, settings precedence | Partial | `docs/agents.md`, `agents/`, `references/orchestration-patterns.md`, `hooks/` | Stable (local clone) |
| `caveman` | Apache-2.0 (since 3.0.0; keeps `LICENSE-MIT` + `TRADEMARKS.md`) | Say less, read less, verbatim payload; **code-level**: Go proxy/engine, `trim-2` inline path + `caveman_retrieve`, 22 skills, 8 commands | No (reference only) | No target files; reference for context budgets | Stable (local clone) |
| `playwright-cli` | Apache-2.0 (© Microsoft) | Token-efficient browser CLI + session/snapshot; **code-level**: thin wrapper over `playwright-core` CLI, 10 references, `skillCheck.js` installed-skill version check, `--json` error contract | Partial (fallback) | `skills/browser-testing-with-devtools/SKILL.md` (Playwright CLI fallback) | Stable (local clone; v0.1.27) |
| `taste-skill` | MIT | Art direction + copy + browser check against generic UI; **code-level**: Stop hook `scripts/gate.mjs --hook`, local `look.mjs`/`style.mjs` checks, 43 reference files in `references/` (99 markdown repo-wide), 13 JSON libraries in `library/`, `scripts/consistency.mjs` | No (reference only) | No target files; reference for `frontend-ui-engineering` | Stable (local clone) |
| `gsap-skills` | MIT | Official GSAP skills: timeline, ScrollTrigger, React/Vue/Svelte | No (reference only) | No target files; reference for when UI needs motion | Stable (local clone) |
| `agent-skills` (Addy Osmani) | MIT | Upstream snapshot of the original pack for comparison | No (comparison only) | `skills/`, `agents/`, `references/` of the fork | Snapshot clone `57d90c8`; not auto-synced |

---

## 4. Gaps / Open Questions

1. The Part B descriptions in `KNOWLEDGE_BASE.md` are README-based plus a 2026-12-19 directory/code survey for the libraries where the value sits in code (ponytail, loop-engineering, gsd-core, caveman, playwright-cli, taste-skill). Deep source reading and tests have not been done for every library yet.
2. All 12 libraries in `knowledges/` are already git clones (no extracted-directory snapshots remain); restore/update with `fetch-knowledges.ps1` (PowerShell only). The vendored UI UX Pro Max data in `skills/frontend-ui-engineering/data/` is **aligned** with upstream: `catalog-summary.json` is `verifiedAt 2026-11-26` (89 styles / 80 searchable, 194 profiles, 141 UX guidelines, 23 stacks, 20 motion presets) on both sides — no sync debt.
3. Historical records in `docs/intel/` still mention `docs/references/` — those are old logs, not a currently valid path.
4. `references/` and `knowledges/` are easy to confuse; new contributors should read section 1 before editing skills.
5. `knowledges/agent-skills/` is an upstream snapshot of `addyosmani/agent-skills`. The catalog being edited lives in the working tree's `skills/` (fork `manhquoc2013/agent-skills`); do not take skills from that snapshot to overwrite the pack.

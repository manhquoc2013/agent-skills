# INDEX — agent-skills — Knowledge Index

> Central index for humans and AI Agents.
> Document pair: `INDEX.md` (navigation + lookup) ↔ `KNOWLEDGE_BASE.md` (detailed modules, codes `KB-xxx`).
> Generated 2026-12-19 from actual workspace data (git HEAD `7e5c352`; updated the same day after the P0–P3 review round).
> Reference-library map updated 2026-12-25 after adding 13 upstream clones (`KB-113`–`KB-125`) and 6 more clones (`KB-126`–`KB-131`).
> The `knowledges/` library is **not tracked by git**. Fetch it for reference with `scripts/fetch-knowledges.ps1`.

---

## 1. System Map

```text
agent-skills/  (workspace — engineering skill catalog for AI coding agents)
│
├── INDEX.md                 ◄── you are here (master index)
├── KNOWLEDGE_BASE.md        (detailed modules: KB-001 project; KB-101..KB-131 reference libraries)
│
├── skills/                  (SKILL.md workflows — reusable assets)
├── agents/                  (review personas)
├── references/              (shared pack checklists — DIFFERENT from knowledges/)
├── docs/                    (setup guide, spec, onboarding)
│
├── knowledges/              (reference libraries — 31 open-source projects, vendored, not git-tracked)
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
│   ├── agent-skills/                  ── upstream snapshot addyosmani/agent-skills (not the working tree)
│   ├── TokenEconomizer/               ── black-box cost control: micro-skills, tool prune, loop guard
│   ├── andrej-karpathy-skills/        ── four CLAUDE.md principles: think, simplify, surgical, goals
│   ├── BA-Kit/                        ── requirements-engineering agent squad (44 agents, BM25 knowledge)
│   ├── Anthropic-Cybersecurity-Skills/ ── 818 cybersecurity skills mapped to 6 frameworks
│   ├── system_prompts_leaks/          ── documented vendor system prompts (study only)
│   ├── unslop/                        ── audit + redesign vibecoded UI into a designed interface
│   ├── gemini-skills/                 ── Gemini API/SDK skills: chat, RAG, Live, video, Genie
│   ├── apple-design-skill/            ── Apple HIG design reviewer for Flutter/RN/Tauri/Electron
│   ├── humanizer/                     ── rewrite AI-sounding prose to match a human voice
│   ├── modern-web-guidance/           ── modern web platform guidance CLI + skills
│   ├── awesome-design-md/             ── 134 DESIGN.md files extracted from brand sites
│   ├── founder-skill/                 ── 11 business-validation skills + unit-economics tools
│   ├── anthropic-skills/              ── anthropics/skills: spec, template, document + example skills
│   ├── impeccable/                    ── design vocabulary, critique/audit, 63-rule slop detector
│   ├── design-skills/                 ── 58 DESIGN.md systems + 4 Claude skills for brand-matched UI
│   ├── scientific-agent-skills/       ── 177 scientific/research skills (study only)
│   ├── 100x-engineer-skill/           ── prove-it skill: receipts, independent judge, formal checks
│   ├── open-code-review/              ── Alibaba hybrid review CLI: deterministic pipeline + LLM agent
│   └── spec-kit/                      ── GitHub Spec Kit: SDD, bug-fix, and idea-assessment processes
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
| KNOWLEDGE_BASE.md | `KNOWLEDGE_BASE.md` | Detailed modules for reading/chunking the reference library | `knowledge-base kb-101 kb-131` | INDEX.md |
| Skill catalog | `skills/` | Production workflows for agents | `skills skill.md lifecycle` | — |
| Pack checklists | `references/` | Shared checklists (testing, security, DoD, …) | `references checklists` | skills/ |
| Fetch reference library | `scripts/fetch-knowledges.ps1` | Clone/update `knowledges/` from GitHub, not committed to git | `fetch knowledges clone dry-run` | `scripts/knowledges-sources.json` |
| Upstream sources | `scripts/knowledges-sources.json` | Manifest of the 31 GitHub repos in the reference library | `knowledges-sources manifest` | — |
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
| KB-113 — TokenEconomizer | `knowledges/TokenEconomizer/` | Plugin: micro-skills, unused-tool pruning, failure-loop intervention | `tokeneconomizer cost tokens micro-skills` | (see KB-113) |
| KB-114 — Karpathy guidelines | `knowledges/andrej-karpathy-skills/` | Four principles: think before coding, simplify, surgical diffs, goals | `karpathy think simplicity surgical goals` | (see KB-114) |
| KB-115 — BA-Kit | `knowledges/BA-Kit/` | Requirements-engineering squad: 44 agents, System 2, BM25 knowledge | `ba-kit requirements elicitation agents` | (see KB-115) |
| KB-116 — Cybersecurity Skills | `knowledges/Anthropic-Cybersecurity-Skills/` | 818 cybersecurity skills, 34 domains, 6 framework mappings | `cybersecurity attack csf atlas d3fend` | (see KB-116) |
| KB-117 — System prompts leaks | `knowledges/system_prompts_leaks/` | Documented vendor system prompts for comparison of agent instructions | `system prompts leaks claude chatgpt gemini` | (see KB-117) |
| KB-118 — unslop | `knowledges/unslop/` | Audit slop, set a design direction, fix UI pass by pass | `unslop anti-slop ui redesign` | (see KB-118) |
| KB-119 — Gemini skills | `knowledges/gemini-skills/` | Gemini API, CLI, embeddings/RAG, Live, Omni Flash, Genie 4 | `gemini api rag live embeddings` | (see KB-119) |
| KB-120 — Apple Design Skill | `knowledges/apple-design-skill/` | HIG-based UI/UX reviewer for Flutter, React Native, Tauri, Electron | `apple hig design review flutter` | (see KB-120) |
| KB-121 — Humanizer | `knowledges/humanizer/` | Skill that removes AI-writing tells and can match a writing sample | `humanizer writing ai prose voice` | (see KB-121) |
| KB-122 — Modern Web Guidance | `knowledges/modern-web-guidance/` | Skills + CLI steering agents to current web-platform APIs | `modern web guidance css a11y performance` | (see KB-122) |
| KB-123 — Awesome DESIGN.md | `knowledges/awesome-design-md/` | 134 DESIGN.md analyses of brand design systems | `design.md tokens brand ui generation` | (see KB-123) |
| KB-124 — Founder skill | `knowledges/founder-skill/` | 11 skills + Python tools to test a business before launch | `founder board cfo pricing consumer panel` | (see KB-124) |
| KB-125 — Anthropic skills | `knowledges/anthropic-skills/` | Official Claude skills repo: spec, template, document and example skills | `anthropics skills spec template docx pdf` | (see KB-125) |
| KB-126 — Impeccable | `knowledges/impeccable/` | Design vocabulary + critique/audit + 63-rule detector against AI slop | `impeccable design slop critique audit` | (see KB-126) |
| KB-127 — design-skills | `knowledges/design-skills/` | 58 brand DESIGN.md files and 4 skills for brand-matched UI | `design-skills design.md stripe linear apple` | (see KB-127) |
| KB-128 — Scientific Agent Skills | `knowledges/scientific-agent-skills/` | 177 research skills for scientific packages, databases, and workflows | `k-dense scientific scanpy rdkit databases` | (see KB-128) |
| KB-129 — 100x Engineer Skill | `knowledges/100x-engineer-skill/` | Finish-the-job skill: receipts, independent judge, invariant checks | `100x cook judge ledger verification` | (see KB-129) |
| KB-130 — Open Code Review | `knowledges/open-code-review/` | Hybrid code-review CLI: deterministic file/rule pipeline + LLM agent | `ocr open-code-review alibaba delegate scan` | (see KB-130) |
| KB-131 — Spec Kit | `knowledges/spec-kit/` | GitHub toolkit for SDD, bug fixing, and idea assessment | `spec-kit specify sdd constitution converge` | (see KB-131) |

---

## 3. How to Fetch the Reference Library

```powershell
powershell -File scripts/fetch-knowledges.ps1 -DryRun
powershell -File scripts/fetch-knowledges.ps1
powershell -File scripts/fetch-knowledges.ps1 -Only ponytail
```

- All 31 libraries in `knowledges/` are currently **git clones** (shallow, single-branch). Script behavior: missing directory → fresh clone; already a git clone → shallow fetch + hard reset to the new tip; directory exists but is not a git clone → **skipped**, unless run with `-Force` (deletes and re-clones). A clone pointing at the wrong URL also needs `-Force`.
- `knowledges/skills/` is Matt Pocock's `mattpocock/skills`. Anthropic's `anthropics/skills` is cloned as `knowledges/anthropic-skills/` so the two `skills` repo names do not collide.
- **Vendoring policy:** do not copy code from `knowledges/` into `skills/`; read it only to compare designs. The only explicitly documented exception: the **MIT** data of UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`) is vendored in `skills/frontend-ui-engineering/` (`data/`, `scripts/`, `scripts/search.py`), together with `data/data-provenance.json` and `data/google-font-licenses.json`; when updating, keep the MIT license attribution (Next Level Builder).
- Each repo in `knowledges/` keeps its own LICENSE. Licenses read: MIT (ponytail, ui-ux-pro-max-skill, superpowers, skills, loop-engineering, gsd-core, claude-code-best-practice, taste-skill, gsap-skills, agent-skills, TokenEconomizer, apple-design-skill, humanizer, awesome-design-md, founder-skill, design-skills, scientific-agent-skills `LICENSE.md`, 100x-engineer-skill, spec-kit); MIT stated in README with no `LICENSE` file (andrej-karpathy-skills); Apache-2.0 (caveman since 3.0.0, which also keeps `LICENSE-MIT` and `TRADEMARKS.md`; playwright-cli, © Microsoft — keep attribution/NOTICE; Anthropic-Cybersecurity-Skills; gemini-skills; modern-web-guidance; anthropic-skills per-skill `LICENSE.txt` files, e.g. `skills/pdf/LICENSE.txt`; impeccable; open-code-review); CC BY 4.0 (unslop); CC BY-NC 4.0 (BA-Kit — NonCommercial, do not vendor into this pack); CC0 1.0 (system_prompts_leaks; the collection license does not grant rights in the underlying vendor prompts). Still open `LICENSE` in the clone before reusing code from a library not listed as read.

### Adoption status

Compared during the 2026-12-19 review and re-checked the same day against the local clones. "Freshness" compares upstream data/commit against the workspace copy: **no library has a recorded drift**. `ui-ux-pro-max-skill` is aligned — the host `skills/frontend-ui-engineering/data/catalog-summary.json` (`verifiedAt 2026-11-26`) matches upstream counts, CSV row counts and stack files. `gsap-skills` is stable but dormant upstream (last commit 2026-04-21). The 2026-12-25 mechanism-upgrade round ported the concepts listed below; no new library was vendored, and the four read-only libraries were mined for design ideas only.

| Repo | License | Unique mechanism | Adopted? | Target files in host | Freshness |
|---|---|---|---|---|---|
| `ponytail` | MIT | Lazy senior-dev: the smallest rung that still suffices, 4-part review, ledger `shortcut: <ceiling>, <upgrade trigger>`; 7 skills, `hooks/band/ledger.js` gain ledger, `hooks/ponytail-activate.js` + `ponytail-mode-tracker.js` hooks, `ponytail-audit` | Partial (rung ladder, shortcut marker, mode hook, gain ledger, bounded review rounds) | `skills/code-simplification/SKILL.md`, `skills/technical-debt-and-shortcuts/SKILL.md`, `skills/code-review-and-quality/SKILL.md`, `hooks/agent-mode-hook.js`, `scripts/scan-debt.js` | Stable (local clone) |
| `ui-ux-pro-max-skill` | MIT | BM25 search + design system generation from project requirements | Yes (vendored MIT, with attribution) | `skills/frontend-ui-engineering/data/`, `skills/frontend-ui-engineering/scripts/`, `skills/frontend-ui-engineering/scripts/search.py`, `scripts/ui-search.*` | Aligned: host `catalog-summary.json` (`verifiedAt 2026-11-26`) = upstream — 89 styles (80 searchable), 194 profiles, 141 UX guidelines, 23 stacks, 20 motion presets; generated `data-provenance.json` 2026-08-13 on both sides |
| `superpowers` | MIT | Brainstorm → spec → plan → TDD; subagent-driven development; writing-skills (TDD for skills) | Partial | `skills/test-driven-development/`, `skills/verification-before-completion/`, `skills/dispatching-parallel-agents/`, `skills/receiving-code-review/`, `skills/doubt-driven-development/`, `references/orchestration-patterns.md` (pattern 6), `docs/skill-anatomy.md` (Skill-Authoring TDD) | Stable (local clone) |
| `skills` (Matt Pocock) | MIT | Grill requirements + glossary/shared language against misalignment | Partial (two-axis review, seam agreement added) | `skills/interview-me/SKILL.md`, `skills/document-clarification/SKILL.md`, `skills/context-engineering/SKILL.md` (glossary `CONTEXT.md`), `skills/code-review-and-quality/references/two-axis-review.md`, `skills/test-driven-development/SKILL.md` | Stable (local clone) |
| `loop-engineering` | MIT | Operating loop around a codebase: triage/gate, isolated worktrees, L1→L3 ladder, `STATE.md`; **code-level**: 17 packages under `tools/` (`loop-audit`/`readiness-core` scorer, `loop-gate`, `loop-cost`, `loop-worktree`, `loop-sandbox`, `loop-metrics`, `mcp-server`, …), `patterns/registry.yaml` + `registry.schema.json`, 8 patterns | Partial — concepts only (autonomy ladder, attempt ledger, budget gate, constraint deny-list); no tooling ported | `skills/autonomous-agent-workflow/SKILL.md`, `references/orchestration-patterns.md` (autonomy ladder), `references/state-and-context.md`, `plugin-context.md` | Stable (local clone; commit 2026-12-19) |
| `gsd-core` | MIT | Phase loop Discuss → Plan → Execute → Verify → Ship; `STATE.md`/`CONTEXT.md` persist across sessions. **Code-level**: 73 skills, 73 commands, 36 agents + 29 `.compact` variants, 50 hook scripts (`gsd-secret-read-guard.js`, injection scanner, context-monitor, autopause), 1200+ test files | Partial — STATE/CONTEXT + task-plan frontmatter, plan-checker, autopause concepts; hooks and `.compact` agents not adopted | `references/state-and-context.md`, `skills/planning-and-task-breakdown/SKILL.md`, `skills/context-engineering/SKILL.md`, `skills/autonomous-agent-workflow/SKILL.md` | Stable (local clone; v1.25.0, commit 2026-12-19) |
| `claude-code-best-practice` | MIT | Claude Code best practices: subagent/command/skill/hook/memory, settings precedence | Partial | `docs/agents.md`, `agents/`, `references/orchestration-patterns.md`, `hooks/` | Stable (local clone) |
| `caveman` | Apache-2.0 (since 3.0.0; keeps `LICENSE-MIT` + `TRADEMARKS.md`) | Say less, read less, verbatim payload; **code-level**: Go proxy/engine, `trim-2` inline path + `caveman_retrieve`, 22 skills, 8 commands | Partial (concepts: safe memory compression, narrowest-layer fix) | `skills/context-engineering/SKILL.md`, `skills/debugging-and-error-recovery/SKILL.md` | Stable (local clone) |
| `playwright-cli` | Apache-2.0 (© Microsoft) | Token-efficient browser CLI + session/snapshot; **code-level**: thin wrapper over `playwright-core` CLI, 10 references, `skillCheck.js` installed-skill version check, `--json` error contract | Partial (fallback + `--json` error contract, session rule) | `skills/browser-testing-with-devtools/SKILL.md` (Playwright CLI fallback) | Stable (local clone; v0.1.27) |
| `taste-skill` | MIT | Art direction + copy + browser check against generic UI; **code-level**: Stop hook `scripts/gate.mjs --hook`, local `look.mjs`/`style.mjs` checks, 43 reference files in `references/` (99 markdown repo-wide), 13 JSON libraries in `library/`, `scripts/consistency.mjs` | Partial (concepts: anti-generic blocklist) | `skills/frontend-ui-engineering/SKILL.md` | Stable (local clone) |
| `gsap-skills` | MIT | Official GSAP skills: timeline, ScrollTrigger, React/Vue/Svelte | Yes (adapted into host skill; directional rotation, `gsap.defaults()`, `svgOrigin` added 2026-12-25) | `skills/animation-with-gsap/SKILL.md`, `skills/animation-with-gsap/references/gsap-api-cheatsheet.md` | Stable (local clone) |
| `agent-skills` (Addy Osmani) | MIT | Upstream snapshot of the original pack for comparison | No (comparison only) | `skills/`, `agents/`, `references/` of the fork | Snapshot clone `702dac3`; not auto-synced |
| `TokenEconomizer` | MIT | Micro-skills, unused-tool pruning, failure-loop intervention across sessions | Partial (concepts: fact lifecycle, loop guard) | `skills/context-engineering/SKILL.md`, `skills/debugging-and-error-recovery/SKILL.md` | Stable (local clone `7cdeb26`) |
| `andrej-karpathy-skills` | MIT (README; no LICENSE file) | Four principles in `CLAUDE.md`: think, simplify, surgical, goal-driven | Partial (concepts: changed-line trace, senior self-check, step→verify) | `skills/incremental-implementation/SKILL.md`, `skills/code-simplification/SKILL.md`, `skills/planning-and-task-breakdown/SKILL.md` | Stable (local clone `2c60614`) |
| `BA-Kit` | CC BY-NC 4.0 | 44 BA agents, System 2 reflection, 831-entry knowledge engine | Partial (design ideas only; NonCommercial) | `skills/interview-me/SKILL.md`, `skills/doubt-driven-development/SKILL.md` | Stable (local clone `8c17ff3`) |
| `Anthropic-Cybersecurity-Skills` | Apache-2.0 | 818 skills, 34 domains, ATT&CK/CSF/ATLAS/D3FEND/AI RMF/F3 | Partial (design ideas only: omit-rather-than-guess) | `skills/security-and-hardening/SKILL.md` | Stable (local clone `87435c9`) |
| `system_prompts_leaks` | CC0 1.0 (collection) | Catalog of captured vendor system prompts | Partial (design ideas only: provenance blocks) | `skills/context-engineering/SKILL.md`, `skills/source-driven-development/SKILL.md` | Stable (local clone `b0a3126`) |
| `unslop` | CC BY 4.0 | Audit slop → direction → ordered redesign passes | Partial (concepts: slop gate, ordered passes; CC BY 4.0 credit kept) | `skills/frontend-ui-engineering/SKILL.md` | Stable (local clone `7b01aa9`) |
| `gemini-skills` | Apache-2.0 | Six Gemini API/SDK/Live/world skills | Partial (concepts: substitution table, version gate) | `skills/deprecation-and-migration/SKILL.md`, `skills/api-and-interface-design/SKILL.md` | Stable (local clone `f4f25e3`) |
| `apple-design-skill` | MIT | HIG review + platform translation for Flutter/RN/Tauri/Electron | Partial (concepts: measured contrast, verified citations) | `skills/accessibility-engineering/SKILL.md` | Stable (local clone `1a49b22`) |
| `humanizer` | MIT | 26 writing-pattern checks; optional voice match from a sample | Partial (concepts: protect list) | `skills/documentation-and-adrs/SKILL.md` | Stable (local clone `772ddef`) |
| `modern-web-guidance` | Apache-2.0 | CLI search/retrieve/legacy-scan + two skills | Partial (concepts: platform capability currency) | `skills/frontend-ui-engineering/SKILL.md` | Stable (local clone `f86bda7`) |
| `awesome-design-md` | MIT | 134 DESIGN.md files for agent-readable visual systems | Partial (concepts: `DESIGN.md` doc type) | `skills/documentation-and-adrs/SKILL.md`, `skills/frontend-ui-engineering/SKILL.md` | Stable (local clone `990a5dc`) |
| `founder-skill` | MIT | 11 founder skills + stdlib Python unit-economics/panel tools | Partial (concepts: computed verdict, honest limits) | `skills/idea-refine/SKILL.md` | Stable (local clone `fd9385b`) |
| `anthropic-skills` | Apache-2.0 (per-skill LICENSE.txt; no root LICENSE) | Official Claude skills: spec, template, document + example skills | Partial (concepts: blind 3-arm eval) | `skills/skill-authoring/SKILL.md` | Stable (local clone `719bc4d`) |
| `impeccable` | Apache-2.0 | 24 design commands, critique/audit, 63-rule detector, live browser iterate | Partial (concepts: deterministic design-detector gate) | `skills/ci-cd-and-automation/SKILL.md` | Stable (local clone `dfc1d23`) |
| `design-skills` | MIT (LICENSE copyright VoltAgent) | 58 DESIGN.md files + build-ui/redesign/create-design-md/design-tokens | Partial (concepts: `DESIGN.md` contract, refinement vs redesign) | `skills/frontend-ui-engineering/SKILL.md` | Stable (local clone `20401e5`) |
| `scientific-agent-skills` | MIT (repo; per-skill `license` field) | 177 scientific/research skills, 100+ databases | Partial (design ideas only: structural contract for scripts) | `skills/skill-authoring/SKILL.md` | Stable (local clone `e4e38c1`) |
| `100x-engineer-skill` | MIT | Prove-it workflow: receipts, independent judge, invariant ledger | Partial (concepts: claim ledger, mutation proof, evidence-not-summary) | `skills/verification-before-completion/SKILL.md`, `skills/test-driven-development/SKILL.md`, `skills/code-review-and-quality/SKILL.md` | Stable (local clone `48e3769`) |
| `open-code-review` | Apache-2.0 | Hybrid review CLI + native/delegate skills | Partial (concepts: finding schema, large-diff-to-disk, deterministic/judgment split) | `skills/code-review-and-quality/SKILL.md`, `skills/dispatching-parallel-agents/SKILL.md` | Stable (local clone `c11be7a`) |
| `spec-kit` | MIT | SDD + bug-fix + idea-assessment processes via `specify` CLI | Partial (concepts: project constitution, Go/Clarify/Kill decision line) | `skills/spec-driven-development/SKILL.md`, `skills/idea-refine/SKILL.md` | Stable (local clone `571736d`) |

---

## 4. Gaps / Open Questions

1. The Part B descriptions in `KNOWLEDGE_BASE.md` are README-based plus a 2026-12-19 directory/code survey for the libraries where the value sits in code (ponytail, loop-engineering, gsd-core, caveman, playwright-cli, taste-skill). The 13 libraries added earlier on 2026-12-25 (KB-113–KB-125) and the 6 added later the same day (KB-126–KB-131) are README + LICENSE surveys only. Deep source reading and tests have not been done for every library yet.
2. All 31 libraries in `knowledges/` are git clones (no extracted-directory snapshots remain); restore/update with `fetch-knowledges.ps1` (PowerShell only). The vendored UI UX Pro Max data in `skills/frontend-ui-engineering/data/` is **aligned** with upstream: `catalog-summary.json` is `verifiedAt 2026-11-26` (89 styles / 80 searchable, 194 profiles, 141 UX guidelines, 23 stacks, 20 motion presets) on both sides — no sync debt.
3. Historical records in `docs/intel/` still mention `docs/references/` — those are old logs, not a currently valid path.
4. `references/` and `knowledges/` are easy to confuse; new contributors should read section 1 before editing skills.
5. `knowledges/agent-skills/` is an upstream snapshot of `addyosmani/agent-skills`. The catalog being edited lives in the working tree's `skills/` (fork `manhquoc2013/agent-skills`); do not take skills from that snapshot to overwrite the pack.
6. `knowledges/anthropic-skills/` is `anthropics/skills`. `knowledges/skills/` remains Matt Pocock's `mattpocock/skills`.
7. `BA-Kit` is CC BY-NC 4.0. Keep it as a read-only study copy; do not vendor it into this pack.
8. `Anthropic-Cybersecurity-Skills` includes offensive and dual-use material for authorized testing. Keep it as a read-only study copy; do not copy those skills into `skills/`.
9. `system_prompts_leaks` is a catalog of captured vendor prompts. Use it to compare instruction design; do not paste those prompts into this pack.
10. `scientific-agent-skills` covers biology, chemistry, medicine, and related research workflows. Keep it as a read-only study copy; do not copy those skills into `skills/`. Individual skills may declare a license other than the repo MIT `LICENSE.md`.

# Agent Skills

**Production-grade engineering skills for AI coding agents.**

Skills encode the workflows, quality gates, and best practices that senior engineers use when building software. These ones are packaged so AI agents follow them consistently across every phase of development.

<a href="https://trendshift.io/repositories/25200" target="_blank"><img src="https://trendshift.io/api/badge/repositories/25200" alt="addyosmani%2Fagent-skills | Trendshift" style="width: 250px; height: 55px;" width="250" height="55"/></a>

![Addy's Agent Skills](https://addyosmani.com/assets/images/addys-agent-skills.jpg)

```
  DEFINE          PLAN           BUILD          VERIFY         REVIEW          SHIP
 ┌──────┐      ┌──────┐      ┌──────┐      ┌──────┐      ┌──────┐      ┌──────┐
 │ Idea │ ───▶ │ Spec │ ───▶ │ Code │ ───▶ │ Test │ ───▶ │  QA  │ ───▶ │  Go  │
 │Refine│      │  PRD │      │ Impl │      │Debug │      │ Gate │      │ Live │
 └──────┘      └──────┘      └──────┘      └──────┘      └──────┘      └──────┘
  /s-spec        /s-plan        /s-build      /s-test       /s-review     /s-ship
```

---

## Commands

15 slash commands that map to the development lifecycle. Each one activates the right skills automatically.

| What you're doing | Command | Key principle |
|-------------------|---------|---------------|
| Full autonomous autopilot | `/s-agent` | Interview popup, spec, plan, sub-agents & self-healing TDD |
| Define what to build | `/s-spec` | Spec before code |
| Plan how to build it | `/s-plan` | Small, atomic tasks |
| Build incrementally | `/s-build` | One slice at a time |
| Prove it works | `/s-test` | Tests are proof |
| Debug & root cause | `/s-debug` | Fix root causes, not symptoms (use `--find` to diagnose only) |
| Set the quality bar | `/s-guard` | Decide it once, enforce it everywhere |
| Track technical debt | `/s-debt` | Deliberate shortcuts, zero rot |
| Review before merge | `/s-review` | Improve code health |
| Audit web performance | `/s-perf` | Measure before you optimize |
| Simplify the code | `/s-simplify` | Clarity over cleverness |
| Ship to production | `/s-ship` | Faster is safer |
| Shape clean commits or a PR | `/s-commit` | One intent per commit, verified before staging |
| Write or update documentation | `/s-doc` | Ground every doc and ADR in the repository |
| Harden or audit security | `/s-security` | Threat-modeled findings with evidence |

Works across 15+ environments (Claude Code, Cursor, OpenCode, Codex, Antigravity, Copilot, Windsurf, Cline, Gemini CLI). See [INSTALL.md](INSTALL.md) for full setup guides and uninstallation instructions.

Want fewer manual steps once the spec exists? **`/s-build auto`** generates the plan and implements every task in a single approved pass — you approve the plan once, then it runs autonomously. It removes the human stepping *between* tasks, not the verification: every task is still test-driven and committed individually, and it pauses on failures or risky steps.

Skills also activate automatically based on what you're doing — designing an API triggers `api-and-interface-design`, building UI triggers `frontend-ui-engineering`, and so on.

Need instant, deterministic design intelligence? Query the embedded zero-dependency UI search engine at any time:
```bash
./scripts/ui-search.sh "fintech crypto dashboard" --design-system --persist -p "MyFintech"
```

---

## Runtime contract & routing

Installed plugins and extensions load [`plugin-context.md`](plugin-context.md) from the repo root as their runtime contract. [`AGENTS.md`](AGENTS.md) and [`CLAUDE.md`](CLAUDE.md) are contributor guides for this repository itself and are not loaded into installed harnesses.

Routing has one canonical router: [`skills/using-agent-skills/SKILL.md`](skills/using-agent-skills/SKILL.md). A `SessionStart` hook injects it — the Claude Code plugin registers `hooks/hooks.json` → `hooks/session-start.js`, and `.cursor/hooks.json` runs the same script for Cursor. Commands have one canonical source, `commands/*.toml` (15 commands); `.claude/commands/*.md` and `.gemini/commands/*.toml` are generated from it by `node scripts/sync-commands.js` during the build.

---

## Quick Start

**Fastest path — any agent, one command.** The open [skills CLI](https://github.com/vercel-labs/skills) installs into 70+ agents (Claude Code, Cursor, Codex, Copilot, Cline, and more):

```bash
npx skills add manhquoc2013/agent-skills            # install all 37 skills
npx skills add manhquoc2013/agent-skills --list     # browse before installing
```

Or grab individual skills:

```bash
npx skills add manhquoc2013/agent-skills --skill code-review-and-quality   # five-axis review before merge
npx skills add manhquoc2013/agent-skills --skill interview-me              # requirements interrogation, one question at a time
npx skills add manhquoc2013/agent-skills --skill test-driven-development   # red-green-refactor, enforced
```

> **Installing one skill?** A per-skill `npx` install copies only
> `skills/<name>/`, not the repo-level `references/` directory. The skill still
> works, but paths to supplementary shared checklists are unavailable. Use a
> whole-repo integration, clone the repository, or copy the needed checklist into
> a `references/` directory inside the installed skill. This portability gap is
> tracked in [#361](https://github.com/addyosmani/agent-skills/issues/361).

Prefer a native integration? Pick your tool below.

<details>
<summary><b>Claude Code (recommended)</b></summary>

**Marketplace install:**

```
/plugin marketplace add manhquoc2013/agent-skills
/plugin install agent-skills@addy-agent-skills
```

> **SSH errors?** The marketplace clones repos via SSH. If you don't have SSH keys set up on GitHub, either [add your SSH key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account) or use the full HTTPS URL to force HTTPS cloning during the marketplace-add step:
> ```bash
> /plugin marketplace add https://github.com/manhquoc2013/agent-skills.git
> /plugin install agent-skills@addy-agent-skills
> ```
>
> If `/plugin install` still fails with `git@github.com: Permission denied (publickey)` on Windows or macOS, the recommended workaround is to configure Git once to rewrite GitHub SSH URLs to HTTPS for subprocess clones:
> ```bash
> git config --global url."https://github.com/".insteadOf git@github.com:
> ```

**Local / development:**

```bash
git clone https://github.com/manhquoc2013/agent-skills.git
claude --plugin-dir /path/to/agent-skills
```

</details>

<details>
<summary><b>Cursor</b></summary>

This repo ships generated `.cursor/` files: `.cursor/rules/agent-skills.mdc` (always-on senior engineering rules) and `.cursor/hooks.json` (a `SessionStart` hook that runs `hooks/session-start.js` and injects the `using-agent-skills` router). In your own project, put workflow skills under `.cursor/skills/` (sync from `skills/`), keep `.cursor/rules/*.mdc` for short policies, and do not paste full skills into rules. The installer also writes short `/s-*` alias skills (`disable-model-invocation: true`) into `.cursor/skills/`. See [docs/cursor-setup.md](docs/cursor-setup.md).

</details>

<details>
<summary><b>Antigravity CLI</b></summary>

Install as a native plugin for skills and subagents. Short `/s-*` commands are skill wrappers in `~/.gemini/config/skills` (IDE) and `~/.gemini/antigravity-cli/skills` (CLI), because affected Antigravity releases do not surface `commands/*.toml` as slash commands. See [docs/antigravity-setup.md](docs/antigravity-setup.md#lifecycle-workflows-and-command-compatibility).

**Install from the repo:**

```bash
agy plugin install https://github.com/manhquoc2013/agent-skills.git
```

**Install from a local clone:**

```bash
git clone https://github.com/manhquoc2013/agent-skills.git
agy plugin install ./agent-skills
```

</details>

<details>
<summary><b>Gemini CLI</b></summary>

Install as native skills for auto-discovery, or add to `GEMINI.md` for persistent context. See [docs/gemini-cli-setup.md](docs/gemini-cli-setup.md).

**Install from the repo:**

```bash
gemini skills install https://github.com/manhquoc2013/agent-skills.git --path skills
```

**Install from a local clone:**

```bash
gemini skills install ./agent-skills/skills/
```

</details>

<details>
<summary><b>Windsurf</b></summary>

Add skill contents to your Windsurf rules configuration. See [docs/windsurf-setup.md](docs/windsurf-setup.md).

</details>

<details>
<summary><b>OpenCode</b></summary>

Copy skills to `.opencode/skills/` (or `~/.config/opencode/skills/`), add a project-local `AGENTS.md`, and use the built-in `skill` tool for agent-driven execution. Optional slash commands can be added under `.opencode/commands/`.

See [docs/opencode-setup.md](docs/opencode-setup.md).

</details>

<details>
<summary><b>GitHub Copilot</b></summary>

Use agent definitions from `agents/` as Copilot personas and skill content in `.github/copilot-instructions.md`. The lifecycle slash commands (`/s-spec`, `/s-plan`, `/s-build`, `/s-test`, `/s-review`, `/s-ship`) are Claude Code commands and do not appear in Copilot; invoke the skills by name (`/spec-driven-development`, …) instead. See [docs/copilot-setup.md](docs/copilot-setup.md).

Using the standalone `copilot` CLI? Install it as a plugin — see [docs/copilot-cli-setup.md](docs/copilot-cli-setup.md).

</details>

<details>
  <summary><b>Kiro IDE & CLI </b></summary>
  Skills for Kiro reside under ".kiro/skills/" and can be stored under Project or Global level. Kiro also supports Agents.md. See Kiro docs at https://kiro.dev/docs/skills/
</details>

<details>
<summary><b>Codex</b></summary>

Install as a native Codex plugin (Codex CLI v0.122+):

```bash
codex plugin marketplace add manhquoc2013/agent-skills
codex plugin add agent-skills@agent-skills
```

The first command registers the marketplace; the second installs the plugin. Codex reads the root `skills/` directory directly through `.codex-plugin/plugin.json`. Once installed, invoke skills in chat using `@` (e.g., `@spec-driven-development`). See [docs/codex-setup.md](docs/codex-setup.md) for local installation and troubleshooting.

</details>

<details>
<summary><b>Command Code</b></summary>

Install natively with the built-in `cmd skills` command. Command Code clones the repo, discovers every `SKILL.md`, and installs into `.commandcode/skills/`:

```bash
cmd skills add manhquoc2013/agent-skills            # pick skills to install (project)
cmd skills add manhquoc2013/agent-skills --global   # install for all projects (~/.commandcode/skills/)
cmd skills add manhquoc2013/agent-skills -s spec-driven-development  # install a specific skill
```

Installed skills show up in the TUI slash menu, e.g. `/spec-driven-development`. See [docs/commandcode-setup.md](docs/commandcode-setup.md).

</details>

<details>
<summary><b>Other Agents</b></summary>

Skills are plain Markdown - they work with any agent that accepts system prompts or instruction files. See [docs/getting-started.md](docs/getting-started.md) for setup and [docs/usage-guide.md](docs/usage-guide.md) for a task-oriented walkthrough of every skill and command. Hosts that install the pack but aren't listed above are in [docs/other-hosts.md](docs/other-hosts.md).

</details>



---

## Adoption

Already installed? How you roll the pack out depends on your codebase. The **[Adoption Guide](docs/adoption-guide.md)** covers two paths: the full lifecycle from day one for a greenfield project, or an incremental, verification-first rollout for an established codebase.

---

## All 37 Skills

The commands above are entry points. The pack includes 37 skills total — 36 lifecycle skills plus the `using-agent-skills` meta-skill. Each skill is a structured workflow with steps, verification gates, and anti-rationalization tables. You can also reference any skill directly.

### Meta - Discover which skill applies

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [using-agent-skills](skills/using-agent-skills/SKILL.md) | Maps incoming work to the right skill workflow and defines shared operating rules | Starting a session or deciding which skill applies |
| [autonomous-agent-workflow](skills/autonomous-agent-workflow/SKILL.md) | End-to-end autonomous engineering — interactive interview modal, spec & plan generation, sub-agent dispatch, self-healing TDD, multi-specialist review | Running complex features or long-running tasks on full autopilot |
| [skill-authoring](skills/skill-authoring/SKILL.md) | Authors and hardens skills, slash commands, personas, and instruction docs through a test-driven loop of baseline failure, minimal change, loophole closure, and pressure cases | Writing or revising a SKILL.md, command, persona, rules doc, or a skill description that never triggers |

### Define - Clarify what to build

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [interview-me](skills/interview-me/SKILL.md) | One-question-at-a-time interview that extracts what the user actually wants instead of what they think they should want, until ~95% confidence | The ask is underspecified, or the user invokes "interview me" / "grill me" |
| [idea-refine](skills/idea-refine/SKILL.md) | Structured divergent/convergent thinking to turn vague ideas into concrete proposals | You have a rough concept that needs exploration |
| [document-clarification](skills/document-clarification/SKILL.md) | Turn the ambiguities in an existing spec, requirements document, PRD, or ticket into a structured question list with evidence, severity, and a suggested default | A document exists but its open points must be settled before planning or implementation |
| [spec-driven-development](skills/spec-driven-development/SKILL.md) | Write a PRD covering objectives, commands, structure, code style, testing, and boundaries before any code | Starting a new project, feature, or significant change |
| [constraint-driven-development](skills/constraint-driven-development/SKILL.md) | Interviews you for a quality bar with sane default thresholds, writes CONSTRAINTS.md, places each check by cost, and catches agents silencing checks or skipping tests to get green | No standards are written down, or an agent is producing more than anyone reads |
| [codebase-onboarding](skills/codebase-onboarding/SKILL.md) | Explains how existing code works and analyzes impact before changing it — entry points, request and data flows, where behavior lives | Onboarding to an unfamiliar codebase, explaining how a feature works, or asking what breaks if you change something |

### Plan - Break it down

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [planning-and-task-breakdown](skills/planning-and-task-breakdown/SKILL.md) | Decompose specs into small, verifiable tasks with acceptance criteria and dependency ordering | You have a spec and need implementable units |

### Build - Write the code

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [incremental-implementation](skills/incremental-implementation/SKILL.md) | Thin vertical slices - implement, test, verify, commit. Feature flags, safe defaults, rollback-friendly changes | Any change touching more than one file |
| [test-driven-development](skills/test-driven-development/SKILL.md) | Red-Green-Refactor, test pyramid (80/15/5), test sizes, DAMP over DRY, Beyonce Rule, browser testing | Implementing logic, fixing bugs, or changing behavior |
| [context-engineering](skills/context-engineering/SKILL.md) | Feed agents the right information at the right time - rules files, context packing, MCP integrations | Starting a session, switching tasks, or when output quality drops |
| [source-driven-development](skills/source-driven-development/SKILL.md) | Ground every framework decision in official documentation - verify, cite sources, flag what's unverified | You want authoritative, source-cited code for any framework or library |
| [doubt-driven-development](skills/doubt-driven-development/SKILL.md) | Adversarial fresh-context review of every non-trivial decision in-flight - CLAIM → EXTRACT → DOUBT → RECONCILE → STOP, with optional user-authorized cross-model escalation | Stakes are high (production, security, irreversible), working in unfamiliar code, or a confident output is cheaper to verify now than to debug later |
| [frontend-ui-engineering](skills/frontend-ui-engineering/SKILL.md) | Component architecture, deterministic design intelligence (79 styles, 192 reasoning profiles, 192 palettes, 74 typography pairings, 22 stacks), state management, responsive design, WCAG 2.1 AA | Building or modifying user-facing interfaces |
| [api-and-interface-design](skills/api-and-interface-design/SKILL.md) | Contract-first design, Hyrum's Law, One-Version Rule, error semantics, boundary validation | Designing APIs, module boundaries, or public interfaces |
| [dispatching-parallel-agents](skills/dispatching-parallel-agents/SKILL.md) | One agent per independent problem domain, parallel dispatch, hand-built briefs, coordinator integrates and verifies | Two or more independent tasks or failures that share no state or dependency |
| [dependency-upgrades](skills/dependency-upgrades/SKILL.md) | Upgrades third-party dependencies and reviews the upgrade: changelog and migration guide, lockfile diff, Dependabot/Renovate PR, CVE upgrade | Bumping a package (patch, minor, or major) or reviewing a dependency upgrade PR |
| [animation-with-gsap](skills/animation-with-gsap/SKILL.md) | Implements and debugs GSAP web animation — tweens, timelines, ScrollTrigger, plugins, React useGSAP cleanup, reduced-motion, transform-only performance | Animating elements with GSAP, sequencing a reveal, or fixing janky/leaking ScrollTrigger motion |

### Verify - Prove it works

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [browser-testing-with-devtools](skills/browser-testing-with-devtools/SKILL.md) | Chrome DevTools MCP for live runtime data - DOM inspection, console logs, network traces, performance profiling | Building or debugging anything that runs in a browser |
| [debugging-and-error-recovery](skills/debugging-and-error-recovery/SKILL.md) | Five-step triage: reproduce, localize, reduce, fix, guard. Stop-the-line rule, safe fallbacks | Tests fail, builds break, or behavior is unexpected |
| [verification-before-completion](skills/verification-before-completion/SKILL.md) | Evidence before claims - run the check, read the output, cite it, only then report status | About to mark work done, commit, or open a PR without a fresh verification run |

### Review - Quality gates before merge

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [code-review-and-quality](skills/code-review-and-quality/SKILL.md) | Five-axis review, change sizing (~100 lines), severity labels (Nit/Optional/FYI), review speed norms, splitting strategies | Before merging any change |
| [receiving-code-review](skills/receiving-code-review/SKILL.md) | Verify feedback before implementing, reasoned pushback over performative agreement, clarify-then-fix ordering | Responding to review comments or implementing reviewer suggestions |
| [code-simplification](skills/code-simplification/SKILL.md) | Chesterton's Fence, Rule of 500, reduce complexity while preserving exact behavior | Code works but is harder to read or maintain than it should be |
| [technical-debt-and-shortcuts](skills/technical-debt-and-shortcuts/SKILL.md) | Mark, track, and audit deliberate shortcuts with ceilings and upgrade triggers | Taking deliberate shortcuts, deferring work, or auditing technical debt |
| [security-and-hardening](skills/security-and-hardening/SKILL.md) | OWASP Top 10 prevention, auth patterns, secrets management, dependency auditing, three-tier boundary system | Handling user input, auth, data storage, or external integrations |
| [performance-optimization](skills/performance-optimization/SKILL.md) | Measure-first approach - Core Web Vitals targets, profiling workflows, bundle analysis, anti-pattern detection | Performance requirements exist or you suspect regressions |
| [accessibility-engineering](skills/accessibility-engineering/SKILL.md) | Audits existing interfaces for WCAG 2.2 AA conformance and remediates verified violations — keyboard, screen reader, ARIA, contrast, axe-core/pa11y triage | A WCAG/a11y audit or accessibility review is requested, or a release needs an accessibility sign-off |

### Ship - Deploy with confidence

| Skill | What It Does | Use When |
|-------|-------------|----------|
| [git-workflow-and-versioning](skills/git-workflow-and-versioning/SKILL.md) | Trunk-based development, atomic commits, change sizing (~100 lines), the commit-as-save-point pattern | Making any code change (always) |
| [ci-cd-and-automation](skills/ci-cd-and-automation/SKILL.md) | Shift Left, Faster is Safer, feature flags, quality gate pipelines, failure feedback loops | Setting up or modifying build and deploy pipelines |
| [deprecation-and-migration](skills/deprecation-and-migration/SKILL.md) | Code-as-liability mindset, compulsory vs advisory deprecation, migration patterns, zombie code removal | Removing old systems, migrating users, or sunsetting features |
| [documentation-and-adrs](skills/documentation-and-adrs/SKILL.md) | Architecture Decision Records, API docs, inline documentation standards - document the *why* | Making architectural decisions, changing APIs, or shipping features |
| [observability-and-instrumentation](skills/observability-and-instrumentation/SKILL.md) | Structured logging, RED metrics, OpenTelemetry tracing, symptom-based alerting - instrument as you build | Adding telemetry, or shipping anything that runs in production |
| [shipping-and-launch](skills/shipping-and-launch/SKILL.md) | Pre-launch checklists, feature flag lifecycle, staged rollouts, rollback procedures, monitoring setup | Preparing to deploy to production |
| [incident-response](skills/incident-response/SKILL.md) | Guides live production incident response from first alert to blameless postmortem — severity, roles, mitigation levers, status updates, action items | Production is down or degraded, you are mitigating an outage, or writing an incident timeline or postmortem |

---

## Agent Personas

Pre-configured specialist personas for targeted reviews:

| Agent | Role | Perspective |
|-------|------|-------------|
| [code-reviewer](agents/code-reviewer.md) | Senior Staff Engineer | Five-axis code review with "would a staff engineer approve this?" standard |
| [test-engineer](agents/test-engineer.md) | QA Specialist | Test strategy, coverage analysis, and the Prove-It pattern |
| [security-auditor](agents/security-auditor.md) | Security Engineer | Vulnerability detection, threat modeling, OWASP assessment |
| [web-performance-auditor](agents/web-performance-auditor.md) | Web Performance Engineer | Core Web Vitals audit with Quick/Deep modes and a metric-honesty rule; run it via `/s-perf` |
| [accessibility-auditor](agents/accessibility-auditor.md) | Accessibility Engineer | WCAG 2.2 AA audit — keyboard, screen reader, contrast, ARIA; applies the `accessibility-engineering` skill |

See [docs/agents.md](docs/agents.md) for the decision matrix, orchestration rules, and how personas compose with skills and slash commands.

---

## Reference Checklists

Quick-reference material that skills pull in when needed:

| Reference | Covers |
|-----------|--------|
| [definition-of-done.md](references/definition-of-done.md) | Project-wide standing bar every change clears, contrasted with per-task acceptance criteria |
| [testing-patterns.md](references/testing-patterns.md) | Test structure, naming, mocking, React/API/E2E examples, anti-patterns (JavaScript/TypeScript) |
| [security-checklist.md](references/security-checklist.md) | Pre-commit checks, auth, input validation, headers, CORS, OWASP Top 10 |
| [performance-checklist.md](references/performance-checklist.md) | Core Web Vitals targets, frontend/backend checklists, measurement commands |
| [accessibility-checklist.md](references/accessibility-checklist.md) | Keyboard nav, screen readers, visual design, ARIA, testing tools |
| [observability-checklist.md](references/observability-checklist.md) | On-call questions, structured logging, RED/USE metrics, tracing, symptom-based alerting, pre-launch gate |
| [orchestration-patterns.md](references/orchestration-patterns.md) | Endorsed multi-persona orchestration patterns, anti-patterns, and the "personas don't invoke personas" rule |

---

## How Skills Work

Every skill follows a consistent anatomy:

```
┌─────────────────────────────────────────────────┐
│  SKILL.md                                       │
│                                                 │
│  ┌─ Frontmatter ─────────────────────────────┐  │
│  │ name: lowercase-hyphen-name               │  │
│  │ description: Guides agents through [task].│  │
│  │              Use when…                    │  │
│  └───────────────────────────────────────────┘  │                                                                                                
│  Overview         → What this skill does        │
│  When to Use      → Triggering conditions       │
│  Process          → Step-by-step workflow       │
│  Rationalizations → Excuses + rebuttals         │
│  Red Flags        → Signs something's wrong     │
│  Verification     → Evidence requirements       │
└─────────────────────────────────────────────────┘
```

**Key design choices:**

- **Process, not prose.** Skills are workflows agents follow, not reference docs they read. Each has steps, checkpoints, and exit criteria.
- **Anti-rationalization.** Every skill includes a table of common excuses agents use to skip steps (e.g., "I'll add tests later") with documented counter-arguments.
- **Verification is non-negotiable.** Every skill ends with evidence requirements - tests passing, build output, runtime data. "Seems right" is never sufficient.
- **Progressive disclosure.** The `SKILL.md` is the entry point. Supporting references load only when needed, keeping token usage minimal.

---

## Project Structure

The portable core stays in shared directories. Host-specific paths are native discovery conventions, not branding aliases; renaming or merging them would break the tools that scan those exact locations.

| Layer / consumer | Repository paths | Purpose |
|---|---|---|
| Runtime contract & router | `plugin-context.md`, `skills/using-agent-skills/SKILL.md` | Contract installed plugins/extensions load, and the canonical routing meta-skill |
| Shared workflow core | `skills/` (37 skills) | Portable `SKILL.md` workflows used by every integration |
| Shared review material | `agents/` (5 personas), `references/` (8 checklists) | Specialist reviewers and pack-level checklists carried by whole-repo installs |
| Canonical command sources | `commands/` (15 TOML files), `scripts/sync-commands.js` | Single source of truth for slash commands; generates the Claude Code and Gemini CLI command directories |
| Claude Code adapter | `.claude/commands/` (15 generated commands), `.claude-plugin/`, `hooks/hooks.json`, `hooks/session-start.js` | Generated slash commands, marketplace metadata, and the `SessionStart` hook that injects the `using-agent-skills` router; `.claude-plugin/plugin.json` exposes only `./.claude/commands` and `./hooks/hooks.json` |
| Cursor adapter | `.cursor/rules/agent-skills.mdc`, `.cursor/hooks.json` | Generated always-on rules and the Cursor `sessionStart` hook that runs the same router script |
| Gemini CLI adapter | `.gemini/commands/` (15 generated commands), `gemini-extension.json` | Gemini-native TOML command wrappers and extension manifest |
| Antigravity CLI adapter | `commands/` (15 commands), `plugin.json` | Command TOML wrappers and the root plugin manifest; affected `agy` releases do not surface them, so short `/s-*` commands are installed as alias skills ([setup](docs/antigravity-setup.md#lifecycle-workflows-and-command-compatibility)) |
| Codex adapter | `.codex-plugin/`, `.agents/plugins/` | Codex plugin metadata and marketplace registration; Codex consumes `skills/` directly |
| GitHub Copilot CLI adapter | `plugin.json` | Root plugin metadata; Copilot CLI discovers `skills/` by convention and does not register the lifecycle wrappers |
| Contributor tooling | `scripts/` (validators, build, installers, eval runner, sync), `evals/` (case files), `.github/workflows/` | Validation, routing evals, and CI |
| Documentation | `docs/` | Universal guidance and per-tool setup guides |
| Reference library | `knowledges/` (gitignored), `INDEX.md`, `KNOWLEDGE_BASE.md` | Vendored third-party study copies; restore with `scripts/fetch-knowledges.ps1` |

Tools without a checked-in adapter directory install or copy the shared `skills/` core into their own native location. The [Quick Start](#quick-start) links the setup guide for each supported host.

---

## Why Agent Skills?

AI coding agents default to the shortest path - which often means skipping specs, tests, security reviews, and the practices that make software reliable. Agent Skills gives agents structured workflows that enforce the same discipline senior engineers bring to production code.

Each skill encodes hard-won engineering judgment: *when* to write a spec, *what* to test, *how* to review, and *when* to ship. These aren't generic prompts - they're the kind of opinionated, process-driven workflows that separate production-quality work from prototype-quality work.

Skills bake in best practices from Google's engineering culture — including concepts from [Software Engineering at Google](https://abseil.io/resources/swe-book) and Google's [engineering practices guide](https://google.github.io/eng-practices/). You'll find Hyrum's Law in API design, the Beyonce Rule and test pyramid in testing, change sizing and review speed norms in code review, Chesterton's Fence in simplification, trunk-based development in git workflow, Shift Left and feature flags in CI/CD, and a dedicated deprecation skill treating code as a liability. These aren't abstract principles — they're embedded directly into the step-by-step workflows agents follow.

---

## How it compares

Wondering how this stacks up against [Superpowers](https://github.com/obra/superpowers) or [Matt Pocock's skills](https://github.com/mattpocock/skills)? See **[docs/comparison.md](docs/comparison.md)** for an honest, side-by-side look at how the three are shaped differently and when to reach for each — including a link to a controlled [head-to-head experiment](https://www.linkedin.com/pulse/superpowers-vs-agent-skills-faster-shipping-safer-reasoning-om-mishra-dzakf/).

---

## Contributing

Skills should be **specific** (actionable steps, not vague advice), **verifiable** (clear exit criteria with evidence requirements), **battle-tested** (based on real workflows), and **minimal** (only what's needed to guide the agent).

See [docs/skill-anatomy.md](docs/skill-anatomy.md) for the format specification, [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines, and [docs/advanced-per-agent-configuration.md](docs/advanced-per-agent-configuration.md) for applying model routing, tool restrictions, and other per-agent runtime controls without breaking the portable `SKILL.md` frontmatter.

---

## Team

agent-skills is built and maintained by:

| | Name | GitHub | Role |
|---|------|--------|------|
| <img src="https://github.com/addyosmani.png?size=120" width="60" height="60" alt="Addy Osmani"> | **Addy Osmani** | [@addyosmani](https://github.com/addyosmani) | Creator |
| <img src="https://github.com/federicobartoli.png?size=120" width="60" height="60" alt="Federico Bartoli"> | **Federico Bartoli** | [@federicobartoli](https://github.com/federicobartoli) | Collaborator |
| <img src="https://github.com/nucliweb.png?size=120" width="60" height="60" alt="Joan León"> | **Joan León** | [@nucliweb](https://github.com/nucliweb) | Collaborator |

---

## License

MIT - use these skills in your projects, teams, and tools.

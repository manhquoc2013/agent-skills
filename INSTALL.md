# Multi-Agent Installation Guide

**agent-skills** delivers production-grade engineering workflows and anti-bloat disciplines across 15+ AI coding harnesses.

Pick your environment below. Installed plugins and extensions load the repo-root [`plugin-context.md`](plugin-context.md) as their runtime contract and route through [`skills/using-agent-skills/SKILL.md`](skills/using-agent-skills/SKILL.md). [`AGENTS.md`](AGENTS.md) is the contributor guide for this repository itself — don't copy it into your own projects.

---

## 1. Claude Code

Install via the Claude Code plugin marketplace:

```text
/plugin marketplace add manhquoc2013/agent-skills
/plugin install agent-skills@addy-agent-skills
```

Once installed, all 15 slash commands (`/s-agent`, `/s-spec`, `/s-plan`, `/s-build`, `/s-test`, `/s-debug`, `/s-guard`, `/s-debt`, `/s-review`, `/s-perf`, `/s-simplify`, `/s-ship`, `/s-commit`, `/s-doc`, `/s-security`), the skills, and the `SessionStart` hook that injects the `using-agent-skills` router are loaded automatically. `.claude-plugin/plugin.json` exposes only `./.claude/commands` (generated from `commands/*.toml`) and `./hooks/hooks.json`.

---

## 2. Cursor

This repo ships generated `.cursor/` files: `.cursor/rules/agent-skills.mdc` (always-on senior engineering rules and the 6-rung ladder) and `.cursor/hooks.json` (a `SessionStart` hook that runs `hooks/session-start.js` and injects the `using-agent-skills` router). Workflow skills still live in your project's `.cursor/skills/`.

### Option A: Project rules + hook (generated, optional)
Copy `.cursor/rules/agent-skills.mdc` and `.cursor/hooks.json` into your project and keep `hooks/session-start.js` reachable from the repo checkout so Cursor applies the senior engineering rules on every prompt and injects the router at session start.

### Option B: Installer
The installer copies the skills into `.cursor/skills/` and writes short `/s-*` alias skills from `scripts/cursor-slash-commands.tsv`:

```bash
./scripts/install-local.sh --only cursor --scope project
```

`node scripts/cursor-hooks.js install` merges the SessionStart hook into `~/.cursor/hooks.json` (`--project` targets `<cwd>/.cursor/hooks.json` instead); `uninstall` removes it. The build also writes a project-scoped `.cursor/hooks.json`. See [docs/cursor-setup.md](docs/cursor-setup.md).

---

## 3. OpenCode

Add as a plugin via OpenCode CLI:

```bash
opencode plugin add @manhquoc2013/agent-skills
```

Or add to your project's `opencode.json`:

```json
{
  "plugins": ["@manhquoc2013/agent-skills"]
}
```

OpenCode discovers the skills and routes intent through `skills/using-agent-skills/SKILL.md`. The repo installer also writes short `/s-*` alias skills for OpenCode (see [docs/opencode-setup.md](docs/opencode-setup.md)). Lifecycle: DEFINE → PLAN → BUILD → VERIFY → DEBT → REVIEW → SHIP.

---

## 4. OpenAI Codex (CLI & Desktop)

Add the plugin to your Codex workspace:

```bash
codex plugin marketplace add manhquoc2013/agent-skills
codex plugin add agent-skills@agent-skills
```

Codex automatically reads `.codex-plugin/plugin.json`, consumes `skills/` directly, and loads `plugin-context.md` as its runtime contract (the repo's `AGENTS.md` is the contributor guide and is not loaded).

---

## 5. Gemini CLI

Install as native skills (recommended), so Gemini CLI auto-discovers them on demand:

```bash
gemini skills install https://github.com/manhquoc2013/agent-skills.git --path skills
```

From a local clone: `gemini skills install /path/to/agent-skills/skills/`. Add skills to your project's `GEMINI.md` only for always-on context. The 15 `.gemini/commands/*.toml` slash commands (generated from `commands/*.toml`) are auto-discovered when you run Gemini CLI from the repo root; the extension manifest (`gemini-extension.json`) points its context file at `plugin-context.md`. See [docs/gemini-cli-setup.md](docs/gemini-cli-setup.md).

---

## 6. GitHub Copilot (CLI & IDEs)

- **Copilot CLI**: Copy `.github/copilot-instructions.md` to `~/.copilot/copilot-instructions.md` (global) or keep it in your repository root.
- **VS Code / JetBrains Copilot Chat**: Reads `.github/copilot-instructions.md` automatically.
- **Standalone `copilot` CLI plugin**: `copilot plugin marketplace add manhquoc2013/agent-skills`, then `copilot plugin install agent-skills@addy-agent-skills` — see [docs/copilot-cli-setup.md](docs/copilot-cli-setup.md).

---

## 7. Antigravity CLI

```bash
agy plugin install https://github.com/manhquoc2013/agent-skills.git
```

Antigravity installs the repo as a native plugin: it discovers the skills under `skills/` and subagents under `agents/`, and installs the runtime contract from `plugin-context.md`. Affected `agy` 1.1.x releases do not surface the converted `commands/*.toml` wrappers as slash commands. Short `/s-*` commands are therefore installed as alias skills under `~/.gemini/config/skills/s-*/` (IDE) and `~/.gemini/antigravity-cli/skills/s-*/` (CLI); refresh them with `./scripts/install-aliases.sh --only antigravity`. The namespaced `/agent-skills:<skill-name>` invocation is always the fallback. See [docs/antigravity-setup.md](docs/antigravity-setup.md#lifecycle-workflows-and-command-compatibility).

---

## 8. Windsurf

Copy `.windsurf/rules/agent-skills.md` into your workspace `.windsurf/rules/` directory or global Cascade settings.

---

## 9. Cline / Roo Code

Copy `.clinerules/agent-skills.md` into your project root. Cline will enforce the 6-rung ladder and verification checklists.

---

## 10. Additional Agents

- **Devin CLI**: `devin plugins install manhquoc2013/agent-skills`
- **Grok Build**: `grok plugin install manhquoc2013/agent-skills --trust`
- **Kimi Code**: `/plugins install https://github.com/manhquoc2013/agent-skills`
- **Kiro**: `.kiro/steering/agent-skills.md`
- **OpenClaw**: `clawhub install agent-skills`
- **Qoder**: Loads `.qoder/rules/agent-skills.md` and `.qoder-plugin/plugin.json`
- **Hermes Agent**: Loads `plugin.yaml` via `hermes plugins enable agent-skills`
- **Pi / Oh My Pi**: `pi install git:github.com/manhquoc2013/agent-skills`

---

## Universal Install via Skills CLI

To install the skill files into any of 70+ supported tools with a single command:

```bash
npx skills add manhquoc2013/agent-skills
```

---

## Uninstallation & Selective Skill Removal

When you no longer need agent skills or want to remove specific ones:

### 1. Interactive Uninstallation
```bash
./scripts/uninstall-local.sh
# Or via npm
npm run uninstall
```

### 2. Full Uninstallation Across All Detected Tools
```bash
# macOS / Linux
./scripts/uninstall-local.sh --all

# Or via install-local.sh
./scripts/install-local.sh --uninstall --all

# Windows PowerShell
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall-local.ps1 -All
```

### 3. Selective Skill Removal
Remove only specific skills (e.g. `s-perf`, `s-debug`) while keeping the rest:
```bash
./scripts/uninstall-local.sh --skills s-perf,s-debug
```

### 4. Project-Level Removal
Clean up skills installed inside a repository:
```bash
./scripts/uninstall-local.sh --scope project --project /path/to/repo
```


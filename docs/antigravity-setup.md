# Using agent-skills with Antigravity CLI (agy)

The `agent-skills` package can be installed as a native plugin in the Antigravity CLI (`agy`), giving the agent access to structured workflows and personas. Installed plugins load the repo-root `plugin-context.md` as their runtime contract and route through the `using-agent-skills` skill.

## Setup

### Option 1: Native Plugin Installation (Recommended)

Antigravity CLI has a first-class [plugin system](https://www.agy.dev/docs/plugins/) that registers skills and agents. The repository also carries legacy command TOMLs, but affected `agy` releases do not expose their converted wrappers; see [Lifecycle Workflows and Command Compatibility](#lifecycle-workflows-and-command-compatibility).

**Install from the remote repository:**

```bash
agy plugin install https://github.com/manhquoc2013/agent-skills.git
```

**Install from a local clone:**

1. Clone the repository:
   ```bash
   git clone https://github.com/manhquoc2013/agent-skills.git
   ```
2. Install the plugin using `agy`:
   ```bash
   agy plugin install /path/to/agent-skills
   ```

This will validate the plugin and install it into your global Antigravity configuration directory (`~/.gemini/config/plugins/agent-skills/`).

> **Note:** on current agy releases the plugin lands under `~/.gemini/config/plugins/`, not the legacy `~/.gemini/antigravity-cli/plugins/` path used by older versions. If you don't see the plugin at the legacy path, check `~/.gemini/config/plugins/agent-skills/` first.

### Option 2: Import from Gemini CLI

If you have already installed `agent-skills` under your legacy Gemini CLI installation, you can import it directly:
```bash
agy plugin import gemini
```

Once installed, verify the active plugin:
```bash
agy plugin list
```

---

## Lifecycle Workflows and Command Compatibility

Antigravity's [migration tooling](https://antigravity.google/docs/cli/gcli-migration/) reports the definitions in `commands/*.toml` as "converted to skills." In affected `agy` 1.1.x releases, validation succeeds but those converted wrappers do not appear in the slash-command catalog. A successful `agy plugin validate` confirms the files are well formed, not that `/s-build` is available. This is tracked in [agent-skills #445](https://github.com/addyosmani/agent-skills/issues/445) and upstream in [antigravity-cli #788](https://github.com/google-antigravity/antigravity-cli/issues/788).

Plugin skills stay namespaced (`/agent-skills:spec-driven-development`). Short `/s-*` commands are separate skill wrappers. `scripts/install-local.sh` and `scripts/install-aliases.sh` write them where Antigravity indexes an un-namespaced `/name`:

| Host | Path |
|------|------|
| Antigravity IDE | `~/.gemini/config/skills/s-*/SKILL.md` |
| Antigravity CLI | `~/.gemini/antigravity-cli/skills/s-*/SKILL.md` |
| One project | `<project>/.agents/skills/s-*/SKILL.md` |

They are not written into `~/.gemini/config/plugins/agent-skills/skills/`, because that catalog only exposes `/agent-skills:<name>`.

If a previous install skipped these wrappers, refresh them without reinstalling the plugin:

```bash
./scripts/install-aliases.sh --only antigravity
```

Open a new session and type `/s-`. If a wrapper is missing, use the namespaced skill directly:

| Intended wrapper | Direct Antigravity invocation | Notes |
|------------------|-------------------------------|-------|
| `/s-agent` | `/agent-skills:autonomous-agent-workflow` | End-to-end autonomous run: clarify, spec, plan, TDD, verify |
| `/s-spec` | `/agent-skills:spec-driven-development` | Writes a structured spec before code |
| `/s-guard` | `/agent-skills:constraint-driven-development` | Defines and enforces the project's quality bar |
| `/s-plan` | `/agent-skills:planning-and-task-breakdown` | Breaks a spec into small verifiable tasks |
| `/s-build` | `/agent-skills:incremental-implementation` | Also invoke `/agent-skills:test-driven-development`; wrapper-only `/s-build auto` orchestration is unavailable |
| `/s-test` | `/agent-skills:test-driven-development` | Runs the red-green-refactor workflow |
| `/s-debug` | `/agent-skills:debugging-and-error-recovery` | Investigates and fixes bugs systematically |
| `/s-debt` | `/agent-skills:technical-debt-and-shortcuts` | Audits and tracks deliberate shortcuts and technical debt |
| `/s-review` | `/agent-skills:code-review-and-quality` | Runs the five-axis review workflow |
| `/s-simplify` | `/agent-skills:code-simplification` | Simplifies without changing behavior |
| `/s-ship` | `/agent-skills:shipping-and-launch` | The wrapper's automatic persona fan-out is unavailable; invoke specialist agents separately |
| `/s-perf` | Select `web-performance-auditor` from `/agents` | This workflow is a persona, not a skill |
| `/s-commit` | `/agent-skills:git-workflow-and-versioning` | Shapes clean commits — one intent per commit |
| `/s-doc` | `/agent-skills:documentation-and-adrs` | Writes or updates docs and ADRs grounded in the repository |
| `/s-security` | `/agent-skills:security-and-hardening` | Hardens or audits security across the named scope |

Do not add YAML frontmatter to the TOML files as a workaround. Gemini CLI reads the parallel TOML command format with a strict parser, and `---` frontmatter makes those files invalid TOML without changing Antigravity's conversion behavior.

---

## Skills & Discovery

Antigravity automatically discovers skills inside the plugin's `skills/` directory. 
* Antigravity matches user tasks and intents to relevant skills on-demand.
* If a task matches a skill, the agent will load the skill and prompt you for permission before executing.

---

## Verification & Validation

To validate that your local plugin is correctly structured and contains all skills, run:
```bash
agy plugin validate /path/to/agent-skills
```

Then start a fresh session and type `/s-` for the short wrappers, or `/agent-skills:` for the namespaced skill catalog. If `/s-build` returns `No matches`, run `./scripts/install-aliases.sh --only antigravity` and open a new session. Reinstalling the plugin or adding a TOML `name` field does not register those short commands.

---

## How It Works

### 1. On-Demand Skill Activation
Antigravity CLI automatically discovers the `SKILL.md` files located in the `skills/` directory of the installed plugin. Using the trigger descriptions in each skill's frontmatter, the agent will dynamically activate the appropriate workflow when it detects matching developer intent.

For example, when you ask the agent to:
- **Design a new system** &rarr; It will suggest/activate `spec-driven-development`.
- **Implement a feature** &rarr; It will activate `incremental-implementation` and `test-driven-development`.
- **Fix a bug** &rarr; It will activate `debugging-and-error-recovery`.

### 2. Specialized Agent Personas
The plugin registers reusable subagent definitions from the `agents/` directory:
- `code-reviewer.md`
- `security-auditor.md`
- `test-engineer.md`
- `web-performance-auditor.md`
- `accessibility-auditor.md`

You can invoke these personas directly within your session or when delegating tasks using subagents.

---

## Configuration & Customization

### Project-Specific Enforcements (`AGENTS.md`)
To enforce strict skill compliance (e.g. requiring a spec or plan before writing code), add **your own project's** `AGENTS.md` at the root of your workspace. Antigravity CLI reads that file to align the agent's behavior and planning phase with your team's conventions. Do not copy this repository's `AGENTS.md` — it is the contributor guide for agent-skills itself, and installed plugins load `plugin-context.md` as their runtime contract instead.

### Sandbox Mode
If you want to run skills or scripts with limited terminal permissions (for safety when running third-party validation tests), launch the CLI with:

```bash
agy --sandbox
```

---

## Usage Tips

1. **Keep plugins up-to-date:** You can update the CLI or check for newer plugin versions using:
   ```bash
   agy update
   ```
2. **Review before execution:** When agents execute complex refactoring tasks using these skills, use `Ctrl+r` to enter the **Artifact Review** screen to review, edit, or approve code before it is committed.
3. **Control permissions:** You can use the `--dangerously-skip-permissions` flag only in trusted local projects where you want to bypass manual tool approval prompts.

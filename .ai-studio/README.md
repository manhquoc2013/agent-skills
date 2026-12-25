# AI Studio Import

Portable AI Studio bundle for the agent-skills pack.

> **Note:** AI Studio ignores a repository-local `ai-studio.jsonc`
> (`repository-local config file is ignored; move these settings to global config`).
> Settings such as `skills` and `commands` only take effect in AI Studio's **global**
> config; the workspace-local route is the `.ai-studio/` folder below.

## Contents

- `.ai-studio/command/<name>.md` — 15 `/s-*` slash commands (quick commands), one file
  per command mirrored from `commands/*.toml` (frontmatter `description` + prompt body).
  Regenerate these when a command's TOML changes.
- `.ai-studio/skills/frontend-ui-engineering/` — a self-contained copy of the
  `frontend-ui-engineering` skill (`SKILL.md`, `references/`, `scripts/` search engine,
  `data/` design catalogs). Its invocation paths point at
  `.ai-studio/skills/frontend-ui-engineering/scripts/search.py`.

## How to activate in AI Studio

1. Open this repository as an AI Studio workspace (or copy the `.ai-studio/` folder into
   your workspace root).
2. Make the workspace a trusted folder — Agent Studio → **Trust this folder**.
   Workspace-local `.ai-studio/` commands, skills and agents load only from a trusted folder.
3. Reload the workspace (the settings are `dispose-instance`) — the `/s-*` commands then
   appear in the slash-command picker / Agent Studio → **Lệnh nhanh**, and
   `frontend-ui-engineering` in the skill catalog.
4. The other 36 skills load from AI Studio's **global** `skills` list (Settings → MCP
   Servers & Skills Registry, paths `D:/Works/Tools/agent-skills/skills/<name>`), or add
   them the same way as `.ai-studio/skills/<name>/SKILL.md`.

## Notes

- The 5 personas in `agents/*.md` can be loaded locally by copying them to
  `.ai-studio/agent/<name>.md`, or globally in the `agents` config map.
- `.ai-studio/skills/frontend-ui-engineering` duplicates the canonical
  `skills/frontend-ui-engineering`; if both are loaded AI Studio keeps the canonical one
  and logs a duplicate-name warning — delete the copy if you only use the repo's `skills/`.

# AI Studio Import

Workspace import config for the agent-skills pack.

## Contents

- `ai-studio.jsonc` (repo root) — the AI Studio workspace config:
  - `skills` — all 37 skills at `./skills/<name>/SKILL.md`
  - `commands` — the 15 `/s-*` slash commands, mirrored verbatim from `commands/*.toml`
    (description + prompt body). Regenerate the map when a command's TOML changes.
- `.ai-studio/skills/frontend-ui-engineering/` — a self-contained copy of the
  `frontend-ui-engineering` skill for importing that single skill on its own
  (`SKILL.md`, `references/`, `scripts/` search engine, `data/` design catalogs).
  The root config does not reference this copy; the canonical skill under
  `skills/frontend-ui-engineering/` is what gets loaded.

## How to activate in AI Studio

1. Put `ai-studio.jsonc`, `skills/` and `commands/` at the root of your AI Studio
   workspace (or open this repository directly as an AI Studio workspace).
2. Make the workspace a trusted folder — Agent Studio → **Trust this folder** (or set
   `AI_STUDIO_ALLOW_LOCAL_EXTENSIONS=1`). Local skills and commands do not load from
   an untrusted folder; this is the most common reason an install "does not apply".
3. Confirm the skill is loaded: start a task and check that the agent-skills names
   appear in the skill catalog; the `/s-*` commands appear in the slash-command picker.

## Notes

- The 5 personas in `agents/*.md` cannot be declared in a workspace `ai-studio.jsonc`
  (inline `agents` is a global-only key). To load them locally, copy them to
  `.ai-studio/agent/<name>.md` in a trusted folder.
- Skills are discovered on workspace load (`dispose-instance` apply mode): after
  editing `ai-studio.jsonc`, reload the workspace.
- The single-skill bundle copy under `.ai-studio/skills/frontend-ui-engineering/`
  resolves its catalogs relative to its own location, so `search.py` works from the
  copied folder alone; its invocation paths point at
  `.ai-studio/skills/frontend-ui-engineering/scripts/search.py`.

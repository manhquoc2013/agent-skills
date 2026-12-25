# AI Studio Skill Import

Self-contained import bundle for the `frontend-ui-engineering` skill.

## Contents

- `ai-studio.jsonc` (repo root) — AI Studio config pointing the `skills` source at this bundle.
- `skills/frontend-ui-engineering/` — the complete skill: `SKILL.md`, `references/`, `scripts/` (search engine) and `data/` (design intelligence catalogs).

## How to activate in AI Studio

1. Copy both into the root of your AI Studio workspace:
   - `ai-studio.jsonc`
   - the `.ai-studio/` folder (contains `skills/frontend-ui-engineering/`)
2. Make the workspace a trusted folder — Agent Studio → **Trust this folder** (or set `AI_STUDIO_ALLOW_LOCAL_EXTENSIONS=1`). Local skills do not load from an untrusted folder; this is the most common reason an install "does not apply".
3. Alternatively, configure the skill source in Settings → Skills, or add `"skills": [".ai-studio/skills"]` to the workspace's `ai-studio.jsonc` (prefer `config-manage`, not hand edits).
4. Confirm the skill is loaded: start a UI task — `frontend-ui-engineering` should appear in the skill catalog, and its "Ground in the Project First" guidance should drive the design before any style is picked.

## Notes

- The bundle is self-contained: `search.py` resolves its `data/` catalogs relative to its own location, so the design-intelligence engine works from the copied folder alone.
- The bundle also carries the engine's test suite (`scripts/tests/`) — inert for skill use; delete it if you want a leaner copy.
- Invocation paths inside the imported `SKILL.md` point at `.ai-studio/skills/frontend-ui-engineering/scripts/search.py`.

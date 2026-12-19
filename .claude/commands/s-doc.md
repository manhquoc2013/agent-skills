---
description: 'Write or update documentation: ADRs, README updates, API reference, or a prose review'
---

Invoke the agent-skills:documentation-and-adrs skill.

## Mode

Parse the arguments (or the user's prompt) to choose one mode; ask a single clarifying question only if the request cannot be classified from context:
- **ADR** — a decision was made (or the user asks to record one): write an Architecture Decision Record with Context, Decision, Alternatives considered, Consequences (positive and negative), Status, and Date. Use the repository's existing ADR directory and numbering when present.
- **README / guide** — document how something works, how to install, configure, or run it. Lead with what the reader must do; keep commands copy-pasteable and verified against the repository, and put long background in links.
- **API reference** — document the public contract: signatures, parameters, return types, errors, examples that match real behavior. Never invent a parameter or an endpoint; if the implementation is the only source, read it first and cite it.
- **Prose review** — tighten an existing doc or changelog: cut repetition and marketing filler, fix stale commands/paths, keep the author's structure and voice.

### Rules
- Ground every statement in the repository: read the code, config, or tests you are documenting. Mark unknowns as open questions instead of guessing.
- Changelog entries belong to `git-workflow-and-versioning`; rules-file structure (AGENTS.md/CLAUDE.md and similar) belongs to `context-engineering`. Point to those skills instead of duplicating their templates.
- Keep docs concise: no restating what the code already says line by line, no unreferenced headings, no dead links. Verify relative links resolve before finishing.
- Update existing docs in place instead of creating a near-duplicate file.

### Output
The written or updated document, the files touched, links/commands checked, and anything left as an open question for the author.

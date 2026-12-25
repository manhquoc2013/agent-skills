---
name: documentation-and-adrs
description: Records decisions and documentation. Use when you need to document an architecture decision (ADR) or the reasoning behind a design choice, when changing public APIs, shipping features, when updating the docs, the README, or the changelog, or when you need to record context that future engineers and agents will need to understand the codebase.
---

# Documentation and ADRs

## Overview

Document decisions, not just code. The most valuable documentation captures the *why* — the context, constraints, and trade-offs that led to a decision. Code shows *what* was built; documentation explains *why it was built this way* and *what alternatives were considered*. This context is essential for future humans and agents working in the codebase.

## When to Use

- Making a significant architectural decision
- Choosing between competing approaches
- Adding or changing a public API
- Shipping a feature that changes user-facing behavior
- Onboarding new team members (or agents) to the project
- When you find yourself explaining the same thing repeatedly

**When NOT to use:** Don't document obvious code. Don't add comments that restate what the code already says. Don't write docs for throwaway prototypes.

## Architecture Decision Records (ADRs)

ADRs capture the reasoning behind significant technical decisions. They're the highest-value documentation you can write.

### When to Write an ADR — the three-gate rule

A decision earns an ADR only when **all three** hold:

1. **Hard to reverse** — changing it later costs real rework or migration.
2. **Surprising without context** — a future reader would not guess this choice from the code alone.
3. **A real trade-off** — credible alternatives existed and were rejected for reasons worth recording.

If any gate fails, skip the ADR and let the decision live in the conversation or a code comment. Decisions that typically clear all three: choosing a framework, library, or major dependency; designing a data model or database schema; selecting an authentication strategy; choosing an API architecture (REST vs. GraphQL vs. tRPC); choosing build tools, hosting platforms, or infrastructure.

### Match the existing convention first

Before creating an ADR, inspect the available repository context for an established convention — existing ADRs, project instructions, and ADR-related configuration or tooling (e.g. an `.adr-dir` file). An established convention overrides the defaults below. Match:

- **Location and format** — e.g. `docs/adr/*.md`, `Documentation/Decisions/*.rst`, a MADR layout, or an `adr-tools` setup. Match the existing directory, file extension, and markup (Markdown vs reStructuredText).
- **Numbering and naming** — continue the existing sequence and filename pattern (`ADR-004-Title.rst`, `0004-title.md`, `1234-kebab-slug.md`, …); don't restart at 001 or introduce a second scheme. An issue-number prefix in the filename (`<issue#>-kebab-slug.md`) is optional and avoids collisions when several authors open ADRs in parallel. In prose, refer to an issue as `#857`, never `ADR-857`.
- **Section headings** — reuse the project's heading set rather than imposing this template's.

If the available evidence conflicts, surface the conflict rather than silently introducing another scheme. Only when no convention can be established do you apply the default below.

### ADR Template

Store ADRs in `docs/decisions/` with sequential numbering (unless the project already uses another location — see above):

```markdown
# ADR-001: Use PostgreSQL for primary database

## Status
Proposed | Accepted | Superseded by [ADR-XXX](xxx-slug.md) | Retired | Legacy

## Date
2025-01-15

## Context
We need a primary database for the task management application. Key requirements:
- Relational data model (users, tasks, teams with relationships)
- ACID transactions for task state changes
- Support for full-text search on task content
- Managed hosting available (for small team, limited ops capacity)

## Decision
Use PostgreSQL with Prisma ORM.

## Alternatives Considered

### MongoDB
- Pros: Flexible schema, easy to start with
- Cons: Our data is inherently relational; would need to manage relationships manually
- Rejected: Relational data in a document store leads to complex joins or data duplication

### SQLite
- Pros: Zero configuration, embedded, fast for reads
- Cons: Limited concurrent write support, no managed hosting for production
- Rejected: Not suitable for multi-user web application in production

### MySQL
- Pros: Mature, widely supported
- Cons: PostgreSQL has better JSON support, full-text search, and ecosystem tooling
- Rejected: PostgreSQL is the better fit for our feature requirements

## Consequences
- Prisma provides type-safe database access and migration management
- We can use PostgreSQL's full-text search instead of adding Elasticsearch
- Team needs PostgreSQL knowledge (standard skill, low risk)
- Hosting on managed service (Supabase, Neon, or RDS)
```

### ADR Lifecycle

Every ADR declares exactly one status from the canonical vocabulary:

| Status | Means | Obligation |
|---|---|---|
| **Accepted** | Decided and in force. Cite it. | — |
| **Proposed** | Decided in principle, not ratified. Do not cite as settled. | Ratify it once the work has demonstrably shipped; don't leave the label lying. |
| **Superseded** | A specific newer ADR replaced this decision. | **Must name the successor as a file link.** |
| **Retired** | What this ADR decided no longer exists and no single ADR replaced it (the older "Deprecated" label maps here). | Say what was removed and when. |
| **Legacy** | Frozen historical record kept for provenance; not a pattern to follow. | Say why it is frozen. |

Prose may follow the token — e.g. `Superseded by [ADR-0174](0174-retire-sdk.md) (2026-05-23); originally Accepted (2026-05-09)`.

- **ADRs are append-only.** Don't delete, renumber, or rewrite old ADRs; they capture historical context. When a decision changes, write a new ADR that references and supersedes the old one. Amend an existing ADR only with a dated section: `## Amendment (YYYY-MM-DD): <topic>`.
- **Cross-references are file links, never bare ids.** Write `[ADR-0011](0011-skill-budget.md)`, not `ADR-0011` — bare ids are ambiguous and unlinked references cannot be checked. Supersession is reciprocal: if A supersedes B, B records the successor and status `Superseded`.

### Ubiquitous Language (`GLOSSARY.md`)

Resolved terms get written down the moment they are agreed, in a `GLOSSARY.md` at the repo root (or the relevant context's `GLOSSARY.md` when a root `GLOSSARY-MAP.md` marks the repo as multi-context). Create the file only when the first term settles.

- **What belongs:** project-specific terms whose meaning was decided — one tight definition each, in the project's own words.
- **What does not:** implementation details, specs, meeting notes, or scratch reasoning. A glossary holds definitions only; if a term needs a paragraph of design, it belongs in an ADR or a spec.
- **Use it as the vocabulary** in ADRs, code, and conversation — one name per concept, no synonyms drifting apart.

## Design Contract (`DESIGN.md`)

UI work has a third durable document beside the ADR and the glossary: `DESIGN.md`, at the repo root or in the UI package it governs. It is the contract a UI agent reads before writing or restyling a component. When a project also keeps `.agents/design-system/<slug>/MASTER.md` (the `frontend-ui-engineering` source of truth), `DESIGN.md` is the portable export of the same tokens — keep them in sync, and prefer MASTER.md where it exists.

- **What goes in:** design tokens in a form a tool or agent can parse — color, spacing, typography, radius, elevation, breakpoints, motion, z-index — each with its value, where it applies, and a one-line rationale wherever the choice isn't obvious from the value. The tokens are the machine-readable half; the rationale is the half an agent cannot infer.
- **What it is not:** an ADR. `DESIGN.md` states the current visual contract and why the values are what they are. A decision that adopts a token system, or changes a token's meaning in a breaking way, still earns an ADR under the three-gate rule; the ADR links to `DESIGN.md` for the values and `DESIGN.md` links back — neither replaces the other.
- **Source of truth for UI agents:** when `DESIGN.md`, a mockup, a screenshot, and an older component disagree, `DESIGN.md` wins unless an ADR says otherwise. Agents read tokens from the file instead of lifting a hex value out of a screenshot or a neighboring component.
- **Keep it in sync:** a token added or changed in code (theme file, CSS variables, Tailwind config) lands in `DESIGN.md` in the same change. A stale token file is worse than none, because agents will trust it.

## Inline Documentation

### When to Comment

Comment the *why*, not the *what*:

```typescript
// BAD: Restates the code
// Increment counter by 1
counter += 1;

// GOOD: Explains non-obvious intent
// Rate limit uses a sliding window — reset counter at window boundary,
// not on a fixed schedule, to prevent burst attacks at window edges
if (now - windowStart > WINDOW_SIZE_MS) {
  counter = 0;
  windowStart = now;
}
```

### When NOT to Comment

```typescript
// Don't comment self-explanatory code
function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Don't leave TODO comments for things you should just do now
// TODO: add error handling  ← Just add it

// Don't leave commented-out code
// const oldImplementation = () => { ... }  ← Delete it, git has history
```

### Document Known Gotchas

```typescript
/**
 * IMPORTANT: This function must be called before the first render.
 * If called after hydration, it causes a flash of unstyled content
 * because the theme context isn't available during SSR.
 *
 * See ADR-003 for the full design rationale.
 */
export function initializeTheme(theme: Theme): void {
  // ...
}
```

## API Documentation

For public APIs (REST, GraphQL, library interfaces):

### Inline with Types (Preferred for TypeScript)

```typescript
/**
 * Creates a new task.
 *
 * @param input - Task creation data (title required, description optional)
 * @returns The created task with server-generated ID and timestamps
 * @throws {ValidationError} If title is empty or exceeds 200 characters
 * @throws {AuthenticationError} If the user is not authenticated
 *
 * @example
 * const task = await createTask({ title: 'Buy groceries' });
 * console.log(task.id); // "task_abc123"
 */
export async function createTask(input: CreateTaskInput): Promise<Task> {
  // ...
}
```

### OpenAPI / Swagger for REST APIs

```yaml
paths:
  /api/tasks:
    post:
      summary: Create a task
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateTaskInput'
      responses:
        '201':
          description: Task created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Task'
        '422':
          description: Validation error
```

## README Structure

Every project should have a README that covers:

```markdown
# Project Name

One-paragraph description of what this project does.

## Quick Start
1. Clone the repo
2. Install dependencies: `npm install`
3. Set up environment: `cp .env.example .env`
4. Run the dev server: `npm run dev`

## Commands
| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm test` | Run tests |
| `npm run build` | Production build |
| `npm run lint` | Run linter |

## Architecture
Brief overview of the project structure and key design decisions.
Link to ADRs for details.

## Contributing
How to contribute, coding standards, PR process.
```

## Changelog Maintenance

Changelog entries have one owner: `git-workflow-and-versioning`. It holds the entry format (Added / Changed / Fixed), unreleased handling, breaking-change marking, and semantic-version alignment. When a change needs a changelog entry, follow that skill instead of keeping a second template here.

## Documentation for Agents

Special consideration for AI agent context:

- **CLAUDE.md / rules files** — Document project conventions so agents follow them
- **Spec files** — Keep specs updated so agents build the right thing
- **ADRs** — Help agents understand why past decisions were made (prevents re-deciding)
- **Inline gotchas** — Prevent agents from falling into known traps

## Prose Review

After checking the technical content, review the prose for the people who will use it. Clearer wording must not change the decision or its limits.

**Build the protect list before you rewrite.** Read the source first and pull out every detail the new wording has to carry unchanged. Do this before editing — a list built afterwards only describes what the edit happened to keep.

| Protect | Includes | Rule while rewriting |
|---|---|---|
| Facts and claims | what happened, what was decided, how confident the document is | Same assertion and same strength of claim; add no certainty, drop no caveat |
| Proper names | people, teams, products, libraries, services, projects | Exact spelling and casing; no synonym or abbreviation the source didn't use |
| Numbers and units | limits, dates, versions, counts, percentages, sizes | Exact value with its unit; no rounding, conversion, or format change |
| Citations | quoted text, source names, section or page references | Quotes stay verbatim and still match the source they cite |
| URLs and paths | links, anchors, repo paths, file names | Character-for-character; never shortened, "cleaned", or re-slugged |
| Code | identifiers, commands, flags, config keys, error strings | Verbatim, including case and punctuation, inside code formatting |

Treat every protect-list item as untouchable during the rewrite. If the source itself is wrong, correct it deliberately and call the correction out — never as a side effect of rewording.

1. Check each protect-list item against the available code and decision context; flag anything you cannot substantiate.
2. Replace stock introductions, promotional adjectives, and repeated summaries with the concrete information the reader needs. Do not replace an unsupported claim with an invented example or a stronger guarantee. Keep necessary technical repetition and the project's established terminology.
3. Compare the edited document with the original and its sources. Restore any lost qualifier or caveat, verify command and code examples still work as documented, and explain any unresolved factual question rather than polishing it away.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The code is self-documenting" | Code shows what. It doesn't show why, what alternatives were rejected, or what constraints apply. |
| "We'll write docs when the API stabilizes" | APIs stabilize faster when you document them. The doc is the first test of the design. |
| "Nobody reads docs" | Agents do. Future engineers do. Your 3-months-later self does. |
| "ADRs are overhead" | A 10-minute ADR prevents a 2-hour debate about the same decision six months later. |
| "Comments get outdated" | Comments on *why* are stable. Comments on *what* get outdated — that's why you only write the former. |
| "Every decision deserves an ADR" | Most decisions fail the three-gate rule. Write ADRs for decisions that are hard to reverse, surprising without context, and a real trade-off. |
| "I'll edit the old ADR to match the new decision" | ADRs are append-only. Amend with a dated section or supersede with a new, file-linked ADR. |
| "Just link to ADR-12" | Bare ids are ambiguous and uncheckable. Link to the file. |
| "The glossary can double as a spec" | A glossary holds definitions only. Design detail and open questions belong in an ADR or a spec. |
| "I'll rewrite the prose first and compare afterwards" | A comparison written after the edit only confirms what you remember. Extract the protect list before touching a word. |
| "`DESIGN.md` makes the ADR unnecessary" | Values and their rationale are not a decision record. Adopting a token system, or changing a token's meaning in a breaking way, still clears the three-gate ADR test. |
| "`DESIGN.md` and the theme file are the same thing" | Code is what ships; `DESIGN.md` is what UI agents read. If they disagree, the agent is misled — update both in the same change. |

## Red Flags

- Architectural decisions with no written rationale
- Public APIs with no documentation or types
- README that doesn't explain how to run the project
- Commented-out code instead of deletion
- TODO comments that have been there for weeks
- No ADRs in a project with significant architectural choices
- Documentation that restates the code instead of explaining intent
- ADR status outside the canonical vocabulary (Proposed, Accepted, Superseded, Retired, Legacy), or `Superseded` without a file-linked successor
- ADR cross-references written as bare ids (`ADR-0008`) instead of file links
- An ADR rewritten in place or deleted instead of amended or superseded
- Trivial, easily reversible decisions minted as ADRs (fail the three-gate rule)
- `GLOSSARY.md` polluted with implementation details, specs, or scratch notes
- A UI project whose tokens live only in code or screenshots, with no `DESIGN.md` for agents to read
- `DESIGN.md` holding values without rationale, or a token value that disagrees with the theme it documents
- `DESIGN.md` cited as replacing an ADR for a breaking design decision
- A prose rewrite that altered a name, number, unit, citation, URL, path, or code identifier
- A protect list built after the rewrite instead of before it

## Verification

After documenting:

- [ ] Each new ADR cleared the three-gate test (hard to reverse, surprising without context, a real trade-off); trivial decisions were not minted as ADRs
- [ ] Every ADR declares one canonical status (Proposed, Accepted, Superseded, Retired, Legacy); `Superseded` names its successor as a file link; `Retired`/`Legacy` state what was removed and when, or why frozen
- [ ] ADRs are append-only: changes arrive as dated amendments or a new superseding ADR, and no old record was deleted, renumbered, or rewritten
- [ ] Cross-references to other ADRs are file links, never bare ids
- [ ] `GLOSSARY.md` (when one exists) defines resolved project terms in project words, with no implementation detail, spec, or scratch notes
- [ ] README covers quick start, commands, and architecture overview
- [ ] API functions have parameter and return type documentation
- [ ] Known gotchas are documented inline where they matter
- [ ] No commented-out code remains
- [ ] Rules files (CLAUDE.md etc.) are current and accurate
- [ ] Prose edits preserve source details, decision trade-offs, and qualifiers without adding unsupported guarantees
- [ ] A protect list (facts, proper names, numbers and units, citations, URLs and paths, code) was extracted before the rewrite, and every item survived verbatim or the correction was called out
- [ ] `DESIGN.md` (when the project has a UI) carries parseable tokens with rationale, matches the theme in code, and links to — rather than replaces — the ADRs for design decisions

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `git-workflow-and-versioning` — the single owner of changelog format and semantic-version rules
- `spec-driven-development` — the spec and decision record that ADRs trace back to
- `context-engineering` — rules-file structure for project conventions
- `deprecation-and-migration` — deprecation notices and migration guides
- `shipping-and-launch` — release-time documentation and communication

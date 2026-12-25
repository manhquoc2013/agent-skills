# Using agent-skills with Windsurf

## Setup

### Project Rules

Windsurf loads project-specific agent instructions from `.windsurf/rules/*.md` (it also honors `AGENTS.md`). This repository ships a ready-made rules file at `.windsurf/rules/agent-skills.md` — copy it into your project:

```bash
mkdir -p .windsurf/rules
cp /path/to/agent-skills/.windsurf/rules/agent-skills.md .windsurf/rules/agent-skills.md
```

To build your own rules file from individual skills instead, concatenate them into a `.windsurf/rules/*.md` file:

```bash
mkdir -p .windsurf/rules
cat /path/to/agent-skills/skills/test-driven-development/SKILL.md > .windsurf/rules/agent-skills.md
printf '\n---\n' >> .windsurf/rules/agent-skills.md
cat /path/to/agent-skills/skills/incremental-implementation/SKILL.md >> .windsurf/rules/agent-skills.md
printf '\n---\n' >> .windsurf/rules/agent-skills.md
cat /path/to/agent-skills/skills/code-review-and-quality/SKILL.md >> .windsurf/rules/agent-skills.md
```

### Global Rules

For skills you want across all projects, add them to Windsurf's global rules:

1. Open Windsurf → Settings → AI → Global Rules
2. Paste the content of your most-used skills

## Recommended Configuration

Keep your rules file focused on 2-3 essential skills to stay within context limits:

```
# .windsurf/rules/agent-skills.md
# Essential agent-skills for this project

[Paste test-driven-development SKILL.md]

---

[Paste incremental-implementation SKILL.md]

---

[Paste code-review-and-quality SKILL.md]
```

## Usage Tips

1. **Be selective** — Windsurf's context is limited. Choose skills that address your biggest quality gaps.
2. **Reference in conversation** — Paste additional skill content into the chat when working on specific phases (e.g., paste `security-and-hardening` when building auth).
3. **Use references as checklists** — Paste `references/security-checklist.md` and ask Windsurf to verify each item.

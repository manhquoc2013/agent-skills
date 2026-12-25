---
description: Conduct a five-axis code review — correctness, readability, architecture, security, performance
---

Invoke the agent-skills:code-review-and-quality skill.

### Scope & Intent Handling

Parse arguments (or user prompt instructions) to determine the target scope and review priorities:
- **Custom Target & Scope:** If the user specifies specific files, paths (e.g. `src/auth/`), commit ranges (e.g. `main..HEAD`, `HEAD~1`), or PR diffs, review *that exact target*. Default to unstaged and staged changes in the working directory.
- **User Focus Directives:** If the user requests a focus (e.g., security hardening, performance, edge cases, error handling, or adherence to a specific spec section), prioritize and evaluate those aspects first.
- **Empirical Grounding (Zero Hallucination / No Fabricated Logic):** Ground every finding in verified source code. Never invent phantom bugs, imaginary requirements, or hypothetical failures without an empirical, reproducible failure case (`Input X produces failure Y under condition Z`). Verify symbol definitions and signatures using tools—never guess from memory.

### Token-Optimized Review Workflow

1. **Scope the Diff Efficiently (Avoid Context Bloat):**
   - Run `git status` and `git diff --stat` (or `git diff --cached --stat` / `git diff <range> --stat`) first to assess changed files and lines.
   - Filter noisy lockfiles (`*lock*`), compiled bundles (`dist/`, `build/`), and minified assets from raw diff dumps (`git diff -- . ':(exclude)*lock*' ':(exclude)dist/*'`).
   - Read targeted line ranges or `git diff -U3` around changed symbols instead of ingesting entire files.

2. **Five-Axis Evaluation (Empirically Grounded):**
   - **Correctness**: Spec alignment, edge cases handled, error paths covered, tests adequate (run focused tests quietly via `-q` or `--reporter=dot`).
   - **Readability**: Clear naming, straightforward logic, no unnecessary abstractions.
   - **Architecture**: Follows existing patterns, clean boundaries, ripple impact verified (`git grep -n "<symbol>"`).
   - **Security**: Boundary validation, no secrets or injections, safe auth checks.
   - **Performance**: No N+1 queries, no unbounded ops, scale matched to assumed load.
   - *(If frontend/UI)*: WCAG contrast (≥4.5:1), touch targets (≥24×24 CSS px AA; 44×44 is the AAA target), mobile layout (375px), SVG icons.

3. **Triage & Verdict (canonical taxonomy):**
   Use the finding taxonomy and final verdict defined in `skills/code-review-and-quality/SKILL.md` (numbered severity tiers, the 4-part finding contract, and the review verdict) — do not define your own severity scale. Number findings 1..N continuously across axes so the author can say "Fix 1 and 3", keep each finding to 1-2 tight sentences without echoing large diffs or code blocks, and close with the skill's verdict format followed by `Lean: -<N> lines` (if simplifications exist) and `Not checked:`.

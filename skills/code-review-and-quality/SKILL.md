---
name: code-review-and-quality
description: Conducts multi-axis code review. Use before merging any change. Use when reviewing code written by yourself, another agent, or a human. Use when you need to assess code quality across multiple dimensions before it enters the main branch. Use when asked to review a diff or a pull request, even when the diff is pasted inline.
---

# Code Review and Quality

## Overview

Multi-dimensional code review with quality gates. Every change gets reviewed before merge — no exceptions. Review covers five axes: correctness, readability, architecture, security, and performance — plus a cross-cutting UI/UX & accessibility polish pass when the change touches user-facing surfaces.

**The approval standard:** Approve a change when it definitely improves overall code health, even if it isn't perfect. Perfect code doesn't exist — the goal is continuous improvement. Don't block a change because it isn't exactly how you would have written it. If it improves the codebase and follows the project's conventions, approve it.

## When to Use

- Before merging any PR or change
- After completing a feature implementation
- When another agent or model produced code you need to evaluate
- When refactoring existing code
- After any bug fix (review both the fix and the regression test)

**When NOT to use:** Prose-only changes (docs, changelogs) that touch no code — give those a light accuracy pass instead of the five-axis review.

## The Five-Axis Review

Every review evaluates code across these dimensions:

### 1. Correctness

Does the code do what it claims to do?

- Does it match the spec or task requirements?
- Are edge cases handled (null, empty, boundary values)?
- Are error paths handled (not just the happy path)?
- Does it pass all tests? Are the tests actually testing the right things?
- Are there off-by-one errors, race conditions, or state inconsistencies?

### 2. Readability & Simplicity

Can another engineer (or agent) understand this code without the author explaining it?

- Are names descriptive and consistent with project conventions? (No `temp`, `data`, `result` without context)
- Is the control flow straightforward (avoid nested ternaries, deep callbacks)?
- Is the code organized logically (related code grouped, clear module boundaries)?
- Are there any "clever" tricks that should be simplified?
- **Could this be done in fewer lines?** (1000 lines where 100 suffice is a failure)
- **Are abstractions earning their complexity?** (Don't generalize until the third use case)
- Would comments help clarify non-obvious intent? (But don't comment obvious code.)
- Are there dead code artifacts: no-op variables (`_unused`), backwards-compat shims, or `// removed` comments?
- **Is a new conditional bolted onto an unrelated flow?** That's a design smell, not a nit — push the logic into its own helper, state, or policy instead of tangling an existing path.
- **Do repeated conditionals on the same shape appear?** They signal a missing model or dispatcher. A "temporary" branch is usually permanent debt.

### 3. Architecture

Does the change fit the system's design?

- Does it follow existing patterns or introduce a new one? If new, is it justified?
- Does it maintain clean module boundaries?
- Is there code duplication that should be shared?
- Are dependencies flowing in the right direction (no circular dependencies)?
- Is the abstraction level appropriate (not over-engineered, not too coupled)?
- **Does this refactor reduce complexity or just relocate it?** Count the concepts a reader must hold to follow the change. If a "cleaner" version leaves that count unchanged, it isn't cleaner — prefer the restructuring that makes whole branches, modes, or layers disappear over one that re-centralizes the same logic. Prefer deleting an abstraction to polishing it.
- **Is feature-specific logic leaking into a shared or general-purpose module?** Keep logic in its owning layer, reuse the existing canonical helper instead of a near-duplicate, and don't normalize architectural drift.
- **Are type boundaries explicit?** Question gratuitous `any`/`unknown`/optional/casts and silent fallbacks that paper over an unclear invariant — making the boundary explicit often makes the surrounding control flow simpler.

### 4. Security

For detailed security guidance, see `security-and-hardening`. Does the change introduce vulnerabilities? Boundary: `security-and-hardening` owns deep audits and hardening work; this skill's security axis is a review lens on the diff.

- Is user input validated and sanitized?
- Are secrets kept out of code, logs, and version control?
- Is authentication/authorization checked where needed?
- Are SQL queries parameterized (no string concatenation)?
- Are outputs encoded to prevent XSS?
- Are dependencies from trusted sources with no known vulnerabilities?
- Is data from external sources (APIs, logs, user content, config files) treated as untrusted?
- Are external data flows validated at system boundaries before use in logic or rendering?

### 5. Performance

For detailed profiling and optimization, see `performance-optimization`. Does the change introduce performance problems?

- Any N+1 query patterns?
- Any unbounded loops or unconstrained data fetching?
- Any synchronous operations that should be async?
- Any unnecessary re-renders in UI components?
- Any missing pagination on list endpoints?
- Any large objects created in hot paths?

### 6. UI/UX & Accessibility Polish

When the diff touches user-facing code or interfaces:

- Are colors compliant with WCAG contrast (≥ 4.5:1 normal, 3:1 large text) in **both** light and dark themes?
- Are interactive targets at least 24×24 CSS px with adequate spacing (SC 2.5.8 AA)? 44×44 is the AAA target (SC 2.5.5), not an AA requirement.
- Are focus rings visible for keyboard users (`:focus-visible`)?
- Does the layout avoid horizontal scroll at 375px mobile viewport?
- Are icons vector SVGs rather than emojis?
- Do animations respect `prefers-reduced-motion`?

## Structural Remedies

When you flag a structural problem, propose the move — not just the problem. A review that only says "this is complex" leaves the author guessing. Reach for a named restructuring:

- **Replace a chain of conditionals** with a typed model or an explicit dispatcher.
- **Collapse duplicate branches** into a single clearer flow.
- **Separate orchestration from business logic** so each reads on its own.
- **Move feature-specific logic** out of a shared module into the package that owns the concept.
- **Reuse the canonical helper** instead of a bespoke near-duplicate.
- **Make a type boundary explicit** so downstream branching disappears.
- **Delete a pass-through wrapper** that adds indirection without clarifying the API.
- **Extract a helper, or split a large file** into focused modules.

Prefer the remedy that removes moving pieces over one that spreads the same complexity around.

## Change Sizing

Small, focused changes are easier to review, faster to merge, and safer to deploy. Target these sizes:

```
~100 lines changed   → Good. Reviewable in one sitting.
~300 lines changed   → Acceptable if it's a single logical change.
~1000 lines changed  → Too large. Split it.
```

**Watch file size, not just diff size.** A small diff can still push a file past a healthy boundary — around 1000 *total* lines in a single file (distinct from the ~1000 *changed*-lines threshold above) is a common inspection signal, not a hard cap. When a change materially grows an already-large file, ask whether to extract helpers, subcomponents, or modules *first*, before piling more on. Decompose, then add.

**What counts as "one change":** A single self-contained modification that addresses one thing, includes related tests, and keeps the system functional after submission. One part of a feature — not the whole feature.

**Splitting strategies when a change is too large:**

| Strategy | How | When |
|----------|-----|------|
| **Stack** | Submit a small change, start the next one based on it | Sequential dependencies |
| **By file group** | Separate changes for groups needing different reviewers | Cross-cutting concerns |
| **Horizontal** | Create shared code/stubs first, then consumers | Layered architecture |
| **Vertical** | Break into smaller full-stack slices of the feature | Feature work |

**When large changes are acceptable:** Complete file deletions and automated refactoring where the reviewer only needs to verify intent, not every line.

**Separate refactoring from feature work.** A change that refactors existing code and adds new behavior is two changes — submit them separately. Small cleanups (variable renaming) can be included at reviewer discretion.

## Change Descriptions

Every change needs a description that stands alone in version control history.

**First line:** Short, imperative, standalone. "Delete the FizzBuzz RPC" not "Deleting the FizzBuzz RPC." Must be informative enough that someone searching history can understand the change without reading the diff.

**Body:** What is changing and why. Include context, decisions, and reasoning not visible in the code itself. Link to bug numbers, benchmark results, or design docs where relevant. Acknowledge approach shortcomings when they exist.

**Anti-patterns:** "Fix bug," "Fix build," "Add patch," "Moving code from A to B," "Phase 1," "Add convenience functions."

## Review Process

### Review Depth

Match the depth to what the change can break — a config tweak does not deserve the same pass as a new auth flow:

| Depth | Scope | When |
|-------|-------|------|
| **Quick** | Pattern scan: obvious bugs, security anti-patterns, convention breaks | Trivial or mechanical changes, renames, config |
| **Standard** | Full five-axis per-file analysis | The default for feature and bugfix changes |
| **Deep** | Cross-file analysis: call chains, data flow, migration impact, mutation testing of the changed tests | New subsystems, auth/security, schema or contract changes |

State the depth you used in the verdict. If the diff's real risk outgrows the depth you planned, escalate the depth rather than proceeding.

### Token Efficiency: Scoped Diff Ingestion & Quiet Verification

Diff inspection and test verification can consume massive amounts of context tokens if handled naively:

- **Assess Scope First (`git diff --stat`):**
  Never dump raw, unconstrained diffs into the session. Always run `git status` and `git diff --stat` (or `--cached --stat`) first to identify modified files, line additions, and deletions.
- **Filter Out Noise & Lockfiles:**
  Exclude noisy auto-generated lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `Cargo.lock`) and compiled assets (`dist/`, `build/`) from diff queries. Review dependency intent via `package.json` diff and verify lockfiles via `git diff --stat <lockfile>`.
  Pattern: `git diff --stat` followed by `git diff -- . ':(exclude)*lock*' ':(exclude)dist/*'`
- **Targeted Line Hunks over Entire Files:**
  Do not load entire multi-hundred-line files when reviewing localized edits. Read the relevant line range with a range read or file-read offset, or examine compact diff hunks (`git diff -U3 -- <file>`).
- **Bounded Grep for Ripple Impact:**
  When checking callers across untouched files (`git grep -n "<symbol>"`), check the count first. If a symbol is widely used (50+ call sites), inspect only direct module callers or rely on compiler/typechecker diagnostics rather than reading dozens of files into context.
- **Run Quiet Test Verification:**
  During test inspection and mutation checks (Step 2 & Step 5), pass quiet/focused test runner flags (`-q`, `--reporter=dot`, `--tb=short`) to avoid polluting the context window with hundreds of passing test logs.
- **Concise 4-Part Output:**
  Do not repeat or echo unchanged code blocks or large diffs in the review summary. Provide the exact file:line reference and a concise 1-2 line code fix suggestion.

### Step 1: Understand Intent, User Scope & Ground Truth

Before evaluating code, anchor the review strictly in verifiable facts:
1. **Understand Intent & User Directives**:
   - What spec, issue, or user prompt is this implementing?
   - If the user provides custom review instructions (specific files, branches, or focus axes like security, performance, or edge cases), prioritize and honor that exact scope first.
   - Anchor to ground-truth documents (`SPEC.md`, `CLAUDE.md`, `CONSTRAINTS.md`, existing conventions) — never invent imaginary requirements or non-existent constraints.
2. **Profile Expected Load**: State the assumed workload explicitly (e.g. "single-user CLI tool", "batch job of 500 records", or "high-concurrency web service at 1,000 req/sec"). Scale and concurrency risks must be judged against this declared load.
3. **Empirical Grounding (Zero Hallucination / No Fabricated Logic)**:
   - **Never hallucinate flaws**: Verify that symbols, imports, types, and logic actually exist before claiming an error. Open and inspect the actual file lines using tools — do not guess or rely on hazy recollection.
   - **No hypothetical risks without concrete cases**: Every finding must prove `Input X under condition Y produces failure Z`. If you cannot construct a specific, reproducible input that breaks the code, it is an ungrounded opinion, not a finding.
   - **Accurate references**: Cite exact, verified line ranges (`file:L10-25`). Never fabricate line numbers or file paths.

### Step 2: Review the Tests First

Tests reveal intent and coverage:

```
- Do tests exist for the change?
- Do they test behavior (not implementation details)?
- Are edge cases covered?
- Do tests have descriptive names?
- Would the tests catch a regression if the code changed?
```

Answer the last question by experiment, not by reading. Invert one condition the change adds (drop a negation, swap `&&` for `||`), run the suite, then restore the file from a copy. A mutation that stays green is a finding: name the test case that is missing. For a project-wide mutation score, see `constraint-driven-development`.

### Step 3: Review Implementation & Trace Beyond the Diff

Walk through the code with the five axes in mind:

```
For each file changed:
1. Correctness: Does this code do what the test says it should?
2. Readability: Can I understand this without help?
3. Architecture: Does this fit the system?
4. Security: Any vulnerabilities?
5. Performance: Any bottlenecks under the assumed load?
```

**Read the connected code (Mandatory):**
Review the diff, then the code it touches: callers of every changed function, the functions it calls, and the tests that cover it. A change can easily break code it does not touch. Whenever a signature, export, return type, or shared invariant changes, grep for every caller across the entire codebase:
```bash
git grep -n "<modified_function_or_symbol>"
```
Read the untouched caller files to verify they handle the modified contract. Many of the most severe production incidents originate from untouched files breaking after a shared helper changes.

### Step 4: Categorize Findings with the 4-Part Structure

Every finding must provide a concrete, reproducible failure scenario. Vague stylistic preferences or ungrounded worries are not valid findings ("this input or condition leads to this specific wrong outcome — no case, no finding").

**Respect recorded shortcuts.** A `shortcut: <limit>, <when to upgrade>` comment that names its limit is a deliberate decision, not a finding — flag it only when the expected load already crosses that limit.

Group findings into three numbered tiers across all categories so the author can easily say "Fix 1 and 3":

- **Must fix**: Bugs, security vulnerabilities, data loss, breaks at expected load.
- **Should fix**: Risky code lacking tests, real slowness, code duplication, functions mixing responsibilities, dead code.
- **Nice to have**: Minor speedups, shorter syntactic forms.

#### The 4-Part Finding Contract

Every finding must contain all four parts in one or two concise sentences, each pinned to a line range you actually read (if no single line carries a finding, cite the file and say so — never invent a line or a path):

```markdown
1. **Orders land on the wrong billing date** (`billing/close_day.py:L40-52`)
   - **What this is:** Nightly cron job closing the day and billing all orders placed that day.
   - **Problem:** Takes "today" from server clock running UTC. An order placed at 00:30 in Tokyo is billed on the previous day.
   - **Fix:** Compute the date in the store's configured timezone: `datetime.now(ZoneInfo(store.tz)).date()`.
   - **If we skip it:** End-of-month reconciliations and tax reporting will be misattributed.
```

#### Final Review Verdict

Always conclude with:
- `Verdict: Ship.` or `Verdict: Fix 1 and 3 first.`
- `Lean: -<N> lines, -<M> dependencies possible.` (when simplification opportunities exist)
- `Not checked:` explicit note of any untouched areas or environments not verified.


### Step 5: Verify the Verification

Check the author's verification story:

```
- What tests were run?
- Did the build pass?
- Was the change tested manually?
- Are there screenshots for UI changes?
- Is there a before/after comparison?
```

**Treat the author's verification story as unverified claims.** For everything the verdict depends on, produce the evidence yourself: re-run the changed tests, execute the build, open the changed screen. A stated rationale never downgrades a finding's severity, and "I left it out per YAGNI" is the implementer grading its own work — you decide that.

### The Re-Review Loop

A review that ends at "Request changes" is half done. Track the loop until the verdict changes:

1. The author addresses the findings — each fix its own commit, no unrelated changes bundled in.
2. The reviewer re-checks the changed parts and what they touch, with fresh verification evidence (re-run the gates — never trust "fixed" without it).
3. Track the round count in the verdict (`Round 2`, `Round 3`). If the third round still ends at "Request changes," stop and escalate: three rounds of rework means the change's premise or its spec is the problem, not the execution. Hand the author the numbered list of findings still open — never a blanket "fix everything".

## Multi-Model Review Pattern

Use different models for different review perspectives:

```
Model A writes the code
    │
    ▼
Model B reviews for correctness and architecture
    │
    ▼
Model A addresses the feedback
    │
    ▼
Human makes the final call
```

This catches issues that a single model might miss — different models have different blind spots. For a non-trivial change, also run the two-axis parallel review (Standards vs Spec) and require delegated reviews to return evidence, not summary — see `references/two-axis-review.md`.

**Example prompt for a review agent:**
```
Review this code for correctness, security, and adherence to
our project conventions. The spec says [X]. The change should [Y].
Flag any issues as Must fix, Should fix, or Nice to have.
```

## Dead Code Hygiene

After any refactoring or implementation change, check for orphaned code:

1. Identify code that is now unreachable or unused
2. List it explicitly
3. **Ask before deleting:** "Should I remove these now-unused elements: [list]?"

Don't leave dead code lying around — it confuses future readers and agents. But don't silently delete things you're not sure about. When in doubt, ask.

```
DEAD CODE IDENTIFIED:
- formatLegacyDate() in src/utils/date.ts — replaced by formatDate()
- OldTaskCard component in src/components/ — replaced by TaskCard
- LEGACY_API_URL constant in src/config.ts — no remaining references
→ Safe to remove these?
```

## Review Speed

Slow reviews block entire teams. The cost of context-switching to review is less than the waiting cost imposed on others.

- **Respond within one business day** — this is the maximum, not the target
- **Ideal cadence:** Respond shortly after a review request arrives, unless deep in focused coding. A typical change should complete multiple review rounds in a single day
- **Prioritize fast individual responses** over quick final approval. Quick feedback reduces frustration even if multiple rounds are needed
- **Large changes:** Ask the author to split them rather than reviewing one massive changeset

## Handling Disagreements

When resolving review disputes, apply this hierarchy:

1. **Technical facts and data** override opinions and preferences
2. **Style guides** are the absolute authority on style matters
3. **Software design** must be evaluated on engineering principles, not personal preference
4. **Codebase consistency** is acceptable if it doesn't degrade overall health

**Don't accept "I'll clean it up later."** Experience shows deferred cleanup rarely happens. Require cleanup before submission unless it's a genuine emergency. If surrounding issues can't be addressed in this change, require filing a bug with self-assignment.

## Honesty in Review

When reviewing code — whether written by you, another agent, or a human:

- **Don't rubber-stamp.** "LGTM" without evidence of review helps no one.
- **Don't soften real issues.** "This might be a minor concern" when it's a bug that will hit production is dishonest.
- **Quantify problems when possible.** "This N+1 query will add ~50ms per item in the list" is better than "this could be slow."
- **Ground every finding in code reality (No Fabricated Logic).** Do not guess, assume, or extrapolate bugs without reading the relevant definitions. Hallucinating errors or inventing non-existent rules destroys credibility and wastes developer time.
- **Honor user intent and project specifications.** Review against what the user asked and what the spec defines, not your personal preferences or invented constraints.
- **Push back on approaches with clear problems.** Sycophancy is a failure mode in reviews. If the implementation has issues, say so directly and propose alternatives.
- **Accept override gracefully.** If the author has full context and disagrees, defer to their judgment. Comment on code, not people — reframe personal critiques to focus on the code itself.

## Dependency Discipline

Part of code review is dependency review:

**Before adding any dependency:**
1. Does the existing stack solve this? (Often it does.)
2. How large is the dependency? (Check bundle impact.)
3. Is it actively maintained? (Check last commit, open issues.)
4. Does it have known vulnerabilities? (`npm audit`)
5. What's the license? (Must be compatible with the project.)

**Rule:** Prefer standard library and existing utilities over new dependencies. Every dependency is a liability.

**Upgrading an existing dependency** is a code change like any other, and the riskiest upgrades are the ones merged in bulk with a message like "bump deps." Review them with the same discipline:

1. **Read the changelog, not just the version number.** Semver is a promise the maintainer may not have kept — a "patch" can carry a behavioral change. For a major bump, read the migration notes and find what breaks.
2. **One dependency per change.** Upgrade and merge them individually (or in small related groups). When a bulk bump breaks the build, you've lost which package did it; a single-package change makes the cause obvious and the revert clean.
3. **Let the tests decide.** The upgrade is verified by a green suite before *and* after, not by "it installed." If coverage around the dependency's behavior is thin, that gap is the real finding — add a test first.
4. **Mind the transitive graph.** Most installed packages are ones nobody chose directly. Review the lockfile diff, not just `package.json`; a single direct bump can pull in dozens of indirect changes.
5. **Keep the lockfile honest.** Commit it, review its diff, and never hand-edit it. The lockfile is the thing that actually pins what ships.

For triaging `npm audit` findings and supply-chain risk (typosquatting, compromised maintainers), follow the `security-and-hardening` skill — this section covers the upgrade *workflow*, that one covers the security verdict.

## The Review Checklist

```markdown
## Review: [PR/Change title]

### Context
- [ ] I understand what this change does and why

### Correctness
- [ ] Change matches spec/task requirements
- [ ] Edge cases handled
- [ ] Error paths handled
- [ ] Tests cover the change adequately

### Readability
- [ ] Names are clear and consistent
- [ ] Logic is straightforward
- [ ] No unnecessary complexity

### Architecture
- [ ] Follows existing patterns
- [ ] No unnecessary coupling or dependencies
- [ ] Appropriate abstraction level
- [ ] Refactors reduce complexity rather than relocate it
- [ ] No feature logic in shared modules; file stays within a healthy size

### Security
- [ ] No secrets in code
- [ ] Input validated at boundaries
- [ ] No injection vulnerabilities
- [ ] Auth checks in place
- [ ] External data sources treated as untrusted

### Performance
- [ ] No N+1 patterns
- [ ] No unbounded operations
- [ ] Pagination on list endpoints

### Verification
- [ ] Tests pass
- [ ] Build succeeds
- [ ] Manual verification done (if applicable)

### Verdict (choose exactly one)
- [ ] **Approve** — Ready to merge
- [ ] **Request changes** — Issues must be addressed
- [ ] **Escalate** — The decision is not the reviewer's to make: conflicting requirements, risk that spans beyond the diff, or acceptance criteria too unclear to judge against
```

Default stance: **Request changes** until verification evidence exists — not until the change is perfect; the approval standard at the top still applies. Approval rests on evidence generated *in this review* — tests re-run, a build executed, a screen opened — never on the author's word that it passed.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It works, that's good enough" | Working code that's unreadable, insecure, or architecturally wrong creates debt that compounds. |
| "I wrote it, so I know it's correct" | Authors are blind to their own assumptions. Every change benefits from another set of eyes. |
| "We'll clean it up later" | Later never comes. The review is the quality gate — use it. Require cleanup before merge, not after. |
| "AI-generated code is probably fine" | AI code needs more scrutiny, not less. It's confident and plausible, even when wrong. |
| "The tests pass, so it's good" | Tests are necessary but not sufficient. They don't catch architecture problems, security issues, or readability concerns. |
| "The refactor makes it cleaner" | Relocating complexity isn't reducing it. If the reader still holds the same number of concepts, the structure didn't improve — look for the version where branches disappear. |
| "It's only a small addition to this file" | Small diffs still push files past a healthy size and bolt branches onto unrelated flows. Judge the resulting structure, not the diff size. |
| "It's just a version bump" | A bump is a behavior change you didn't write. Read the changelog; semver doesn't guarantee no breakage. |
| "I'll upgrade everything in one PR to save time" | A bulk bump that breaks the build hides which package did it. One dependency per change keeps the cause and the revert clean. |
| "I should dump the entire git diff into context" | Dumping thousands of lines of raw diff (especially lockfiles and dist assets) floods context. Run git diff --stat first, filter noisy lockfiles, and inspect targeted hunks. |
| "This looks wrong in my head, so I'll flag it without checking" | Reviewers must verify code in the workspace before flagging bugs. Fabricating errors based on assumptions wastes developer time. Check the actual file and construct a concrete failure case. |
| "I know better than the spec or user request" | The project specification and user requirements are ground truth. If the code satisfies the spec, do not invent contrary requirements unless pointing out an explicit edge-case omission. |

## Red Flags

- PRs merged without any review
- Review that only checks if tests pass (ignoring other axes)
- "LGTM" without evidence of actual review
- Hallucinating errors or citing non-existent functions, imports, or line numbers
- Flagging vague hypothetical problems without a concrete, reproducible failure scenario
- Ignoring the user's explicit review scope, target files, or focus instructions
- Dumping massive diffs or raw lockfiles directly into context
- Verbose review output echoing full code blocks instead of concise 4-part findings
- Security-sensitive changes without security-focused review
- Large PRs that are "too big to review properly" (split them)
- No regression tests with bug fix PRs
- Review comments without severity labels — makes it unclear what's required vs optional
- Accepting "I'll fix it later" — it never happens
- A refactor that moves code around without reducing the number of concepts a reader must hold
- A change that grows an already-large file instead of decomposing it
- New conditionals scattered into unrelated code paths (a missing abstraction)
- A bespoke helper that duplicates an existing canonical one, or feature logic placed in a shared module
- A bulk "bump dependencies" PR with no changelog review and no per-package isolation
- A lockfile change that's hand-edited, uncommitted, or merged without reviewing its diff

## Verification

After review is complete:

- [ ] User scope, target files, and focus instructions were fully honored
- [ ] All findings are empirically verified against actual source lines (zero hallucinated errors)
- [ ] Diff was scoped efficiently (stat first, lockfiles filtered) without flooding context
- [ ] All Must fix issues are resolved
- [ ] All Should fix changes are resolved or explicitly deferred with justification
- [ ] Tests pass (verified with quiet reporters to preserve context)
- [ ] Build succeeds
- [ ] The verification story is documented (what changed, how it was verified)
- [ ] Dependency upgrades were reviewed against their changelog, isolated per package, and verified by a green suite with the lockfile diff reviewed
- [ ] Connected code (callers, callees, tests) was read, the expected load was stated, and recorded `shortcut:` limits were respected unless the load crosses them

**Presumptive blockers:** surface and propose the simpler design for each of these; escalate to Required only when the change actively makes structure worse: a refactor that relocates complexity instead of reducing it; a change that pushes a file past the size boundary with no decomposition; feature logic added to a shared module; a near-duplicate of an existing canonical helper; a silent fallback that hides an unclear invariant.

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- For detailed security review guidance, see `../../references/security-checklist.md`
- For performance review checks, see `../../references/performance-checklist.md`
- `security-and-hardening` — deep audits, threat modeling, and hardening beyond the review lens
- `receiving-code-review` — the author's side of the review loop
- `verification-before-completion` — evidence before claiming the review is handled

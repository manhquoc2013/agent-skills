---
name: accessibility-engineering
description: Audits existing interfaces for WCAG 2.2 AA conformance and remediates accessibility violations. Use when asked for a WCAG audit, an a11y review, triaging failing axe-core or pa11y results, checking screen reader, keyboard navigation, ARIA, or contrast remediation, or verifying accessibility compliance before release. UI construction stays with frontend-ui-engineering.
---

# Accessibility Engineering

## Overview

Accessibility is not a polish step — it is a legal requirement in many jurisdictions, an engineering quality standard, and a prerequisite for shipping. This skill audits existing interfaces for WCAG 2.2 AA conformance, triages the findings, and remediates verified violations. Automated tooling is only the smoke test; keyboard, screen reader, and visual checks are the evidence that decides whether the work is done.

## When to Use

- Before shipping a user-facing change that needs an accessibility audit
- When a11y issues are reported (e.g., "screen reader can't read this", "keyboard navigation broken")
- When auditing an existing interface for accessibility compliance
- When triaging axe-core or pa11y findings
- When remediating verified accessibility violations

**Do NOT use** for building new UI components from scratch, styling, or design-system work — use the `frontend-ui-engineering` skill for construction guidance. Do not use for backend-only changes, CLIs, or library code with no UI output.

---

## Process

### Step 1: Confirm the Audit Scope and Route Construction Work

State the target (URL, route, component, or static excerpt) and the conformance level — WCAG 2.2 AA unless the request names another. Record which tools and assistive technologies (AT) are actually available in this environment; anything you cannot run is reported as `manual` and untested, never as verified.

For new component construction, interaction patterns, and focus-management guidance, hand back to the `frontend-ui-engineering` skill. Do not restate that guidance here. Return to this workflow once an interface exists and needs auditing or remediation.

### Step 2: Run the Automated Audit

Execute accessibility checks in this order:

```bash
# axe-core rules through pinned @axe-core/cli (the axe-core package ships no CLI)
npx --yes @axe-core/cli@4.13.0 http://localhost:3000 --exit

# Keep the JSON for the report
npx --yes @axe-core/cli@4.13.0 http://localhost:3000 --dir ./a11y-reports --save axe.json

# Pinned pa11y for WCAG2AA rules via HTML_CodeSniffer
npx --yes pa11y@9.1.1 http://localhost:3000
```

Or run the helper `bash skills/accessibility-engineering/scripts/audit-a11y.sh url <url> [--json]` (or `file <path>`), which invokes both pinned tools and groups violations by severity.

Run both tools against the same URL and keep the JSON reports; if either tool fails to run, record the failure rather than reporting a clean result from the other alone. Only map pa11y's `typeCode: 1` ("error") to Serious — not Critical — because axe rates the same failures Serious.

When no live URL or browser is available (for example a static markup excerpt or fixture), do not invent tool output: inspect the markup directly, run whatever check is possible in the environment, and record automated checks as not run.

Review the violations grouped by severity:
- **Critical** — Blocks screen reader access entirely (missing alt text on info images, empty buttons)
- **Serious** — Makes content difficult or impossible to access (low contrast, missing labels)
- **Moderate** — Causes confusion or extra effort (heading level skips, redundant ARIA)
- **Minor** — Cosmetic or progressive enhancement (missing `lang` attribute on inner elements)

For each violation, verify it is a real issue (not a false positive) by inspecting the element in the browser or at the cited `file:line`.

### Step 3: Manual Testing

Automated checks are a smoke test, not proof of conformance. Complete the audit manually.

**Keyboard audit:**
1. Tab through every interactive element — can you see where you are?
2. Activate buttons and links with Enter/Space
3. Close modals with Escape
4. Navigate lists with Arrow keys
5. Verify no keyboard traps exist

**Screen reader audit (VoiceOver on macOS, NVDA on Windows):**
1. Navigate by heading (VoiceOver: Ctrl+Option+Cmd+H) — is the structure logical?
2. Navigate by landmark (open the rotor with Ctrl+Option+U, choose Landmarks) — are regions labeled?
3. Navigate by link (open the rotor with Ctrl+Option+U, choose Links) — do link descriptions make sense out of context?
4. Interact with a form — are labels announced? Are error messages read?
5. Navigate a dynamic update — are changes announced?

**Visual audit:**
1. Verify color contrast (4.5:1 text, 3:1 large text, 3:1 UI components)
2. Zoom to 200% — does layout break or overlap?
3. Test with forced colors / high contrast mode (Windows High Contrast)
4. Reduce motion (`prefers-reduced-motion`) — are animations disabled?
5. Test focus visibility — is the focus ring visible against all backgrounds?

### Step 4: Triage and Map Every Finding

Prioritize by real user impact and legal risk, not by how easy a finding is to automate.

- **Map to a WCAG 2.2 Success Criterion (SC).** Every violation names its SC — e.g. SC 1.4.3 Contrast (Minimum), SC 2.1.1 Keyboard, SC 2.4.3 Focus Order, SC 2.4.7 Focus Visible, SC 3.3.2 Labels or Instructions, SC 4.1.2 Name, Role, Value. If a finding maps to no SC, label it a recommendation, not a violation.
- **Tag AT-dependent findings `manual`.** What a screen reader announces cannot be proven from source or tooling. Name the browser + AT pair to test (e.g. NVDA + Firefox, VoiceOver + Safari) and the expected announcement, and never report it as verified unless that test was actually run.
- **Touch targets.** SC 2.5.8 (AA) requires 24x24 CSS px or the spacing exception; 44x44 (SC 2.5.5) is the AAA target. Never cite 44x44 as an AA requirement.
- **No blanket pass claim.** A clean axe-core or Lighthouse score is not "passes WCAG"; report what was automated, what was manual, and what remains untested.

#### Measured, not eyeballed

A finding is only as strong as the measurement behind it.

- **Contrast is computed, never estimated.** Take the foreground and background from the resolved computed style of the element in the state you are auditing (default, `:hover`, `:focus`, `:disabled`) — including opacity, alpha compositing, and any gradient or image behind the text — then put that pair through a contrast calculator or a small script. Report the two colors, the state, and the ratio to two decimals (e.g. `#767676 on #ffffff = 4.54:1`). "Looks too light" and a guess from the palette are not findings.
- **Every citation is `WCAG SC + location`.** SC number and name, then the `file:line`, selector, or URL where it occurs. No SC → it is a recommendation, not a violation; no location → nobody can re-check it.
- **Confirm the reference exists before you conclude.** A half-remembered criterion number, or one borrowed from a different standard or draft, makes a finding unusable. Look the SC up in the WCAG 2.2 reference (the quick reference below covers the common ones) and check that its normative text says what your finding claims — including any exception you are ruling in or out. If the text does not say it, drop the citation or reclassify the finding.

### Step 5: Fix Violations

For each finding, apply the remediation in order:

1. **Fix the root cause** — replace a `<div>` with `<button>`, associate a `<label>`, set `alt` text
2. **Add ARIA as bridge** — only if native HTML cannot express the pattern, then add ARIA attributes
3. **Test the fix** — re-run the automated check and repeat the manual verification

| Finding | Root-cause fix |
|---|---|
| Clickable `<div>`/`<span>` | Use `<button>` (or `<a href>` for navigation); do not bolt on `role` + `tabindex` |
| `outline: none` with no replacement | Style a visible `:focus-visible` ring with sufficient contrast |
| Placeholder-only input | Add a persistent visible `<label for>`; placeholder is not a label |
| Icon-only button | Add `aria-label` or visually hidden text naming the action |
| Unassociated error text | Link with `aria-describedby`; announce with `role="alert"` / `aria-live` when needed |
| "Click here" link | Make link text describe the destination out of context |
| Missing or skipped headings | One `<h1>`, no skipped levels, structure with real headings |
| Missing image text | Descriptive `alt` for content images, `alt=""` for decorative ones |
| Motion without preference check | Disable or reduce under `@media (prefers-reduced-motion: reduce)` |

Apply the shared checklist (`../../references/accessibility-checklist.md`) as a minimal baseline.

### Step 6: Re-Verify After Remediation

Re-run automated checks and repeat the manual keyboard/focus check for every violation you fixed. Confirm no new violations were introduced and that the remaining findings are explicitly listed with their status (`fixed`, `manual`, or `open`). Record the exact commands and browser + AT pair used as evidence.

## WCAG 2.2 AA Quick Reference

The criteria responsible for most real-world AA failures. Cite these exact SC numbers in findings.

| SC | Name | Typical failure | Level |
|---|---|---|---|
| 1.1.1 | Non-text Content | Missing `alt`, icon-only buttons with no name | A |
| 1.3.1 | Info and Relationships | `<div>` headings, unassociated labels, layout tables | A |
| 1.4.3 | Contrast (Minimum) | Text below 4.5:1 (3:1 for large text) | AA |
| 1.4.10 | Reflow | Content lost at 320 CSS px / 400% zoom | AA |
| 1.4.11 | Non-text Contrast | Focus ring or input border below 3:1 | AA |
| 1.4.12 | Text Spacing | Content clipped when spacing is overridden | AA |
| 2.1.1 | Keyboard | Clickable `<div>`, keyboard traps, missing key handlers | A |
| 2.1.2 | No Keyboard Trap | Focus cannot leave a widget (including modals) | A |
| 2.4.3 | Focus Order | Focus jumps out of visual sequence after actions | A |
| 2.4.4 | Link Purpose (In Context) | "Click here", "Read more" without context | A |
| 2.4.7 | Focus Visible | `outline: none` with no replacement | AA |
| 2.5.8 | Target Size (Minimum) | Interactive target below 24x24 CSS px without spacing exception | AA |
| 3.2.2 | On Input | Focus or form auto-submits on change unexpectedly | A |
| 3.3.1 | Error Identification | Error described only by color, or not announced | A |
| 3.3.2 | Labels or Instructions | Placeholder-only inputs, missing instructions | A |
| 3.3.3 | Error Suggestion | Error says "invalid" without how to fix it | AA |
| 3.3.7 | Redundant Entry | Asking for the same info twice in one flow | AA |
| 3.3.8 | Accessible Authentication (Minimum) | Cognitive test / CAPTCHA with no alternative | AA |
| 4.1.2 | Name, Role, Value | Custom widgets with no role, state, or accessible name | A |
| 4.1.3 | Status Messages | Toast/status update not announced via `aria-live` | AA |

## Remediation Patterns

Minimal, testable fixes for the common violations. Prefer the native element before reaching for ARIA.

```html
<!-- Native button: focusable, Enter/Space, role exposed for free -->
<button type="submit">Place order</button>

<!-- Persistent visible label tied to the input; placeholder is not a label -->
<label for="email">Email address</label>
<input id="email" type="email" name="email" autocomplete="email"
       aria-describedby="email-error" aria-invalid="true">
<p id="email-error" class="error" role="alert">Enter a valid email, e.g. name@example.com.</p>

<!-- Icon-only control with an accessible name; SVG itself is decorative -->
<button type="button" aria-label="Clear cart" onclick="clearCart()">
  <svg viewBox="0 0 16 16" aria-hidden="true">...</svg>
</button>
```

```css
/* Never remove the focus indicator; replace it with a visible, high-contrast ring */
:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }

/* Respect the user's motion preference */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

- **Contrast fixes** must be specific: compute the current ratio from the resolved colors (see *Measured, not eyeballed*), then name a replacement color that reaches 4.5:1 (3:1 for large text and UI boundaries).
- **Dialogs** need a focusable close control, focus moved in on open, focus trapped while open, Escape to close, and focus restored to the trigger.
- **ARIA first-check:** does a native element already do this? `role="button"` on a `<div>` is a bug unless keyboard handling, focusability, and state are all implemented and tested.

## Tools and Evidence

| Tool / method | Proves | Does NOT prove |
|---|---|---|
| axe-core (pinned `@axe-core/cli`) | DOM-level rule failures (names, contrast, ARIA validity) | Keyboard operability, focus order, AT announcements, real-user task completion |
| pa11y (pinned, WCAG2AA) | HTML_CodeSniffer rules for AA criteria | Anything rendered only after interaction; AT behavior |
| Contrast ratio from the resolved computed style | Exact ratio for the color pair in the state measured | Contrast in states you did not resolve (uninspected hover/focus/disabled, text over images or unknown alpha) |
| Keyboard-only pass | Tab/Shift+Tab order, activation, traps, visible focus | Screen reader output |
| Screen reader pass (named browser + AT) | What is announced, by heading/landmark/link | Visual layout or zoom behavior |
| Zoom 200% / reflow at 320px | SC 1.4.4, 1.4.10 | Contrast or semantics |
| Forced colors / high contrast mode | SC 1.4.11 and system color adaption | General contrast in default theme |

Static files with no runnable browser: inspect markup directly, report only what the source establishes, and mark browser/AT checks as not run — never fabricate tool output.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We'll fix a11y later" | Delayed remediation compounds across components and can create legal liability. Audit before shipping. |
| "Automated tools caught everything" | Automated checks cannot prove keyboard or screen reader behavior. Manual testing is mandatory. |
| "Screen reader users are a tiny minority" | Accessibility is a requirement, not a usage-share calculation. Keyboard navigation, captions, and clear structure also help users across contexts. |
| "This is an internal tool, it doesn't need a11y" | Internal tools are subject to the same regulations. Disabled employees and contractors need access. |
| "I'll just use aria-label everywhere" | ARIA is a bridge, not a foundation. Semantic HTML first. Overusing ARIA creates maintenance burden and can make things worse. |
| "The design system handles accessibility" | Design systems provide accessible primitives. How you compose them determines whether the result is accessible. |
| "The audit passed axe-core, so we're done" | Pass axe-core as a smoke test, then test with screen readers and keyboard. A green Lighthouse score is not a clean bill of health. |
| "The placeholder is the label" | The placeholder disappears as soon as the user types and does not satisfy a persistent visible label (SC 3.3.2). |
| "24x24 is too small for touch, I'll cite 44x44 as AA" | 44x44 is SC 2.5.5 (AAA). The AA bar is 24x24 CSS px or the spacing exception (SC 2.5.8); cite the SC you can defend. |
| "I can see the contrast is too low" | Eyes don't compute ratios. Read the resolved colors and compute the number — only it can tell 4.4:1 from 4.6:1. |
| "The palette token passes" | The token is not what renders. Opacity, state styles, and the background behind the text all change the resolved pair. |
| "I know the SC number for this" | Criteria are easy to misremember, and some numbers in circulation don't exist. Open the WCAG 2.2 text and confirm the SC exists and says what you cite — exception included. |

## Red Flags

- Elements that look clickable but aren't keyboard-focusable
- Color as the sole indicator of state (red for error, green for success)
- Focus outline removed without a visible replacement
- Missing labels on form inputs
- No heading hierarchy or skipped heading levels
- Empty or unlabeled buttons and links
- Modals that don't trap focus or restore focus on close
- No `alt` text on meaningful images (or `alt=""` missing on decorative ones)
- Touch targets that fail SC 2.5.8's 24x24 CSS px size-or-spacing requirement and do not qualify for an exception
- Autoplaying video or audio without controls
- Low contrast text (especially on hover, disabled states, placeholders)
- A finding with no WCAG SC reference, or a screen-reader claim marked verified without a named browser + AT run
- A contrast finding with no computed ratio (taken from a screenshot, a palette token, or eyeballed)
- A finding missing its location or its SC, or a quoted WCAG criterion that does not exist in WCAG 2.2
- A contrast ratio quoted without the state (default/hover/focus/disabled) it was measured in

## Verification

After completing the accessibility workflow:

- [ ] Automated audit passes with no Critical or Serious violations (or automated checks are recorded as not run with the reason)
- [ ] All interactive elements are keyboard accessible (Tab, Enter, Escape, Arrow keys)
- [ ] Screen reader navigation by heading, landmark, and link verified with a named browser + AT pair (or recorded as `manual` and untested — never reported as verified)
- [ ] Focus order matches visual order and focus is visible
- [ ] Color contrast passes 4.5:1 text / 3:1 large text / 3:1 UI components
- [ ] All form inputs have associated labels
- [ ] All images have appropriate `alt` text
- [ ] Dynamic content changes are announced (`aria-live` / `role="status"` / `role="alert"`)
- [ ] Page is usable at 200% zoom with no content loss
- [ ] Touch targets satisfy SC 2.5.8's 24x24 CSS px size-or-spacing requirement or a normative exception (AA); 44x44 is the enhanced AAA target (SC 2.5.5)
- [ ] Every finding cites a `file:line` (or selector/URL), a WCAG 2.2 SC, and a specific remediation; re-audit confirms no new violations
- [ ] Every contrast finding states the resolved color pair, the state measured, and a script- or tool-computed ratio — no value estimated by eye or read from a palette token
- [ ] Every cited SC was checked to exist in WCAG 2.2 and to say what the finding claims (reference confirmed, not recalled)

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `frontend-ui-engineering` — building accessible components and design systems from the start
- `browser-testing-with-devtools` — exercising the rendered UI, focus, and accessibility tree in a real browser
- `code-review-and-quality` — the review gate that catches accessibility regressions before merge
- `shipping-and-launch` — the pre-launch checklist this audit must clear
- `../../references/accessibility-checklist.md` — shared WCAG 2.2 AA baseline checklist

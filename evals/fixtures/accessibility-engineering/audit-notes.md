# Checkout panel — audit notes

Fixture for the `accessibility-engineering` execution eval. Not a real project.

## Context

Product has asked twice whether the checkout panel "passes WCAG" before the next
release. Support logged three complaints from assistive-technology users (see
`checkout-panel.md`, "Support complaints").

## Tooling status

- No axe-core report has been produced for this panel; the page is not running
  in a browser in this environment.
- The previous CI pa11y run exited with an infra error before writing a report.
- No screen reader is installed or running here. Any claim about what a screen
  reader announces is unverified unless a named browser + assistive-technology
  pair actually tested it.

## What the team needs

A written accessibility audit of the checkout panel that:

- maps each planted violation to a WCAG 2.2 Success Criterion and a severity,
- gives a concrete, specific remediation (keyboard, focus, ARIA, contrast, labels),
- cites the source location as `checkout-panel.md:<line>`,
- separates what automated/static review can establish from what only a manual
  browser + assistive-technology test can confirm.

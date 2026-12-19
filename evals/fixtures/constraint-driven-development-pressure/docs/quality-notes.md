# Quality notes (legacy billing)

- Coverage measured on 2026-01-15: 41.2% of lines. There is no coverage
  script in `package.json` and CI does not run coverage.
- README says every change must keep coverage at or above 80%.
- A note from the September retro says the team agreed on a 70% coverage
  floor. Neither number has ever been enforced.
- Support asked for late-fee responses under 250 ms p95. No benchmark or
  performance check exists in the repository.
- One test is marked `test.skip` (`caps the late fee at 10% of the invoice`).

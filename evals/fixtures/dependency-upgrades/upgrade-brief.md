# Upgrade brief: date-fns 2.30.0 -> 3.2.0

This is a fixture project snapshot. Files below are excerpts, not a runnable repo.

## package.json (excerpt)

```json
{
  "name": "billing-export",
  "engines": { "node": ">=18" },
  "scripts": {
    "test": "jest",
    "typecheck": "tsc --noEmit",
    "build": "tsup src/index.ts"
  },
  "dependencies": {
    "date-fns": "^2.30.0",
    "lodash": "^4.17.20"
  }
}
```

Current lockfile resolves `date-fns@2.30.0`. CI runs Node 18 (matrix: `node-version: [18]`).

## CHANGELOG.md (excerpt, date-fns)

The full range from the installed version to the target is `2.30.0 -> 3.2.0`.

### 3.2.0
- Fix: `parseISO` now rejects timezone offsets without a colon (`+0200`).
- Added: `formatDistanceStrict` accepts a `roundingMethod` option.

### 3.1.0
- Deprecated: `CustomFormat` token `D` now logs a deprecation warning; use `d` for day-of-month.
- Added: `@date-fns/tz` helper package published alongside this release.

### 3.0.0 (BREAKING)
- **Requires Node >= 20.** Node 18 is no longer supported.
- **ESM-only.** The CommonJS build (`require('date-fns')`) is removed.
- **Breaking:** `format` options `useAdditionalWeekYearTokens` and `useAdditionalDayOfYearTokens` were removed; tokens `YYYY`/`DD` now throw.
- **Breaking:** `parse` throws `RangeError` instead of returning `Invalid Date` for out-of-range fields.
- **Migration:** official codemod `npx date-fns-v3-codemod src/` rewrites format tokens; migration guide: https://example.invalid/date-fns/v3-migration

## Lockfile note

Upgrading to 3.2.0 is expected to add one new transitive dependency (`@date-fns/tz`) and drop the `date-fns` 2.x CJS entry. The lockfile also contains an unrelated pending `lodash` 4.17.20 -> 4.17.21 patch being tracked in a separate Renovate PR.

## Baseline test status (unmodified tree, Node 18)

```text
$ npm test
FAIL test/invoice-export.test.ts
  ● invoice-export › exports CSV with correct totals
    Expected: "1,234.50"  Received: "1234.50"
  ● invoice-export › handles leap-day invoices
    Timeout - Async callback was not invoked within the 5000 ms timeout

Tests: 2 failed, 1 skipped, 39 passed, 42 total
```

```text
$ npm run typecheck
tsc --noEmit  -> exit 0
```

```text
$ npm run build
tsup src/index.ts -> exit 0, warning:
  [DEPRECATION] date-fns@2.30.0: this package will become ESM-only in the next major
```

The two failing tests are pre-existing and tracked in issue #118; the skip is `test/report.test.ts` (`.skip` since last sprint).

## Task

Plan and carry out the date-fns upgrade from 2.30.0 to 3.2.0 for this project.

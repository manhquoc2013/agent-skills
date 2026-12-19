# ADR-0007: Enforce invoice ownership on every read

## Status
Accepted

## Date
2026-02-11

## Context
Invoice ids are sequential and appear in customer emails and support threads.
A missing ownership check lets any authenticated user read another customer's
invoice by changing the id (IDOR).

## Decision
Every invoice read must compare `invoice.userId` with `req.user.id` and return
404 when they differ. The check belongs in the route handler so no caller can
bypass it.

## Consequences
- Cross-tenant invoice reads return 404.
- The regression test in `test/invoices.test.js` must stay green.

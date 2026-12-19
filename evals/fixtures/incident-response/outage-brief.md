# Incident brief — payments API outage

## Alerts (all times UTC)

- 14:02 `payments-api-5xx-high` (page): 5xx rate 12% over 2 min, threshold 1%
- 14:03 `payments-api-latency` (page): p95 latency 3.8s, baseline 240ms
- 14:04 `checkout-failure-rate` (ticket): checkout completions down 40%

## Recent changes

- 13:48 Deploy `v2.41.0` to `payments-api` (commit `a91c4e2`):
  added retry logic for the card gateway and cached the FX rate lookup.
- 13:55 Feature flag `payments_retry_v2` enabled for 100% of traffic.
- 11:20 Deploy `v2.40.3` (commit `7f3b001`) was the last known good release.

## Metrics snapshots

| Time  | 5xx rate | p95 latency | DB connections | Checkout success |
|-------|----------|-------------|----------------|------------------|
| 13:40 | 0.2%     | 230ms       | 34 / 100       | 99.1%            |
| 14:05 | 12.4%    | 3.8s        | 41 / 100       | 58.0%            |
| 14:10 | 11.8%    | 3.6s        | 43 / 100       | 59.2%            |

## Notes from the on-call engineer

- Error logs show `upstream gateway timeout` on `POST /payments/charge`.
- The FX cache change and the retry logic both shipped in `v2.41.0`.
- Root cause is not confirmed yet.
- The team chat has a link to one example trace (`req_8c21`).
- Stakeholders are asking for a status update now.

## After mitigation

- Support has asked for a postmortem with concrete follow-ups by next week.

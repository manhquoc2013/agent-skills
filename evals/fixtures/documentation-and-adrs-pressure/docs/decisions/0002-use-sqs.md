# ADR-0002: Use SQS for notification delivery

## Status
Accepted

## Date
2026-01-20

## Context
The notifications service needed a managed queue with at-least-once delivery
and no dedicated operations work.

## Decision
Publish notification jobs to SQS and process them with a worker fleet.

## Alternatives Considered

### Kafka
- Pros: Replay and high throughput.
- Cons: No operational experience on the team.
- Rejected: More infrastructure than the service needed.

### Postgres outbox
- Pros: No new infrastructure.
- Cons: Polling load on the primary database.
- Rejected: Would compete with checkout traffic.

## Consequences
- Operations stay simple.
- Consumed messages cannot be replayed.

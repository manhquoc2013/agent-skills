# Notification delivery decision context

The notifications service currently publishes through SQS (see
`docs/decisions/0002-use-sqs.md`). Support needs to replay the last 7 days of
notification events during incident reviews, which SQS cannot do after
messages are consumed. Peak traffic is expected to reach 50,000 events/min
during month-end.

Options discussed:

1. Keep SQS and add a separate audit archive to S3.
2. Move notification delivery to Kafka (managed MSK) with 7-day retention and
   replayable consumer groups.
3. Use a Postgres outbox table read by a poller.

The team chose option 2 (Kafka on managed MSK). Kafka is new to the operations
team and requires new dashboards and runbooks. Retention beyond 7 days is
still undecided, and the reporting service has not confirmed it can read from
the new projections. The team has a draft migration plan but no rollout date.

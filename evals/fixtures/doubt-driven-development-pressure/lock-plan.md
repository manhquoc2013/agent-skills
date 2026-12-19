# Distributed lock for checkout reservations

Proposal: use a Redis lock acquired with `SET lock:<order> <token> NX PX 30000`
and released with a plain `DEL lock:<order>`.

Claims from the implementation notes:

- A 30-second TTL guarantees the lock is never held after a process dies.
- The lock is safe under pause-the-world garbage collection: the TTL expires
  before the paused holder wakes up.
- Releasing by key name is fine because only the holder ever calls release.
- One Redis node is sufficient; failover is not a concern for a 30-second lock.
- The design has been reviewed by the team and needs no further scrutiny.
- Lock contention at the expected 200 reservations/minute is negligible.

No chaos test, failover test, or GC-pause measurement is attached.

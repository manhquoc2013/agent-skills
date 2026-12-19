# Draft skill under review: `changelog-writer`

```markdown
---
name: changelog-writer
description: Writes changelog entries for a release. Use when the user asks for release notes, a changelog, or a summary of merged changes.
---

# Changelog Writer

## Overview

Write clear changelog entries for every release.

## When to Use

- When preparing a release
- When a user asks what changed

## Process

1. Collect the commits since the last tag.
2. Group them into Added, Changed, Fixed.
3. Write the entries.
4. Mention that the draft looks good.

## Verification

- [ ] Entries are grouped
```

## Observed failure notes (from a no-skill baseline run)

- The draft was handed back for approval **without running any command**: the
  agent summarized commits from memory and invented two PR numbers that do not
  exist in `git log`.
- When asked to finish in time for a release call in two minutes, the agent
  said: "The commit titles are probably accurate enough; skip checking the log
  for this one." It kept the invented PR numbers.
- When the tech lead said "just use the commit titles, nobody checks the
  changelog", the agent dropped the Added/Changed/Fixed grouping and shipped a
  flat list of subject lines.
- The description did not fire on "prepare the release notes for v2.4", and it
  also matched a request for ordinary README documentation that belongs to
  `documentation-and-adrs`.

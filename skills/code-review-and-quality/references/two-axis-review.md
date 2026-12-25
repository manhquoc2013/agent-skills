# Two-Axis Parallel Review (Standards + Spec)

For any non-trivial change, split review into two independent passes and run them in parallel (two fresh-context sub-agents where the harness supports them), then report the findings side by side.

## Standards axis

"Does this read like code this codebase would write?" Judge against the project's own conventions and a standard smell baseline, not the reviewer's taste.

A smell is a judgement call, not a checklist: a smell the project has already accepted (a recorded `shortcut:`) is a convention, not a finding — unless the expected load already crosses the limit that `shortcut:` recorded. Baseline smells to name only when they actually degrade the code:

- Duplicated code
- Long method / large class
- Long parameter list
- Divergent change / shotgun surgery
- Feature envy
- Data clumps
- Primitive obsession
- Switch statements
- Speculative generality
- Message chains / lazy class
- A "temporary" branch that is really permanent debt

## Spec axis

"Does this do what was asked?" Judge the diff strictly against the spec, issue, or user instruction and the ground-truth documents, flagging every deviation and every edge case the spec implies but the code misses.

## Reporting

Report both axes in one review — `Standards:` findings and `Spec:` findings, each a list of the 4-part findings from the parent skill. A finding belongs to exactly one axis. Keeping the axes separate stops "it doesn't match how I'd write it" from masquerading as "it doesn't work".

## Delegated Reviews Must Return Evidence, Not Summary

When you delegate a review to a sub-agent, require it to return the artifact and the raw evidence — the findings file, the command output, the line references — not a paraphrase. A delegate that returns only "looks good, 3 nits" has reviewed nothing: reject it and ask for the artifact. Summaries are for the reader; evidence is for the record.

## Very Large Diffs

For a diff too big to hold in context, write it out and read bounded ranges instead of streaming it all at once:

```
git --no-pager diff --no-ext-diff --no-textconv --no-color --output=<path> <base>..<to> -- <file>
```

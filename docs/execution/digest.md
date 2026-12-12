# Digest

A task's digest, how it is done; why: it is among a task's outputs
(`base-docs-hdlc`, "CPI's interface", "Its output").

## When

16, cloud, after local's run (12-15) and before the closure (17): from
the session's transcript and the layer's logs, read while the layer is
there (`layers.md`, "The logs"); 0-2, logged late, a finding there its
step from the transcript (`steps.md`, "The log"). Done, its `done` line
in the step log once the records are committed ("The two digests"); the
closure waits for it (`close.js`).

## The two digests

The task leader, who worked the task, digests it, with its context; an
agent with no context digests the same, apart, neither shown the
other's; both from the digester's brief, `agents/digester.md`. The two
compared by the task leader, each finding saying who found it; the
findings kept, not confirmed finding by finding. The task leader then
makes the measure's proposals (`steps.md`, "Autonomy by step"),
commits the records ("What persists") and appends 16's `done`, `by`
`digester` (`steps.md`, "The log"); the digester appends no line. The
digests' list of what the log should have said, handed on: the task
leader brings it into a backlog line at the next grooming, its cases
into "The log" by the task that takes it up.
Sessions in parallel each digest their own. Once the cycle is proven, it
runs in agents, each cycle self-contained.

## What persists

The findings and the session-digests on `digest-<yyyy-mm>`, the measure
on `digests`: their records, branches and types the `digests` README's.
What of the logs persists, in them: a finding's step
(`finding.step`); a segment's steps and the steps gone back to
(`session-digest.steps`, `stepsAgain`); the measure by step
(`measure.byStep`, `stepsUnassisted`) and the defaults it proposes
promoted or demoted (`measure.proposals`; `steps.md`, "Autonomy by
step"); each step's time, tool runs and failures, read beside them
(`measure.byStep`'s `timeMs`, `runs`, `runsMs`, `failed`, `runsNotOk`),
from `cpi/measure` (`base-engineering-cpi`) over the layer's list, step
log and `log.jsonl`: the tool log `action.js`'s only, a run's time its
own (its `answered` entry's `ms`), a step another script ran its time
its span alone; the runs with no step (`task_step` null: `cpi/next`'s,
and `action.js`'s own refusals before a step was taken, no such bundle
among them only without a valid `--step`) not kept;
measured at 16, so 16 and the steps after it partial or none; each
field's doc its definition. Both committed at 16, before the closure, by
the task leader ("The two digests").

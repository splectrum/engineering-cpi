# Steps

How a task's steps run; the steps themselves, their titles and what
each does: the template, `model-task/steps.md`.

## The template and the task's copy

`model-task/steps.md` the steps 0-18, copied into the layer at 2; in the
layer each ticked and annotated as it is done, `plan.md`'s items ticked
when done.
Changing: `step-log` items 2 and 3 (the list just in time, nothing
ticked; the step log).

## The sides

Cloud runs 0-11, then 17 and 18; local runs 12-16 (`layers.md`, "Cloud
and local").

- **The handover at 11**: `local.md`, a commit on CPI's `main`, outside
  the layer.
- **Local's run, 12 to 16**: each step a dry run first where it has
  one; its report in `local.md`, each step's outcome in words, not only
  hashes, then the next (17, the digest, cloud).
- **The closure (16)**: one commit on `main`, the `wip/` line removed
  and local's report in `local.md`; then `close.js` deletes the layer.

Changing: `step-log` items 2, 4, 5 and 8 (local as cloud, `local.md`
removed, the layer the handover, the digest before the closure).

## Module update and baseline first

7 and 8 deal with what has moved on before the implementation: the
package's moved-on modules brought in as is, its baseline tested; what
fails there is a task of its own, done first; this one waits. A task
regenerates its own package only: another package's copies come to
their modules at its next task's 7; the ripple (15) notes the packages
carrying a changed module, nothing more.

## Commit points

The layer's only commits but `open.js`'s, each by `commit.js`: the end
of 3, 4, 5, 6, 8, 10 and 11; 0-2, 7 and 9 in the next one's. A point
committed: the steps up to it ticked, it annotated, `Step <n>:
<annotation>`, pushed; the next point, or the last again (a rerun, its
annotation replaced). Step 6's: the workspace as set up (`layers.md`,
"Bases").
Changing: `step-log` items 2, 3 and 4 (4, 5, each `9.n`, each side
change, a failure looping back; a log line its commit).

## An item done

A plan item is done only on its reviewer's sign-off (`base-docs-hdlc`,
"Work", "Signed off by the reviewer"), then ticked.
Changing: `step-log` item 3 (`signed-off` logged by the reviewer).

## Going back

11 back to 9, the log kept linear, nothing unticked: the item added to
`plan.md`, then 9, 10 and 11 appended after 11, each "again"; 9 done as
9's, 10 run again with its commit point, then 11 and its commit point.
Changing: `step-log` item 2 (a plan reset).

## A failure

Local's run stopped at a failure: the layer and the `wip/` line kept,
the failure reported back in `local.md`; the step the task returns to
is settled when it first happens, then made a rule.
Changing: `step-log` items 3 and 4 (`failed`, a plan reset).

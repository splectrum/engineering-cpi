# Steps

How a task's steps run; the steps themselves, their titles and what
each does: the template, `model-task/steps.md`.

## The template and the task's copy

The template, `model-task/steps.md` on `main`: the steps 0-18, a line a
step, `- <n>. [<directive> <where>] <title>: <what> (<action>)` (this
page the format's home); its directive and its side the step's defaults,
its action what runs it (a script, an agent, the collaborator). Nothing
ticked, nothing annotated: the list says what is to be done, never what
was.

The task's copy, `steps.md` in the layer (copied in at 2), its list,
made just in time: set at 4 with the plan, each step's directive and
side the task's own; step 9's line replaced by the plan's items, a line
each, `- 9.<n>. [<directive> <where>] <title>: <what> (<action>)`, its
title the item's, its content in `plan.md`; no bare `9` line. Reviewed
at 5 with the plan. From 5 on, nothing at or above the position is
changed: a plan reset, the task leader's, puts its lines directly after
it, the steps not yet run after them; execution goes only on down the
list. What was done is the log's ("The log").

## The directives

- **`C`, collaborative**: waits for the collaborator; a checkpoint, the
  collaborator approving the outcome, is one; so is a clear (0, 18),
  the collaborator clearing the context.
- **`A`, autonomous**: run, stopped on a failure.
- **`N/A`**, the task's copy only: skipped, said so.

The template's directives are defaults, kept under review: a task's
marking is that task's decision only, never a change to the template; a
default changes on the template alone, the measure proposing it, the
collaborator deciding.
Changing: `step-log` item 9 (the measure by step, a default proposed
promoted or demoted).

## The sides

Each step runs where its line says, `cloud` or `local`: the template's
sides the defaults, a step moved between them in the task's copy as its
directive is, at 4. Local works as cloud: the same list, the same log,
the same rules; an `N/A` step skipped, wherever it is. What each side
can do: `layers.md`, "Cloud and local".

- **The handover at 11**: `local.md`, a commit on CPI's `main`, outside
  the layer.
- **Local's run, the push to the ripple**: each step a dry run first
  where it has one; its report in `local.md`, each step's outcome in
  words, not only hashes, then the next (the digest, cloud).
- **The closure**: one commit on `main`, the `wip/` line removed and
  local's report in `local.md`; then `close.js` deletes the layer.

Changing: `step-log` items 4, 5 and 8 (the layer the handover, through
the dispatcher; `local.md` removed, the log the report; the digest
before the closure, as the template has it).

## The log

`steps.jsonl` in the layer, apart from the list: what was done, a JSON
line an event, append only, a line never rewritten
(`scripts/lib/steps.js`): `{ time, event, step, by, note }`, `time` an
ISO time, `step` the list's, a string (`3`, `9.2`), `by` the actor
(`task-leader`, `implementer`, `reviewer`, `digester`; the side the
list's), `event` one of:

- **`done`**: the step done;
- **`skipped`**: an `N/A` step, and only it;
- **`signed-off`**: the reviewer's sign-off ("An item done"), ending a
  `9.n` after its `done`, and 5 and 11;
- **`failed`**: the step failed, its note what failed ("A failure").

Appended by whoever did the step: the implementer a `9.n`'s `done`, the
reviewer each `signed-off`, the digester the digest's (16), the task
leader the rest (the steps it runs, the scripts' and the
collaborator's, an `N/A` skipped). One writer at a time: the
dispatcher's alternation. A line's commit: "Commit points". 0 is logged
as any step; the log ends at 17's line, the closure's, appended before
`close.js` deletes the layer; 18, the clear, is not logged. Where it
goes: `layers.md`, "The logs".

Read with the list, the two walked together: each event the list's
next line, matching it, in order; a sign-off step (5, 11, a `9.n`)
ends on its `signed-off`, a `9.n` after its `done` (done again
meanwhile, a review's points applied), or on its `failed`; after a
`failed`, its step again (a rerun) or a plan reset's `9.n` ("A
failure"), any other step refused; after a failed `9.k` the walk cannot
tell a reset's `9.n` from the plan's next item: the task leader keeps
them apart, the dispatcher from item 4. The position: the last line so reached; the next step: the
list's line after it, or a sign-off step's own until it is signed off.
Changing: `step-log` item 4 (opened empty by `open.js`; `commit.js` and
the dispatcher, `next.js`, appending).

## Module update and baseline first

7 and 8 deal with what has moved on before the implementation: the
package's moved-on modules brought in as is, its baseline tested; what
fails there is a task of its own, done first; this one waits. A task
regenerates its own package only: another package's copies come to
their modules at its next task's 7; the ripple (15) notes the packages
carrying a changed module, nothing more.

## Commit points

The layer's only commits but `open.js`'s, each by `commit.js`, pushed:
at the end of 3, 4, 5, 6, 8, 10 and 11, 0-2, 7 and 9 in the next
one's; the steps up to it ticked in `steps.md`, it annotated, its
message `Step <n>: <annotation>`; the next point, or the last again (a
rerun, its annotation replaced). A log line's commit is the one that
added it, its first appearance in `git log -- steps.jsonl`. Step 6's:
the workspace as set up (`layers.md`, "Bases").
Changing: `step-log` item 4 (4, 5, each `9.n`, each side change, a
failure looping back; a point's commit the one adding its log line,
the lines since the last point with it, its message `Step <n>:
<note>`, `<n>` the step it closes (`5`, `9.2`, the step before a side
change), `<note>` that line's).

## An item done

A plan item is done only on its reviewer's sign-off (`base-docs-hdlc`,
"Work", "Signed off by the reviewer"): its `signed-off` line ("The
log").

## Plan resets

A loop-back is a plan reset, the task leader's, decided with the
collaborator (a failure, or what the closing review finds): its item
added to `plan.md`, the next number; its lines put directly after the
step it is reset at: its `9.n`, then every step from 10 to the one reset
at again (at 11: `9.n`, 10, 11; at 13: `9.n`, 10, 11, 12, 13; at 10:
`9.n`, 10; at a `9.k`: `9.n` alone), each its directive and side as at
4, so a failure at 12-15, local, comes back to cloud; the steps not yet
run follow as before. The step reset at keeps its line, passed by the
log (its `failed`, or its end); the walk goes on into the reset's
lines. 11 back to 9 is one: a change the closing review finds in the
task's own package, an item of its own, implemented, reviewed and
signed off as its `9.n`, then 10 and 11 again.

## A failure

A step failing: its `failed` line, its note what failed, appended by
whoever ran it; the run stops there, the layer and the `wip/` line
kept. Where the task returns, the task leader decides with the
collaborator: a plan reset ("Plan resets"), or a rerun alone, a
transient failure: the failed step's line put again directly after it,
no item; nothing goes on before it.
Changing: `step-log` items 4 and 5 (the dispatcher stopping; local's
report in `local.md` until it is removed).

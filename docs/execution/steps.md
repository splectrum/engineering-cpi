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
title the item's, its content in `plan.md`; no bare `9` line. A task
pulling in lines has its 11 line name each one, checked done against
its text, the outcome in 11's note. Reviewed at 5 with the plan. From 5
on, nothing at or above the position is changed: a plan reset, the task
leader's, puts its lines directly after it, the steps not yet run after
them; execution goes only on down the list. What was done is the log's ("The log").

## The directives

- **`C`, collaborative**: waits for the collaborator; a checkpoint, the
  collaborator approving the outcome, is one; so is a clear (0, 18),
  the collaborator clearing the context.
- **`A`, autonomous**: run, stopped on a failure.
- **`N/A`**, the task's copy only: skipped, said so.

The template's directives are defaults, a task's marking its own: how
a default is set and changed, "Autonomy by step".

## The sides

Each step runs where its line says, `cloud` or `local`: the template's
sides the defaults, a step moved between them in the task's copy as its
directive is, at 4. Local works as cloud: the same list, the same log,
the same rules; an `N/A` step skipped, wherever it is. What each side
can do: `layers.md`, "Cloud and local".

**The handover, the layer itself** (its list, its log, its commits): the
next step to run on the other side, the side in hand commits and pushes
the layer, a commit point, and stops; the other starts by fetching it
and runs on until the next step is back on the first side, then the
same. **One writer at a time**: the layer the side's in hand alone,
the side that ran its last line, or the one it was handed to (its next
line its own, not `N/A`); the other writes nothing, hands over, and a
layer diverged from its remote, or a push refused, stops a run, nothing
merged, never forced. Both through the dispatcher ("The dispatcher").

- **The record (1)**, on `main`, before the layer: the task's backlog
  line and each line it pulls in, its closing clause ``pulls in:
  `<label>`, ...``, moved to `wip/`, the pulled-in beneath it, each as
  it is (`cpi/wip/record <label>`; a line pulled in later, `cpi/wip/pull
  <label> <item>`: `base-engineering-cpi`); committed by the task
  leader.
- **Local's run, the push to the ripple (12-15)**: each step a dry run
  first where it has one; its report the log, each step's line its
  outcome in words, not only hashes, and its commits; the layer pushed,
  it and the `wip/` block kept, handed over to cloud.
- **The digest (16)**, cloud, before the closure, while the layer is
  there (`digest.md`); its `done` handed over to local.
- **The closure (17)**, local, the task leader's: one commit on `main`,
  the task's `wip/` block removed, its line and every line beneath it
  (`cpi/wip/close <label>`), its message the task's summary; then 17's
  `done` ("The log"); then the handover to cloud, which says `close.js
  <label>`; run then, it deletes the layer (`layers.md`,
  "`task/<label>`").
- **The clear (18)**, cloud, after the closure, the layer gone ("The
  log"): said by 17's handover alone, cloud to clear its context;
  `close.js` runs after that handover, so cloud has no layer to fetch
  and runs no dispatcher at 18 ("The dispatcher").

## The log

`steps.jsonl` in the layer, apart from the list: what was done, a JSON
line an event, append only, a line never rewritten
(`scripts/lib/steps.js`): `{ time, event, step, by, note }`, `time` an
ISO time, `step` the list's, a string (`3`, `9.2`), `by` the actor
(`task-leader`, `implementer`, `reviewer`, `digester`, `researcher`;
the side the list's), `event` one of:

- **`done`**: the step done; the researcher's run at 4 a `done` on 4,
  `by` `researcher`, before 4's own;
- **`skipped`**: an `N/A` step, and only it;
- **`signed-off`**: the sign-off ("An item done"), ending a `9.n` after
  its `done`, and 5 and 11: `by` `reviewer`; or, a `C` step settled
  with the collaborator, `by` `task-leader`, `with: "collaborator"` (on
  a `signed-off` only);
- **`checkpoint`**: a `C` step's checkpoint, the collaborator's, an
  entry of its own, `by` `task-leader`, its `outcome` `approved` or
  `decided`: after the step's `done` (a sign-off step's `signed-off`),
  once, before the next step; none on a failure's evaluation, its
  outcome its `done`'s;
- **`failed`**: the step failed, its note what failed ("A failure").

A commit's `done` says whether a sign-off preceded it: `signedOff`,
`true` only if the line it closes ended on its `signed-off` (a commit
line's, `<line>'s point`: `base-engineering-cpi`'s module README, "The
headline log", the walk checking each of these).

Appended by whoever did the step: the implementer a `9.n`'s `done`, the
researcher its run's, the reviewer each `signed-off` of its own, the
task leader the rest (the steps it runs, the scripts' and the
collaborator's, a checkpoint and a sign-off with the collaborator among
them; an `N/A` skipped, through the dispatcher; a point's line, through
`commit.js`); 16's `done`, `by` `digester`, the task leader's too, once
it has compared the two digests and committed their records
(`digest.md`, "The two digests"); on the side in hand ("The sides").
A line appended by hand, from the layer's root, on haicc's Bare
(`sources/haicc/bare/bin/bare`):
`bare -e "import('<cpi>/scripts/lib/steps.js').then(m => m.append('steps.jsonl', { event: '<event>', step: '<step>', by: '<by>', note: '<note>' }))"`,
the event checked first (a bad one refused, nothing appended, a
non-zero exit). Opened
empty with the layer (`open.js`, at 2): 0-2, run by the task leader
before the layer exists, are logged late, first, in order, once it is
there, committed with the next point; a finding at 0-2 so takes its step
from the transcript, not from the log's times. A line's commit: "Commit
points". The log ends at 17's line, the closure's, appended before
`close.js` deletes the layer; 18, the clear, follows the closure, the
layer gone: it is not logged, whatever its directive (an `N/A` 18 not
`skipped`). Where it goes: `layers.md`, "The logs".

**The headline, what a digest no longer reconstructs** (the cases
found, `digest-2026-12`):

- **Who signed off**, read from the transcript: `by`, `with`.
- **A `C` step's checkpoint**, an approval read from the transcript,
  judged documented or not (`finding.written`): `checkpoint`.
- **A commit without a sign-off**, found only by a digest: `signedOff`.
- **The researcher's run**, new: its own entry at 4.

`with`, `checkpoint` and the researcher's run optional, a missing one
the digester's to note (`agents/digester.md`); `signedOff` required on
a commit line's `done`; today's format, no commit lines, still read.

Read with the list, the two walked together: each event the list's
next line, matching it, in order; a sign-off step (5, 11, a `9.n`)
ends on its `signed-off`, a `9.n` after its `done` (done again
meanwhile, a review's points applied), or on its `failed`; after a
`failed`, its step again (a rerun) or a plan reset's `9.n` ("A
failure"), any other step refused; after a failed `9.k` the walk cannot
tell a reset's `9.n` from the plan's next item: the task leader keeps
them apart, the dispatcher's `--decided` taking either. The position:
the last line so reached; the next step: the list's line after it, or a
sign-off step's own until it is signed off.

## The dispatcher

`scripts/next.js --side=cloud|local [--decided]`, run by the task
leader from the layer's root, its first run after 2 (0-2 logged first:
"The log"): the layer fetched first and brought to its remote, a
fast-forward (diverged, it stops: "The sides"); then the list and the
log walked ("The log"), the next step dispatched:

- **0-2 not logged**: said, logged first (0, the clear: done now only
  when substantial planning came before, else done already, the last
  task's 18, its note saying so);
- **a failure** the log's last line: stopped; a rerun or a plan reset,
  the collaborator's decision ("A failure"); once decided and its lines
  in the list, run again with `--decided`, it goes on to the rerun's
  line or the reset's `9.n`. Its line on the other side: handed over,
  that side running with `--decided` until the line is logged.
  `--decided` with no failure refused, and while the layer has
  uncommitted changes but the list and the log ("A failure");
- **the layer not this side's** ("The sides"): handed over, nothing
  written, before any skip;
- **18, never logged**, whatever its directive: on 17's side, `C`,
  stopped, "`close.js <label>` now, then clear the context", its full
  command; `N/A`, not `skipped`, the same `close.js <label>` said, no
  clear; either way no commit there (no side change), said so;
- **`N/A`**: logged `skipped` by the task leader, wherever its side, and
  on;
- **the next step on the other side**: the handover ("The sides"), its
  commit by `commit.js` ("Commit points"), the other side named; 18
  next, the clear: `close.js <label>` said with its full command, to run
  now, deleting the layer, then the other side told to clear its
  context, no fetch to come, no dispatcher run at 18;
- **a sign-off step done** (5, 11, a `9.n`): stopped, the reviewer's
  sign-off awaited;
- **`C`**: stopped, what the collaborator is needed for said;
- **`A`**: its action said; a script's with its full command, a dry run
  first where the step has one (12, 13, 14), its arguments from the
  layer (the package the one in `workspace/`, the label the branch's,
  `push.js`'s signed-off commit the last point's, at a rerun of 12 its
  failure's: "A failure"), a placeholder where they cannot be worked
  out; an action not a script (17, the task leader's) said with no
  command. The dispatcher says, the task leader runs: it runs the
  command, checks it, and logs `done` or `failed`; the dispatcher runs
  no step's script, only `commit.js` at a side change. `close.js` is no
  step's command: 18 says it (above), run after 17's `done`.

Its output a line of JSON (the step, its directive, its side, what to
do, an `A` step's `command`, a list), then a sentence.

## Module update and baseline first

7 and 8 deal with what has moved on before the implementation: the
package's moved-on modules brought in as is, its baseline tested; what
fails there is a task of its own, done first; this one waits. A task
regenerates its own package only: another package's copies come to
their modules at its next task's 7; the ripple (15) notes the packages
carrying a changed module, nothing more.

## Commit points

The layer's only commits but `open.js`'s, each by `commit.js`, pushed
(a refused push stops it, a second writer: "The sides"; not merged, as
a refused push is elsewhere), at the points the log makes, nothing
marked in the template:

- **4** done, the plan, after the collaborator's approval;
- **5 and each `9.n`** signed off;
- **each side change**: the step before it, the last run on the side in
  hand (not one skipped), committed by that side ("The sides");
- **a failure** (`failed`), the state before a plan reset kept.

An `N/A` step never a point; what lies between goes in the next one's
commit. **After a sign-off that is a point** (5, a `9.n`), the task
leader runs `commit.js <n>` before `next.js`: a skip logged after it
leaves it no longer the log's last line, and `commit.js` refuses it
then. A point's commit adds its log line, appended by
`commit.js` if not yet there (the task leader's, its note given), with
the lines since the last point; its message `Step <n>: <note>`, `<n>`
the step it closes (`4`, `5`, `9.2`, the step before a side change),
`<note>` that line's. Run again at the same point (a rerun), nothing is
appended, what is new committed and pushed. The log committed must be
the working log's start, byte for byte (a line before never rewritten),
else it stops. A log line's commit is the one that added it, its first
appearance in `git log -- steps.jsonl`.

## An item done

A plan item is done only on its reviewer's sign-off: its `signed-off`
line ("The log").

## Plan resets

A loop-back is a plan reset, the task leader's, decided with the
collaborator (a failure, or what the closing review finds): its item
added to `plan.md`, the next number; its lines put directly after the
step it is reset at: its `9.n`, then every step from 10 to the one reset
at again (at 11: `9.n`, 10, 11; at 13: `9.n`, 10, 11, 12, 13; at 10:
`9.n`, 10; at a `9.k`: `9.n` alone), each its directive and side as at
4, so a failure at 12-15, local, comes back to cloud; the steps not yet
run follow as before. The step reset at keeps its line, passed by the
log (its `failed`, or its end); the walk goes on into the reset's lines.
11 back to 9 is one: a change the closing review finds within the task's
scope (its package or an additional repository), 11 logged `failed` by
the task leader, its note the change found; then the reset as for a
failure; implemented, reviewed and signed off as its `9.n`, then 10 and
11 again.

A reset, in order:

1. **The failure logged and committed** (`commit.js <n>`), the state
   to roll back to.
2. **The item into `plan.md`, its lines into the list.**
3. **`commit.js <n>` again**, the same point, what is new committed;
   then `next.js --decided`, which refuses while they are uncommitted
   ("A failure").

## A failure

A step failing: its `failed` line, its note what failed, appended by
whoever ran it; a commit point; the dispatcher stops there, the layer
and the `wip/` block kept. Where the task returns, the task leader
decides with the collaborator: a plan reset ("Plan resets"), or a rerun
alone, a transient failure: the failed step's line put again directly
after it, no item; nothing goes on before it. Once its lines are in,
`next.js --decided` goes on to them ("The dispatcher"); while the layer
has uncommitted changes but the list and the log it refuses, naming
them: committed first (`commit.js`).

- **A rerun of 12 after `update-base.js`** (a base moved on:
  `layers.md`, "Bases"): the copy's change committed by `commit.js 12`,
  12's `failed` the failure's point, before the rerun (run again if the
  failure was committed already: what is new committed; `--decided`
  refuses until then); the rerun's `push.js` given that commit, the last
  `Step 12:` one, the layer's last point ("The dispatcher").

## Autonomy by step

The template's directives are its defaults, each step's on its line
(`model-task/steps.md`), kept under review. A task's marking, at 4, is
that task's decision only, never a change to the template; a default
changes on the template alone, the measure proposing it, the
collaborator deciding.

The measure by step is the digest's (`digest.md`, "What persists"): a
task's `measure` record, its `byStep` entries, each step's findings
counted by kind and whether it ran (`ran`: logged `done` or
`signed-off`); a task's `9.n` read together as the template's 9. The
count reads the `measure` records on `digests` (`measure/`, the
`digests` README) in their order, this task's last, a step's `byStep`
entry in each:

- **Promotion**, `C` to `A`, proposed after 3 consecutive tasks in
  which that step ran with no correction (`corrections` 0), only
  documented go-aheads (`approvalsUndocumented` 0; a `C` step's own
  checkpoint documented, its directive calling for it:
  `finding.written`) and no slip left uncaught (`slips` 0). An entry with
  any of the three failing resets the count, whatever its `ran` (a step
  logged only `failed` included); an entry with `ran` false and none of
  them neither counts nor breaks it. The 3 itself a default, kept under
  review.
- **Demotion**, `A` to `C`, proposed on a correction there again
  (`corrections` above 0).

The proposals are made by the task leader at 16, reading this task's
measure with the measures before it on `digests`; each recorded in
`measure.proposals`, its step, its direction (`promote`, `demote`) and
why; the collaborator decides. An accepted proposal lands through a
task, as any change to `main`: a backlog line (`layers.md`, "`main`",
"Task-based changes only").

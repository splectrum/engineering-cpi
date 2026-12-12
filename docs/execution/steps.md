# Steps

How a task's steps run; the steps themselves, their titles and what
each does: the template, `model-task/steps.md`.

## The template and the task's copy

The template, `model-task/steps.md` on `main`: the steps 0-18, a line a
step, numbered, `- <n>. [<directive> <side>] <title>: <what> (<action>)`;
its directive and its side the step's defaults, its action what runs it
(a script, an action, an agent, the collaborator); 5 and 11 carrying
their routes ("Plan resets"). Nothing ticked, nothing annotated: the list
says what is to be done, never what was.

The task's copy, `steps.md` in the layer (copied in at 2), its list, the
plan of execution just in time: set at 4 with the plan, after the
researcher's legwork (a fresh agent, `agents/researcher.md`: the pieces
brought together, facts only, its summary `plan.md`'s "Found", its
detail the layer's `research/`; each open question there answered into
"Settled" at 4 or 5, or kept in `research/`), each step's directive and
side the task's own; step 9's line replaced by the plan's
items, a line each, `- 9.<n>. [...]`, its title the item's, its content
in `plan.md`, its route its own number; no bare `9` line; its commit
lines put in (`cpi/list/commits`, "Commit points"). A task pulling in
lines has its 11 line name each one, checked done against its text, the
outcome in 11's note. Reviewed at 5 with the plan.

- **The line's format**, a line unnumbered where its number means
  nothing (a commit, a route's, a failure's evaluation), `- [<directive>
  <side>] <title>: <what> (<action>)`; its identity its position among
  the list's lines, its number where it has one: `base-engineering-cpi`'s
  module README, "List and log", the format's home.
- **Nothing at or above the position changed** from 5 on: lines put in
  directly after it, by the task leader (`cpi/list/`), a route or a
  failure's evaluation ("A failure"); execution goes only on down the
  list. What was done is the log's ("The log").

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
next line on the other side, the side in hand has run the commit line
before it (`cpi/list/commits` puts one before each side change: "Commit
points"), the layer committed and pushed, and stops; the other starts by
fetching it (a fast-forward, `git pull --ff-only`), then `cpi/next`, and
runs on until the next line is back on the first side, then the same.
**One writer at a time**: the layer the side's in hand alone, the side
that ran its last line, or the one it was handed to; the other writes
nothing, and a layer diverged from its remote, or a push refused, stops
a run, nothing merged, never forced.

- **The record (1)**, on `main`, before the layer: the task's backlog
  line and each line it pulls in, its closing clause ``pulls in:
  `<label>`, ...``, moved to `wip/`, the pulled-in beneath it, each as
  it is (`cpi/wip/take <label>`; a line pulled in later, `cpi/wip/pull
  <label> <item>`: `base-engineering-cpi`); committed by the task
  leader.
- **Local's run, the push to the ripple (12-15)**: each step a dry run
  first where it has one, each package in the plan's order; its report
  the log, each step's line its outcome in words, not only hashes, and
  its commits; the layer pushed, it and the `wip/` block kept, handed
  over to cloud.
- **The digest (16)**, cloud, before the closure, while the layer is
  there (`digest.md`); its `done` and its commit line, handed over to
  local.
- **The closure (17)**, local, the task leader's: one commit on `main`,
  the task's `wip/` block removed, its line and every line beneath it
  (`cpi/wip/close <label>`), its message the task's summary; then 17's
  `done` and its commit line ("The log"); then the handover to cloud,
  which says `close.js <label>`; run then, it deletes the layer
  (`layers.md`, "`task/<label>`").
- **The clear (18)**, cloud, after the closure, the layer gone ("The
  log"): said by 17's handover alone, cloud to clear its context;
  `close.js` runs after that handover, so cloud has no layer to fetch
  and runs no dispatcher at 18.

## The log

`steps.jsonl` in the layer, apart from the list: what was done, a JSON
line an entry, append only, a line never rewritten; its format's home
`base-engineering-cpi`'s module README, "List and log", "The headline
log": `{ time, event, step, by, note }`, `time` an ISO time, `step` the
line's number, a string (`3`, `9.2`), an unnumbered line's entry naming
it by its position, `line`, in `step`'s place; `by` the actor
(`task-leader`, `implementer`, `reviewer`, `digester`, `researcher`;
the side the list's), `event` one of:

- **`done`**: the line done; the researcher's run at 4 a `done` on 4,
  `by` `researcher`, before 4's own (the legwork: `model-task/steps.md`'s
  4, `agents/researcher.md`); a commit line's with its `signedOff`
  (`commit.js`, "Commit points"); a failure's evaluation's with its
  `outcome`, `resume`, `route` or `halt` ("A failure");
- **`skipped`**: an `N/A` line, and only it;
- **`signed-off`**: the sign-off ("An item done"), ending a `9.n` after
  its `done`, and 5 and 11: `by` `reviewer`; or, a `C` step settled
  with the collaborator, `by` `task-leader`, `with: "collaborator"` (on
  a `signed-off` only);
- **`checkpoint`**: a `C` step's checkpoint, the collaborator's, an
  entry of its own, `by` `task-leader`, its `outcome` `approved` or
  `decided`: after the step's `done` (a sign-off step's `signed-off`),
  once, before the next line; none on a failure's evaluation, its
  outcome its `done`'s;
- **`failed`**: the line failed, its note what failed ("A failure").

**The headline, what a digest no longer reconstructs** (the cases
found, `digest-2026-12`):

- **Who signed off**, read from the transcript: `by`, `with`.
- **A `C` step's checkpoint**, an approval read from the transcript,
  judged documented or not (`finding.written`): `checkpoint`.
- **A commit without a sign-off**, found only by a digest: `signedOff`.
- **The researcher's run**, new: its own entry at 4.

`with`, `checkpoint` and the researcher's run optional, a missing one
the digester's to note (`agents/digester.md`); `signedOff` on a commit
line's `done`, the walk's, written by `commit.js`, not checked on read;
today's format, no commit lines, every entry a `step`, still read.

Appended by whoever did the step: the implementer a `9.n`'s `done`, the
researcher its run's, the reviewer each `signed-off` of its own, the
task leader the rest (the steps it runs, the scripts' and the
collaborator's, a skip, a checkpoint, a sign-off with the collaborator,
a failure's evaluation; a commit line's, through `commit.js`); 16's
`done`, `by` `digester`, the task leader's too, once it has compared
the two digests and committed their records (`digest.md`, "The two
digests"); on the side in hand ("The sides"). Who wrote an entry and
where it falls not judged, the task leader's (`agents/task-leader.md`);
its format checked (`base-engineering-cpi`'s module README, "List and
log", "The format checked"). A line appended by hand,
from the layer's root, on haicc's Bare (`sources/haicc/bare/bin/bare`):
`bare -e "import('<cpi>/sources/code/pear-full-square/base-engineering-cpi/index.js').then(m => m.append('steps.jsonl', { event: '<event>', step: '<step>', by: '<by>', note: '<note>' }))"`
(an unnumbered line `line: <position>` in `step`'s place).
Opened empty with the layer (`open.js`, at 2): 0-2, run by the task
leader before the layer exists, are logged late, first, in order, once
it is there, `cpi/next` naming 0 the next line until then; a finding at
0-2 so takes its step from the transcript, not from the log's times. A
line's commit: "Commit points". The log ends at the commit line after
17's, the closure's, appended before `close.js` deletes the layer; 18,
the clear, follows the closure, the layer gone: it is not logged,
whatever its directive (an `N/A` 18 not `skipped`). Where it goes:
`layers.md`, "The logs".

**Read with the list**, the two walked together, each entry placed,
nothing judged: `base-engineering-cpi`'s module README, "List and log",
"The walk places, it does not judge" and "Its limit, the task leader's
to manage".

## The dispatcher

`cpi/next`, `base-engineering-cpi`'s entry, reading only, run by the
task leader from the layer's root through `scripts/action.js` on the
package's bundle, in the release `sources.sh` downloads, put in place
at a session's start (`scripts/session.sh`), before 0-2, and again at 3:
`bare <cpi>/scripts/action.js <cpi>/sources/release/haiccing/base-engineering-cpi.bundle cpi/next`,
no `--step` (run between steps, its tool-log entries' `task_step`
null); at each transition, after the side in hand has fetched the
layer ("The sides"). The list and the log walked ("Read with the list"),
it says:

- **the next line not yet logged**, its side and its action, the task
  leader running it, checking it and logging it (`done`, `failed`; an
  `N/A` line `skipped`, wherever its side): a script's command the task
  leader's to make, its arguments from the layer (the package, each in
  the plan's order; the label the branch's; `push.js`'s signed-off
  commit the last commit line's, a rerun of 12 its route's: "A
  failure"); a line on the other side, the handover ("The sides"); a
  `C` line, stopped for the collaborator; 0, 1, 2 first while the log
  has none of them (0, the clear: done now only when substantial
  planning came before, else done already, the last task's 18, its note
  saying so);
- **a sign-off step done** (5, 11, a `9.n`): its sign-off awaited;
- **a failure** the position's, no evaluation after it yet: the
  failure to evaluate, `cpi/list/route --evaluate` ("A failure"); an
  evaluation's `halt` the position's: halted, until a new evaluation is
  put in;
- **18**, after 17's commit line: said, never logged; the handover saying
  `close.js <label>`, run then, deleting the layer, then the context
  cleared (an `N/A` 18: `close.js <label>`, no clear); `close.js` is no
  step's command;
- **the list's end**.

On `main` (`wip/README.md` there), the tasks in progress, each its next
line from its layer's remote branch as fetched; none, the backlog's
first; one not read said. Its answer a sentence, its value attached
(`--json`, the structure). A list or a log not of its format, or an
entry naming no line at or below the position (not placed): a failure,
the task leader's.

## Module update and baseline first

7 and 8 deal with what has moved on before the implementation: each
package's moved-on modules brought in as is, its baseline tested; what
fails there is a task of its own, done first; this one waits. A task
regenerates its own packages only: another package's copies come to
their modules at its next task's 7; the ripple (15) notes the packages
carrying a changed module, nothing more.

## Commit points

The layer's only commits but `open.js`'s, each a line of the list, a
commit line, `- [A <side>] Commit: <line>'s point, the layer committed
and pushed (`commit.js`)`, `<line>` the line it closes, the nearest
such line above it:

- **Put in at 4** (`cpi/list/commits`, the template's defaults): after
  4, 5, each `9.n`, 11, 17 (the log's last, whatever 18), and the last
  line on a side before a side change (the handover, "The sides"; `N/A`
  lines passed over, never one); its side that line's; reviewed at 5. Run again, after a route's lines,
  their defaults put in, none twice.
- **A route's** ("A failure", "Plan resets"): `commit` among its items,
  a commit line closing the line before it; directly after a failure's
  evaluation, closing the line failed: the state before the route kept.
- **Run by `commit.js`**, the line next: its `done` appended by the task
  leader, its `signedOff` the walk's (`true` only if the line it closes
  ended on its `signed-off`), its note the one given, else that line's
  ending entry's; then committed, the lines since the last commit with
  it, `Step <line>: <note>`, and pushed (a refused push stops it, a
  second writer: "The sides"; not merged, as a refused push is
  elsewhere). Run again, its `done` the position's ending entry (a
  push refused, then fixed): nothing appended, what is new committed and
  pushed. No commit line next to close (a numbered line, a sign-off
  awaited, a failure or a halt the position's, a commit line naming no
  line above it): refused, nothing appended. Each additional repository
  checked info only first (`layers.md`, "Bases").

A log line's commit is the one that added it, its first appearance in
`git log -- steps.jsonl`.

## An item done

A plan item is done only on its reviewer's sign-off: its `signed-off`
line ("The log").

## Plan resets

A loop-back is a plan reset, a route, the task leader's, decided with
the collaborator (a failure, or what a review finds): its item added to
`plan.md`, the next number; its lines put directly after the position
(`cpi/list/route`), from the route the line carries or one given
(`--route`), a `9.n` among them the plan's item's line (its directive,
side and action the last `9.n`'s); each other line again as the list has
it, its side its own (a reset at 12-15, local, back to cloud through its
`9.n`); then `cpi/list/commits` again, their default commit lines. The step reset at
keeps its line, passed by the log; the walk goes on into the route's
lines.

- **A route each review step carries**, the last clause of its what,
  `; route: <item>, ...` (`base-engineering-cpi`, "The list's
  maintenance"): 5 `4, commit, 5`; a `9.n` its own number, done again
  after its failure's evaluation, the evaluation the line between;
  11 `commit, 9.n, 10, 11`, a reset through 10 and 11 again.
- **11 back to 9**: a change the closing review finds within the task's
  scope (its packages or an additional repository), 11 logged `failed`
  by the task leader, its note the change found; its evaluation, the
  outcome `route` ("A failure"), the route 11 carries; implemented,
  reviewed and signed off as its `9.n`, then 10 and 11 again.
- **A review without a sign-off** that sends a step back (5 to 4): its
  route put in directly after the position, no failure; a `9.n` sent
  back by its review no route, done again in place
  (`base-engineering-cpi`'s module README, "Its limit, the task
  leader's to manage").

## A failure

A step failing: its `failed` line, its note what failed, appended by
whoever ran it; `cpi/next` then says its evaluation, not the next line,
the layer and the `wip/` block kept. Evaluated, an exception path apart
from the list's happy path:

1. **Its evaluation put in**, directly after the line failed
   (`cpi/list/route --evaluate`): `- [C <side>] Evaluate failure:
   <line>'s failure; resume, route or halt (the task leader with the
   collaborator)`, its side the failed line's.
2. **Decided with the collaborator**, its `done`, `by` `task-leader`,
   with its `outcome`:
   - `resume`: on to the next line, a transient failure passed;
   - `route`: first the route's lines put in after it (`cpi/list/route`:
     a rerun, the failed line again; a plan reset's, "Plan resets"),
     a commit first among them where the failure's state is kept; then
     its `done` logged;
   - `halt`: stopped, the layer and `wip/` kept, until a new evaluation
     is put in after it.

The evaluation `C` by default, its directive widened later from the
measure ("Autonomy by step").

- **A rerun of 12 after `update-base.js`** (a base moved on:
  `layers.md`, "Bases"): the route `commit, 12`, its commit line
  committing the copy's change, 12's failure closed; the rerun's
  `push.js` given that commit, the last `Step 12:` one.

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

# Steps

How a task's steps run; the steps themselves, their labels and what
each does: the template, `model-task/steps.md`. What is done on `main`
before a task and after it, apart: the planning list
(`docs/planning/cycle.md`).

## The template and the task's copy

The template, `model-task/steps.md` on `main`: a line a step, from open
to close, each named by its label, numbered for order, `- <n>.
[<directive> <side>] <label>: <what> (<action>)`, its commit lines among
them ("Commit points"), its last line close, the layer deleted; its
directive and its side the step's defaults, its action what runs it (a
script, an action, an agent, the collaborator); plan-review,
each item and closing-review carrying their routes ("Plan
resets"). Nothing ticked, nothing annotated: the list says what is to be
done, never what was.

The task's copy, `steps.md` in the layer (copied in at open), its list,
the plan of execution just in time: set at plan with the plan, its facts
in `plan.md`'s "Found", its detail in the layer's `research/`; each
open question answered into "Settled" at plan or plan-review; each line's
directive and side the task's own; the items' line replaced by
the plan's items, by default documentation items first, then the docs-review line,
then the researcher's line only when research is still needed (a fresh
agent, `agents/researcher.md`, from the requirements and the new
documentation), then the implementation items, a line each, `- 9.<n>. [...] <label>: plan.md's item
<n>; route: <label> (...)`, its label the item's `plan.md` title, its
content in `plan.md`, its route its own label; the order the default, an item's line moved
where the work needs it, a documentation item after research among
them, with its review; its `9.<n>` its item number in `plan.md`, not a
position, wherever its line sits; no bare items
line; its commit lines added or removed ("Commit points"). A task
pulling in lines has its closing-review line name each one, checked done
against its text, the outcome in closing-review's note. Reviewed at
plan-review with the plan.

- **The line's format**, `- [<n>. ][<directive> <side>] <label>[
  <pointer>]: <what> (<action>)`: a line named by its label, a word,
  `[a-z0-9][a-z0-9-]*`, not unique, none checked; where it needs one, a
  pointer, another line's label (`evaluate push`); a number, `<n>` or
  `<n>.<m>`, optional, for order and groups, an item line's `9.<n>` its
  item number in `plan.md`, never naming a line; the words read for meaning the
  labels `commit` and `evaluate` and the action's `the reviewer`; its
  place its position among the list's lines: `list.md`, "List and
  log", the format's home.
- **Nothing at or above the position changed** from plan-review on:
  lines added directly after it, by the task leader, a route ("Plan
  resets"), a failure's evaluation ("A failure") or a commit line
  ("Commit points"); execution goes only on down the list. What was done
  is the log's ("The log").

## The directives

- **`C`, collaborative**: waits for the collaborator; a checkpoint, the
  collaborator approving the outcome, is one; documentation items the
  collaborator joins to one go-ahead the exception ("The log's
  rules", One go-ahead for several).
- **`A`, autonomous**: run, stopped on a failure and for a decision
  that is the collaborator's (a finding deferred to the backlog, a
  failure's route).
- **`N/A`**, the task's copy only: skipped, said so.

The template's directives are defaults, a task's marking its own: how
a default is set and changed, "Autonomy by step".

## The sides

Each step runs where its line says, `cloud` or `local`: the template's
sides the defaults, a step moved between them in the task's copy as its
directive is, at plan. Local works as cloud: the same list, the same
log, the same rules; an `N/A` step skipped, wherever it is. What each
side can do: `layers.md`, "Cloud and local".

**The handover, the layer itself** (its list, its log, its commits): the
next line on the other side, the side in hand has run the commit line
before it (one before each side change: "Commit points"), the layer
committed and pushed, and stops; the other starts by fetching it (a
fast-forward, `git pull --ff-only`), then `cpi/task/next`, and runs on until
the next line is back on the first side, then the same.
**Local, an agent watching the repository**: local does what only it can
(`agents/local.md`, `local-close.md`, `local-upkeep.md`), when the repository gives it, each run started by its dispatcher (`agents/dispatcher.md`).

- **`main` alone watched**: a new commit on `main` makes local check;
  a commit on a task's layer does not.
- **The message for local**: every commit cloud makes on `main` ends its
  message, above any attribution lines, with one line for local, its
  work or none: "For local:
  `<label>` at `<commit>`, run your lines from `cpi/task/next`." or "For
  local: nothing."; work elsewhere is asked for the same way.
- **The handover**: that line, on a commit on `main` made once the layer
  is pushed, an empty one where `main` has no change of its own.
- **Read in order**: local reads the line of each commit on `main` since
  the last it read, its own aside.
- **A hold**: a local line the collaborator wants to hold is marked `C`
  at plan.
- **Its results**: in the log, an API agent's on its branch.
- **An API agent**: asked for by the same line, run by local on API
  credits (`api-agents.md`).

**One writer at a time**: the layer the side's in hand alone, the side
that ran its last line, or the one it was handed to; the other writes
nothing, and a layer diverged from its remote, or a push refused, stops
a run, nothing merged, never forced.

- **Local's run, push to ripple**: each step a dry run first where it
  has one, each package in the plan's order; its report the log, each
  step's line its outcome in words, not only hashes, and its commits;
  the layer pushed, it and the `wip/` block kept, handed over to cloud.
- **The digest**, cloud, before close, while the layer is there
  (`digest.md`); its `done` and its commit line, the log's end ("The
  log"), the handover to local.
- **close**, local, the task's last line: the layer deleted (`close.js
  <label>`; `layers.md`, "`task/<label>`"), not logged ("The log"); on
  `main` after it, the planning list's (`docs/planning/cycle.md`).

## The log

`steps.jsonl` in the layer, apart from the list: what was done, a JSON
line an entry, append only, a line never rewritten; its format's home
`list.md`, "List and log" and "The headline log": `{ time, event, step, by, note }`, `time` an ISO time, `step` the
line's label with its pointer where it has one, a string (`plan`,
`baseline`, `commit`, `evaluate push`), every line's alike, none named by
its position; `by` the actor (`task-leader`, `implementer`, `reviewer`,
`digester`, `researcher`; the side the list's), `event` one of:

- **`done`**: the line done; the researcher's run a `done` on its
  research line, `by` `researcher`; a commit line's by the commit
  itself (`commit.js`, "Commit points"); a failure's
  evaluation's with its `outcome`, `resume`, `route` or `halt` ("A
  failure");
- **`skipped`**: an `N/A` line, and only it;
- **`signed-off`**: the sign-off ("An item done"), a review line's
  done, a fix's `done` before or after it never reopening it, on a line whose action names
  `the reviewer` (plan-review, each plan item, closing-review): `by`
  `reviewer`; or, a `C` step settled with the collaborator, `by`
  `task-leader`, `with: "collaborator"`;
- **The words `the reviewer`**: a review line's action keeps them, a
  profile's name beside them (`the reviewer, the docs reviewer's
  profile`), the next line awaiting a sign-off on those words alone;
- **`checkpoint`**: a `C` step's checkpoint, the collaborator's, an
  entry of its own, `by` `task-leader`, its `outcome` `approved` or
  `decided`: after the step's `done` (a sign-off step's `signed-off`),
  once, placed by its label on the `C` line it closes, logged before
  that line's commit or after it; none on a failure's evaluation, its
  outcome its `done`'s;
- **`failed`**: the line failed, its note what failed ("A failure").

`with`, a field, not an event: `with: "collaborator"` on any entry the
collaborator took part in.

**The headline, what a digest no longer reconstructs** (the cases
found, `digest-2026-12`):

- **Who signed off**, read from the transcript: `by`, `with`.
- **A `C` step's checkpoint**, an approval read from the transcript,
  judged documented or not (`finding.written`): `checkpoint`.
- **A line closed without its sign-off or its checkpoint**, said by the
  report (`cpi/task/check`, the commit), not the log (`list.md`,
  "Maintenance").
- **The researcher's run**: its own entry, on its research line, the
  one entry the walk does not place, its research line closing on the
  task leader's `done` (`list.md`, "The researcher's run apart").

`with`, `checkpoint` and the researcher's run optional, a missing one
the digester's to note (`agents/digester.md`); a `C` line with no
checkpoint with the collaborator also the report's.
Forward only: the former format, numbered steps and lines named by their
position, not read; past layers' logs left as they are.

Appended by whoever did the step: the implementer an item's `done`, the
researcher its run's, the reviewer each `signed-off` of its own, the
task leader the rest (the steps it runs, the scripts' and the
collaborator's, a skip, a checkpoint, a sign-off with the collaborator,
a failure's evaluation); a commit line's by `cpi/task/commit` itself; digest's
`done`, `by` `digester`, the task leader's too, once it has compared the
two digests and committed their records (`digest.md`, "The two
digests"); on the side in hand ("The sides"). Who wrote an entry and
where it falls not judged, the task leader's;
its format checked (`list.md`, "List and
log", "The format checked"). A line appended by hand, from the layer's
root: `cpi/task/log <event> <label> <by> <note>`, the action for entries
made by hand, appended as given, refused only on its shape, no
`--step` required ("The next line").

**A reviewer that cannot write**, an API agent, returns its sign-off in
its result: the task leader appends it, `by` `reviewer`, its note naming
the run (`api-agents.md`).

**The log's rules**, what no tool can see, the actors' own:

- **Approved for what was seen**: a checkpoint `approved` only for what
  the collaborator has seen.
- **One go-ahead for several**: at a documentation item's stop, the
  collaborator may decide that it and the documentation items after it
  go on to one go-ahead at the last one's stop, that decision an entry
  of its own on that line, a `done`, `with: "collaborator"`, not a
  checkpoint; the go-ahead, for the pages the collaborator has seen, a
  checkpoint logged then on each line it covers, its note naming the
  lines; until then each earlier line's commit reports it `a C line, no
  checkpoint with the collaborator`, as expected.
- **A decision an entry of its own**: a decision inside an item or an
  `A` step logged as an entry of its own, not only in `plan.md`'s
  Settled.
- **A failure when it happens**: a failure logged `failed` when it
  happens, before its evaluation is decided.
- **An untraced difference failed**: a difference no tool traces logged
  `failed`, not `done`.

Opened empty with the layer (`open.js`, at open), its first entry
open's. A line's commit: "Commit points". The log ends at the commit
line after digest's, the handover to local; main-update-merge and
close follow it, not logged: the merge on `main`, close deleting the
layer it would be logged in. Where it goes: `layers.md`, "The logs".

**Read with the list**, the two walked together, each entry placed at
the first line with its label from the position down (from the line
below a halted position), with none there at the nearest above, a
label that is no line with the step under way, nothing turned away,
nothing judged: `list.md`, "List and log", "The walk places" and "Its
limit".

## The next line

`cpi/task/next`, `base-engineering-cpi`'s entry on a layer (`cpi/plan/next` on `main`), reading only, run by the
task leader from the layer's root through `scripts/action.js` on the
package's bundle, in the release set the planning list composes
(`layers.md`, "`sources/`"):
`bare <cpi>/scripts/action.js <cpi>/sources/release/haiccing/base-engineering-cpi.bundle cpi/task/next`,
no `--step` (run between steps, its tool-log entries' `task_step`
null); at each transition, after the side in hand has fetched the
layer ("The sides"). The list and the log walked ("Read with the list"),
it says, each line by its label:

- **the next line not yet logged**, its side and its action, the task
  leader running it, checking it and logging it (`done`, `failed`; an
  `N/A` line `skipped`, wherever its side): a script's command the task
  leader's to make, its arguments from the layer (the package, each in
  the plan's order; the label the branch's; `push.js`'s signed-off
  commit the last commit line's, a rerun of push its route's: "A
  failure"); a line on the other side, the handover ("The sides"); a
  `C` line, stopped for the collaborator, but for one a go-ahead for
  several covers, the task leader going on, the tool not seeing it
  ("The log's rules"); close, the last line, run and
  never logged ("The log");
- **a sign-off line next** (its action naming `the reviewer`): its
  sign-off awaited, the sign-off its done; a review line whose entries
  hold no `signed-off` yet, a fix's `done` among them, its sign-off
  awaited, said so;
- **a failure** the position's, no evaluation after it yet: the
  failure to evaluate, its evaluation printed by `cpi/task/route
  --evaluate` for the task leader to add ("A failure"); an evaluation's
  `halt` the position's: halted, until a new evaluation is added after
  it; an evaluation naming no line above it, said so;
- **the list's end**.

On `main` (`wip/README.md` there), the tasks in progress, each its next
line from its layer's remote branch as fetched; none, the backlog's
first; one not read said. Its answer a sentence, its value attached
(`--json`, the structure). A list or a log not of its format: a failure,
the task leader's. Every entry placed, none unplaced: the next line
from them all (`list.md`, "The walk places").

An action run in a step through `scripts/action.js` carries
`--step=<label>`, the step log's `step` for that line (`--step=baseline`,
`--step='evaluate push'`), its tool-log entries' `task_step`; run in a
layer without it, never refused, every run, a wrapper's refusal among
them, its entries with the step under way; `task_step` null only for
`cpi/task/next`, run between steps, a walk that cannot run, and no
position yet (nothing placed).

## Update and baseline first

update and baseline deal with what has moved on before the items:
each package's modules and its base folders brought in from
sources as is, before test, its baseline tested; what fails there is
a task of its own, done first; this one waits. The third-party code
and `sources/` as the planning list's
sources update left them, never brought up to date in a task
(`layers.md`, "The workspace", "`sources/`"). A task regenerates its
own packages only: another package's copies come to their modules at
its next task's update; the ripple notes the packages carrying a
changed module, nothing more.

## Commit points

The layer's commits but `open.js`'s, made at its commit lines, each a
line of the list labelled `commit`, `- [A <side>] commit: the layer
committed and pushed (`commit.js`)`. A commit line commits what came
before it: each line back to the commit line above (or the list's
start), the lines it closes.

- **Written in the template**, its defaults: after plan, plan-review,
  the items (in the task's copy, one after each item's line),
  closing-review, digest (the log's end, the handover to local for
  close: "The log"), and the last line on a side before a side change
  (ripple; the handover, "The sides"); its side that line's.
- **Added or removed by the task leader**, in the task's copy: at plan,
  reviewed at plan-review, and with a route's lines ("Plan resets"); the
  sequence the task leader's, no tool's.
- **A route's** ("A failure", "Plan resets"): `commit` among its items,
  the list's last commit line copied, on the side of the line directly
  before it in the route (the line it is added after, when it is first);
  directly after a failure's evaluation, closing the line failed and its
  evaluation: the state before the route kept.
- **Run by `commit.js`**, the line next: its `done` appended by the
  commit itself, `step: 'commit'`; then committed, the lines since the
  last commit with it, and pushed (a refused push stops it, a second
  writer: "The sides"; not merged, as a refused push is elsewhere).
- **Nothing refused**: the commit goes on whatever the lines it closes
  hold.
- **The report printed**: the one report for the lines it closes
  (`list.md`, "Maintenance", "Its cases"), none of it written into the
  log.
- **Its message**: `Step <labels>: <note>`, `<labels>` the lines
  closed, by commas, its note the one given, else the last closed
  line's ending entry's; without either, `Step <labels>` alone, or
  closing nothing, the note given, else `In <label>: what is new`, the
  position's label, no position yet the task's.
- **Run again**: without a note, its `done` the position's ending entry
  (a push refused, then fixed), nothing appended, what is new committed
  and pushed.
- **No commit line next** (another line, a failure or a halt the
  position's, the list's end), or a note given at a commit line already
  done: nothing appended, what is new committed with the note given;
  without a note, `In <label>: what is new`, the position's label, no
  position yet the task's.
- **No info-only check at a commit**: an additional repository's change
  checked at test and push (`layers.md`, "Bases").

A log line's commit is the one that added it, its first appearance in
`git log -- steps.jsonl`.

## An item done

A plan item is done only on its reviewer's sign-off: its `signed-off`
line ("The log"), once every blocking point is closed.

- **Its non-blocking points**: named in the sign-off's note, closed by
  the task leader before closing-review, closing-review's own before
  digest, fixed or a known issue, deferred to the backlog only on the
  collaborator's decision.

## Plan resets

A loop-back is a plan reset, a route, the task leader's, decided with
the collaborator (a failure, or what a review finds): its item added to
`plan.md`, the next number; its lines added by the task leader once the
route is decided, directly after the position (`cpi/task/route` prints
them, from the route the line carries or one given, `--route`; writing
nothing), an `item <n>` among them the plan's item's line (`- 9.<n>.
[...] <label>: plan.md's item <n>; route: <label> (...)`, its directive,
side and action the last item line's); each other line, a label, the
list's last line with it, as is; its commit lines with them, as the
template's ("Commit points"). The step reset at keeps its line, passed
by the log; the walk goes on into the route's lines.

- **A route each review step carries**, the last clause of its what,
  `; route: <label>, ...` (`list.md`, "Maintenance"): plan-review `plan, commit, plan-review`; an item its
  own label (the items' `item n`), done again after its failure's
  evaluation, the evaluation the line between; closing-review `commit,
  item n, package-test, closing-review`, a reset through package-test
  and closing-review again.
- **closing-review back to the items**: a change the closing review
  finds within the task's scope (its packages or an additional
  repository), closing-review logged `failed` by the task leader, its
  note the change found; its evaluation, the outcome `route` ("A
  failure"), the route closing-review carries; implemented, reviewed and
  signed off as its item's line, then package-test and closing-review
  again.
- **A finding within the task's scope, at any review**, taken in: by a
  route, or at an item's review in place; deferred to the backlog only
  on the collaborator's decision, logged, a `done`, `with:
  "collaborator"`.
- **A route when wanted**: a route is added whenever the task leader
  wants one, nothing required before it, the log saying what happened
  (a review without a sign-off its blocking points in its note, an item
  sent back done again in place: `list.md`, "List and log", "Its
  limit"); the results, read at the digest, judge the decision.

## A failure

A step failing: its `failed` line, its note what failed, appended by
whoever ran it; `cpi/task/next` then says its evaluation, not the next line,
the layer and the `wip/` block kept. Evaluated, an exception path apart
from the list's happy path:

1. **Its evaluation added**, directly after the line failed, by the task
   leader (`cpi/task/route --evaluate` prints it): `- [C <side>]
   evaluate <label>: <label>'s failure; resume, route or halt (the task
   leader with the collaborator)`, its label `evaluate`, its pointer the
   failed line's label (the line it names the nearest above it with that
   label; a second evaluation of the same line the same again), its side
   the failed line's; its entries' `step` `evaluate <label>`.
2. **Decided with the collaborator**, its `done`, `by` `task-leader`,
   with its `outcome`:
   - `resume`: on to the next line, a transient failure passed;
   - `route`: first the route's lines added after it (`cpi/task/route`
     prints them: a rerun, the failed line again; a plan reset's, "Plan
     resets"), a commit first among them where the failure's state is
     kept; then its `done` logged;
   - `halt`: stopped, the layer and `wip/` kept, until a new evaluation
     is added after it.

The evaluation `C` by default, its directive widened later as
"Autonomy by step" says.

- **A rerun of push after `rebase.js`** (a base moved on:
  `layers.md`, "Bases"): the route `commit, push`, its commit line
  committing the copy's change, push's failure closed; the rerun's
  `push.js` given that commit, the last `Step push, evaluate push:` one.

## Autonomy by step

The template's directives are its defaults, each step's on its line
(`model-task/steps.md`), kept under review. A task's marking, at plan,
is that task's decision only, never a change to the template; a default
changes on the template alone, the measure or the collaborator
proposing it, the collaborator deciding.

The measure by step is the digest's (`digest.md`, "What persists"): a
task's `measure` record, its `byStep` entries, each step's findings
counted by kind and whether it ran (`ran`: logged `done` or
`signed-off`), `step` its label, its pointer aside, and `group` its
number's first part where it has one (a task's items, `9.<n>`, under 9,
read together as the template's items). The count reads the
`measure` records on `digests` (`measure/`, the `digests` README) in
their order, this task's last, a step's `byStep` entry in each, by its
`group` where there is one, else by its `step`:

- **Promotion**, `C` to `A`, proposed after 3 consecutive tasks in
  which that step ran with no correction (`corrections` 0) and only
  documented go-aheads (`approvalsUndocumented` 0; a `C` step's own
  checkpoint documented, its directive calling for it:
  `finding.written`). An entry with either failing resets the count,
  whatever its `ran` (a step logged only `failed` included); an entry
  with `ran` false and neither failing counts nothing and breaks
  nothing. The 3 itself a default, kept under
  review.
- **A slip**: a slip (`slips`) does not reset the count, what counts
  being that an issue is picked up.
- **A slip's test**: each slip gets a corrective action and a better
  test to catch it, the digest naming that test.
- **Demotion**, `A` to `C`, proposed on a correction there again
  (`corrections` above 0).

The proposals are made by the task leader at digest, reading this
task's measure with the measures before it on `digests`; each recorded
in `measure.proposals`, its step, its direction (`promote`, `demote`)
and why; the collaborator decides. An accepted proposal lands through a
task, the template CPI's own (`layers.md`, "`main`"): brought into the
backlog as a line at the grooming (`docs/planning/README.md`). Past
records left as they are.

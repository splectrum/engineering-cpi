# The planning list

CPI's planning cycle on `main`, around each task: what is done before
the task is fired, while it runs, and once its layer is gone. Kept
simple: run by hand with today's scripts and actions, its structure
built up as the work goes on. Run by the task leader with the
collaborator; no step log, its commits on `main` its record, what ran in its
log pair (`base-docs-hdlc`, "CPI's interface"). The task's own list, apart:
`model-task/steps.md` (`docs/execution/steps.md`).

## The log

- **What it holds**: what ran around the tasks is in backlog management's log pair, in `backlog/` (`docs/execution/layers.md`, "The logs").
- **Committed by who ran something**: whoever ran a script or an action on `main` ends with its lines committed, with a change of its own where it has one.
- **Then pulled, then pushed**: `git pull --no-rebase --no-edit`, both sides' lines kept, then `git push`; a pull before the commit is refused once the other side has added lines.
- **Before a merge too**: a branch is merged into `main` with the lines committed first, the merge refused otherwise where the branch has lines of its own.
- **The session's**: what `session.sh` wrote goes with the first such commit after it.
- **The refresher's**: it commits nothing, its lines the task leader's to commit.

## Before a task

- **CPI's own tools released first**: where the last task changed a package CPI runs from its release, the builder or `base-engineering-cpi`, that release and then the sources update come before the next task is created, the grooming going on meanwhile; where the release fails, the next task is its fix.
- **Brought up to date**: the refresher (`agents/refresher.md`), started
  by the task leader at the grooming session's start, the grooming going
  on meanwhile: the sources update (`scripts/sources.sh --refresh`, the
  planning list's alone, never a task's; `docs/execution/layers.md`,
  "`sources/`"), the tools refreshed when `npm outdated` shows
  `scripts/`'s packages behind, then CPI's script tests
  (`scripts/test/README.md`); a failure a point of the grooming.
- **Its report kept**: the task leader commits the refresher's log lines on `main` with its report as the message, the one place a later session in the same grooming reads it (`git log -- backlog/headline.jsonl`).
- **Not run again while it holds**: in the same grooming, a kept report stands for a run when `sources/code/package.json`, written anew by each refresh, has the modification time it gives (the same machine, no later refresh), `scripts/node_modules/` is not newer than the run's end, and git's diff of `scripts/` since the commit it gives is empty; one whose sources update failed never does.
- **While it runs**: `sources/` and `scripts/node_modules/` are its
  alone: no `cpi/plan` action run, and what the grooming relies on in
  `sources/` read after it.
- **Grooming**: the backlog groomed ([README.md](README.md)), the
  digests' recommendations first, then the issues raised in the tasks
  (`docs/execution/steps.md`, "An item done"), each taken into a task,
  left on the backlog, moved onto its page as a known issue or struck,
  then the next task; committed and pushed on `main` as it goes (the task
  leader with the collaborator).
- **A decision documented**: a decision taken at the grooming is written into the page that owns it as it is taken, without a task; the code it needs is a backlog line.
- **Task creation**: the task creator (`agents/task-creator.md`), fresh,
  once grooming is done and the refresher has finished, its failures
  decided: the backlog's first entry taken up (`cpi/plan/take <label> --message=<text>`:
  [README.md](README.md), "Pulling in"; committed on `main`) and its
  layer opened, its list the template's (`open.js <label>`;
  `docs/execution/layers.md`, "`task/<label>`"), checked out at
  `/home/user/<label>`, its open line logged by the task creator.
- **Fired**: the task run down its list from there by the task leader, on
  the task creator's report (`docs/execution/steps.md`).

## During

- **A line pulled in**: a backlog line pulled into the task in progress
  (`cpi/plan/pull <label> <item>`: "Pulling in"); committed on `main`.
- **The main-update layer**: CPI's own changes in a task go to
  `main-update/<label>`, opened from `main` by the list's main-update
  line, committed and pushed by the task leader, and merged into `main` by its main-update-merge line
  (`docs/execution/layers.md`, "`main-update/<label>`").

## After, on the layer branch's removal

Once the task's list has run to its end, its layer deleted (`close.js
<label>`):

- **Closed**: the task's `wip/` block removed, its line and every line
  beneath it (`cpi/plan/close <label>`: "Pulling in"); committed on
  `main`, its message the task's summary.
- **The release asked for**: a "For local:" line names the packages pushed and when, one task's or several's (`docs/execution/layers.md`, "`task/release-<label>`"); each failure stops it, the task leader's to resolve, and another "For local:" line sends it on, a functional one a line at the backlog's top.
- **The upkeep on `main`'s side**: the pending actions
  (`wip/README.md`, "Waiting"); haicc's list of source folders kept to
  the folders there (`scripts/sources-prune.sh`, from CPI's `main` checkout;
  `docs/execution/layers.md`, "`sources/`").
- **The clear**: the session's context cleared, the next task starting
  clean (the collaborator); the task leader's closing message says it:
  clear, and then start the grooming; skipped when the collaborator
  continues straight on.


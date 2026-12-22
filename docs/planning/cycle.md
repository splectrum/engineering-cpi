# The planning list

CPI's planning cycle on `main`, around each task: what is done before
the task is fired, while it runs, and once its layer is gone. Kept
simple: run by hand with today's scripts and actions, its structure
built up as the work goes on. Run by the task leader with the
collaborator; not logged, its commits on `main` its record
(`base-docs-hdlc`, "CPI's interface"). The task's own list, apart:
`model-task/steps.md` (`docs/execution/steps.md`).

## Before a task

- **The sources update**: CPI's `sources/` brought up to date
  (`scripts/sources.sh --refresh`, the planning list's alone, never a
  task's; `docs/execution/layers.md`, "`sources/`").
- **The tools refreshed**, when grooming chooses it: CPI's
  `scripts/node_modules/` removed, `scripts/session.sh` installing its
  third-party code at its latest at the next session's start.
- **Grooming**: the backlog groomed ([README.md](README.md));
  committed and pushed on `main` as it goes.
- **Groom review**: the steps above and the backlog's first entry
  checked cold by the groom reviewer (`agents/groom-reviewer.md`), its
  sign-off before the next is chosen.
- **The next chosen**: the backlog's next ([README.md](README.md)).
- **Taken up**: the task's line and each it pulls in moved to `wip/`
  (`cpi/plan/take <label>`: `README.md`,
  "Pulling in"); committed on `main`.
- **Fired**: its layer opened, its list the template's (`open.js
  <label>`; `docs/execution/layers.md`, "`task/<label>`"); the task run
  down its list from there (`docs/execution/steps.md`).

## During

- **A line pulled in**: a backlog line pulled into the task in progress
  (`cpi/plan/pull <label> <item>`: "Pulling in"); committed on `main`.
- **The main-update layer**: CPI's own changes in a task go to
  `main-update/<label>`, opened from `main` by the list's main-update
  line, committed and pushed by the task leader at the layer's commit
  lines, and merged into `main` by its main-update-merge line
  (`docs/execution/layers.md`, "`main-update/<label>`").

## After, on the layer branch's removal

Once the task's list has run to its end, its layer deleted (`close.js
<label>`):

- **Closed**: the task's `wip/` block removed, its line and every line
  beneath it (`cpi/plan/close <label>`: "Pulling in"); committed on
  `main`, its message the task's summary.
- **The upkeep on `main`'s side**: the pending actions
  (`wip/README.md`, "Waiting"); haicc's list of source folders kept to
  the folders there (`scripts/sources-prune.sh`, from CPI's `main` checkout;
  `docs/execution/layers.md`, "`sources/`").
- **The clear**: the session's context cleared, the next task starting
  clean (the collaborator); skipped when the collaborator continues
  straight on.


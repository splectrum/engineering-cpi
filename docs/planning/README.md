# docs/planning/

CPI's planning: what is done on `main` around a task, by hand, the
task leader with the collaborator; its list, the planning list,
[cycle.md](cycle.md), as `model-task/steps.md` is a task's. Its
grooming (agile's), before a task:

- **What comes into the backlog**: a request that needs doing, a line
  each (`base-docs-hdlc`, "CPI's interface", "Its input"); among them
  a line a task finds outside its scope (in its copy, landing with it:
  `docs/execution/layers.md`, "`main`"), the digests' notes of what the
  log should have said (`docs/execution/digest.md`, "The profiles in play", the recommendation item), the issues its reviews raised (`docs/execution/steps.md`, "An item done")
  and an accepted proposal (`docs/execution/steps.md`, "Autonomy by
  step").
- **Lines written and ordered**: ``- `<label>`: <the request>``, a
  label once ("Pulling in");
  the first the next.
- **The next chosen**: the backlog's first (`cpi/plan/next` on `main`:
  `docs/execution/steps.md`, "The next line").
- **A task taking in several lines**: a line of its own under a new
  label, the next, its closing clause naming them
  ("Pulling in"); each kept as
  it is, all moved to `wip/` with it (`cpi/plan/take`); `cpi-next` its
  example.

The upkeep of `sources/` between tasks, a working folder no task
changes (`docs/execution/layers.md`, "The workspace"):
`scripts/sources-prune.sh`, in the planning list's after
([cycle.md](cycle.md), "After, on the layer branch's removal").

## Pulling in

- **The lines moved**: a task's lines move into and out of CPI's `wip/` from a CPI checkout's `backlog/README.md` and `wip/README.md` (`lib/wip.js`), `--at=<CPI checkout>`, the current folder by default.
- **Committed**: `cpi/plan/take`, `pull`, `close` and `add` (a line written into the backlog) commit their own ("Commits", below).
- **A refusal**: a refusal writes nothing.
- **Again**: each again writes nothing, warned.
- **Blank lines**: where lines left, a blank line on both sides is kept once.
- **The pages validated once**: the two pages are read through one validator (`lib/backlog.js`), every problem said by page and line.
- **The problems**: the problems are a closing clause not of the form, a label twice across the two pages, a line pulling itself in, and a label a backlog line pulls in not a backlog line.
- **The arguments**: each action's arguments are checked against the pages, not again.
- **Never invalid**: a line another backlog line pulls in is not taken or pulled, the pages never left invalid.
- **What a task pulls in**: its backlog line's closing clause, ``pulls in: `<label>`, `<label>`, ...``, the last clause of its text (after a `;`, or its text whole), names them, each a backlog line's label.
- **Elsewhere refused**: `pulls in:` anywhere else in the line, in any case, is refused.
- **The task's clause only**: a pulled-in line's own clause is not followed, only the task's.
- **A label once**: a label in the backlog twice is refused, its lines named.
- **`wip/`'s lines**: a task's line, ``- `<label>`: ...``, has the lines it pulls in beneath it, indented two spaces, each as it was in the backlog.
- **The block**: a task and the lines beneath it are its block.
- **`cpi/plan/take <label> --message=<text>`**: before the task, the task's line and each it pulls in move from the backlog to the end of `wip/`, the pulled-in beneath it in the clause's order.
- **Take refused**: a label, the task's or one it pulls in, not in the backlog is refused, and the task in `wip/` already, nothing is done.
- **`cpi/plan/pull <label> <item>`**: a backlog line is pulled into a task in progress, moved beneath it after the lines there, the task's line unchanged.
- **`cpi/plan/close <label>`**: after the task, the task's block is removed from `wip/`, its line and every line beneath it.
- **Close refused**: a line beneath a task is refused, closed with its task, and one not in `wip/`, nothing is done.

## Commits

- **The plan's actions**: `cpi/plan/add`, `take`, `pull`, `close` and `sources-list` commit the pages they wrote alone, the message given, and push them to origin's `main` (`commitFiles`, `pushTo`).
- **Their log**: the lines an action writes into `backlog/`'s log pair are not in its commit, and are committed after it ([cycle.md](cycle.md), "The log").
- **Again**: the plan's actions commit what a failed commit left with the message given (`commitLeft`), then push alone what is committed, not pushed (`pushAgain`).

## Known issues

- **Known issue**: some points of "Pulling in" run long, the design carrying too much in each.

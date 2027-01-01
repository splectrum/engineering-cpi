# The list and the log

A task's list and log: their format, how they are walked, the next line, the list's maintenance, the steps measured and the actions' commits.

## List and log

- **The list**: a task's `steps.md` is its plan of execution just in time, a line a step, the lines beginning `- ` before the page's first `## `.
- **The line's format**: each line is `- [<n>. ][<directive> <side>] <label>[ <pointer>]: <what> (<action>)`, commit and route lines like any other.
- **The label**: a line is named by its label, a word of `[a-z0-9][a-z0-9-]*`, the template's content, none in the code.
- **The pointer**: where a line needs one, its pointer is another line's label (`evaluate push`).
- **Not unique**: labels are not unique, and none is checked.
- **The number**: a number, `<n>` or `<n>.<m>`, on any line or none, orders and groups, an item line's `9.<n>` its item number in `plan.md`, not a position, grouped under 9, and never identifies, no tool naming a line by it.
- **The words read**: only the labels `commit` (a commit line) and `evaluate` (a failure's evaluation) and the action's `the reviewer` (a line ending on its sign-off) are read for meaning, nothing else of a line.
- **Named by label**: everywhere (the log, the walk, what is said and measured) a line is named by its label alone, none by its position, a commit line by its `commit` as any other.
- **The task leader's list**: the list's management, its logic and its validity (nothing at or above the position changed, an entry where it belongs) are the task leader's, no tool judging it or writing it.
- **The tools on it**: `cpi/task/route` prints lines for the task leader to add after the position, the walk places, and `cpi/task/check` checks the format and gives the report.
- **The log**: `steps.jsonl` is append only, a JSON line an entry, `{ time, event, step, by, note }`.
- **The entry's step**: every entry's `step` is the line's label with its pointer where it has one (`evaluate push`), a commit line's `commit`, its form `STEP`, exported for the scripts that take a step.
- **An evaluation's outcome**: a failure's evaluation's `done` carries its `outcome`, `resume`, `route` or `halt`.
- **The headline**: the headline's fields and entries are in "The headline log".
- **The format checked**: the list and the log being files the task leader may edit by hand, each line of the list's format is checked at each read, and each entry of the log's shape ("The headline log") at `append`, where it enters.
- **Checked again**: the scripts' reads (`readLog`) check each entry again, the protocols' (`parseEntries`, through `readLayerOver`, `readFromOver`) do not, `cpi/task/check` checking it itself.
- **Not of the format**: a line or entry not of its format is a failure, named by its line.
- **The walk places**: the walk places and does not judge, each entry placed at the first line naming it from the position down, as labels repeat and the next line is never above the position.
- **Then above**: an entry naming no line at or below the position is placed at the nearest line naming it above the position, the position not moved by it.
- **Below a halt**: when the position is halted, the walk places from the line below it, a halt ending its line until a new evaluation is added after it.
- **No line, the step under way**: an entry whose label is no line of the list is placed with the step under way, the position, its line's state not changed by it.
- **Nothing turned away**: every entry is placed, the walk throwing on none and keeping none apart, the researcher's run and a `note` before any step apart.
- **The researcher's run apart**: the researcher's `done`, the one entry the walk does not place, kept in the log, its research line closing on the task leader's `done`.
- **A free entry**: a `note` is placed with the step under way whatever its word, a line's label too, no line's state and not the position changed by it; before any step is under way, it has no line, its time its own word's in the measure.
- **A wait placed**: a `waiting` is placed by its label as a checkpoint is, no line's state and not the position changed by it.
- **A checkpoint placed**: a checkpoint is placed by its label as any entry, its line's state not changed by it.
- **The position**: the position is the line the walk is at, the last line an entry changing a line's state was placed on at or below the previous position (a checkpoint, a `waiting` and an entry with the step under way moving it not), or the next once it has ended, its state its own: failed, a `failed`; halted, an evaluation's `halt`.
- **The step under way**: the step under way is the position.
- **A sign-off line**: a sign-off line (its action naming `the reviewer`) is signed off by its `signed-off`, a `done` before or after it (a fix between a review's rounds, a fix after the sign-off) placed as any entry, never reopening it; with no `signed-off` yet, a fix's `done` among its entries, its sign-off is awaited.
- **The next line**: the next line is the list's line after the position.
- **Commits and routes**: commit and route lines are lines like any other, walked as any other.
- **Its limit**: as the walk places from the position down, the position included, a line repeated directly below the position, nothing between, is not reached, each entry naming it landing on the position; above only when none is at or below.
- **Managing it**: the limit is the task leader's to manage, so a plan's item is done again in place, never routed to its own copy while open.
- **A failure's route**: it is added after the failed line's evaluation where there is one, the evaluation the line between, else directly after the failed line, its lines reached once that line's `done` is logged.
- **A failure resolved**: a `failed` is resolved by its line's `done`, no evaluation needed, the walk going on from there.
- **A failure evaluated**: where the task leader wants one, a failure's evaluation is a line added directly after it, `- [A <side>] evaluate <label>: <label>'s failure; resume, route or halt (the task leader)`.
- **The evaluation's line**: its pointer is the failed line's label, the line it names the nearest above it with that label (a second evaluation of the same line the same again), its side the failed line's.
- **The evaluation's entry**: its entry's `step` is `evaluate <label>`, placed on its own.
- **The evaluation's done**: its `done` carries its outcome: `resume`, on to the next line; `route`, first the route's lines added after it, then its `done` logged; `halt`, stopped, the layer and `wip/` kept.

## The headline log

- **What it says**: the headline log says in the log what a digest would otherwise reconstruct from the transcript.
- **Shape checked**: each entry's shape is checked (`checkEvent`), its place and who wrote it not judged.
- **Optional**: `with` and `checkpoint` are optional, a `C` line with no checkpoint with the collaborator also the report's ("Maintenance").
- **Who signed off**: a `signed-off`'s `by` says who signed off.
- **With the collaborator**: `with: "collaborator"` says the collaborator took part, on any entry.
- **A checkpoint**: a `C` line's checkpoint is an entry of its own, placed by its label on the `C` line it closes, event `checkpoint`, its `outcome` `approved` or `decided` (by the task leader, its writer, not judged).
- **The outcome sets**: each outcome set is its own, `resume`, `route` and `halt` a failure's evaluation's `done`'s, `approved` and `decided` a checkpoint's.
- **What a commit closes**: a commit line closes each line before it, back to the commit line above (or the list's start).
- **A commit's report**: the one report ("Maintenance", "Its cases") for the lines it closes is printed by the commit, nothing in the log.
- **The researcher's run**: `researcher` is an actor, its run a `done` on its research line.
- **The task creator's line**: `task-creator` is an actor, open's `done` its own.
- **A free entry**: `note`, any word its `step`, its form the label's, its note what is worth knowing.
- **A wait**: `waiting`, its `step` the line the question is asked in, its note the question, ended by the next entry, whatever it is.

## The next line

- **The actions**: `cpi/task/next [--at=<folder>]` on a layer and `cpi/plan/next` on main read only, the folder the current one by default.
- **A task's layer**: on a layer (`steps.md` there), it says the next line not yet logged by its label with its pointer, and its action, the task leader running it.
- **Its side**: the next line's side is the line's, a skip a line like any other.
- **A sign-off line**: a sign-off line next, or a review line whose entries hold no `signed-off` yet, a fix's `done` among them, its sign-off is awaited.
- **A failure**: a failure the position's is said instead of the next line, `<line> failed: <note>`, its `done` to follow once resolved; an evaluation added after it is the next line.
- **A halt**: an evaluation's `halt` the position's is said halted at the line failed, nothing to run, until a new evaluation is added after it, the halt lifted, its outcome logged as any.
- **An evaluation naming nothing**: an evaluation the position's naming no line above it is said, nothing to run.
- **The end**: the list's end is said.
- **CPI's main**: on main (`wip/README.md` there), it says each task in progress, a top-level line of `wip/` (the lines pulled in beneath it aside), with its next line from its layer's list and log on `origin/task/<label>` as fetched, that ref's commit named (its short hash and date).
- **Unread or none**: a task that cannot be read is said, and with none in progress the backlog's first line.
- **The pages**: `cpi/plan/next` reads the pages through the one validator (`docs/planning/README.md`, "Pulling in").
- **Every entry placed**: the next line is said from every entry, none left unplaced ("List and log", "The walk places").

## Maintenance

- **Reading only**: `cpi/task/route` and `cpi/task/check` read only, lines printed for the task leader to add after the position, nothing at or above it changed, nothing written.
- **The commit lines**: the commit lines are the template's, the task leader adding or removing them.
- **The folder**: `--at=<folder>` is the layer, the current folder by default.
- **Entries placed**: `cpi/task/route` works on the entries as the walk places them.
- **`cpi/task/route --evaluate`**: on a failure or a halt, it prints the evaluation line of the position's line (past an evaluation, the line it names), to add directly after it.
- **No position**: with no position, `--evaluate` is refused.
- **An evaluation again**: the evaluation line there already, it is said.
- **`cpi/task/route`**: on a review without a sign-off or a failure, it prints a route's lines, to add directly after the position, or after a failure's evaluation where there is one not yet logged, wherever the list stands (the task leader's).
- **The route**: the route is the one its line carries, the last clause of its `what`, `; route: <item>, ...`, or one given, `--route=<item>,...`, or the lines given, as arguments.
- **A label item**: an item that is a label is the list's last line with it, as is, its number kept.
- **A `commit` item**: `commit` is a commit line, its side the line's directly before it in the route, the anchor's when first.
- **An `item <n>`**: `item <n>` is `plan.md`'s item `n`, a reset's, its line drafted, its label the item's `plan.md` title, `<n>. **<label>**`, its number `9.<n>`.
- **Its directive**: its directive, side and action are the last item's line's, the list's last line labelled as one of `plan.md`'s items.
- **`plan.md` read**: `plan.md` is read for it, its "## Items" section only, a title not a label refused.
- **Its what**: its what is `plan.md's item <n>; route: <label>`, its own label its route.
- **`item n`**: `item n` is `plan.md`'s last item, or `--item=<n>` (a whole number), its label `plan.md`'s or `--label=` (a label).
- **After an evaluation**: after an evaluation, the route is the one the failed line carries.
- **Where it goes**: where a route goes so its lines are reached is in "List and log", "The walk places".
- **A route again**: the lines there already, they are said, warned.
- **`cpi/task/check`**: it checks the format, every line of the list's format, a route of the notation, and each log entry of its shape, and gives the report.
- **The report**: the list and the log walked, it says each case it can detect, refusing nothing, nothing written, computed again whenever asked.
- **Its cases**: a line with a review and no `signed-off`; a `C` line with no checkpoint with the collaborator; a `failed` line that did not end and has no evaluation after it; an evaluation after its route's lines; a route's lines, its `update` line among them, not in the list; closing-review routed back without package-test; a cloud tool-log line after the handover.
- **A library function**: the report is a library function of `base-engineering-cpi`'s module, `cpi/task/check` and the commit each calling it, no action calling another.

## Measure

- **The action**: `cpi/task/measure [--at=<folder>]` reads only, on a task's layer while it is there, on every entry as placed.
- **Its use**: the digester's at digest (CPI's `docs/execution/digest.md`, "What persists"), it answers where a task's time and failures go, per step, read beside the autonomy measure.
- **Its time**: a step's time, `timeMs`, is from the step log's times, each entry's time since the entry before it, the step's it is placed on, an entry placed with the step under way that step's.
- **A wait's time**: the time from a `waiting` to the entry after it is `waitMs` of the step the `waiting` is placed on, in no step's `timeMs`.
- **The total**: its `timeMs` is the work and its `waitMs` the waits, the two together the span from its `from` to its `to`.
- **Summed**: it is summed over the step's entries and over its lines (a step again after a route), the log's first entry none.
- **A checkpoint's time**: a checkpoint's time is its step's.
- **The tool log**: a step's tool runs are from the tool log, two files CPI's `scripts/action.js` writes (`layers.md`, "The logs"): `headline.jsonl`, an entry's `{ action, event, level, step, outcome, guid, time }`, `step` a label with its pointer, as the step log's, and `detail.jsonl`, its `{ line, ms, guid, time }`.
- **A run**: a run is its one `answered` headline, its `action` the action run.
- **Its outcome**: a run's outcome is its headline's, `ok`, `not ok` or `refused`.
- **Its `ms`**: a run's `ms` is its own time, from `action.js`'s start to its answer, its detail's by `guid`, 0 where there is none.
- **Other entries**: the other entries are not read, and a run cut short, no answered entry, is none.
- **Counted**: a run is counted on its headline's `step`, a reviewer's or an implementer's on its line's by the `--step` it gives.
- **Only `action.js`**: only `action.js` writes the tool log, so a step run by another script (`commit.js`, `test.js`, ...) has no runs there, its time its span only.
- **No tool log**: with no `headline.jsonl`, there are no runs, said.
- **Its failures**: a step's failures are its `failed` entries and its runs not ok, `not ok` or `refused`.
- **With no step**: a run with `step` null is no step's, counted apart (`between`).
- **Between steps**: in a layer without `--step` every run, a wrapper's refusal among them, takes the step under way; `step` null only for `cpi/task/next`, run between steps, a walk that cannot run (a list or log not of its format, an older module throwing), and no position yet (nothing placed).
- **Per step**: there is an entry for each step logged or carrying a run, in the list's order, an entry counted for the line it is placed on, one whose label is no line for the step under way.
- **The entry**: an entry is `{ step, group, directive, timeMs, waitMs, runs, runsMs, failed, runsNotOk }`, `step` its line's label, its pointer aside (`commit`, `evaluate`, ...).
- **Its group**: `group` is its first line's number's first part where it has one (the plan's items under 9), else `null`.
- **The type**: its fields are the `measure` type's `byStep` fields (`digests`, `types/measure.avsc`) beside the directive.

## Commits

- **A library call**: a `cpi/plan` action's commit is its own work, a library call (`lib/run.js`), no action of its own, no action calling another.
- **The task's commit**: `scripts/commit.js` commits the layer's every change, appends its own `done` and prints the report for the lines it closes, refusing nothing.
- **A refused push**: a refused push is stopped, nothing forced, nothing merged.
- **Local's copies**: local's own copies are apart (`scripts/lib/repos.js`, `pushCopy`), merged with `origin/main` and pushed again, never forced.

## Known issues

- **Known issue**: many points run long, the step logic carrying too much in each.

# docs/planning/

CPI's planning: what is done on `main` around a task, by hand, the
task leader with the collaborator; its list, the planning list,
[cycle.md](cycle.md), as `model-task/steps.md` is a task's. Its
grooming (agile's), before a task:

- **What comes into the backlog**: a request that needs doing, a line
  each (`base-docs-hdlc`, "CPI's interface", "Its input"); among them
  a line a task finds outside its scope (in its copy, landing with it:
  `docs/execution/layers.md`, "`main`"), the digests' notes of what the
  log should have said (`docs/execution/digest.md`, "The two digests")
  and an accepted proposal (`docs/execution/steps.md`, "Autonomy by
  step").
- **Lines written and ordered**: ``- `<label>`: <the request>``, a
  label once (`base-engineering-cpi`'s module README, "Pulling in");
  the first the next.
- **The next chosen**: the backlog's first (`cpi/plan/next` on `main`:
  `docs/execution/steps.md`, "The dispatcher").
- **A task taking in several lines**: a line of its own under a new
  label, the next, its closing clause naming them
  (`base-engineering-cpi`'s module README, "Pulling in"); each kept as
  it is, all moved to `wip/` with it (`cpi/plan/take`); `cpi-next` its
  example.

The upkeep of `sources/` between tasks, a working folder no task
changes (`docs/execution/layers.md`, "The workspace"):
`scripts/sources-prune.sh`, in the planning list's after
([cycle.md](cycle.md), "After, on the layer branch's removal").

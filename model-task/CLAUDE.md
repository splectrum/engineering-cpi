# CLAUDE.md

Follow the rules. This layer is one task's. Where to look:

- The task: its step list, `steps.md` (what is to be done), its step
  log, `steps.jsonl` (what was done), its plan, `plan.md`, and its
  research, `research/` (the detail of `plan.md`'s "Found"); run by its
  task leader (`engineering-cpi`'s `agents/README.md`, its brief
  `agents/task-leader.md`), the next line through the dispatcher,
  `cpi/next` (`engineering-cpi`'s `docs/execution/steps.md`, "The
  dispatcher").
- Its packages and additional repositories: `workspace/`; what it
  changes is made there only, never in `sources/` (`engineering-cpi`'s
  `docs/execution/layers.md`, "The workspace").
- The rules: `haiccing/base-docs-hdlc`'s `README.md`, in
  `engineering-cpi`'s `sources/code/haiccing/base-docs-hdlc`, filled at
  a session's start (`scripts/session.sh`); until then, a read-only
  clone at `/home/user/haiccing/base-docs-hdlc`, possibly behind; where
  this task changes it, its copy in `workspace/also/` from step 6
  (`engineering-cpi`'s `docs/execution/layers.md`, "The workspace").
- How a task runs, its rules: `engineering-cpi`'s `docs/execution/`.
- Its commits: `commit.js`, at its commit lines (`engineering-cpi`'s
  `docs/execution/steps.md`, "Commit points").
- Every package and module, read-only, and the latest release:
  `engineering-cpi`'s `sources/` (`scripts/sources.sh`, at a session's
  start through `scripts/session.sh`, and before a task:
  `engineering-cpi`'s `docs/planning/cycle.md`).
- The backlog, the record of the work and this model: `engineering-cpi`'s `main`.

# CLAUDE.md

Follow the rules. This layer is one task's. Where to look:

- The task: its step list, `steps.md` (what is to be done), its step
  log, `steps.jsonl` (what was done), its plan, `plan.md`, and its
  research, `research/` (the detail of `plan.md`'s "Found"); run by its
  task leader (`engineering-cpi`'s `agents/README.md`, its brief
  `agents/task-leader.md`), the next line,
  `cpi/task/next` (`engineering-cpi`'s `docs/execution/steps.md`, "The
  next line").
- Its packages and additional repositories: `workspace/`; what it
  changes is made there only, never in `sources/` (`engineering-cpi`'s
  `docs/execution/layers.md`, "The workspace").
- The rules, how a task runs: `engineering-cpi`'s `docs/execution/` and
  its profiles, `agents/`; `haiccing/base-docs-hdlc` is outdated, not
  authoritative.
- Its commits: `commit.js "<message>"` (`engineering-cpi`'s
  `docs/execution/steps.md`, "Commits").
- Every package and module, read-only, and the release set:
  `engineering-cpi`'s `sources/`, filled where absent at a session's
  start (`scripts/session.sh`), brought up to date before a task only,
  never in it (`scripts/sources.sh --refresh`: `engineering-cpi`'s
  `docs/planning/cycle.md`).
- The backlog, the record of the work and this model: `engineering-cpi`'s `main`.

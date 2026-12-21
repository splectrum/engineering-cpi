# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `test-modes`: the next task, stage 1 (the builder only): the builder's test modes: the development run under Bare from the package, its report kept only on failure, `test-reports/` kept empty; release testing (`--signoff`) the package run, then the pre-release bundle run, the bundle's report kept in the package for sign-off and release building, with the existing report logic; entering development removes the package's test reports; today's callers (CPI's `test.js`, `package-test.js --force`) working unchanged until stage 2; the builder the first package to use it; tests early practised by hand in the task: each item's tests written from its signed-off pages and signed off with them, before its code; the profile rules it moves, switched in stage 2: the implementer's Each item tested and Its done, the reviewer's Tested (`task-manager-constraints`, digest; grooming, the collaborator)
- `builder-catch-up`: the builder (`haiccing/base-package-builder`) brought up to its carried modules' repositories: the 9 of its 11 modules with a test file added or removed since it took them (`test-modes`' update stopped on them), built, its own tests brought level until baseline passes, the `pre-release` test's flat report path and unit names among them; the next task, `test-modes` halted at update until it is done (test-modes, evaluate update, the collaborator)

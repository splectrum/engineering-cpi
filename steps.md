# Steps

A task's step list, a line a step, named by its label: in the template each line's directive and side its default, its commit lines the template's; in the task's copy set at plan, the task leader adding or removing its commit lines there, and a route's lines once the route is decided. The line's format and how the list runs: `engineering-cpi`'s `docs/execution/steps.md`, "The template and the task's copy".

- 2. [A cloud] open: `task/<label>`, the model copied in (`open.js`)
- 4. [C cloud] plan: `plan.md`, made together: the task restated there when it changed, never in `wip/`; what is found, its summary `plan.md`'s "Found", its detail `research/`; the task's step list set: each line's directive and side, the plan's items their lines in the items line's place, documentation items first, its commit lines added or removed (the task leader with the collaborator)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 5. [C cloud] plan-review: the plan and the step list, its commit lines among them, in cycles, until settled; route: plan, commit, plan-review (the reviewer, the plan reviewer's profile, then the task leader with the collaborator)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 6. [A cloud] setup: the task's packages, each in the plan's order, and any additional repository (info only; CPI's and the own third-party repositories' code too: `docs/execution/layers.md`), into `workspace/`; in CPI's copy, its `sources` and `scripts/node_modules`, links to CPI's own, made by the task leader, by hand, ignored as links by the template's `.gitignore`; the backlog line found at plan (`plan.md`, "Found outside the task") written into CPI's copy, landing with the task (`setup.js`)
- [A cloud] main-update: `main-update/<label>` opened from `main`, in a worktree of its own, for CPI's changes not live before the task is finished (the task leader)
- 7. [A cloud] update: each package's moved-on modules, as is (`update.js`)
- 8. [A cloud] baseline: the pre-release of each package as set up (`test.js`)
- 9.1. [C cloud] builder-structure: plan.md's item 1; route: builder-structure (the task leader with the collaborator, then the reviewer, the docs reviewer's profile)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 9.2. [C cloud] builder-actions: plan.md's item 2; route: builder-actions (the task leader with the collaborator, then the reviewer, the docs reviewer's profile)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 9.3. [C cloud] cpi-pages: plan.md's item 3; route: cpi-pages (the task leader with the collaborator, then the reviewer, the docs reviewer's profile)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- [C cloud] docs-review: the documentation as a whole, signed off before the research; route: item n, commit, docs-review (the reviewer, the docs reviewer's profile, then the task leader with the collaborator)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- [C cloud] research: the documentation outside the builder and CPI scanned for what is implementation or the builder's concern (`plan.md`, Settled, "`hdlc` keeps the practice"), against the signed-off pages; its findings `research/cleanup.md` (the researcher, then the task leader with the collaborator)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 9.4. [C cloud] docs-cleanup: plan.md's item 4; route: docs-cleanup (the task leader with the collaborator, then the reviewer, the docs reviewer's profile)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 9.5. [A cloud] builder-code: plan.md's item 5; route: builder-code (the implementer, then the reviewer)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 9.6. [A cloud] cpi-code: plan.md's item 6; route: cpi-code (the implementer, then the reviewer)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 9.7. [A cloud] builder-settings: plan.md's item 7; route: builder-settings (the implementer, then the reviewer)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 10. [A cloud] package-test: the pre-release of each package, in the plan's order; what it writes into each pushed with it (`test.js`)
- 11. [C cloud] closing-review: the closing review: what is still open, the change as a whole across items, the documentation, package-test's results; not the items again; each line the task pulls in (`generic-layer-diff-action`, `hdlc-pr-rule`, `docs-package-into-builder`) checked done against its text, the outcome in closing-review's note; a change it finds within the task's scope (its packages or an additional repository): closing-review logged `failed` by the task leader, its note the change found, then its evaluation, a plan reset, the route this line carries; a finding within the task's scope, at any review, taken in: by a route, or at an item's review in place; deferred to the backlog only on the collaborator's decision at that checkpoint, logged; the backlog for what is outside the task; route: commit, item n, package-test, closing-review (the reviewer, then the task leader with the collaborator)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 12. [A local] push: each package, in the plan's order, the additional repositories with the first; `--dry-run` first, then the run (`push.js`)
- 13. [A local] integrate: each package, in push's order; `--dry-run` first, then the run (`integrate.js`)
- 14. [A local] release: each package, in push's order, its `integrate.js` run again just before; `--dry-run` first, then the run (`publish.js`)
- 9.8. [A local] builder-push: plan.md's item 8; route: builder-push (the implementer, then the reviewer; after release, `--dry-run` first)
- [A local] commit: the layer committed and pushed (`commit.js`)
- 15. [A local] ripple: the packages carrying a changed module noted (the task leader)
- [A local] commit: the layer committed and pushed (`commit.js`)
- 16. [C cloud] digest: from the transcript and the logs, while the layer is there, before close; the two digests compared and their records committed by the task leader, then digest's `done` appended, `by` `digester`; the profiles in play reviewed, a recommendation item at the top of the backlog (the task leader and a fresh digester, `digester.md`)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- [A local] main-update-merge: `main-update/<label>` merged into `main`, by hand, before close (the task leader)
- [A local] close: the layer branch deleted, `task/<label>`, once digest's commit line, its handover to local and the log's end, has run; not logged, the layer it would be logged in what it deletes (`close.js`)

## Notes

The rules these steps follow: `engineering-cpi`'s `docs/execution/`.

- What is done on `main` before the task and after it: the planning list, `docs/planning/cycle.md`.
- The list, its labels, directives and sides, the task's copy: `docs/execution/steps.md`, "The template and the task's copy", "The directives", "The sides"; the defaults and how they change: "Autonomy by step".
- A build only from the layer's repositories (baseline, package-test, integrate); an issue found in a module; the reviews from setup on reading the layer's copy; local's own copies: `docs/execution/layers.md`, "The workspace", "Cloud and local".
- update and baseline first; the ripple: `docs/execution/steps.md`, "Module update and baseline first".
- The next line: `cpi/task/next` (`docs/execution/steps.md`, "The next line").
- A commit line commits what came before it, back to the commit line above; the template's, added or removed at plan: `docs/execution/steps.md`, "Commit points".
- A failure, its evaluation and its route: `docs/execution/steps.md`, "A failure".
- closing-review back to the items, and any loop-back, a route: `docs/execution/steps.md`, "Plan resets".
- digest: `docs/execution/digest.md`.

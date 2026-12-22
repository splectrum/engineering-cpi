# Steps

A task's step list, a line a step, named by its label: in the template each line's directive and side its default, its commit lines the template's; in the task's copy set at plan, the task leader adding or removing its commit lines there, and a route's lines once the route is decided. The line's format and how the list runs: `engineering-cpi`'s `docs/execution/steps.md`, "The template and the task's copy".

- 2. [A cloud] open: `task/<label>`, the model copied in (`open.js`)
- 4. [C cloud] plan: `plan.md`, made together, the documentation of each package in play read whole by the task leader first, before any question or proposal: the task restated there when it changed, never in `wip/`; what is found, its summary `plan.md`'s "Found", its detail `research/`; the task's step list set: each line's directive and side, the plan's items their lines in the items line's place, documentation items first, its commit lines added or removed; where a package hides a base package's folder, its latest release against its base package in sources (`bundle/base-diff`), each flagged file compared by hand, a merge in play raised as a merge task of its own (the task leader with the collaborator)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 5. [A cloud] plan-review: the plan and the step list, its commit lines among them, in cycles, until settled, the collaborator brought in only for a plan fault or an issue persisting across rounds; route: plan, commit, plan-review (the reviewer, the plan reviewer's profile, then the task leader)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 6. [A cloud] setup: the task's packages, each in the plan's order, and any additional repository (info only; the own third-party repositories' code too: `docs/execution/layers.md`), into `workspace/`; CPI never one, its changes on `main-update/<label>` (`setup.js`)
- [A cloud] main-update: `main-update/<label>` opened from `main`, in a worktree of its own, for CPI's changes not live before the task is finished (the task leader)
- 7. [A cloud] update: each package brought up from sources before test, its modules and its base folders where they differ, as is (`update.js`: the builder's `package/module-update` and `package/base-update`)
- 8. [A cloud] baseline: the pre-release of each package as set up (`test.js`)
- 9. [A cloud] items: the plan's items, each a line of its own, `- 9.<n>. [<directive> <side>] <label>: plan.md's item <n>; route: <label> (<action>)`, set in this line's place at plan, this line never run; each item's line set where the work needs it, its `9.<n>` its item number in `plan.md`, not a position; by default documentation items first, a line moved where the work needs it, a documentation item after research where research calls for one, with its review, each written final by the task leader and reviewed by the reviewer with the docs reviewer's profile; then `- [A cloud] docs-review: the documentation as a whole, signed off before the implementation; route: commit, docs-review (the reviewer, the docs reviewer's profile, then the task leader)`; then, only when research is still needed, `- [A cloud] research: ... (the researcher, then the task leader)`; then the implementation items (the implementer, then the reviewer), the test coverage they rely on checked at plan; every item, docs-review and research `A`, the collaborator brought in only when needed; the commit line after this one standing for each item's, one written after each item's line; route: item n (the task leader or the implementer, then the reviewer)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 10. [A cloud] package-test: the pre-release of each package, in the plan's order; what it writes into each pushed with it (`test.js`)
- 11. [A cloud] closing-review: the closing review: what is still open, the change as a whole across items, the documentation, package-test's results; not the items again; each line the task pulls in checked done against its text, the outcome in closing-review's note; a change it finds within the task's scope (its packages or an additional repository): closing-review logged `failed` by the task leader, its note the change found, then its evaluation, a plan reset, the route this line carries; a finding within the task's scope, at any review, taken in: by a route, or at an item's review in place; deferred to the backlog only on the collaborator's decision, a stop for it (`docs/execution/steps.md`, "The directives"), logged, a `done`, `with: "collaborator"`; the backlog for what is outside the task; route: commit, item n, package-test, closing-review (the reviewer, then the task leader)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- 12. [A local] push: each package, in the plan's order, the additional repositories with the first, its modules apart; `--dry-run` first, then the run (`push.js`)
- 13. [A local] integrate: each package, in push's order; `--dry-run` first, then the run (`integrate.js`)
- 14. [A local] release: each package, in push's order, its `integrate.js` run again just before; `--dry-run` first, then the run (`publish.js`)
- 14.1. [A local] push-request: each package's release built at release, its changed modules and its base folders by push request, each copy committed and pushed to its `main`; `--dry-run` first, then the run (`cpi/task/push-request`: the builder's `bundle/module-push` and `bundle/base-push`)
- 15. [A local] ripple: the packages carrying a changed module noted (the task leader)
- [A local] commit: the layer committed and pushed (`commit.js`)
- 16. [A cloud] digest: from the transcript and the logs, while the layer is there, before close; the two digests compared and their records committed by the task leader, then digest's `done` appended, `by` `digester`; the profiles in play reviewed, a recommendation item at the top of the backlog (the task leader and a fresh digester, `digester.md`)
- [A cloud] commit: the layer committed and pushed (`commit.js`)
- [A local] main-update-merge: `main-update/<label>` merged into `main`, by hand, before close, then the branch deleted (the task leader)
- [A local] close: the layer branch deleted, `task/<label>`, once digest's commit line, its handover to local and the log's end, has run; not logged, the layer it would be logged in what it deletes (`close.js`)

## Notes

The rules these steps follow: `engineering-cpi`'s `docs/execution/`.

- What is done on `main` before the task and after it: the planning list, `docs/planning/cycle.md`.
- The list, its labels, directives and sides, the task's copy: `docs/execution/steps.md`, "The template and the task's copy", "The directives", "The sides"; the defaults and how they change: "Autonomy by step".
- A build only from the layer's repositories (baseline, package-test, integrate); an issue found in a module; the reviews from setup on reading the layer's copy; local's own copies: `docs/execution/layers.md`, "The workspace", "Cloud and local".
- update and baseline first; the ripple: `docs/execution/steps.md`, "Update and baseline first".
- The push request after release, the conflict at plan: `docs/execution/layers.md`, "Push requests".
- The next line: `cpi/task/next` (`docs/execution/steps.md`, "The next line").
- A commit line commits what came before it, back to the commit line above; the template's, added or removed at plan: `docs/execution/steps.md`, "Commit points".
- A failure, its evaluation and its route: `docs/execution/steps.md`, "A failure".
- closing-review back to the items, and any loop-back, a route: `docs/execution/steps.md`, "Plan resets".
- digest: `docs/execution/digest.md`.

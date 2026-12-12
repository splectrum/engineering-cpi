# Steps

A task's step list, a line a step: in the template each line's directive and side its default; in the task's copy set at 4, its commit lines put in then (`cpi/list/commits`), none here. The line's format and how the list runs: `engineering-cpi`'s `docs/execution/steps.md`, "The template and the task's copy".

- 0. [C cloud] Clear: the session's context cleared at the task's boundary, before it starts, only when substantial planning came before it; else done already, the last task's 18, and logged done with a note saying so (the collaborator)
- 1. [A cloud] Record: on `main`, the task's backlog line and each line it pulls in moved to `wip/`, the pulled-in beneath it; committed by the task leader (`cpi/wip/take`)
- 2. [A cloud] Open: `task/<label>`, the model copied in (`open.js`)
- 3. [A cloud] Sources: CPI's `sources/` brought up to date (`sources.sh`)
- 4. [C cloud] Plan: the legwork first, the pieces brought together, its summary `plan.md`'s "Found", its detail `research/`; then `plan.md`, made together; the task restated there when it changed, never in `wip/`; the task's step list set: each step's directive and side, the plan's items its `9.n`, its commit lines put in, `cpi/list/commits` (the researcher, then the task leader with the collaborator)
- 5. [C cloud] Plan review: the plan and the step list, its commit lines among them, in cycles, until settled; route: 4, commit, 5 (the reviewer, then the task leader with the collaborator)
- 6. [C cloud] Workspace setup: the task's packages, each in the plan's order, and any additional repository (info only; CPI's code too: `docs/execution/layers.md`), into `workspace/`; in CPI's copy, its `sources` and `scripts/node_modules`, links to CPI's own, made by the task leader, by hand, ignored as links by the template's `.gitignore` (`setup.js`)
- 7. [A cloud] Module update: each package's moved-on modules, as is (`update.js`)
- 8. [A cloud] Baseline test: the pre-release of each package as set up (`test.js`)
- 9. [C cloud] Implementation: the plan's items, each a step of its own, `9.n`, their lines set in this one's place at 4, each carrying its own number as its route, this line never run; each item tested by its unit tests alone, run directly; reviewed cold, its findings and how each closed recorded in `plan.md`; done on the reviewer's sign-off; no `test.js`, the pre-release is 10's (the implementer, then the reviewer)
- 10. [A cloud] Package testing: the pre-release of each package, in the plan's order; what it writes into each pushed with it (`test.js`)
- 11. [C cloud] Implementation review and signoff: the closing review: what is still open, the change as a whole across items, the documentation, 10's results; not the items again; each line the task pulls in checked done against its text, the outcome in 11's note; a change it finds within the task's scope (its packages or an additional repository): 11 logged `failed` by the task leader, its note the change found, then its evaluation, a plan reset, the route this line carries; the backlog only for what is outside the task; route: commit, 9.n, 10, 11 (the reviewer, then the task leader with the collaborator)
- 12. [A local] Push: each package, in the plan's order, the additional repositories with the first; `--dry-run` first, then the run (`push.js`)
- 13. [A local] Integration tests: each package, in 12's order; `--dry-run` first, then the run (`integrate.js`)
- 14. [A local] Release: each package, in 12's order, its `integrate.js` run again just before; `--dry-run` first, then the run (`publish.js`)
- 15. [A local] Ripple: the packages carrying a changed module noted (the task leader)
- 16. [C cloud] Digest: from the transcript and the logs, while the layer is there, before the closure; the two digests compared and their records committed by the task leader, then 16's `done` appended, `by` `digester` (the task leader and a fresh digester, `digester.md`)
- 17. [A local] Closure: on `main`, the task's `wip/` block removed, its line and every line beneath it (`cpi/wip/close`), committed by the task leader, its message the task's summary; then 17's `done` and its commit line; then the handover, which says `close.js <label>`, the layer deleted (the task leader)
- 18. [C cloud] Clear: the session's context cleared once the task is closed, the next task starting clean; said by 17's handover alone, the layer gone, no dispatcher run and not logged (the collaborator)

## Notes

The rules these steps follow: `engineering-cpi`'s `docs/execution/`.

- The list, its directives and sides, the task's copy: `docs/execution/steps.md`, "The template and the task's copy", "The directives", "The sides"; the defaults and how they change: "Autonomy by step".
- A build only from the layer's repositories (8, 10, 13); an issue found in a module; the reviews from 6 reading the layer's copy; local's own copies: `docs/execution/layers.md`, "The workspace", "Cloud and local".
- 7-8, the module update and the baseline first; the ripple (15): `docs/execution/steps.md`, "Module update and baseline first".
- The next line: `cpi/next` (`docs/execution/steps.md`, "The dispatcher").
- Commit lines, put in at 4 (`cpi/list/commits`): `docs/execution/steps.md`, "Commit points".
- A failure, its evaluation and its route: `docs/execution/steps.md`, "A failure".
- 11 back to 9, and any loop-back, a route: `docs/execution/steps.md`, "Plan resets".
- 16, the digest: `docs/execution/digest.md`.

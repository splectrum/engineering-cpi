# Steps

A task's steps, each ticked and annotated in its layer.

- [ ] 0. Clear: the session's context cleared before the task starts, only when substantial planning came before it (normally done already, the last task's 18). —
- [ ] 1. Record: the backlog line moved to `wip/`. —
- [ ] 2. Open: `task/<label>`, the model copied in. —
- [ ] 3. Sources: CPI's `sources/` brought up to date, `sources.sh`. —
- [ ] 4. Plan: `plan.md`, made together; the task restated there when it changed, never in `wip/`. —
- [ ] 5. Plan review: in cycles, until settled. —
- [ ] 6. Workspace setup: the package, and any additional repository (info only), into `workspace/`. —
- [ ] 7. Module update: its moved-on modules, as is. —
- [ ] 8. Baseline test: cloud, `test.js`. —
- [ ] 9. Implementation: `plan.md`; each item tested by its unit tests alone, run directly; reviewed cold, its findings and how each closed recorded in `plan.md`, and signed off by a reviewer before it is ticked; no `test.js`, the pre-release is 10's. —
- [ ] 10. Package testing: cloud, `test.js`, the pre-release; what it writes into the package pushed with it. —
- [ ] 11. Implementation review and signoff (the closing review: what is still open, the change as a whole across items, the documentation, 10's results; not the items again; a change it finds in the task's own package back to 9, a plan item of its own, implemented, reviewed and signed off, then 10 and 11 again: the backlog only for what is outside the task); the handover to local in `local.md`. —
- [ ] 12. Push: local, `push.js`, `--dry-run` first, then the run. —
- [ ] 13. Integration tests: local, `integrate.js`, `--dry-run` first, then the run. —
- [ ] 14. Release: local, `publish.js`, `--dry-run` first, then the run. —
- [ ] 15. Ripple: local, the packages carrying a changed module noted. —
- [ ] 16. Task closure: local, the `wip/` line removed and local's report on `main`, the layer deleted (`close.js`). —
- [ ] 17. Digest: cloud, after the layer, from the transcript; ticked in local's report. —
- [ ] 18. Clear: cloud, the session's context cleared once the digest is done, the next task starting clean. —

## Notes

The rules these steps follow: `engineering-cpi`'s `docs/execution/`.

- Code and info: `base-docs-hdlc`, "Validation", "Code and info".
- One package: `base-docs-hdlc`, "Validation", "Development, in one package".
- A module's copy, its repository as is: `base-docs-hdlc`, "Single concern".
- A build only from the layer's repositories (8, 10, 13); an issue found in a module; the reviews from 6 reading the layer's copy; local's own copies: `docs/execution/layers.md`, "The workspace", "Cloud and local".
- 7-8, the module update and the baseline first; the ripple (15): `docs/execution/steps.md`, "Module update and baseline first".
- Commit points: `docs/execution/steps.md`, "Commit points"; step 6's commit, the workspace as set up: `docs/execution/layers.md`, "Bases".
- 11 back to 9: `docs/execution/steps.md`, "Going back".
- Local's run (12-16), the handover at 11, the closure, a failure: `docs/execution/steps.md`, "The sides", "A failure".
- 17, the digest: `docs/execution/digest.md`.

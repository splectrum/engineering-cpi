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

- Code and info. Info: pages written by hand (`*.md`), `LICENSE`, and `package.json`'s `description`, `status`, `pending`, `signoff`. Code: everything else, code and its set-up, and what a build generates (`modules/`, `modules/README.md`, `third-party.json`, `test-reports/`). An info change changes a repository's info state, not its release state: no rebuild, no signoff, no release.
- One package: a task implements code in one package, in the module repositories it carries (its principal ones; a module with no clear principal discussed); info in any module it carries; each pushed to the module's repository at 12, as is. Every other repository, package or module, is updated outside the package, info only, in the same task: an additional repository (`setup.js --also`). A code change to another package goes to the backlog.
- A module's repository in a package is identical to the module's repository: its code, pages, `LICENSE` and state, as is; left out only what is not the repository's (its git store, an installed `node_modules/`, what a run leaves).
- A build is only ever from the repositories in the layer (8, 10, 13): the workspace the pre-release's root, each carried module the package's copy alone; never rebuilt from `sources/`.
- 11 back to 9: the log kept linear, nothing unticked: the item added to `plan.md`, then 9, 10 and 11 appended after 11, each "again"; 9 done as 9's, 10 run again with its commit point, then 11 and its commit point.
- 7-8: the module update and the baseline test deal with what has moved on before the implementation; what fails there is a task of its own, done first; this one waits.
- A task regenerates its own package only; another package's copies come to their modules when a task is next done on it (its 7); the ripple (15) notes the packages carrying a changed module, nothing more.
- An issue found in a module during the task goes into its `pending`, a known issue: in the package's copy if the package carries it, else an additional repository.
- Commit points, the layer's only commits but `open.js`'s, each by `commit.js`: the end of 3, 4, 5, 6, 8, 10 and 11; 0-2, 7 and 9 in the next one's. Step 6's commit is the workspace as set up, the base `push.js` diffs from: nothing is edited in the workspace before it; an additional repository is set up while 6 is the last commit point, not later. The handover at 11 is a commit on CPI's `main` (`local.md`), outside the layer.
- The reviews from 6 read a documentation package the task changes from the layer's copy (`workspace/also/`), until it reaches its `main` at 12.
- Local writes a repository only in its own copy, outside CPI (`<root>/<org>/<name>`, CPI at `<root>/splectrum/engineering-cpi`): synced with GitHub, the change applied, committed, pushed (`scripts/lib/repos.js`); never in `sources/`.
- Local's run, after 11: 12 to 16, each a dry run first where it has one. Stopped at a failure: the layer and the `wip/` line kept, the failure reported back in `local.md`; the step the task returns to is settled when it first happens, then made a rule. Closure: one commit on `main`, the `wip/` line removed and local's report in `local.md` (12-16, each its outcome in words, not only hashes; the next: 17, the digest, cloud); then `close.js` deletes the layer.
- 17: the digest, cloud, from the transcript, after the layer; done, ticked in local's report on `main`.

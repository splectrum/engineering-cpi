# Steps

A task's steps, each ticked and annotated in its layer.

- [ ] 0. Clear: the session's context cleared before the task starts. —
- [ ] 1. Record: the backlog line moved to `wip/`. —
- [ ] 2. Open: `task/<label>`, the model copied in. —
- [ ] 3. Sources: CPI's `sources/` brought up to date, `sources.sh`. —
- [ ] 4. Plan: `plan.md`, made together. —
- [ ] 5. Plan review: in cycles, until settled. —
- [ ] 6. Workspace setup: the package, into `workspace/`. —
- [ ] 7. Module update: its moved-on modules updated. —
- [ ] 8. Baseline test: cloud. —
- [ ] 9. Implementation: `plan.md`. —
- [ ] 10. Package testing: cloud, `test.js`, the pre-release; what it writes into the package pushed with it. —
- [ ] 11. Implementation review and signoff. —
- [ ] 12. Push: local. —
- [ ] 13. Integration tests: local, `integrate.js`, `--dry-run` first, then the run. —
- [ ] 14. Release: local, `publish.js`, `--dry-run` first, then the run. —
- [ ] 15. Ripple: the packages carrying a changed module noted, pushed (local). —
- [ ] 16. Task closure: the `wip/` line removed, the layer deleted (local). —
- [ ] 17. Digest: the task's conversation, kept in the digest layers. —

## Notes

- 7–8: a module update that fails is a new task, done first; this one waits.
- 16, 17: after the layer, recorded in the closing commit on `main` and the digest layers.

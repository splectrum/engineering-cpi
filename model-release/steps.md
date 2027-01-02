# Steps

A release's step list, a line a step: in the template the three lines of a package written once, `<package>` in its place; in the release's copy written at open for each package given, in their order. The line's format and how the list runs: `engineering-cpi`'s `docs/execution/steps.md`.

- 1. [A local] open: `task/release-<label>`, the model copied in, each package's lines written, then the layer checked out at its place, `agents/local.md`'s (`open.js --release`, then local)
- 2. [A local] setup: each package, at the commit its `signoff.package` names, into `workspace/` (`setup.js --release`)
- 3. [A local] integrate-<package>: `<org>/<package>`, its full run, every test and every page judged, and the packages that include it deployed and tested, any failure not ok; `--dry-run` first, then the run (`integrate.js`)
- 4. [A local] signoff-<package>: `<org>/<package>`, its `signoff.integration` and its full report, in one commit; `--dry-run` first, then the run (`release-signoff.js`)
- 5. [A local] release-<package>: `<org>/<package>`, just after its sign-off; `--dry-run` first, then the run (`publish.js`)
- 6. [A local] report: on `main`, one commit, its message what was released (local)
- [A local] close: the layer's checkout removed, then its branch deleted, `task/release-<label>`; not logged (local, then `close.js release-<label>`)

## Notes

The rules these steps follow: `engineering-cpi`'s `docs/execution/`.

- The release's layer, a failure, the task leader's to resolve, what goes out with a known issue: `docs/execution/layers.md`, "`task/release-<label>`".
- Who runs it: local, `agents/local.md`.
- A build only from the layer's repositories: `docs/execution/layers.md`, "The workspace".

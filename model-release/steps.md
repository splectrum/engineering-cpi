# Steps

A release's step list, a line a step: in the template the two lines of a package and the commit line after them written once, `<package>` in its place; in the release's copy written at open for each package given, in their order. The line's format and how the list runs: `engineering-cpi`'s `docs/execution/steps.md`.

- 1. [A local] open: `task/release-<label>`, the model copied in, each package's lines written (`open.js --release`)
- 2. [A local] setup: each package, at the commit its `signoff.package` names, into `workspace/` (`setup.js --release`)
- [A local] commit: the layer committed and pushed (`commit.js`)
- 3. [A local] integrate-<package>: `<org>/<package>`, its full run, every test and every page judged, and the packages that include it deployed and tested; `--dry-run` first, then the run (`integrate.js`)
- 4. [A local] release-<package>: `<org>/<package>`, just after its integrate; `--dry-run` first, then the run (`publish.js`)
- [A local] commit: the layer committed and pushed (`commit.js`)
- 5. [A local] ripple: the packages carrying a module changed since the release before noted (local)
- 6. [A local] report: on `main`, one commit, its message what was released, a backlog line added for each judged failure, asking for the fix, and each failed package's line, added when it failed, checked there (local)
- [A local] commit: the layer committed and pushed (`commit.js`)
- [A local] close: the layer branch deleted, `task/release-<label>`; held, when a package failed, until the task leader has read the log and a "For local:" line asks for it; not logged (`close.js release-<label>`)

## Notes

The rules these steps follow: `engineering-cpi`'s `docs/execution/`.

- The release's layer, a package's failure, what goes out with a known issue: `docs/execution/layers.md`, "`task/release-<label>`".
- Who runs it: local, `agents/local.md`.
- A build only from the layer's repositories: `docs/execution/layers.md`, "The workspace".

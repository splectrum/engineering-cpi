# CLAUDE.md

Follow the rules. This layer is one release's. Where to look:

- The release: its step list, `steps.md` (what is to be done), and its
  step log, `steps.jsonl` (what was done); run by local
  (`engineering-cpi`'s `agents/local.md`), the next line,
  `cpi/task/next` (`engineering-cpi`'s `docs/execution/steps.md`, "The
  next line").
- Its packages: `workspace/`, each at its signed-off commit, changed by
  the build alone.
- The release's layer and its rules: `engineering-cpi`'s
  `docs/execution/layers.md`, "`task/release-<label>`".
- Its commits: `commit.js "<message>"`, at the end of local's run and when a
  failure stops it (`engineering-cpi`'s `docs/execution/steps.md`, "Commits").

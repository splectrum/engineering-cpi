# engineering-cpi

Continuous platform improvement: where the platform's engineering is planned and recorded.

## Layers

- `main`: the permanent state: the backlog (`backlog/`), the model
  task (`model-task/`), the record of the work.
- `task/<label>`: a work in progress, transient: a fresh branch holding
  a copy of `model-task/` and the task's work, checked out at a fixed
  path, not a scratchpad; committed only at its commit points
  (`scripts/commit.js`, `model-task/steps.md`'s notes). What changes
  CPI itself (`scripts/`, `model-task/`, its pages) is committed on
  `main`, the layer recording it. Local's run (steps 12-16) ends in one
  commit on `main`: the `wip/` line removed and its report in
  `local.md`; then the layer deleted. Local writes a repository only in
  its own copy, outside CPI: one tree, `<root>/<org>/<name>`, CPI at
  `<root>/splectrum/engineering-cpi`.
- `digests`, `digest-<yyyy-mm>`: the digests, kept and housekept (the
  `digests` README).

## The sources

Each package and module in its own repository (`haiccing/…`,
`splectrum/…`, `pear-full-square/…`); the rules in
`haiccing/base-docs-hdlc`.

`sources/`, ignored: working folders, not state, brought up to date at
a task's start (`scripts/sources.sh`):

- `code/`: every repository of `scripts/sources.json` cloned read-only
  at `<org>/<repo>`, never committed from cloud; the root the builder
  and the Platform State Report read (`--root=sources/code`).
- `release/`: the latest published release, as `haicc` downloads it
  (`haicc/`, its own folder; `bin/haicc`); never written by a task.
- `build/`: a build from `code/`, compared with the release
  (`base-package-builder`'s `bundle/diff`, through `scripts/action.js`).
- `npm/`: the third-party code the root is built from, cached: npm's
  tarballs, each checked against its integrity whenever used; GitHub
  entries in `github/<org>/<repo>`, by commit (`scripts/sources.js`).

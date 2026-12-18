# The facts (plan)

The task leader, 2026-12-18, from `engineering-cpi`'s `sources/` (refreshed before the task).

## 1. The builder's diffs

- **Three bundle actions**: `bundle/diff`, `bundle/compare` and `bundle/validate` (`base-package-builder`'s `external/`) all work on builds and bundles, never on a package's source layers.
- **`bundle/diff`**: a package's build against its release: the same, differs, new or not built.
- **`bundle/compare`**: two bundles, file by file.
- **`bundle/validate`**: a bundle against the root it was built from.
- **The layer diff a library function only**: `disjoint(dir, builder)` in `lib/generic.js` compares a package's folder with the builder package's over the generic layer; it is called only by its own test (`test/generic/generic.test.js`), no action exposes it (`generic-layer-diff-action`).
- **The layer hard-coded to the builder**: `LAYER` (the generic paths), `MODULES` (the builder's three modules) and `GENERIC` (the generic tests) are constants in `lib/generic.js`; no other package can be a base.
- **Byte for byte**: a generic path differing from the builder's is a problem; there is no notion of a direction (which side moved).
- **No record of a package's base**: a package's `package.json` names no base package; 33 packages in `haiccing` still carry the old `template` pin to `haiccing/base-docs-package` (`packages-unpinned`); `base-engineering-cpi` and `base-package-builder` carry none.

## 2. The update actions

- **`cpi/task/update <org>/<package>`**: brings in a package's moved-on modules as they are, each module's base recorded (`--bases` for a package made in the task); modules only, no generic layer.
- **`cpi/task/update-base <org>/<name>`**: brings a repository's copy in the workspace up to its `main` once `main` has moved on from its base; a repository's base commit, not a base package.
- **The generic layer has no update route**: nothing brings a package's generic layer up to its base package's.

## 3. The PR rules today

- **`base-docs-hdlc`'s `README.md`**: no mention of PRs or base packages (the researcher scans the rest of the documentation outside the builder and CPI).
- **CPI's pages naming PRs**: `docs/execution/layers.md`, `agents/task-leader.md` ("PRs for carried modules"), `agents/implementer.md`, `agents/reviewer.md`, `agents/plan-reviewer.md`.
- **The builder's page**: "Brought up to date by a diff": the generic layer updated without touching the specific layer, checked by `disjoint`; no PR or update route described.

## 4. The builder PR by hand (`cpi-package-docs`, item 16)

- **Set up**: `haiccing/base-package-builder` set up `--also` into the workspace, its base recorded (`e56d708`).
- **The diff by hand**: the implementer used `genericOf` over both folders (123 paths in the package, 104 in the builder) and wrote the package's over the builder's: 39 changed, 38 added, 19 removed.
- **Checked**: `disjoint` both ways `[]`; the commit check (`lib/info.js`, `codeAllowed`) refused nothing.
- **Pushed by push**: the builder package pushed with the task's modules at push; not built nor tested in the builder package itself.
- **The direction one way only**: package to builder; no step or action, an item of the plan added at a route (closing-review).

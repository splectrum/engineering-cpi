# scripts/

The local scripts for a task's steps, run with Bare from the layer's root unless its line says otherwise: `bare <cpi>/scripts/<script>.js`; the Bare, haicc's in `sources/` (`sources/haicc/bare/bin/bare`, pinned).

- `sources.sh`: CPI's `sources/` brought up to date, from anywhere, plain `sh` (step 3): `base-linux-haicc`'s `haicc` installed from its clone, the pinned Bare and the latest published release downloaded by it; then `sources.js` on that Bare.
- `sources.js`: from anywhere; `sources/code/` cloned or fetched from `sources.json`, an active package whole, the rest without `modules/node_modules/`; the root written over it (`package.json`, `node_modules/`, `package-lock.json`) from the active packages' own copies; its workspaces the module clones, but those the active packages carry as third-party code.
- `sources.json`: the repositories `sources/code/` is cloned from, written by `sources-list.js`.
- `sources-list.js`: `sources.json` from `gh`, committed and pushed on `main` when it changed; from CPI's `main` checkout; local.
- `diff.js <org>/<package>`: from anywhere; its build in `sources/build/` against `sources/release/`: same, differs (the files), new, not built.
- `open.js <label>`: the layer `task/<label>` from `main`'s `model-task/` (step 2).
- `setup.js <org>/<name> [--also]`: the package into `workspace/`, as is, its commit in `workspace/bases.json`; run again, its `node_modules` restored; `--also`, an additional repository (info only) into `workspace/also/`, without `modules/node_modules/` (step 6). Nothing committed.
- `update.js <org>/<package>`: each module copy compared with its repository as is (`skipOurs`), a moved-on one replaced whole, each module's commit in `workspace/bases.json`; one with other dependencies or test files stops it (step 7). Nothing committed.
- `commit.js <step> "<annotation>"`: a commit point (3, 4, 5, 6, 8, 10, 11), the next or the last again: the steps up to it ticked, it annotated, each additional repository checked info only (`lib/info.js`), then `Step <n>: <annotation>` committed and pushed; step 6 again only adds a repository newly set up.
- `test.js <org>/<package>`: the package's pre-release into `workspace/build/` (`lib/prerelease.js`), the workspace its root (each module the package carries, its clone with the package's copy on top: the task's change kept, the builder the workspace's; a file deleted by a tombstone, `workspace/tombstones/<org>/<module>/<path>`, removed after the copy), its full set run from the bundle, its totals; what the builder writes into the package (module copies, `modules/README.md`, `third-party.json`, `test-reports/`) pushed with it (steps 8, 10); each additional repository checked info only first.
- `push.js <org>/<package> <signed-off commit> [--dry-run]`: everything checked first (each changed module's `main` its base, the package's, each additional repository's change info only); in local's own copies (`lib/repos.js`), each changed module's copy written over its repository as is, the package's change from step 6's commit applied, then `signoff.package`, then each additional repository's change applied; local (step 12).
- `integrate.js <org>/<package> [--dry-run]`: the pre-release into `workspace/build/` (`lib/prerelease.js`, the workspace its root, as at step 10), the workspace then compared with its main (a difference stops it), the packages whose minimal install includes it deployed from there and their `deployed` sets run, then `signoff.integration`, each set's last line in its result, a carried module whose repository's main differs from the package's copy said, not built in (`movedOn`); the dry run first (`sources/` brought up to date, nothing else written); local (step 13).
- `publish.js <org>/<package> [--dry-run]`: the build tested in `workspace/build/` released, the package's release (not marked latest) and `base-docs-haicc`'s (latest); the dry run first (as `integrate.js`'s); local (step 14).
- `close.js <label>`: the layer deleted, once its `wip/` line is gone; local (step 16).
- `lib/`: what two scripts share: local's own copies of the repositories, outside CPI, synced, written, committed and pushed (`repos.js`); commands run (`run.js`), `sources/` and its manifests and bundles (`sources.js`), a package's `signoff` (`signoff.js`), a workspace package's pre-release and the workspace as its root (`prerelease.js`), code told from info (`info.js`), the layer's bases, additional repositories and commit points (`layer.js`).

## Notes

- Install, once: `npm install --ignore-scripts` in `scripts/`.
- Bare: 1.36 (`bare-type` pinned for it), haicc's pin.
- `test.js`, `integrate.js`, `publish.js`: `haiccing`'s packages only (its release, `base-docs-haicc`).
- `integrate.js`, `test.js`: `listOf` and `packagesHere` from `base-engineering-platform`'s clone; `sources.js` keeps its own `isActive` (the clone and the root come later in its run).
- `publish.js`: an asset upload failing partway leaves a release a re-run takes as done, the manifest then naming it; a known issue: delete the release by hand (`gh release delete`) and run again.
- The root's third-party code, the active packages' own copies: not checked against npm's `integrity` (a tarball's, the copies unpacked and stripped), a known gap; the clones trusted as GitHub's.

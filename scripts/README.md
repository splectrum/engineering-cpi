# scripts/

The local scripts for a task's steps, run with Bare from the layer's root: `bare <cpi>/scripts/<script>.js`; the Bare, haicc's in `sources/` (`sources/haicc/bare/bin/bare`, pinned).

- `sources.sh`: CPI's `sources/` brought up to date, from anywhere, plain `sh` (step 3): `base-linux-haicc`'s `haicc` installed from its clone, the pinned Bare and the latest published release downloaded by it; then `sources.js` on that Bare.
- `sources.js`: `sources/code/` cloned or fetched from `sources.json`, an active package whole, the rest without `modules/node_modules/`; the root written over it (`package.json`, `node_modules/`, `package-lock.json`) from the active packages' own copies.
- `sources.json`: the repositories `sources/code/` is cloned from, written by `sources-list.js`.
- `sources-list.js`: `sources.json` from `gh`, committed and pushed on `main` when it changed; local.
- `diff.js <org>/<package>`: its build in `sources/build/` against `sources/release/`: same, differs (the files), new, not built.
- `open.js <label>`: the layer `task/<label>` from `main`'s `model-task/` (step 2).
- `setup.js <org>/<package>`: the package into `workspace/`, the base; run again, its `node_modules` restored (step 6).
- `update.js <org>/<package>`: the moved-on module copies replaced (step 7).
- `test.js <org>/<package>`: the package's full test set, its totals (steps 8, 10).
- `push.js <org>/<package> <signed-off commit> [--dry-run]`: the change applied to the modules' and the package's repositories, then `signoff.package`; local (step 12).
- `integrate.js <org>/<package> [--dry-run]`: the pre-release into `workspace/build/`, the packages whose minimal install includes it deployed from there and their `deployed` sets run, then `signoff.integration`; the dry run first; local (step 13).
- `publish.js <org>/<package> [--dry-run]`: the build tested in `workspace/build/` released, the package's release and `base-docs-haicc`'s; the dry run first; local (step 14).
- `close.js <label>`: the layer deleted, once its `wip/` line is gone; local (step 16).
- `lib/`: what two scripts share: commands run (`run.js`), `sources/` and its manifests and bundles (`sources.js`), a package's `signoff` (`signoff.js`).

## Notes

- Install, once: `npm install --ignore-scripts` in `scripts/`.
- Bare: 1.36 (`bare-type` pinned for it), haicc's pin.
- The root's third-party code, the active packages' own copies: not checked against npm's `integrity` (a tarball's, the copies unpacked and stripped), a known gap; the clones trusted as GitHub's.

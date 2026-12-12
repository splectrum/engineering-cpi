# wip/

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `scripts-truthful`: CPI's tools telling what is there, no more and no less: a deleted repository no longer read as a package or carried in a release, a command's output read whole or refused; chosen by the collaborator at grooming, after `repos-in-line`; pulls in: `stale-clones`, `release-drop`, `spawn-max-buffer`
  - `stale-clones`: `sources.js` reports an unlisted clone in `sources/code/` but never removes it; `base-engineering-platform`'s `packagesAll` (`lib/orgs.js`) reads every folder of each organisation there, so a deleted package is read as one (`repos-in-line`).
  - `release-drop`: `haiccing/base-component-node`, deleted (replaced by `base-component-peer`), taken out of `haiccing`'s release manifest: `publish.js` makes a release from the last one's manifest and bundles, a package's entry replaced or added, so a deleted package is carried on; no tool takes one out (`repos-in-line`).
  - `spawn-max-buffer`: every `spawnSync` in `scripts/` that reads a command's output (`lib/run.js`'s `run` and `git` among them) given room past `bare-subprocess`'s 1 MiB default, or its output written to a file, and a cut-off output refused: it stops reading at `maxBuffer` and still exits 0 (`cpi-next`, step 12: `push.js`'s patch of a new package, 1.28 MB, applied in part; `patchOf` fixed on `main` then).

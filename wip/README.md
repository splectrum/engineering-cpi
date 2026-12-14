# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `git-engines`: `pear-full-square/p2p-git` our own engine, `isomorphic-git` taken from npm: `p2p-git` brought to upstream isomorphic-git's `v1.45.6` by merge while it still shares upstream's history (the conflicts resolved by keeping its removals; its `listpack` ofs-delta fix of 2026-10-30 checked; its tests and `mycelium-git`'s passing), then cut to one commit, the stripped plumbing under MIT, upstream's project out of its tree (tests, website, docs, CI, build and release tooling, lockfiles, dotfiles) and its leftover branch deleted; its `README.md` naming the base release and how to take the next one (upstream's diff between releases over the kept files), `LICENSE.md` keeping upstream's copyright; the hashes recorded of it rebuilt (lockfiles, `third-party.json`). `mycelium-git`'s `isomorphic-git` from 1.44.8 to 1.45.6, its engine tests run under Bare. `bare-for-pear/isomorphic-git` archived, superseded (its `hyperdrive-fs.js` and `BARE.md` in `p2p-git`; upstream runs under Bare as is).

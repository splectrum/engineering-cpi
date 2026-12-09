# Local

The next run for the local agent; replaced by the next one.

**On hold, do not run** (2026-12-09): the entries below commit to the components' repositories outside a task; how they are to be written is being decided.

- `pear-full-square/p2p-git`: a known issue added to its `package.json`'s `pending` (`haiccing/base-docs-package`, "package.json"; it has none yet), committed on its `main` and pushed:
  - "Still the upstream project around the engine: its website (`website/`), CI (`.github/`, `azure-pipelines.yml`), release and dependency tooling (`semantic-release`, `renovate.json`, `package-scripts.cjs`, the `package-lock.json` files), its build and test set-up for Node and browsers (webpack, rollup, jest, `tsconfig`): not this module's, to be removed."
  - With jq, nothing else changed: `jq --indent 2 '.pending = ["<the text>"]' package.json`; the diff checked (one key added) before the commit.
- `haiccing/base-docs-package`: a change to make added to its `package.json`'s `pending` (`[]` now), committed on its `main` and pushed (decided in identical-copies' step 4, 2026-12-09):
  - "\"Modules\": a module of ours in a unit's `modules/` is its repository as is: its code, its pages, its `LICENSE`, its `package.json` with its state (`status`, `pending`); left out only what is not the repository's (its git store, an installed `node_modules/`, what a run leaves)."
- `haiccing/base-docs-hdlc`: the changes to make added to its `package.json`'s `pending` (`[]` now), committed on its `main` and pushed (decided in identical-copies' step 4, 2026-12-09):
  - "A task works on one package. A module the task changes that the package does not carry is copied in by itself, its repository as is, and its change pushed with the package's."
  - "A task regenerates its own package only. Another package's copies come to their modules when a task is next done on it, by its module update; the ripple notes the packages carrying a changed module, nothing more."
  - "Before a task's implementation, the package's moved-on modules are updated and the package tested as it is (the module update, the baseline test); what fails there is a task of its own, done first."
  - "An issue found in a module during another task goes into the module's `pending`, a known issue, dealt with when a task is next done on a package carrying it."
- For each of the three repositories above (`p2p-git` included): with jq, nothing else changed (`jq --indent 2 '.pending = [...]' package.json`), the diff checked (`pending` only) before the commit.
- Last run done, 2026-12-08: `sources/` set up; `sources.json` unchanged; `task/tools-into-packages` deleted at `dc63b96`.

## Notes

- At the next push (step 12 of a task), `push.js --dry-run` first: the same line as before `scripts/lib/signoff.js`; at the next `integrate.js` and `publish.js`, `--dry-run` first, each time.

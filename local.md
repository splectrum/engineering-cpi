# Local

The next run for the local agent; replaced by the next one.

- `pear-full-square/p2p-git`: a known issue added to its `package.json`'s `pending` (`haiccing/base-docs-package`, "package.json"; it has none yet), committed on its `main` and pushed:
  - "Still the upstream project around the engine: its website (`website/`), CI (`.github/`, `azure-pipelines.yml`), release and dependency tooling (`semantic-release`, `renovate.json`, `package-scripts.cjs`, the `package-lock.json` files), its build and test set-up for Node and browsers (webpack, rollup, jest, `tsconfig`): not this module's, to be removed."
  - With jq, nothing else changed: `jq --indent 2 '.pending = ["<the text>"]' package.json`; the diff checked (one key added) before the commit.
- Last run done, 2026-12-08: `sources/` set up; `sources.json` unchanged; `task/tools-into-packages` deleted at `dc63b96`.

## Notes

- At the next push (step 12 of a task), `push.js --dry-run` first: the same line as before `scripts/lib/signoff.js`; at the next `integrate.js` and `publish.js`, `--dry-run` first, each time.

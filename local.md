# Local

The next run for the local agent; replaced by the next one.

- None. Last run done, 2026-12-08:
  - `npm install --ignore-scripts` in `scripts/`; `sh scripts/sources.sh`: `sources/` filled, 128 repositories (127 cloned), 5 active, the root 66 workspaces, 185 third-party, the release 33 packages, Bare v1.36.0.
  - `sources-list.js`: `{"repositories":128,"added":[],"removed":[],"commit":null}`; `sources.json` unchanged, `sources.sh` not run again.
  - `close.js tools-into-packages`: `task/tools-into-packages` deleted at `dc63b96`.

## Notes

- At the next push (step 12 of a task), `push.js --dry-run` first: the same line as before `scripts/lib/signoff.js`; at the next `integrate.js` and `publish.js`, `--dry-run` first, each time.

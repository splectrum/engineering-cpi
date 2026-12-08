# Local

The next run for the local agent; replaced by the next one.

- In CPI's main checkout, once: `npm install --ignore-scripts` in `scripts/`; then `sh scripts/sources.sh` (local's own `sources/`: `haicc`, its Bare and the release; `code/`).
- `sources/haicc/bare/bin/bare scripts/sources-list.js`: `sources.json` from `gh`; its line kept here (`added`, `removed`), the file committed and pushed by it if it changed; then `sh scripts/sources.sh` again if it did.
- At the next push (step 12 of a task), `push.js --dry-run` first: the same line as before `scripts/lib/signoff.js`; at the next `integrate.js` and `publish.js`, `--dry-run` first, each time.
- Close `tools-into-packages`: `sources/haicc/bare/bin/bare scripts/close.js tools-into-packages` (its `wip/` line gone; `task/tools-into-packages` deleted).

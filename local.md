# Local

The next run for the local agent, and the last run's report; each replaced by the next one. A task's run (steps 12-16, `model-task/steps.md`): its report each step's outcome in words, not only hashes; then the next: step 17, the digest, cloud, ticked here when done. A failure: reported here, the layer and the `wip/` line kept.

- None.
- Last run done, 2026-12-08: `sources/` set up; `sources.json` unchanged; `task/tools-into-packages` deleted at `dc63b96`.

## Notes

- At the next push (step 12 of a task), `push.js --dry-run` first: the same line as before `scripts/lib/signoff.js`; at the next `integrate.js` and `publish.js`, `--dry-run` first, each time.

# scripts/test/

The scripts' own tests, plain Bare, each run directly from `scripts/`
(`bare test/<name>.test.js`), exit 0 passed.

- `steps.test.js`: `lib/steps.js`: a fixture list parsed, fixture logs walked with it (the position and the next step; a `9.n`, 5 and 11 ending on their sign-off; a failure; a plan reset's lines, at 11 after it failed open; a rerun's line), 18 logged, a failure followed by another step and a log out of order refused; every event kind against the log's shape, a bad one refused; the log appended to only.
- `template.test.js`: the template's step list (`model-task/steps.md`), read by `lib/steps.js`'s parser: every line in its format, the steps 0-18, the defaults.

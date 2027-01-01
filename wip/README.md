# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `prerelease-test-builder-layout`: `scripts/test/prerelease.test.js` failing on the builder `builder-layout` released: it drives the builder through `package-assemble.js`'s `assemble`, now the `package` protocol's `package/assemble` (`external/assemble/`); its causes, found by the refresher: the test's stand-in package `base-a` has no base folders, so the builder refuses it ("no dispatcher/main.js: its base folders not taken"), and the test calls `assemble`, async now, without `await` (`prerelease.test.js:139`), so the refusal is hidden and the test fails later, on `modules/third-party.json` missing; CPI's test, and `lib/prerelease.js` where it relies on the same, brought to the builder's protocol (found by the CPI script tests run at grooming, the collaborator); after `builder-logging` (grooming, the collaborator): `lib/prerelease.js`'s `preRelease` requesting `package/test` of the task's builder, its workspace `main.js` when the builder is a package of the task, the released builder bundle otherwise, in place of the module's `package-test.js` (grooming, the collaborator).

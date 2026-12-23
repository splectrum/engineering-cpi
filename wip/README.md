# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

- **After `builder-tests`' close**: `pear-full-square/base-package-builder-test`, the module the task creates, listed in `sources.json` (`cpi/plan/sources-list`), so later tasks have its clone.

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `builder-tests`: the builder's missing tests (`haiccing/base-package-builder` only): a judged test runner first, a test an agent runs (`claude -p`, headless, a rule's narrow request and its good and bad examples as data, a verdict per page or file in the tests' unit, test and failure shape, skipped where `claude` is not there, in no `build` run), then a number of judged and mechanical tests on the builder's layout, chosen at plan; a rule leaving the reviewers' profiles only once its test is stable, the same verdict across runs on its examples; the module's `package-test.js` kept, CPI calling it until the next round (`prerelease-test-builder-layout`) (grooming, the collaborator); pulls in: `judged-tests`, `guard-code-rule`, `known-issues-report`, `complete-pages`, `bare-safe-code`
  - `judged-tests`: aim, stage 1 (the builder only), route step 5 of `test-modes`: the judgment rules (single concern, happy path, what and why, simple and terse) as tests an agent runs, in the builder's generic tests, a pilot with one rule first; each rule a narrow request, its good and bad examples its documentation, an override as a known issue; detailed at the grooming before it (grooming, the collaborator)
  - `guard-code-rule`: `guard-rule`'s code rule in `pkgm-base-check`'s `rules`: a check of state another action owns says why in a remark, `// guard: <why>`, as `catch` and `console` do (`base-docs-hdlc`, "Validated at the boundary, not inside", "Happy path, exceptions apart"); its trigger open (a guard has no syntactic trigger, unlike `catch` and `console`); its principals `base-package-builder` and `base-docs-package`, 36 carriers; out of `cpi-plan`, which leaves the guards out of its handlers (`cpi-plan`, plan, the collaborator); brought up by `cpi-package-docs`: its principals per the rules in the builder's documentation.
  - `known-issues-report`: part of a package's testing a report of the known issues within it, the builder's generic tests (`cpi-package-docs`).
  - `complete-pages`: a package's pages complete against its code, checked mechanically: every export, action, file and test of the code on a page ("Complete"), and every name a page gives existing ("True to the code", its first half; whether it does what the page says a judged test's); in the builder's generic tests (grooming, the collaborator)
  - `bare-safe-code`: a `code` check refusing what throws on Bare in a package's code, `delete process.env.<name>` first (`test-env-restore`: bare-env's deleteProperty a TypeError in strict code); in the builder's generic tests (grooming, the collaborator)

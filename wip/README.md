# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

- **`base-docs-package` archived**: archived or deleted by a person, once `builder-rollout` is released: its specification moved into `haiccing/base-package-builder` (`builder-rollout`, `docs-package-into-builder`).

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `builder-rollout`: the processes between a package and its base, any package a base (the builder, the base of all, or a higher functional package such as a component): upstream, a package's changes to its base's layer taken out by a diff and PRed to the base's repository (the changes `cpi-package-docs` made to the builder's layer in `base-engineering-cpi` the first), and a carried module's change PRed to the module's own repository; downstream, a package brought up to its base's latest alongside its module updates; the functionality and its documentation, the PR and the update route, in the builder, how a task sets them up dynamically in CPI (its part kept thin: `task-list-manager-refactor`); the documentation cleaned with it: what `base-docs-hdlc` (and CPI's pages) hold on PRs, bases and updates that belongs in the builder moved there and removed from them; the other packages not in the task, each taking the update process at its next task (grooming, the collaborator); pulls in: `generic-layer-diff-action`, `hdlc-pr-rule`, `docs-package-into-builder`
  - `generic-layer-diff-action`: the disjointness diff (`base-package-builder`'s `lib/generic.js`, `disjoint`) a `bundle/` action beside `bundle/diff`, with the internal protocols (`cpi-next`, 9.2).
  - `hdlc-pr-rule`: `base-docs-hdlc`'s "Validation" and "The flow" brought to the PR rule: a change to a carried module a PR to the module's own repository, code allowed in every module a package carries (`cpi-package-docs`, closing-review).
  - `docs-package-into-builder`: `base-docs-package` merged into `base-package-builder`, its pages and how-tos moved, the package gone; its `pending`'s two-principals entry closed with it (`cpi-next`).

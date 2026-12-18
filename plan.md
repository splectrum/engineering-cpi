# Plan

The task's plan; its items lines of the step list (`steps.md`), nothing
ticked.

## Task

Taken up (the planning list's, `cpi/plan/take`): the task's backlog line
and each line it pulls in, as moved to `wip/`, unchanged.

Restated (plan): the task as the plan settles it, when it changed;
`wip/`'s lines never restated.

Restated (plan, 2026-12-18): the processes between a package and its base, and its modules, in the builder: a package's base and folders (owned, shared) declared in its `package.json`; a base push (straight for owned folders, specified for the agreed merges of shared ones, a pull merge raised otherwise), cascading to the base that owns the folder, and its mirror, the base update; the module push and the module update moved from CPI's scripts into the builder, alongside; the task invoking them in the package, CPI keeping its bookkeeping; worked in `haiccing/base-engineering-cpi`, the builder package given its settings and the first push applied to it through the new functionality; the documentation outside the builder and CPI cleaned of what belongs in the builder.

## Found

The facts the plan rests on (plan), only facts: what exists, what each
line touches, the boundaries, the constraints and conflicts, how the
task runs; its detail in `research/`. Each open question answered into
"Settled" at plan or plan-review, or kept in `research/` only.

- **The builder's diffs**: its three bundle actions (`diff`, `compare`, `validate`) work on builds and bundles; the layer diff, `disjoint` in `lib/generic.js`, is a library function called only by its own test.
- **The base hard-coded**: the generic layer's paths, modules and tests are constants for the builder only; no package records its base (33 still carry the old `template` pin).
- **The updates**: `cpi/task/update` brings modules only, `cpi/task/update-base` a repository's base commit; nothing updates a package's generic layer from its base.
- **The PR rules**: `base-docs-hdlc`'s README names no PRs; CPI's pages name them in `layers.md` and four profiles; the builder's page names the diff, no PR or update route.
- **The first PR by hand**: `cpi-package-docs` item 16, the implementer writing the package's generic layer over the builder's set up `--also` (39 changed, 38 added, 19 removed), checked by `disjoint`, pushed at push; one direction, no step or action.
- **Detail**: `research/facts.md`.

## Settled

What the design decided (plan, plan-review), each with who and when; decisions, not
suggestions.

- **Two directions, any package a base**: upstream, a package's changes to its base's layer taken out by a diff and PRed to the base's repository; downstream, a package brought up to its base's latest alongside its module updates; a base the builder or a higher functional package, such as a component (the collaborator, grooming, 2026-12-18).
- **The first PR**: the changes `cpi-package-docs` made to the builder's layer inside `base-engineering-cpi`, PRed to `haiccing/base-package-builder` (the collaborator, grooming, 2026-12-18).
- **Module PRs with it**: a carried module's change PRed to the module's own repository, `hdlc-pr-rule` pulled in (the collaborator, grooming, 2026-12-18).
- **The builder does, CPI sets up**: the functionality and its documentation, the PR and the update route, in the builder; how a task sets them up dynamically in CPI (the collaborator, grooming, 2026-12-18; agreed by the task leader).
- **Its direct base stated**: a package states its base package, the direct base only (the collaborator, plan, 2026-12-18).
- **Ownership by folder**: a base package fully owns a structure from a folder downwards, everything beneath it (the collaborator, plan, 2026-12-18).
- **Owned folders in shared structure**: owned folders can be embedded in shared structure, such as `test/` (the collaborator, plan, 2026-12-18).
- **Ownership declared**: each package declares its ownership (the collaborator, plan, 2026-12-18).
- **The overlay hides**: a folder declared owned by a package higher up, such as the top-level package, hides any folder owned by a base package that it overlays (the collaborator, plan, 2026-12-18).
- **Modules apart**: the ownership rules don't apply to modules (the collaborator, plan, 2026-12-18).
- **Files go with their folder**: ownership is declared at the folder level, a folder's files going with it (the collaborator, plan, 2026-12-18).
- **Shared folders merged**: a shared folder belongs to more than one package, not necessarily all; its files are merged, such as `test/README.md` holding each level's own information (the collaborator, plan, 2026-12-18).
- **PRs top down, a conflict reversed**: PRs are pushed from the top down; on a conflict the direction is reversed, the base merging from the derived package (the collaborator, plan, 2026-12-18).
- **`handlers/` and `protocols/` shared**: the builder puts some information in them and an empty mapping (the collaborator, plan, 2026-12-18).
- **Shared merges settled in the task's plan**: owned folders are simple; a shared folder's merges are specified in the plan of the task doing them, or a conflict raised, the direction reversed as a merge task from derived to base; in doubt, merged from derived to base (the collaborator, plan, 2026-12-18).
- **Owned and shared formalised in the task**: the details of owned and shared settled as part of the work, the builder's structure analysed and formalised (the collaborator, plan, 2026-12-18).
- **Three modes**: a straight push for owned folders, a specified push for the agreed merges of shared folders, a pull merge otherwise (the collaborator, plan, 2026-12-18).
- **Declared in `package.json`**: the base and the folders declared in the package's `package.json`, the form the task leader's (the collaborator, plan, 2026-12-18).
- **Modules alongside**: the modules' clean push alongside, independent of the base's (the collaborator, plan, 2026-12-18).
- **A moved base out of scope**: a base moved since the package last took it is a problem of sequencing, out of scope for this task (the collaborator, plan, 2026-12-18).
- **The push cascades**: a push goes to the base that owns the folder, cascading down the chain; in doubt, a merge conflict raised and the merge done in the reverse direction (the collaborator, plan, 2026-12-18).
- **Every path owned or shared**: every path of a package is owned or shared (the collaborator, plan, 2026-12-18).
- **A hidden folder's drift the package's**: a base folder hidden by an overlay drifting is the package's to resolve (the collaborator, plan, 2026-12-18).
- **All at once, else out of order**: the modules and the base pushed all at once; a push not completed flags the package out of order until it is, blocking new updates, not release (the collaborator, plan, 2026-12-18; "blocking new updates, not release" the task leader's reading).
- **Package tests self-contained**: each package's tests are self-contained (the collaborator, plan, 2026-12-18).
- **Worked in `base-engineering-cpi`**: the task works in `haiccing/base-engineering-cpi`: the functionality implemented there, the package settings (base, folders) added to the builder package, and the push from `base-engineering-cpi` to the builder applied through it (the collaborator, plan, 2026-12-18).
- **Module push into the builder**: the module push's existing functionality (`scripts/push.js`, `cpi/task/push`) transferred to the builder; the task invokes the in-package functionality (the collaborator, plan, 2026-12-18).
- **Module update into the builder**: the module update from external (`scripts/update.js`, `cpi/task/update`) transferred the same way (the collaborator's proposal, agreed by the task leader, plan, 2026-12-18).
- **The boundary**: the package operation in the builder: its actions take a package folder and the repositories' folders and answer what they found and what they wrote; the task's bookkeeping in CPI: the bases in `workspace/bases.json`, local's copies, `signoff.package`, the additional repositories, a rerun; CPI passes the folders in and records from the answer; it gives clear-cut dry-run conditions (the task leader's proposal, agreed by the collaborator, plan, 2026-12-18).
- **The documentation items collaborative**: the documentation items (1-4) are `C` steps, written by the task leader with the collaborator, then reviewed (the collaborator, plan, 2026-12-18).
- **Setup**: the package `haiccing/base-engineering-cpi`; `haiccing/base-package-builder` set up `--also` (items 7, 8); `haiccing/base-docs-hdlc` and the other documentation repositories the research names set up `--also` for item 4, by a route if after setup (the task leader's proposal, plan, 2026-12-18).
- **CPI's part thin**: step lines calling the builder's actions, no rules coded into the task list manager (`task-list-manager-refactor`) (the task leader's proposal, grooming, 2026-12-18; not yet decided).
- **Documentation cleaned**: what `base-docs-hdlc` and CPI's pages hold on PRs, bases and updates that belongs in the builder moved there and removed from them (the collaborator, take-up, 2026-12-18).
- **The cleanup scanned by the researcher, after the documentation**: the existing documentation outside the builder and CPI scanned by the researcher for what needs removing, at its own line after the task's documentation, when it has the most complete information to judge; its profile unchanged; the facts at plan gathered by the task leader (the collaborator, plan, 2026-12-18).
- **The log appends**: `cpi/task/log` refusing an entry without `--step` in a task layer is a wrong implementation; the log appends without judging; a backlog line, into the task's copy of CPI at setup (landing with it), under `task-list-manager-refactor`; not fixed in this task (the collaborator, plan, 2026-12-18; where it goes, the task leader's proposal).
- **Other packages out**: the mrepo packages and `pkgm-base-check` not in the task, each taking the update process at its next task (the collaborator, grooming, 2026-12-18).

## Items

Numbered, each `<n>. **<label>**: what it changes, by file; its tests.`,
its title a label, `[a-z0-9][a-z0-9-]*`, the label of its line in the
step list, `- 9.<n>. [...] <label>: ...`; this section read by
`cpi/task/route` for `item <n>`, the items alone in it.

A plan reset adds its item at the end, the next number, and its line
to the list, a route (`engineering-cpi`'s `docs/execution/steps.md`,
"Plan resets").

1. **builder-structure**: the builder's structure analysed and formalised in its pages (the builder module's `README.md`, "Builder and package"; the builder package's `README.md`): a package's `base` and `folders` (owned, shared) in `package.json`, every path owned or shared, the overlay hiding, modules apart and their PR rule (`hdlc-pr-rule`), the three modes, the cascade, the out-of-order flag; documentation.
2. **builder-actions**: the builder's action pages (`protocols/`, the handlers' pages): the base diff (`generic-layer-diff-action`, by declared folders), the base push, the base update, the module push and the module update, each its input (a package folder, the repositories' folders), its output (what was found, what was written) and its dry run; documentation.
3. **cpi-pages**: CPI's side brought to them: `cpi/task/push` and `cpi/task/update` pages narrowed to the bookkeeping, invoking the builder's actions; `docs/execution/steps.md` and `layers.md`, and the profiles naming PRs; documentation.
4. **docs-cleanup**: the researcher's findings applied: what the documentation outside the builder and CPI holds on PRs, bases and updates that belongs in the builder removed there (`base-docs-hdlc` and the others it names); documentation, after the research line.
5. **builder-code**: the builder module's code to items 1 and 2: `lib/generic.js` generalised to the declared folders down the base chain, the five actions, their tests (`test/<unit>/`).
6. **cpi-code**: `base-engineering-cpi-task`'s push and update (and `scripts/push.js`, `scripts/update.js`) reduced to the bookkeeping, invoking the builder's actions; their tests.
7. **builder-settings**: `base` and `folders` declared in `haiccing/base-package-builder`'s `package.json` (set up `--also`) and in `haiccing/base-engineering-cpi`'s.
8. **builder-push**: the first base push, `base-engineering-cpi`'s changes to the builder's folders pushed to `haiccing/base-package-builder` through the new functionality, its dry run first.


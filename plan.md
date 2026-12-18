# Plan

The task's plan; its items lines of the step list (`steps.md`), nothing
ticked.

## Task

Taken up (the planning list's, `cpi/plan/take`): the task's backlog line
and each line it pulls in, as moved to `wip/`, unchanged.

Restated (plan): the task as the plan settles it, when it changed;
`wip/`'s lines never restated.

Restated (plan, plan-review, 2026-12-18): the processes between a package and its base, and its modules, as `bundle/` actions in the builder: a package's base and folders (owned, shared) declared in its `package.json`; a base push from a bundle (straight for owned folders, specified for a shared folder's agreed merges, otherwise a conflict and a merge), cascading to the base that owns the folder, after release from the release built in the task; the module push beside it, moved from CPI's scripts into the builder; their mirrors, the base and module update, from the base's released bundle; CPI's part step lines invoking them and its bookkeeping; worked in `haiccing/base-engineering-cpi`, the builder package given its settings and the first push applied to it; the documentation outside the builder cleaned of what belongs in the builder.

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
suggestions. "C" the collaborator, "TL" the task leader; all 2026-12-18.

### Scope

- **Two directions**: upstream, a package's changes to its base sent by push request to the base's repository; downstream, a package brought up to its base (C, grooming).
- **Any package a base**: a base is the builder or a higher functional package, such as a component (C, grooming).
- **The first push**: the changes `cpi-package-docs` made to the builder's folders inside `base-engineering-cpi`, pushed to `haiccing/base-package-builder` (C, grooming).
- **Worked in `base-engineering-cpi`**: the functionality is implemented in `haiccing/base-engineering-cpi` (C, plan).
- **The builder's settings**: the builder package is given its `package.json` declarations in its own copy (C, plan).
- **The first push applied**: the push from `base-engineering-cpi` to the builder runs through the new functionality (C, plan).
- **Other packages out**: the mrepo packages and `pkgm-base-check` take the update process at their next task (C, grooming).
- **Documentation cleaned**: what the documentation outside the builder holds on PRs, bases and updates that belongs in the builder is moved there and removed (C, take-up).
- **A moved base out of scope**: a base moved since the package last took it is a sequencing problem, out of scope (C, plan).

### Where things live

- **The builder does**: the functionality and its documentation, the push and the update, are the builder's (C, grooming; TL agreed).
- **CPI sets up**: how a task invokes them is CPI's (C, grooming; TL agreed).
- **CPI's part thin**: CPI's part is step lines calling the builder's actions, with no rules coded into the task list manager (TL's proposal; C decided, plan-review).
- **Module push into the builder**: the module push (`scripts/push.js`, `cpi/task/push`) moves into the builder, the task invoking it (C, plan).
- **Module update into the builder**: the module update (`scripts/update.js`, `cpi/task/update`) moves the same way (C's proposal, TL agreed, plan).
- **The builder's side of the boundary**: its actions take a bundle and the repositories' folders and answer what they found and what they wrote (TL's proposal, C agreed, plan).
- **CPI's side of the boundary**: CPI passes the folders in and keeps the bookkeeping: `workspace/bases.json`, local's copies, `signoff.package`, the additional repositories, a rerun (TL's proposal, C agreed, plan).
- **Clear-cut dry runs**: the boundary gives each action a clear-cut dry run (C, plan).
- **Bundle actions**: the diff, the pushes and the updates are `bundle/` actions, their names settled at item 2 (C, plan-review).

### Bundles

- **Pushed from the bundle**: a push goes from a bundle to a package, what was tested, signed off and released (C, plan-review).
- **After release**: the base push and the module push run after release (C, plan-review).
- **An in-situ release build**: the bundle pushed is the release built in the task, not one downloaded from GitHub (C, plan-review).
- **Updates from bundles**: a package takes its base's folders and its modules from the base's released bundle (C, plan-review).

### Ownership

- **Its direct base stated**: a package states its direct base package only (C, plan).
- **Declared in `package.json`**: a package declares its base and its folders in its `package.json`, the form TL's (C, plan).
- **Ownership by folder**: a package fully owns a folder and everything beneath it (C, plan).
- **Files go with their folder**: ownership is declared per folder, its files going with it (C, plan).
- **Every path owned or shared**: every path of a package is owned or shared (C, plan).
- **Shared folders**: a shared folder belongs to more than one package, not necessarily all (C, plan).
- **Owned folders in shared structure**: an owned folder can sit inside a shared one, such as `test/` (C, plan).
- **Shared files merged**: a shared folder's files are merged, such as `test/README.md` holding each level's own information (C, plan).
- **`handlers/` and `protocols/` shared**: the builder puts some information in them and an empty mapping (C, plan).
- **The overlay hides**: a folder a higher package owns hides the base's owned folder it overlays (C, plan).
- **A hidden folder's drift the package's**: a hidden base folder drifting is the package's to resolve (C, plan).
- **Modules apart**: the ownership rules don't apply to modules (C, plan).
- **Formalised in the task**: owned and shared are detailed by analysing the builder's structure, at item 1 (C, plan).

### The push

- **A push request**: our PR is a push request: the change written into local's copy of the target repository, committed and pushed to its `main` by CPI, as today (C, plan-review).
- **A merge**: the reverse direction, derived to base on a conflict, is called a merge (C, plan-review).
- **`hdlc` keeps the practice**: `base-docs-hdlc` keeps the practice and loses what is implementation or the builder's concern; `hdlc-pr-rule`'s "brought to the PR rule" met so (C, plan-review).
- **Where `hdlc` loses it, to start**: "Validation": "Code and info" (a carried module's info, what a build generates), "Development, in a task's packages" (the principal modules, the exceptions), "Several packages", "Not built"; "Products", "A repository each" (written over its `main`); "Localised, then the ripples", "In code" (the principal package, the other packages' copies) (TL's proposal, C agreed, plan-review).
- **Three modes**: a straight push for owned folders, a specified push for a shared folder's merges agreed in the task's plan, otherwise a conflict raised and a merge from derived to base as a task of its own (C, plan).
- **The push cascades**: a push goes to the base that owns the folder, down the chain (C, plan).
- **Top down**: pushes run from the top package down (C, plan).
- **Modules alongside**: the module push is a mechanism of its own, beside the base push (C, plan).
- **One completion**: the module push and the base push complete together; until both have, the package is flagged out of order (C, plan).
- **Out of order blocks updates**: an out-of-order package takes no new updates, its release not blocked (C, plan; TL's reading).
- **Module push requests**: a carried module's change goes by push request to the module's own repository, with code allowed in every module a package carries (`hdlc-pr-rule`) (C, grooming).
- **Package tests self-contained**: each package's tests are self-contained (C, plan).

### The task's running

- **Documentation items collaborative**: items 1-4 are `C` steps, written by TL with C, then reviewed (C, plan).
- **The cleanup after the documentation**: the researcher scans the documentation outside the builder and CPI at its own line, after the documentation, its profile unchanged (C, plan).
- **The facts by TL**: the facts at plan were gathered by TL (C, plan).
- **The plan reviewer's profile**: `agents/plan-reviewer.md` signed off as it is before plan-review (C, plan-review).
- **Setup**: `haiccing/base-engineering-cpi`, with `haiccing/base-package-builder` set up `--also` (TL's proposal, plan).
- **Documentation repositories later**: the documentation repositories item 4 needs are set up after the research with `setup.js --also`, which sets up an additional repository at any time (`layers.md`, "Bases") (TL's proposal, plan-review).
- **This task's module push**: this task's own module changes are pushed by today's `push.js` at step 12, the new functionality not yet released (TL's proposal, plan-review).

### Found outside the task

- **The log appends**: `cpi/task/log` refusing an entry, such as one without `--step`, is a wrong implementation, the log appending without judging (C, plan).
- **Into the backlog**: it goes as a backlog line into the task's copy of CPI at setup, under `task-list-manager-refactor`, with today's other refusals (a checkpoint's `with`, a commit before a `done`), not fixed here (TL's proposal, plan).
- **The template's gap**: the template has no place for a documentation item after research, nor a number for an item after release; the same backlog line (TL's proposal, plan-review).
- **A profile's sign-off unlogged**: the log has no entry for a profile's sign-off; the same backlog line (TL's proposal, plan-review).

## Items

Numbered, each `<n>. **<label>**: what it changes, by file; its tests.`,
its title a label, `[a-z0-9][a-z0-9-]*`, the label of its line in the
step list, `- 9.<n>. [...] <label>: ...`; this section read by
`cpi/task/route` for `item <n>`, the items alone in it.

A plan reset adds its item at the end, the next number, and its line
to the list, a route (`engineering-cpi`'s `docs/execution/steps.md`,
"Plan resets").

1. **builder-structure**: the builder's structure analysed and ownership formalised in its pages (the builder module's `README.md`, "Builder and package"; the builder package's `README.md`): `base` and `folders` (owned, shared) in `package.json`, every path owned or shared, the overlay, the three modes, the cascade, one completion and the out-of-order flag; the terms push request and merge; the module push request rule, code allowed in every module a package carries (`hdlc-pr-rule`); documentation, its tests none.
2. **builder-actions**: the builder's `bundle/` action pages (`protocols/`, the handlers' pages): the base diff (`generic-layer-diff-action`, by declared folders), the base push, the base update, the module push and the module update, their names settled here; each its input (a bundle, the repositories' folders), its output (what was found, what was written), its dry run, its boundary checks (the out-of-order flag among them) and its exception paths (a conflict raised, the merge); documentation, its tests none.
3. **cpi-pages**: CPI's side brought to them: `cpi/task/push` and `cpi/task/update` pages narrowed to the bookkeeping, invoking the builder's actions; the template's step lines, `model-task/steps.md` (the base and module push after release, the updates), and `docs/execution/steps.md` and `layers.md`; the profiles naming PRs; CPI's pages through `main-update/builder-rollout`; documentation, its tests none.
4. **docs-cleanup**: the researcher's findings applied: what the documentation outside the builder and CPI holds on PRs, bases and updates that belongs in the builder removed there, by the criterion that `base-docs-hdlc` keeps the practice and loses what is implementation or the builder's concern, the six places in Settled ("Where `hdlc` loses it, to start") first, the research completing them (`hdlc-pr-rule`); documentation, after the research line, its tests none.
5. **builder-code**: the builder module's code to items 1 and 2: `lib/generic.js` generalised to the declared folders down the base chain, the five `bundle/` actions; its tests, `test/<unit>/` for each; the module's change to its own repository by step 12's push, the other packages taking it at their next task.
6. **cpi-code**: `base-engineering-cpi-task`'s push and update (and `scripts/push.js`, `scripts/update.js`) reduced to the bookkeeping, invoking the builder's actions; their tests.
7. **builder-settings**: `base` and `folders` declared in `haiccing/base-package-builder`'s `package.json`, in its copy set up `--also` (its own declaration), and in `haiccing/base-engineering-cpi`'s; its test: the base diff's dry run reading both, every path owned or shared.
8. **builder-push**: the first base push, after release, from `base-engineering-cpi`'s release built in the task to `haiccing/base-package-builder`, a push request: written into local's copy of the builder package, committed and pushed to its `main` by CPI, its dry run first; its test: the base diff after it showing nothing left.


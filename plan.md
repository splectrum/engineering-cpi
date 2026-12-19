# Plan

The task's plan; its items lines of the step list (`steps.md`), nothing
ticked.

## Task

Taken up (the planning list's, `cpi/plan/take`): the task's backlog line
and each line it pulls in, as moved to `wip/`, unchanged.

Restated (plan): the task as the plan settles it, when it changed;
`wip/`'s lines never restated.

Restated (plan, plan-review, 2026-12-18): the processes between a package and its base, and its modules, as `bundle/` actions in the builder: a package's base and the folders it owns declared in its `package.json`; a base push from a bundle of everything but the owned folders, a hidden base folder's merge in doubt a conflict with a merge task, repeated recursively down the base chain, after release from the release built in the task; the module push beside it, moved from CPI's scripts into the builder; their mirrors, the base and module update, from sources, before test (item 2); CPI's part step lines invoking them and its bookkeeping; worked in `haiccing/base-engineering-cpi`, the builder package given its settings and the first push applied to it; the documentation outside the builder cleaned of what belongs in the builder.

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
- **The cleanup, `hdlc`** (research): the six places each with an owner in the builder's page or CPI's (`layers.md`, the template), but "principal first" (no owner) and the exceptions (CPI's add the builder package); further places: "Generic and own" against the builder's components, "recorded by name only" against `third-party.json`, the "Built:" pointers to the reports, `known-issues`' apostrophe entry pointing to a "Validation" reading not there.
- **The cleanup, `base-docs-package`** (research): the builder holds its `handlers/`, `test/`, `test-reports/`, the dispatcher and the base folders; it conflicts with them on the mapping's file and fields, `dryRun`, `exec.run`, `bundle/test <unit>`, `## Links`, own tests in sets; no builder owner for `mrepo/` (twelve pages), `example/`, `name/`, the runtime how-tos, "READMEs", "Methods", "Logging and handling", the `package.json` fields; cited by 32 lines of the other documentation packages, CPI's `layers.md`, other pages and code (`pkgm-base-check`'s `TEMPLATE`).
- **The cleanup, the other packages** (research): the seven documentation packages pinned by `template` to `base-docs-package`, no `base`, the old `test/` and `test-reports/` layout, their generic pages one copy; `base-docs-roadmap`'s `package-builder` "planned"; the builder's own `test-reports/README.md` names `/test/code`, the reports `bundle/test <unit>`.
- **Detail, the cleanup**: `research/cleanup.md`, its open questions there.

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
- **CPI's steps**: the template's update step invokes `module-update` and `base-update`, CPI recording the bases; the push step keeps the package and the additional repositories, the modules leaving it; a new push-request step after release, `cpi/task/push-request`, invokes `module-push` and `base-push` on the release built in the task, `--dry-run` first, CPI committing and pushing each copy after checking a module's repository has not moved on since the package took it (TL's proposal, C agreed, item 3).
- **The conflict the task leader's**: a conflict is raised by the task leader, as the creator of the task's plan, a merge task of its own; the push request judges nothing (C, item 3 review).
- **Push-request 14.1**: the template's push-request step numbered 14.1, ripple and digest keeping 15 and 16 (TL, item 3 review).
- **The diff at file level**: `bundle/base-diff` reports at file level for now, a flagged file's content compared by hand; a content-level diff tool later, if file level proves too coarse (TL's proposal, C agreed, item 3 review).
- **The cascade a known process issue**: the cascade to a base package's own base has no CPI step yet, a known issue on `cpi/task/push-request` (TL's proposal, C agreed, docs-review).
- **`cpi/task/update-base` renamed**: `cpi/task/rebase` (`scripts/rebase.js`), apart from the builder's `bundle/base-update`, the pages now, the code at item 6 (TL's proposal, C agreed, docs-review).
- **Test pages with their tests**: a test page is written with its tests in the implementation item and reviewed there against the signed-off action and handler pages, not at the docs-review (TL decided, C left it to TL, docs-review).
- **`base-docs-package` moved whole**: its folders (`howto/`, `mrepo/`, `example/`, `name/`) into the builder package, its README's sections onto the builder package's README; what the builder holds dropped, what contradicts the signed-off pages replaced by them, the rest marked moved, to be restructured later; the package then deprecated (TL's proposal, C agreed, research).
- **The signed-off pages win**: a statement contradicting a signed-off page is replaced by it (TL's proposal, C agreed, research).
- **References to `base-docs-package`**: the page references point to the builder in this task; code comments and `pkgm-base-check`'s `TEMPLATE` at each package's next task; `sources.json` on the planning list (TL's proposal, C agreed, research).
- **The documentation packages later**: their base and their copies of the generic pages taken at each one's next update, not in this task (TL's proposal, C agreed, research).
- **`hdlc` beyond the six**: "Generic and own", third-party "recorded by name only", the "Built:" pointers, the pointers into the builder's test pages, "Only a request changes a repository" taken by the criterion; "a shared module's principal first" goes; the builder package joins the code-allowed exceptions; the apostrophe known issue moves to the builder's page (TL's proposal, C agreed, research).
- **Roadmap and vision left**: their lines left to `roadmap-into-cpi` and `vision-working-setup` (TL's proposal, C agreed, research).
- **`pkgm-base-check`'s principal**: the builder its sole principal, `base-docs-package` deprecated (TL's proposal, C agreed, research).
- **`test-reports/`'s example unit**: `/test/code` brought to `bundle/test <unit>` in item 4, re-signed (TL's proposal, C agreed, research).
- **Builder and CPI only**: the task thinks in the builder package and the CPI package; pushing the change through to the other repositories is out of scope (C, item 4).
- **The builder package owns the documentation**: the builder package is the authority on these structures and owns their documentation; `base-docs-package`'s folders move into it as its own top folders (C, item 4; TL's reading of "the builder package").
- **Other repositories' references out of scope**: references to `base-docs-package` in other packages and modules are a cleanup when the changes roll out further, not this task's (C, item 4).
- **The push leaves what the release doesn't carry**: a push writes the base folders the package's release carries and leaves alone a base folder it does not carry; the base diff does not compare it (TL's proposal, C agreed, item 4 review).
- **CPI to builder only**: CPI pushes to the builder only what it implemented for the builder; folders the builder holds beyond it are sorted out in the builder later, from the builder upward; the task keeps to the CPI-to-builder transition and consistent functionality and documentation (C, item 4 review).
- **`base-docs-package` changes in info only**: as an additional repository, its files and `principal` stay until a person archives it; only its README and its `package.json`'s `description`, `status` and `pending` (its two entries closed by this task) change (TL, item 4 review, by the rule).
- **CPI's part thin**: CPI's part is step lines calling the builder's actions, with no rules coded into the task list manager (TL's proposal; C decided, plan-review).
- **Module push into the builder**: the module push (`scripts/push.js`, `cpi/task/push`) moves into the builder, the task invoking it (C, plan).
- **Module update into the builder**: the module update (`scripts/update.js`, `cpi/task/update`) moves the same way (C's proposal, TL agreed, plan).
- **The builder's side of the boundary**: its actions take a bundle and the repositories' folders and answer what they found and what they wrote (TL's proposal, C agreed, plan).
- **CPI's side of the boundary**: CPI passes the folders in and keeps the bookkeeping: `workspace/bases.json`, local's copies, `signoff.package`, the additional repositories, a rerun (TL's proposal, C agreed, plan).
- **Clear-cut dry runs**: the boundary gives each action a clear-cut dry run (C, plan).
- **Bundle actions**: the diff, the pushes and the updates are `bundle/` actions, their names settled at item 2 (C, plan-review).
- **The actions' names**: `bundle/base-diff`, `bundle/base-push`, `bundle/base-update`, `bundle/module-push`, `bundle/module-update` (TL's proposal, C agreed, item 2).

### Bundles

- **Pushed from the bundle**: a push goes from a bundle to a package, what was tested, signed off and released (C, plan-review).
- **After release**: the base push and the module push run after release (C, plan-review).
- **An in-situ release build**: the bundle pushed is the release built in the task, not one downloaded from GitHub (C, plan-review).
- **Updates from sources**: updates, of a package from its base and of its modules, are always taken from sources: a module from its repository into the package's, a base's folders from the base's repository; an update is pre-test (C, item 2, replacing "updates from bundles" of plan-review).
- **Push and merge from the bundle**: a push and a merge are always taken from the bundle, which holds tested changes (C, item 2).
- **`base-push` straight only**: `bundle/base-push` only does a straightforward push, never a merge or a conflict of its own (C, item 2).
- **A third-party export**: the third-party code, not in any bundle, exported within CPI's task context, its list resolved at its latest, read by the build (C's proposal, item 2); later, a backlog line, with updates from sources this task not needing it (C, item 2).

### Ownership and the push

- **Its direct base stated**: a package states its direct base package only (C, plan).
- **Declared in `package.json`**: a package declares its base and the folders it owns in its `package.json`, the form TL's (C, plan; C, item 1).
- **One rule**: a package declares the folders it owns, and they are excluded from a push to its base; everything else is pushed (C, item 1, replacing the owned and shared patterns and the three modes of plan).
- **The root implicit**: a package owns its root's files implicitly, a special case (C, item 1; TL agreed).
- **Named folders only**: the ownership rule applies to named folders (C, item 1).
- **The builder declares its top folders**: the builder, the base of all, declares all its top folders as owned (C, item 1).
- **Every named folder owned**: every named folder is declared owned, by the package or a base down its chain, or has a named ancestor so declared, ownership passing downward only; a folder with none is invalid (C, item 1, replacing TL's proposal of a top folder taken by the package).
- **Specific changes owned**: a package owns the folder it makes package-specific file changes to (C, item 1).
- **Generated output package-specific**: generated output folders hold package-specific content (C, item 1).
- **A folder with its subfolders**: ownership is at the folder level and takes in its subfolders, unless a derived package claims a subfolder, and the subfolders within it (C, item 1).
- **The push by folder**: a push takes each folder its base owns, with its subfolders, less those claimed below (C, item 1).
- **Builder folder, package subfolder**: `handlers/` is the builder's, holding its documentation, and `handlers/mapping/` the top-level package's, holding the mapping and its information; `test/`, types and the others the same (C, item 1).
- **The layout changed**: the layout change is made in this task, `mapping.json` into `handlers/mapping/`, the generated reports into a folder the package owns; the other packages moved at their next update (C, item 1; TL agreed).
- **`mapping.json` kept**: the mapping file in `handlers/mapping/` stays `mapping.json` (C left it to TL, item 1).
- **A generic runner**: `test/run.js` is a fixed generic runner of the builder's, no longer generated; it is already the same in every package, calling `bundle/test` through the package's `main.js` (C left the choice to TL, item 1).
- **A report folder per set**: `test-reports/<set>/` holds a set's report, each claimed by the package, the builder keeping `test-reports/README.md` (C, item 1).
- **The builder package to its rules**: the builder package itself follows what was decided, in this task: its mapping in `handlers/mapping/mapping.json`, its old per-action records removed; its actions' pages at `protocols/bundle/<action>/`, the information at `<protocol>/<action>` (`cpi-package-docs`); its documentation brought up to date (C, item 1; decided before, missed by TL).
- **Build state in the package, runtime state in the bundle**: the two never overlap, so a package and its modules evolve without affecting releases, a comparison the package against the bundle, no git history needed; written into the builder's page and, replacing "What is discarded is removed", into the five profiles' owned rules (C, item 1).
- **Owned, not claimed**: a folder a package makes package-specific changes to it owns and must declare owned; "claim" is not a term (C, item 1 review).
- **Out of order defined**: out of order is a package that is not fully updated (C, item 1 review).
- **`base-docs-package` deprecated**: `base-docs-package` is deprecated and to be archived or deleted, all its documentation information residing in the builder (C, item 1 review).
- **"This package's protocols"**: the phrase on `protocols/README.md` does not refer to the folder, no clash (C, item 1 review).
- **Generated output overwritten**: an edit to generated output is overwritten at the next build, which comes before test and release (C, item 1 review).
- **Links generated**: every page's `## Links` is generated at build from its subfolders' pages, title and summary, the rest by hand; pushed as it is, the base's build writing it again; "See also" later the same way (TL's proposal, C agreed, item 1 review).
- **`docs-package-into-builder` pulled in**: `base-docs-package`'s pages and how-tos moved into the builder in item 4; the repository archived or deleted by a person at the end (C agreed, item 1 review).
- **The cascade from each release**: `bundle/base-push` writes into the direct base only; the cascade is the same action run again from that base's own release, once it is built (TL's proposal, C agreed, item 2 review).
- **The comparison rule scoped**: "a comparison of what is released is the package against the bundle", the updates comparing with sources (TL's proposal, C agreed, item 2 review).
- **Hiding a base folder**: a folder a package owns may hide a base's folder, where a merge may be in play (C, item 1).
- **In doubt, a conflict**: in doubt, a conflict is raised with a merge task, from derived to base (C, plan; C, item 1).
- **The cascade**: a base that itself has a base repeats the operation on its own base, recursively (C, item 1).
- **A push request**: our PR is a push request: the change written into local's copy of the target repository, committed and pushed to its `main` by CPI, as today (C, plan-review).
- **A merge**: the reverse direction, derived to base, is called a merge (C, plan-review).
- **Modules apart**: the ownership rule doesn't apply to modules (C, plan).
- **Modules alongside**: the module push is a mechanism of its own, beside the base push (C, plan).
- **One completion**: the module push and the base push complete together (C, plan).
- **The flag's process out of scope**: how a package comes to be out of order, and what the flag ties to, is a process issue, out of scope here; the documentation states out of order as a state, a package not fully updated (C, item 1 review).
- **Module push requests**: a carried module's change goes by push request to the module's own repository, with code allowed in every module a package carries (`hdlc-pr-rule`) (C, grooming).
- **`hdlc` keeps the practice**: `base-docs-hdlc` keeps the practice and loses what is implementation or the builder's concern; `hdlc-pr-rule`'s "brought to the PR rule" met so (C, plan-review).
- **Where `hdlc` loses it, to start**: "Validation": "Code and info" (a carried module's info, what a build generates), "Development, in a task's packages" (the principal modules, the exceptions), "Several packages", "Not built"; "Products", "A repository each" (written over its `main`); "Localised, then the ripples", "In code" (the principal package, the other packages' copies) (TL's proposal, C agreed, plan-review).
- **A hidden folder's drift the package's**: a hidden base folder drifting is the package's to resolve (C, plan).
- **Package tests self-contained**: each package's tests are self-contained (C, plan).
- **`test/` well defined**: the classification of `test/` stands (C, item 1).
- **Structural components**: the builder recognises a package's structural components, `handlers/` and `protocols/` among them, later AVRO, types and git layers (C, item 1).
- **Added as implemented**: not all components now, each added as it is implemented, by general rules for how to approach one (C, item 1).
- **The builder owns them**: the builder owns the components' documentation and gets the functionality to create and manage them (C, item 1).

### The task's running

- **Documentation items collaborative**: items 1-4 are `C` steps, written by TL with C, then reviewed (C, plan).
- **The cleanup after the documentation**: the researcher scans the documentation outside the builder and CPI at its own line, after the documentation, its profile unchanged (C, plan).
- **The facts by TL**: the facts at plan were gathered by TL (C, plan).
- **The docs reviewer's profile**: `agents/docs-reviewer.md` signed off with its owned rule rewritten ("Build state in the package, runtime state in the bundle") before item 1's review (C, item 1).
- **The researcher's profile**: `agents/researcher.md` signed off as it is before the research line (C, research).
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

1. **builder-structure**: the builder's structure and its components formalised in its pages (the builder module's `README.md`, "Packages and their bases", "Structural components", "The push and the update"; the builder package's `README.md`): the general rules for a structural component, the components there now (`test/`, `test-reports/`, `handlers/`, `protocols/`); `base` and the owned folders in `package.json`, the one rule, hiding, the conflict and merge task, the cascade, one completion and out of order as a state; push request and merge; the module push request rule, code allowed in every module a package carries (`hdlc-pr-rule`); documentation, its tests none.
2. **builder-actions**: the builder's `bundle/` action pages (`protocols/`, at `protocols/bundle/<action>/` in the builder package, the existing `compare`, `diff`, `validate` among them; the handlers' pages): the base diff (`generic-layer-diff-action`, by the owned folders), the base push, the base update, the module push and the module update, their names settled here; each its input (a bundle, the repositories' folders), its output (what was found, what was written), its dry run, its boundary checks and its exception paths (a conflict raised, the merge); documentation, its tests none.
3. **cpi-pages**: CPI's side brought to them: `cpi/task/push` and `cpi/task/update` pages narrowed to the bookkeeping, invoking the builder's actions; the template's step lines, `model-task/steps.md` (the base and module push after release, the updates), and `docs/execution/steps.md` and `layers.md`; the profiles naming PRs; CPI's pages through `main-update/builder-rollout`; documentation, its tests none.
4. **docs-cleanup**: the research's findings applied (`research/cleanup.md`; Settled, research): `base-docs-hdlc` keeps the practice, losing the six places and the five beyond them, the builder package among the code-allowed exceptions, its apostrophe known issue moved to the builder's page (`hdlc-pr-rule`); `base-docs-package` moved whole into the builder package and deprecated (`docs-package-into-builder`); the page references to `base-docs-package` pointed to the builder; the builder's `test-reports/README.md` example unit; `base-docs-hdlc`'s "documentation follows the implementation" against documentation first; the repositories set up `--also`; documentation, its tests none.
5. **builder-code**: the builder module's code to items 1 and 2: `lib/generic.js` generalised to the declared folders down the base chain, the five `bundle/` actions, the `## Links` generator in the build; its tests, `test/<unit>/` for each, with their pages; the module's change to its own repository by step 12's push, the other packages taking it at their next task.
6. **cpi-code**: `base-engineering-cpi-task`'s push and update, and the new push-request (and `scripts/push.js`, `scripts/update.js`) reduced to the bookkeeping, invoking the builder's actions; `update-base` renamed `rebase` (its action, script, handler and tests); `scripts/lib/info.js` allowing the builder package's code, not its generic layer only; the template test (`scripts/test/template.test.js`, its page) to the push-request line 14.1; their tests and test pages: `base-engineering-cpi-task`'s `test/release/` (push, push-request) and `test/workspace/` (update), `scripts/test/README.md`'s `update.js` part.
7. **builder-settings**: `base` and the owned folders declared in `haiccing/base-package-builder`'s `package.json`, in its copy set up `--also` (its own declaration), its mapping moved into `handlers/mapping/mapping.json` from its per-action records, removed, and in `haiccing/base-engineering-cpi`'s; its test: the base diff's dry run reading both.
8. **builder-push**: the first base push, after release, from `base-engineering-cpi`'s release built in the task to `haiccing/base-package-builder`, a push request: written into local's copy of the builder package, committed and pushed to its `main` by CPI, its dry run first; its test: the base diff after it showing nothing left.


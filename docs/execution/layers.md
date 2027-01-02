# Layers

Where a task's work lives.

## `main`

The permanent state: the backlog (`backlog/`), the templates
(`model-task/`, `model-release/`), the tasks in progress (`wip/`), the record of the work.

**Task-based changes only** (from the task after `step-log`; the rule:
`base-docs-hdlc`, "CPI's interface"), CPI's detail: a task's changes
to CPI are made on `main-update/<label>` alone ("`main-update/<label>`"),
CPI never an additional repository of a task, the task leader's to keep,
no script refusing it. A backlog line found
mid-task goes into that layer, landing with it.

**Every other commit on `main` the planning list's**
(`docs/planning/cycle.md`; the rule: `base-docs-hdlc`, "CPI's
interface", "Its planning, outside that rule"): the backlog's grooming;
a task taken up, its `wip/` block, its line and the lines it pulls in
beneath it; a line pulled in; the block closed (`cpi/plan/`,
`base-engineering-cpi`); `wip/`'s Waiting entries (`wip/README.md`);
`sources.json` (`scripts/sources-list.js`); backlog management's log
pair ("The logs"; who commits it, `docs/planning/cycle.md`, "The log"); and a
release's ("`task/release-<label>`"), its report local's, a failure's
backlog line the task leader's. A task open meanwhile finds
its base moved at push and is brought up to date first, as for any
repository (`rebase.js`, "Bases"); a patch onto a moved `main`
never.

## `task/<label>`

A task's layer: a fresh branch made from `main`'s `model-task/`, its
step log (`steps.jsonl`) empty, and pushed (`open.js`, at open), the
task's work in it, its research in `research/` (plan: `steps.md`, "The
template and the task's copy"), checked out at a fixed path, not a
scratchpad; a fresh container has no checkout of it: restored at the
task's resumption by the task leader, from CPI's checkout, `git
worktree add <path> task/<label>`, the same path;
transient, deleted by the task's last line, close (`close.js`), after
digest's commit, before its `wip/` block is closed on `main`
(`cpi/plan/close`, the planning list's: `docs/planning/cycle.md`). Its
own `CLAUDE.md` says where to look in it.

## `main-update/<label>`

- **CPI's changes in a task**: a task's changes to CPI's own pages, profiles and scripts are made in a layer of their own, `main-update/<label>`.
- **Not live before the end**: a branch from `main`, in a worktree of its own, so nothing goes live before the task is finished.
- **Committed with the task**: committed and pushed by the task leader, by hand, when there is something to review, hand over or keep.
- **Merged at closure**: merged into `main` by hand, before the task's layer is closed, then the branch deleted, its content in `main`.
- **Known issue**: CPI's change lands on `main` by hand, where every other repository's goes by push, until CPI runs on bundles.
- **A task on its own tools**: where the released tools cannot run a task's local steps, local runs them with `main-update/<label>` checked out in its CPI clone, back to `main` after, `CPI_BUILDER`, `CPI_MODULE` and `CPI_LOGGING` naming the layer's builder, CPI and logging module copies by absolute path, where the step needs them; never from a worktree, local's scripts finding its tree of copies from the clone's place; the branch held by a worktree, its commit checked out detached; the lines its runs wrote into `backlog/`'s log pair ("The logs") committed and pushed to the branch before the clone goes back to `main` (`git push origin HEAD:main-update/<label>`), a fetch and a merge of the branch first where the push is refused.
- **An item's tests on its own module**: CPI's script tests of an item changing CPI's scripts run from `scripts/` in the `main-update/<label>` worktree, `CPI_BUILDER`, `CPI_MODULE` and `CPI_LOGGING` the layer's copy of each module the task changes.
- **The worktree's links**: its `sources` and `scripts/node_modules`, links to CPI's own made by hand, kept out of its commits by CPI's checkout's `.git/info/exclude`.

## `task/release-<label>`

A release's layer, apart from any task: what was pushed, tested in full and released.

- **Why apart**: a task ends after its push, and its packages are released after its close, several tasks' in one release where it suits, overnight for one.
- **Its form**: a branch made from `main`'s `model-release/`, its own list and log, run with the step tools as a task's layer is (`open.js --release`); told by how it was opened, not by its name.
- **Asked for**: a "For local:" line on `main` names the label, the packages in their order and, where it matters, when (`steps.md`, "The sides").
- **Run by local**: local opens it, goes down its list where nothing failed, and closes it.
- **Its log as pushed**: the task leader reads it at a failure, and on `main` the report at the end; the layer's last commit comes after the report, before its worktree is removed.
- **On cloud**: to resolve a failure the task leader checks the layer out as a task's is ("`task/<label>`"), its worktree removed once local is sent on.
- **Any failure stops it**: a judged one too, logged, committed and pushed by local, the task leader's to resolve, a "For local:" line sending local on.
- **In three**: integrate tests and reports, sign-off writes the sign-off, release publishes, each a script of its own, none deciding for another.
- **What is built**: each package at the commit its `signoff.package` names, the one its release is tagged at, an info commit after it left for the next.
- **One commit throughout**: that commit is the layer's base in `workspace/bases.json`, and integrate, sign-off and release each take it from there, never from the package's `main` as it is then.
- **`main` moved on meanwhile**: a later `signoff.package` there is a finding, said by each of the three, the release going on at its own commit, the later one left for the next release.
- **Signed off later meanwhile**: where the package's `signoff.integration` is at a commit after the layer's base, another release has passed this one, and sign-off and release stop, as they would write over its sign-off, its report and its place as latest; the task leader's to resolve.
- **The full run**: integrate runs every test and judges every page, whatever package-test ran, and is not ok on any failure.
- **The sign-off**: `signoff.integration` and the full report, written into the package's repository in one commit (`release-signoff.js`), its line reached when integrate did not fail or the task leader has resolved its failure.
- **A package at a time**: each is integrated, signed off and released before the next (`base-docs-hdlc`, "Released on its own").
- **A failure told by its test**: a failure of a test judged by an agent (the `by-agent` handler) is not functional, every other is, a run broken off among them, or a judged test's unit that ended with no result; the task leader reads which from the why of integrate's `answered` entry, in the layer's log.
- **Released as tested**: the build published is the one in `workspace/build/`, integrate's; with none there release stops.
- **Its notes say its state**: release asks for no sign-off and no passed report, and its notes name each judged failure, or that the report is failed or not current.
- **Refused after its report**: a pre-release refused after its report was written is functional.
- **Third-party code**: signed off as a module, by its own tests, so its moving on is no reason to test a package again.
- **Known issue**: a package's repository names its third-party code without versions, so a retried release whose third-party code moved on in `sources/` since is stopped, its content not its report's; left open until it is needed.
- **Not functional**: the task leader logs integrate's `done`, its note the judged failures let through, adds a backlog line asking for the fix, and sends local on to the sign-off; the page is not touched.
- **Functional**: the package is not released: the task leader adds an evaluation of the failure after its line, `resume`, marks the package's sign-off and release lines `N/A`, adds a line at the top of the backlog, a new task, and sends local on; the task it came from is not opened again.
- **Those after it**: the lines of a package whose minimal install includes a failed one are marked `N/A` with them, the others go on.
- **Its report**: local's commit on `main`, its message what was released, `backlog/`'s log pair in it, the backlog's lines the task leader's, added as each failure was resolved.
- **A task open on its package**: the sign-off pushes a sign-off and a report to the package's `main`, so such a task finds its base moved on at push ("Bases").
- **No digest**: what persists of its log is its report.
- **Its end**: the layer is deleted by local, its list's last line, every failure read by the task leader before local was sent on.

## `agent/<run>`

An API agent's run, its brief and its result, transient
(`api-agents.md`).

## The workspace

`workspace/`: the packages the task works on, each copied in as is at
`<org>/<name>` (`setup.js`), code in each and in every module it
carries, a carried module's change going to its own
repository at push ("Modules at push"); the
additional repositories, info only, but the own
third-party repositories, every GitHub entry of CPI's one list
(`scripts/third-party.json`, read by `scripts/lib/info.js`), and the
builder package (`haiccing/base-package-builder`), their code too, at
`also/<org>/<name>` (`setup.js --also`, without `modules/node_modules/`);
a module's copy is its repository as is (`haiccing/base-package-builder`, "Package specification",
"Modules").

- **Changes in `workspace/` only**, never in `sources/`.
- **Known issue**: on cloud a base not there is fetched into the repository's clone in `sources/code/` ("Bases"), so a task writes git's refs and objects under `sources/`.
- **The builder of a pre-release**: a package is pre-released by the builder's `package/test` (`scripts/lib/prerelease.js`), requested of the task's builder when `haiccing/base-package-builder` is a package of the task or the release, and of the released builder's bundle in `sources/release/` otherwise.
- **A builder module elsewhere**: a builder module changed in another package's copy alone is built and tested there, and does not run the pre-release.
- **The task's builder assembled first**: the released builder assembles the task's builder package from that package's own root, so the task's changes to its modules are kept, and only then is the tested package's root made and the builder's `main.js` started; an assembly refused stops the pre-release, its answer said.
- **What runs**: baseline and package-test run what changed since the package's last release, in `sources/release/`: every `script` test, a test of any other kind always, the unit tests of the changed modules and of those that use them, and the changed pages judged, a judged test whole when its record or an example changed; integrate runs everything.
- **Without a release**: a package not yet released is run in full, its report in it.
- **Never read as full**: a changed run's report is written in `workspace/build/`, not in the package, and its answer names what it left out; the package's last full report is left where it is, a changed run broken off or killed too, until a release's sign-off writes the new one.
- **Passed**: a pre-release passed when its answer is ok and its run's report is there, passed, naming the content of the bundle just built.
- **The report read too**: the report tells a judged failure from another, and the builder released before this answered ok on a run not passed.
- **An older builder**: one that does not know a changed run runs everything, its full report read as such.
- **The last report removed**: the run's last report is removed before it, so a report there is this run's.
- **Known issue**: a builder released before `--changed` takes the package's last full report away as it starts, so its run broken off leaves none; the report is put back by git.
- **A report cut off**: one cut off while it is written is no report, the run broken off.
- **A build only from the layer's repositories** (baseline,
  package-test, integrate): the
  workspace the pre-release's root, each carried module the package's
  copy alone; never rebuilt from `sources/`. A module two of the task's
  packages carry: its copies equal, pushed
  with the first package of the task that carries it; unequal ones are
  said by `test.js`, a finding, the run going on, the task leader's to
  make equal before push. Written by `test.js` at baseline
  and package-test and by `integrate.js` at integrate, ignored: the root (every module of
  `sources/code/`'s root copied to `pear-full-square/`, each the package
  carries its copy alone, `package.json`, the third-party code below) and
  `build/`, its output, each a package's, written again for the next.
- **The third-party code planning's** (`scripts/lib/prerelease.js`):
  the root's `node_modules` a link to `sources/code/`'s, as the planning
  list's sources update left it; no npm, nothing fetched in a task.
  Where the layer has its own copy of an own third-party repository
  (`also/<org>/<repo>`): a real folder, `sources/code/`'s copied in,
  its module name links absolute to `sources/code/`'s clones, that copy
  placed packed over the root's (`scripts/lib/third-party.js`,
  `packedCopy`), its dependencies the root's.
- **Tombstones**: a file deleted from a module the package built does not
  carry, an empty file at `tombstones/<org>/<module>/<path>`, committed;
  the pre-release removes it after copying the module's clone. A carried
  module needs none: its copy alone is the root's.
- **An issue found in a module** goes into its `pending`, a known issue
  (`haiccing/base-package-builder`, "Package specification", "package.json"): in a package's copy if a
  package of the task carries it, else an additional repository.
- **The reviews from setup** read a documentation package the task changes
  from the layer's copy (`workspace/also/`), until it reaches its `main`
  at push.
- **A module's own `.gitignore`** applies here too: a file a module
  tracks that its `.gitignore` matches is not committed in the layer,
  and its push would delete it from the module's repository.
- **Known issue**: a module's own `.gitignore` matching a file it tracks is not handled, no carried module having such a file yet.

## Bases

`workspace/bases.json`: each repository's commit its copy was taken
from, committed: the packages and the additional repositories
(`setup.js`), each module a package carries and its base package
(`update.js`; a package made
in the task, or a module created in a package (`package/create-module`), its modules' and its base package's with `--bases`, its new principal's its
`main`, a module another package carries keeping its own; a base
package's base, once recorded, kept by `update.js`). An
additional repository is set up at any time (`setup.js --also`), its
base recorded, or its copy taken at the base recorded already, a base
package's; when, the task leader's.

- **Known issue**: one key in `workspace/bases.json` serves a repository's copy and a base package's base, the two the same when the base package is also an additional repository.

- **A copy's change**: the copy against its repository at its base
  (`scripts/lib/info.js`), the repository read where it is (cloud, its
  clone in `sources/code/`; local, its own copy),
  the base fetched there when missing. The additional repositories'
  changes are info only, the own third-party repositories' and the builder
  package's code allowed ("The workspace"): code elsewhere is said by
  `test.js`, `push.js` and `rebase.js`, a finding, the work going on, and
  the task leader reads it at package-test, before push is handed over.
- **Known issue**: `scripts/lib/info.js`'s `codeOf` counts everything under `modules/` as code, a carried module's own pages, `LICENSE` and `package.json`'s info keys too, which `base-docs-hdlc` ("Validation", "Code and info") counts as info.
- **The push** (push, `push.js`): each repository's change, a changed
  module's and the base package's among them ("Modules at push"), from its base
  to the copy at the signed-off commit, applied in local's own copy;
  each `main` at its base first, or the change there already (a rerun).
- **A base moved on**: a repository's `main` moved from its base,
  `push.js` stops, naming it; `rebase.js` brings the copy up to
  date in the layer: `main`'s diff from the base applied to the copy (a
  conflict, the patch not applying, stops it, nothing written), its
  base in `workspace/bases.json` then its `main`, the info check run
  again. Found at push, a
  failure, the task leader's to resolve (`steps.md`, "A failure"): an
  additional repository's change, info, committed, then push again, its
  `push.js` given that commit (`steps.md`, "Commits"); a package's or a module's, back through package-test and
  closing-review first.
- **A new repository's request**: the task leader gives the person its name, its description, and what its first commit holds.
- **A new repository** (created by a person, no commit yet, or to be,
  in place of the one there now: `setup.js --also --new`): its copy the
  repository as it is, with its commits or empty; its base git's empty
  tree either way, what the new repository holds
  (`4b825dc642cb6eb9a060e54bf8d69288fbee4904`), never fetched; its
  change the whole copy, the same diff, applied and committed its
  first, root commit; at push the repository with no commit taken as at
  its base, local's copy an empty clone (a copy of the one there before
  moved aside first, else it stops: commits not on GitHub), a dry run
  leaving it empty again; a rerun finds the change there (`main`'s tree the copy's).

## Modules at push

- **With the package**: each changed module and the package's base folders go to their own repositories at push, from the package's copy at the signed-off commit (`push.js`).
- **Why**: each `main` then holds the same pushed state, so the next task's update finds the change.
- **A module**: its copy is its repository as is, so its change is the whole folder against its base in `workspace/bases.json`.
- **The base folders**: those the base package owns, compared as the builder compares them (`lib/generic.js`), the package's owned folders left alone.
- **Generated files with them**: a base folder goes with its generated files as they are (`pear-full-square/base-package-builder`, "Generated files"), so the base package's `main` holds the package's content in those until the base package's own next build; its release is not touched, and a package that takes the folder in between writes those files again by its own build.
- **A base package an additional repository too**: where the package's base folders changed too, a file its copy changed in a folder the package carries is the same in both, else the push stops, named, before anything is pushed, the package's older one not written over it.
- **A base package of the task**: a package others of the task are based on is planned after them, its copy brought up by `rebase.js` once theirs are pushed.
- **A file's exec bit**: a change of it is a change, pushed with the rest; a base folder's from the released builder that compares it on.
- **Moved on**: a module's or the base package's `main` moved on from its base stops the push, named, before anything is pushed.
- **Corrected after its push**: a package, a module, a base package's folders or an additional repository changed again once pushed, or put back to its base, stops the push, named, never taken as there already; brought to its `main` by hand, the task leader's.
- **A module brought up**: `rebase.js` brings its `main`'s change into the package's copy, never `update.js`, which would replace the task's change; then package-test and closing-review again.
- **A base package moved on**: where its folders changed in the task, a merge, the task leader's.
- **Taken before its release**: another package may take the module at its next update, before the full run.
- **CPI's own tools**: CPI's scripts run a changed builder or logging module from `sources/code/` from the next sources update, whether released or not.
- **A conflict**: raised by the task leader at plan, as the plan's creator, where
  a folder the package owns hides a base package's folder and a merge is
  in play (`bundle/base-diff` at file level, each flagged file compared
  by hand); a merge task of its own, never the push's.

## Cloud and local

A task runs on two sides, cloud and local; which steps each runs, and
the handover between them: `steps.md`, "The sides". What each can do:

- **Cloud**: its git proxy refuses a branch deletion (close is
  local's); its `gh` lists no organisation (`sources-list.js` is
  local's).
- **Cloud's own branch**: a branch the cloud session's environment has
  it push to (`claude/<name>`), outside the task's layers; the
  session's, not the task's to delete (the session pushes it again
  while it lives).
- **Local writes a repository only in its own copy**, outside CPI, one
  tree, `<root>/<org>/<name>` (CPI at `<root>/splectrum/engineering-cpi`):
  synced with GitHub, the change applied, committed, pushed
  (`scripts/lib/repos.js`); a copy with local changes stops it, never
  reset; never in `sources/`.
- **API agents**: run by local, a cloud session always using the
  account's plan (`api-agents.md`).

## The logs

What ran is in the tool log, a pair of files, `headline.jsonl` and `detail.jsonl`; what was done, in the step log, `steps.jsonl` (`steps.md`, "The log").

- **Every run logged**: each script of `scripts/` and each action run through `action.js` writes what it did into a pair.
- **No strings attached**: the tool log changes no line's state and no next line.
- **The protocol chooses the pair**: a `cpi/plan` run logs into backlog management's pair, wherever it is run from; every other run into the layer it is run from, and where it is run from none, into backlog management's.
- **In a layer**: a run is in one when its step log, `steps.jsonl`, is in the folder it is run from, which `main`'s templates do not have.
- **Which is which**: `cpi/plan` are `session.sh`, `sources.sh` (`sources.js` with it), `sources-prune.sh`, `sources-list.js`, `platform-state.js`, `open.js`, `close.js` and `agent.js`; `cpi/task` are `setup.js`, `update.js`, `test.js`, `rebase.js`, `commit.js`, `push.js`, `integrate.js`, `release-signoff.js` and `publish.js`.
- **A layer's pair**: at the layer's root, gone with it, the digest extracting what persists (`digest.md`).
- **Backlog management's pair**: in `backlog/`, tracked by git, of the CPI checkout the script itself is in: from a worktree of `main-update/<label>`, that branch's, reaching `main` at its merge.
- **Append only**: a line is added and never changed, each with its time, the lines not in the order of time.
- **Merged as both sides' lines**: `.gitattributes` has backlog management's pair merged by `union`, every line of both sides kept; the step log is not, its order read.
- **`headline.jsonl`**: an entry's action, event, level, task step, and on a run's last entry its outcome, `ok`, `not ok` or `refused`.
- **`detail.jsonl`**: the same entry's text, with a step's or a run's ms.
- **Linked**: an entry's two lines have the same `guid` and `time`, so what went wrong is found from its headline.
- **A run's entries**: `started`, before its work, with its arguments; a `finding` each, what it noticed and went on from; `answered`, its outcome, why where not `ok`, and its ms.
- **A finding, then a stop**: a run stopped after a finding gives no answer, the finding in the log alone.
- **A run refused**: one refused on its usage, before its work, has an `answered` alone, `refused`.
- **Their level**: `info` for `started` and `answered`, `warn` for a `finding`.
- **A session's outcome**: `session.sh` exits 0 whatever happened, so its `answered` has its work's outcome, its last line's, `not ok` where that is `failed`.
- **A run cut off**: it has a `started` and no `answered`.
- **A commit's entry**: `commit.js` writes its `started`, with its message, into what it commits, and an `answered` only when it stops, so the layer is clean after it.
- **The action**: a script's is its protocol and its name, `cpi/task/test`, `cpi/plan/open`.
- **The step**: a run in a layer names the step given, `--step=<label>`, or the step under way, none where there is none (`list.md`, "Between steps"); a `cpi/plan` run and one outside a layer name none.
- **Written by**: the scripts on Bare through `pear-full-square/base-package-builder-logging`, two raw streams, fire and forget; the `sh` scripts, which run before it is there, the same shape by themselves.
- **Known issue**: `sources.js` run on its own, not through `sources.sh`, is not logged; it is run through it.
- **Never in the way**: a log that cannot be written stops no run.
- **The step log apart**: `steps.jsonl` is the task's state, not logging, and a failed write there stops the work.

## `sources/`

CPI's `sources/`, ignored: working folders, not state, filled where
absent at a session's start (`scripts/sources.sh`, through
`scripts/session.sh`, its output `session.log`, each line with its
time, its last line the outcome), brought up to date only by the planning list's sources
update, at a grooming session's start (`scripts/sources.sh --refresh`;
`docs/planning/cycle.md`), never in a task:

- `code/`: every repository of `scripts/sources.json` cloned read-only
  at `<org>/<repo>`, never committed from cloud; the root the builder
  (`--root=sources/code`) and CPI's Platform State Report
  (`scripts/platform-state.js`) read, written over it by
  `scripts/sources.js`: its `package.json` the modules, its
  `dependencies` CPI's one list (`scripts/third-party.json`), each at
  its latest, `assemble.omit` and `assemble.platforms` (haicc's pins',
  `haicc/pins`); its `node_modules/` npm's install of the list, no
  lockfile kept.
- `release/`: the set the planning list composes, a link to haicc's own
  sources folder (`haicc/`; `bin/haicc`): each package of
  `scripts/sources.json` from its own latest release, through haicc's
  download (`haicc/packages`), one without a release skipped, said;
  the organisation's manifest composed from their entries; never
  written by a task; a package compared with its release directly, file
  by file, no build (`base-package-builder`'s `package/diff`, through
  `scripts/action.js`);
  haicc's list of source folders pruned after a task by the planning
  list (`scripts/sources-prune.sh`; `docs/planning/cycle.md`).
- `platform-state/`: the Platform State Report's records, plain JSON
  (`state.json`) and its Markdown (`report.md`), read from `code/` and
  `haicc/pins`; written anew by `scripts/platform-state.js` when run, a
  working folder, no state.
- `npm/`: npm's cache of the root's third-party code, a tarball
  checked by npm at its fetch; a GitHub entry's repository in
  `github/<org>/<repo>`, its default branch (`scripts/lib/third-party.js`;
  `scripts/sources.js`).

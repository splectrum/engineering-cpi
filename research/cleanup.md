# The cleanup (research)

The researcher, 2026-12-19: the documentation outside the builder and
CPI scanned for what is implementation or the builder's concern
(`plan.md`, Settled, "`hdlc` keeps the practice"), against the signed-off
pages. Facts and open questions only, nothing decided.

## Read

- **Scanned**, read-only, in `engineering-cpi`'s `sources/code/haiccing/`:
  `base-docs-hdlc` (953b6ff), `base-docs-package` (8c0eb34),
  `base-docs-avro` (b430aa1), `base-docs-haicc` (5abdeb4),
  `base-docs-roadmap` (91a0e03), `base-docs-uri` (db9a991),
  `base-docs-vision` (f4de17b), `base-docs-xpath` (0848da7).
- **The owners**, signed off: in the layer's
  `workspace/haiccing/base-engineering-cpi/`, the builder module's
  `modules/pear-full-square/base-package-builder/README.md` ("the
  builder's page" below) and its `external/<handler>/README.md`;
  `protocols/bundle/` (the concepts and the eight action pages);
  `handlers/README.md`, `handlers/mapping/README.md`, `test/README.md`,
  `test/generic/README.md` and its seven, `test/specific/README.md`,
  `test-reports/README.md`. CPI's in `main-update-builder-rollout`:
  `docs/execution/`, `model-task/`, `scripts/README.md`, `agents/`.
- **Not scanned**: each documentation package's
  `modules/pear-full-square/<module>/` pages, carried modules' copies,
  their repositories' own (changed by a module's route, not by the
  package).

## The documentation packages as packages

- **Seven alike**: `avro`, `haicc`, `hdlc`, `roadmap`, `uri`, `vision`,
  `xpath`: `"docs": true`, carrying `mrepo-base-info` and
  `pkgm-base-check`; `uri` `active`, the six others `dormant`.
- **Pinned to the old template**: each `package.json` carries
  `template: { repository: "haiccing/base-docs-package", commit }`
  (`d6d99cf` five, `f087f43` avro, `9fe3813` roadmap); none declares
  `base` or `owns` (the builder's page, "Packages and their bases").
- **The old layout**: `test/<name>/` (`info`, `code`, `mrepo`,
  `package`, `modules`, `info-in-situ`, `mrepo-in-situ`, `none`), no
  `test/generic/` nor `test/specific/`; `test-reports/full.md`,
  `full.json` at the folder's top, not `test-reports/<set>/` (the
  builder's `test-reports/README.md`, "A folder per set").
- **Their generic pages byte for byte the same** in the seven:
  `test/README.md`, each `test/<name>/README.md`, `test-reports/README.md`
  (one copy, `5bfc6e6`); `modules/README.md` the same but in `uri`
  (generated later: `bundle/test/modules`, 177 modules).
- **What they say, the builder's now**:
  - `test/README.md`: "The generic ones come with the template", a
    table of sets with `none` in `validate` and `full`. Owner: the
    builder's `test/README.md` ("generic", "specific", "Sets") and
    `test/generic/README.md`.
  - `test/<generic>/README.md`: each the generic test, "A generic test:
    the same folder in every package". Owner: `test/generic/<name>/`.
  - `test/none/README.md`: the dummy, "No test of the package's own".
    Owner: none; the builder's `test/generic/package/` holds "Tests
    what it provides" only.
  - `test-reports/README.md`: a table `full.md`, `full.json`, the
    report's data (`"unit": "/test/code"`), "Pre-release". Owner: the
    builder's `test-reports/README.md`, which adds "A folder per set"
    and "Information without a rebuild" (the copy in the seven lacks
    the last).
  - `modules/README.md`: generated ("Assembled from the modules
    `package.json` names ... never edited by hand"); the six older
    copies name `/test/modules` and "each with its version, licence
    and source". Owner: the builder's page, "Structural components",
    "Generated output" (`modules/`'s page).
  - `main.js`: generated, "(generated: tools/lib/dispatcher.js) ...
    Docs: haiccing/base-docs-package, test/README.md"; the builder's
    page, "The dispatcher", "A documentation package: its `main.js` is
    a stub with no modules".
- **Already a backlog line**: `packages-unpinned` (the `template` pin
  dropped and `test/` split, at each package's next task);
  `template-test-reports` (the template's `test-reports/README.md` to
  `bundle/test/...` unit names, "its copy now the builder's generic
  layer's").

## `base-docs-hdlc`

### The six places (Settled, "Where `hdlc` loses it, to start")

1. **"Validation", "Code and info"** (README 172-179):
   - "a carried module's own info too" (175): a module's `status` and
     `pending` the package's information. Owner: none in the builder's
     pages; `base-docs-package`, "Modules" ("A change of a module's
     state changes the package's information, not its release").
   - "Code: the rest, what a build generates included" (176). Owner:
     the builder's page, "Structural components", "Generated output",
     "Overwritten by the build".
   - "An info change: no rebuild, no sign-off, no release ... into the
     package's next build" (177-179). Owner, in part: the builder's
     `test-reports/README.md`, "Information without a rebuild".
2. **"The flow", "Development, in a task's packages"** (181-187): "code
   in each package the task names and the modules it is principal of
   ... The exceptions ... CPI ("CPI's interface"); the platform's own
   third-party repositories".
   - The principal rule against the PR rule: the builder's page, "The
     push and the update", "Module push requests", "code allowed in
     every module a package carries"; CPI's `layers.md`, "The
     workspace", "code in each and in every module it carries".
   - The exceptions: CPI's `layers.md`, "The workspace" and "Bases",
     lists CPI, the own third-party repositories and the builder
     package (`haiccing/base-package-builder`) as code allowed; `hdlc`
     names no builder package.
3. **"Several packages"** (197-198): "listed and ordered in one task, a
   shared module's principal first, its copy the same in each".
   - CPI's `layers.md`, "The workspace": "A module two of the task's
     packages carry: its copies equal (`test.js` checks), sent by push
     request with the first package of the task that carries it";
     `model-task/steps.md`: "in the plan's order". "Principal first" is
     stated in no CPI or builder page.
4. **"Not built"** (199): "the tools that run the flow". CPI's
   `scripts/README.md` (`setup.js`, `update.js`, `test.js`, `push.js`,
   `integrate.js`, `publish.js`) and `base-engineering-cpi`'s
   `cpi/task/*` run it; the builder's page, "Tools", the pre-release.
5. **"Products", "A repository each"** (224-226): "a changed one
   written over its `main` at the end of its task, once validated".
   Owner: the builder's page, "The push and the update", "A push
   request" ("written into a copy of the target repository, committed
   and pushed to its `main`"); CPI's `layers.md`, "Bases", "The push",
   and "Push requests"; `model-task/steps.md`, push (12), push-request
   (14.1).
6. **"Localised, then the ripples", "In code"** (268-270): "worked,
   implemented and tested in its principal package ("Validation"); the
   other packages' copies, integration and the release carried out by
   background processes, not waited for". Owner: the builder's page,
   "A module update", "Module push requests", "Out of order";
   `model-task/steps.md`, ripple (15); the backlog's line on a
   module's other carriers none.

### Further places in the README

- **"Principles", the "Built:" pointers**, each the page's own rule
  ("each says where it is built"):
  - "Self-contained", "Built: sealed packages and their reports" (50);
    "A test reads execution data", "In part: the test reports" (55-56);
    "Ids, not versions", "packages pinned by commit, bundles by their
    content's hash" (69). The reports and the content hash: the
    builder's `test-reports/README.md`, "Its content"; the pin by
    commit: CPI's `workspace/bases.json` (`layers.md`, "Bases") and a
    release's tag `r-<commit>` (`scripts/README.md`, `publish.js`).
  - "Execution is repeatable exactly", "the third-party modules
    recorded by name only" (62-63): every `modules/third-party.json`
    records `name`, `version`, `license`, `resolved`, `integrity`
    (`base-docs-hdlc/modules/third-party.json`); its generated
    `modules/README.md` says "each with its version, licence and
    source". Owner of `third-party.json`: the builder's page,
    "Generated output"; its fields: `base-docs-package`, "Modules".
- **"Documentation", "Generic and own"** (149-150): "the generic in the
  documentation packages; a package or a module documents only its
  own". The builder's page, "Structural components", "The builder's
  folder: a component's folder is the builder's, holding its
  documentation"; Settled, "`base-docs-package` deprecated", all its
  documentation in the builder.
- **"Documentation", "It follows the implementation"** (143-145): item 4
  names it against documentation first (docs-review); the template
  puts documentation items first (`model-task/steps.md`, plan line;
  `plan.md`, Settled, "Documentation items collaborative"); the
  `documentation-package` how-to repeats it ("Documentation follows
  the implementation").
- **"Documentation", "The rules are checked"** (157-158): "the README
  rules, the code rules and a package's structure run as tests". The
  tests: the builder's `test/generic/info/`, `code/`, `package/`.
- **"Validation", "Info"** (173-175): `package.json`'s `description`,
  `status`, `pending`, `signoff` as info. The fields' meaning:
  `base-docs-package`, "package.json"; the builder's
  `test-reports/README.md`, "Information without a rebuild", names
  `status`, `pending`, `signoff`.
- **"Validation", "Tests"**: "A package tests what it provides: a test
  that runs nothing by accident fails" (210-211): the builder's
  `test/generic/package/`, "Tests what it provides"; "The release the
  authoritative build: a report current when released" (219-220): the
  builder's `test-reports/README.md`, "Current", "Stale",
  "Information without a rebuild"; "Tests and how-tos self-contained
  ... run in the validation, a failing one fails the release"
  (212-215): no set of the builder's (`test/README.md`, "Sets") runs a
  how-to; `known-issues`, "No check reads the how-to scripts while
  `mrepo-base-howto` is dormant".
- **"Single concern", "Shared in development, copied into packages"**
  (125-127): the copies made by the builder's `package-assemble.js`
  ("Tools") and brought up by `bundle/module-update`.
- **"Principles", "Only a request changes a repository"** (30-32):
  "nothing writes into another repository"; "Built: the inbox, the
  protocols". The push request writes into a copy of the target
  repository, committed and pushed by CPI (the builder's page, "A push
  request"; Settled, "A push request").
- **No PR named**: the README names no PR, base package or update
  (`research/facts.md`, 3); "push request" and "merge" are in the
  builder's page and CPI's `layers.md` only.

### `known-issues/README.md`

- **"An apostrophe in a test's title or message breaks its file"**
  (113-115): "the parser of a test run's output; a filter on the output
  hides it. `base-docs-hdlc`, "Validation", reads a run's last lines
  for it". The parser: the builder's `lib/dispatcher.js` (the generated
  dispatcher, "from brittle's summary"); "Validation" holds no such
  reading. Owner: none in the builder's pages; a known issue of no
  single package by the page's own rule ("Once").
- **"Released code imports what moved or went"** (221): names
  "`base-docs-package`'s `howto/continuation-script`".
- **"The released world's end-to-end scripts are not run"**,
  **"Some packages do not come up whole deployed alone"**: point to
  "Validation" for the rule, not for an implementation.
- **The rest**: runtime, request, XPath and boot issues, none the
  builder's.

## `base-docs-package`

Its `package.json`: `docs`, `dormant`, `principal`
`pkgm-base-check`; `pending`: "The template's test-reports/README.md
names a unit /test/code; a report names its units bundle/test/... since
the handler mapping." and "Its principal, pkgm-base-check, is
base-package-builder's principal too now: two principals until this
package merges into the builder." (the second the
`docs-package-into-builder` line's "two-principals entry").

### `README.md`, by section

- **Summary** (3-13): "the template a base package is brought to";
  "A platform's package template is very similar to this one". The
  builder's page, "Packages and their bases" ("A base"); the builder
  package's README, "The base of all". The platforms: no builder page.
- **"A structure unit"** (25-48), the table:
  - `main.js` (34): "its handler mapping requested ... and meanwhile
    the `/` forms". Owner: the builder's page, "The dispatcher".
  - `handlers/` (36): "a record each action,
    `<protocol>/<action>.json`". Owner: the builder's
    `handlers/README.md`: one file, `mapping/mapping.json`; conflicts.
  - `modules/`, `package.json` (38): the builder's page, "Tools"
    (`package-assemble.js`), "Packages and their bases".
  - `test/` (44), `test-reports/` (45): the builder's `test/README.md`,
    `test-reports/README.md`.
  - `protocols/`: no row; a structural component in the builder's
    page.
  - `run.js` (33), `deploy.js` (35), `protocol.js` (37), `mrepo/` (39),
    `scripts/` (40), `types/` (41), `schemas/` (42), `howto/` (43),
    `<name>/` (46), `example/` (47), `README.md` (48): no builder page;
    "Structural components", "Added as implemented": "AVRO, types and
    git layers become components as they are implemented". `bundle/run`
    and `bundle/deploy` reserved: the builder's page, "The reserved
    entries".
- **"The rules"** (50-103):
  - "Package self-containment, at build time ... of what the template
    gives" (55-57): the builder's page, "Packages and their bases"
    (base folders), "Tools".
  - "A documentation package is marked `"docs": true` ... Its
    dispatcher exposes its tests" (58-60): the builder's page, "A
    documentation package: its `main.js` is a stub with no modules".
  - "Entry points" (61-64), "`modules/` is assembled, never edited by
    hand" (74): the builder's page, "The reserved entries",
    "Generated output".
  - "Validation tests that run in situ" (89-95): the builder's
    `test/README.md`, "validate-in-situ".
  - "READMEs cascade" (96-103): the builder's page, "Links generated";
    `test/generic/info/`, "Reached".
  - Collection folders, examples, "A package unpacks itself",
    "Deployable on its own", "A package's list": no builder page.
- **"READMEs"** (105-165), the ten rules, checked by the generic `info`
  test (`mrepo-base-info`): the builder's `test/generic/info/` names
  "each page's one-liner, summary, sections and menu are checked", not
  the rules. Rule 6 (143): "a label and nothing more (`- [test](test/)`)";
  the builder's page, "Links generated": "written at build from each
  subfolder's page, its title and summary"; conflicts.
- **"Schemas"** (167-172): `base-docs-avro`'s; not the builder's.
- **"Modules"** (174-202): the layout, the licence files, "a module in
  `modules/` is its repository as is", a module's state the package's
  information, `modules/README.md` generated. Owner, in part: the
  builder's page, "Tools", "Generated output"; `protocols/bundle/`,
  "Platform modules"; `module-update` ("replaced whole, but its
  `.git`"), `module-push` ("what is not the repository's left out"),
  `validate` ("The licence files"). The layout and the licence-file
  names: no builder page.
- **"Methods"** (204-225): `external/` and `internal/`; a method's
  README "`Signature`, `Arguments` for an action, `Returns`, `Errors`".
  The builder's page, "Protocols and handlers", "Descriptions in their
  own area"; `test/generic/code/`, "Method folders". The builder's own
  handler pages use "Function", "Boundary", "Exceptions", "Dry run",
  "Also exported". The answer's structure: `base-docs-avro`.
- **"Handler mapping"** (227-290). Owner: the builder's
  `handlers/README.md`, the builder's page, "Protocols and handlers"
  and "The dispatcher". Conflicts with the signed-off pages:
  - "`handlers/<protocol>/<action>.json`", a record each, with
    `description` and `dryRun`: one `mapping/mapping.json`, an entry
    "protocol, action, input variant, output variant, handler, `build`
    and `runtime`".
  - "`dryRun`, optional, true where its handler has a dry run ... any
    other, the record said, nothing run": "dry-run: a global flag every
    action implements"; "`--dry-run` goes to every handler".
  - "`bundle/test/<unit or set>`": "`bundle/test <unit>`".
  - "One action reaching another, by request: `exec.run(words)`": "No
    action calls an action: no handler requests another action through
    `<protocol>/<action>`"; "Inside a handler: a code path may use
    another handler where it makes sense".
  - Each event "`<protocol>.<action>.<event>`": "Log events: dotted and
    camelCase, `bundle.basePush.done`".
  - "`HAICC_BUILD` marks a standalone run": the builder package's
    README, "A standalone run"; `base-engineering-cpi`'s README.
  - "One answer: `{ target, ok, message, attachments }` ... exit 0 ok,
    1 not, 2 refused": the builder's page, "Answers" (the tools); the
    builder package's README, "An action's answer: one answer".
- **"Logging and handling"** (292-321): the remarks `// log:`,
  `// catch:`, `// console:`, `// time:`, checked by the code test
  (`pkgm-base-check`'s `internal/rules`). The builder's
  `external/README.md`, "Logging"; `test/generic/code/` lists "Method
  folders", "Imports", "Clean", not the remarks.
- **"package.json"** (323-391): the example, `modules`, `principal`,
  `platform`, "No pin: an old `template` ... asked for no more",
  `status` values, `pending`, `signoff`. The builder's page, "A base"
  and "Named folders declared" (`base`, `owns`), not in the example;
  `test-reports/README.md`, "Information without a rebuild". The other
  fields: no builder page. `principal`: "the package check,
  `base-package-builder`'s (this package's too, until its merge into
  the builder)".
- **"A new package"** (393-399): "A clone of the builder package ...
  its generic layer kept as it is, its specific layer replaced ...
  checked disjoint". The builder's page holds no new-package
  statement.
- **"From the template"** (401-415): "its own copy of the builder's
  generic layer ... the two disjoint, checked by a diff of the package
  against the builder package (`base-package-builder`, "Builder and
  package")"; "No pin ... Bringing a package to a newer generic layer
  is an explicit step". Owner: the builder's page, "Packages and their
  bases", "The push and the update" ("The update"),
  `protocols/bundle/base-diff/`, `base-update/`. The signed-off page
  has no "Builder and package" section (the released module's page in
  `sources/code/` does, line 61); "generic layer" and "specific layer"
  are not its terms ("base folders", "owned").
- **"Running"** (417-442): `bare <package>.bundle [target]`, the `/`
  forms, imported, the boot by the `haicc` scripts. The builder's page,
  "Usage", "The dispatcher"; the builder package's README, "Usage".
  The boot: no builder page.

### `test/`, `test-reports/`, `name/`

- **`test/README.md`**: the layout (`run.js`, three sets, `<name>/`),
  "The targets" (`bundle/test/<name>`, `/test/info-in-situ`, ...), "A
  set", "Its own tests", "Nothing to test", "Modules test", "Floating
  instance", "Running", "The result". Owner, in part: the builder's
  `test/README.md`, `test/generic/README.md`, `test/specific/README.md`,
  the builder's page, "The dispatcher" ("Its own tests in the sets").
  - Conflict: "A test of its own is a folder with its `run.js`, its
    `README.md` and a `*.test.js`, named in `validate` and in `full`";
    the builder's `test/README.md`, "Specific tests in no set: the
    dispatcher finds each folder in `specific/`"; and its own README,
    "From the template": "its own tests in `test/specific/`, named in
    no set".
  - No builder page: the dummy ("Nothing to test"), the `deployed`
    test, the floating instance, the answer and its `failures`.
- **`test/code/` and the other generic pages**: the builder's
  `test/generic/<name>/`. `test/name/README.md` ("It uses the
  package's own `modules/`, by relative path"): the builder's
  `test/specific/README.md`, without the path.
- **`test-reports/README.md`**: the builder's `test-reports/README.md`
  holds it all, plus "A folder per set". Both examples name
  `"unit": "/test/code"`; `base-engineering-cpi`'s
  `test-reports/full.json` names `"bundle/test principal"`,
  `"bundle/test info"` (the `pending` entry above;
  `template-test-reports`).
- **`name/README.md`**: "A further unit, named by its URI part name".
  No builder page.

### `example/`

- **`example/hello/`**: a package with `run.js`, `mrepo/`, a further
  unit `notes/`, `test/start/` in its sets (`validate.json`,
  `full.json`). The old layout: no `test/generic/`, `test/specific/`,
  no `handlers/`. No builder page holds an example.

### `mrepo/` (twelve pages)

- **What they hold**: the mrepo at run time, a page a layer (`main`,
  `runtime`, `packages`, `protocols`, `info`, `links`, `haicc` and its
  `inbox`, `outbox`, `request`, `execute`, `xpath`, `avro`); "A
  package's part", "The rules", "Modes and storage", "The mrepo's
  folder", "Records", "A request", "Deploying an mrepo".
- **The builder's**: none; the builder package is an app, "No mrepo
  side" (its README). The structure check ("any other fails a
  package's structure check", `mrepo/README.md` 44-45): `pkgm-base-check`,
  the builder's `test/generic/mrepo/` ("Structure: its `mrepo/`
  structure and hooks").
- **Where the layers are documented**: the `layer` how-to, "its page at
  run time: `base-docs-package`'s `mrepo/<layer>/`"; "No README inside
  a layer of a package that brings structure ... the layer is
  documented in `base-docs-package`".
- **Pointed to from elsewhere**: `base-docs-avro` (180, 264, 307),
  `base-docs-haicc` (151; `boot/` 100, 128), `base-docs-xpath` (144,
  445), `base-docs-vision` (237, 277, 280, 769, 785),
  `base-docs-roadmap` `product/` (33, 40, 47).

### `howto/` (22 how-tos)

- **`howto/README.md`**, "Written where": "The how-tos run its tools
  (`base-package-builder`'s `generic-tests.js` and `package-test.js`,
  `tools/release.js`, run with `tools/bare`)". The builder module has
  `package-assemble.js`, `package-bundle.js`, `package-test.js` (its
  page, "Tools"), no `generic-tests.js`; CPI's builds run from its
  scripts (`scripts/README.md`, `test.js`, `publish.js`).
- **The builder's concern**, each an `sh` procedure in development:
  - `package`: a clone of the builder package, `rm -r ... handlers
    test/specific main.js test-reports/full.json ...`, `lib/generic.js`
    `disjoint`, `tools/bare`, `sh tools/packages.sh`; "The generic layer
    never edited ... (`base-package-builder`, "Builder and package")".
    Owner, in part: the builder's page, "Packages and their bases",
    "Structural components"; `bundle/base-diff` (Settled, "The actions'
    names"). `disjoint`'s replacement by the declared folders: item 5.
  - `handler-mapping`: "a record each, `handlers/<protocol>/<action>.json`";
    "Another action reached by request ... `exec.run`"; "`dryRun`
    declared, its handler's dry run"; "First built in
    `haiccing/base-package-builder`: `bundle/validate`, `bundle/diff`,
    `bundle/compare`". Owner: the builder's `handlers/README.md` and
    page; the same conflicts as the README's "Handler mapping".
  - `documentation-package`: "cloned from a documentation package";
    "`"docs": true`; its test of its own: none, a dummy". Owner, in
    part: the builder's page, "A documentation package".
  - `protocol-package`, `component`, `app`, `unpack`, `types`,
    `schemas`, `variants`, `attachment`, `xpath-read`: each "the check:
    its pre-release", `tools/bare
    pear-full-square/base-package-builder/package-test.js` (the
    builder's page, "Usage", "Pre-release"); the patterns themselves
    runtime, protocol or type concerns, no builder page.
  - `layer`: "its name known: mycelium-git's LAYERS ... mrepo-base-execute's
    TARGETS"; the check `tools/release.js --strict`. Runtime code; no
    builder page.
- **Runtime patterns, a `steps.haicc` each**: `commission`, `component`,
  `continuation-script`, `documentation-package`, `documents`, `hooks`,
  `howto`, `mrepo-definition`, `platform`, `program`, `service`: run in
  an install (`howto/run`, `base-package-howto`); "Making it" in
  development. No builder page; the builder's components hold no
  `howto/`.
- **Pointed to from elsewhere**: `base-docs-avro` (600, `schemas`),
  `base-docs-haicc/boot` (36, `howto/hooks`), `base-docs-hdlc`
  `known-issues` (221), `base-docs-roadmap` `tasks/splectral/` (36,
  `platform`, `program`), `tasks/base-solution-workbench/` (24).

## The other documentation packages

- **`base-docs-avro`** (`README.md`): "In a package" (586-603), a
  package's `types/` and `schemas/`: a package's structure; no builder
  component yet ("Added as implemented": types). Points to
  `base-docs-package` four times (180, 264, 307, 600), runtime pages
  and the `schemas` how-to.
- **`base-docs-haicc`** (`README.md`): "One package template, an input
  source each: a platform's packages are brought to a template very
  similar to haiccing's (`base-docs-package`)" (104-107). Owner of a
  package's base: the builder's page, "A base" (any package a base;
  Settled, "Any package a base"); the platforms' template: no builder
  page. "Terms", "family: packages that follow one package
  specification: `base`" (161). `boot/README.md`: points to
  `base-docs-package`'s `howto/hooks`, `mrepo/avro`, `mrepo` (36, 100,
  128); the boot, not the builder.
- **`base-docs-roadmap`**:
  - `backlog/README.md`, `package-builder` (30): "a package of its own,
    `base-package-builder`, planned: the tools a package is set up,
    created and maintained with ... today's `tools/` and
    `pkgm-base-manager`'s used part moved into it". The builder is
    built (the builder's page); CPI's backlog has its own
    `package-builder` line (20).
  - `backlog/README.md`, `packages-and-modules` (31): "(`principal`,
    `base-docs-package`)".
  - `tasks/boot-boot/README.md`: "The template's tests the same
    everywhere: its bundle carries the template's test modules as every
    package's does" (53-54), owner the builder's `test/generic/README.md`
    ("Never edited ... the same in every package"); "Validation's
    principal ring (`base-docs-package`, `principal`" (131);
    `tools/package-bundle.js`, `tools/lib/dispatcher.js` (147, 171),
    now the builder module's.
  - `tasks/module-names/` (109), `tasks/splectral/` (36),
    `tasks/splectral/stage-1/` (56, 177), `product/` (33, 40, 47):
    point to `base-docs-package`.
  - The generic pages as above. CPI's backlog: `roadmap-into-cpi` (the
    plan, tasks and backlog moved into CPI), `working-setup-rules`
    (`tasks/dev-tooling/design/` naming the old setup).
- **`base-docs-uri`**: nothing of the builder's in its README; its
  generic pages as above.
- **`base-docs-vision`** (`README.md`): the vision, not built.
  "the handler mapping, build side: `base-docs-package`, "Handler
  mapping"" (376-378), "the runtime's, not a package's action record
  (`base-docs-package`, "Handler mapping")" (396-397), "In
  `handlers/` ... beside its action records (`base-docs-package`,
  "Handler mapping")" (472-475): the build side now the builder's
  `handlers/README.md`. "`principal` (`base-docs-package`,
  `principal`)" (408). "Brought together by the package specification
  when built (`base-docs-package`)" (998). Five more to `mrepo/` pages
  (237, 277, 280, 769, 785).
- **`base-docs-xpath`** (`README.md`): "Each package still carries its
  own copy, through its modules' closure" (163-164): the assembly, the
  builder's `package-assemble.js`. "Not built: the handler mapping (the
  storage chosen by type in code)" (278) and "the handler mapping, not
  built" (313): a mapping by type, not the builder's action mapping of
  the same name. Points to `base-docs-package`'s `mrepo` pages (144,
  445).

## References to `base-docs-package` outside it

- **Documentation packages**: 32 lines in their pages (above), and each of the eight `main.js` (generated).
- **Other packages' pages** in `sources/code/`: `base-boot-boot`,
  `base-package-protocol` (and `test/mounted/`), `base-package-runtime`
  (`types/`, `howto/own-install/`), the released builder package's
  `README.md` (40) and `handlers/README.md`; module pages:
  `base-package-unpack`, `mrepo-base-protocol`, `mrepo-base-request`,
  `mrepo-base-runtime` (and three of its internal pages),
  `mrepo-base-xpath` (two internal pages).
- **In the layer**: `also/haiccing/base-package-builder/handlers/README.md`
  ("The records and what they mean: `base-docs-package`, "Handler
  mapping""), not the signed-off `handlers/README.md`.
- **CPI's pages**: `docs/execution/layers.md` (64, "Modules"; 96,
  "package.json").
- **Code**: generated `main.js` (and most `test/run.js`) of 28 other released
  packages ("Docs: haiccing/base-docs-package, test/README.md"); the
  builder module's `lib/closure.js`, `lib/layers.js`, `lib/report.js`,
  `package-assemble.js`, `package-bundle.js` (comments);
  `pkgm-base-check`'s `internal/package/index.js`: `TEMPLATE =
  'base-docs-package'`, the template asked for no test of its own;
  `mrepo-base-info`'s `internal/info/index.js` (comments); CPI's
  `scripts/action.js`, `platform-state.js`, `lib/modules.js`,
  `lib/packages.js` (comments).
- **Sources list**: CPI's `scripts/sources.json` lists
  `haiccing/base-docs-package` (17).

## The boundaries

- **Pages are info**: `base-docs-hdlc`, "Validation", "Info"; a page's
  change needs no rebuild. The checks on a page: the generic `info`
  test at a package's pre-release (`mrepo-base-info`), the README rules.
- **An additional repository's change info only**, checked by
  `commit.js` at each point, `test.js`, `push.js`, `rebase.js` (CPI's
  `layers.md`, "Bases"); code allowed in CPI, the own third-party
  repositories and the builder package. A documentation package's
  `main.js`, `modules/README.md`, `modules/third-party.json`,
  `test-reports/full.*` are generated, code ("what a build generates
  included").
- **Ownership**: the builder's page, "None refused": a named folder
  with no declaration refused; the builder package declares `handlers/`,
  `protocols/`, `test/`, `test-reports/` (its README, "Its folders").

## Constraints and conflicts

- **Signed-off pages against `base-docs-package`**: the handler
  mapping's file and fields, `dryRun` against the global dry run,
  `exec.run` against "No action calls an action", `bundle/test/<unit>`
  against `bundle/test <unit>`, `## Links` a label against title and
  summary, own tests named in sets against in no set (the last also
  within `base-docs-package` itself).
- **The builder's signed-off `test-reports/README.md`** names
  `"unit": "/test/code"`; the reports name `bundle/test <unit>`
  (`base-engineering-cpi`'s `full.json`); `base-docs-package`'s
  `pending` and the backlog's `template-test-reports`.
- **"Builder and package"**: named by `base-docs-package` (README 409,
  `howto/package`) and by `plan.md` item 1; not a section of the
  signed-off builder page.
- **`base-docs-hdlc` against CPI**: the exceptions (no builder
  package); "principal first" stated in no CPI page.
- **`base-docs-hdlc` against itself**: "recorded by name only" (62-63)
  against `modules/third-party.json` and its generated
  `modules/README.md`.
- **`base-docs-hdlc`'s "Generic and own"** against the builder holding
  the components' documentation.
- **`known-issues`**: an entry pointing to a reading "Validation" does
  not hold.
- **`base-docs-roadmap`'s `package-builder`**: "planned"; the builder
  built.
- **Deprecation and references**: `base-docs-package` cited by 32 lines
  in the documentation packages, other packages' and modules' pages,
  CPI's `layers.md`, the builder's code comments, the package check's
  `TEMPLATE`, and the seven documentation packages' `template` pins.
- **The builder package an app, no `mrepo/`**: `base-docs-package`'s
  `mrepo/`, `example/`, `howto/`, `name/` are top folders the builder
  package does not have or declare.

## How the task runs (item 4)

- **Its line**: 9.4, `docs-cleanup`, `[C cloud]`, after research and its
  commit; route `docs-cleanup`; the docs reviewer.
- **The repositories**: the documentation packages not set up yet;
  Settled, "Documentation repositories later": `setup.js --also` after
  the research, each at `also/haiccing/<name>`, its base in
  `workspace/bases.json`, info only.
- **Into the builder**: the builder module's pages
  (`pear-full-square/base-package-builder`, a module the package
  carries, code allowed) go by step 12's push; the builder's component
  folders in `base-engineering-cpi` by item 8, `builder-push`, after
  release; `also/haiccing/base-package-builder` (code allowed) by step
  12 with the first package.
- **The info check on generated files**: a documentation package's
  `main.js`, `modules/README.md` are code; its `test/` and
  `test-reports/README.md` pages, info.
- **Deprecation**: `package.json`'s `status` `deprecated`, info; the
  archive or deletion by a person at the end (Settled); `sources.json`
  on CPI's planning list (`docs/planning/`), outside the task's layer.
- **Push**: the additional repositories pushed with the first package
  at step 12 (`model-task/steps.md`); each `main` at its base first
  (`layers.md`, "Bases", "A base moved on").

## Open questions

- **Where `base-docs-package`'s pages without a builder owner go**:
  `mrepo/` (twelve), `example/`, `name/`, the runtime how-tos, "The
  rules"' runtime items, "READMEs", "Methods", "Logging and handling",
  the `package.json` fields, the dummy, the floating instance, the
  answer.
- **The conflicting statements**: whether each of `base-docs-package`'s
  is replaced by the signed-off page's or carried as it is.
- **The references**: what the 32 lines in the documentation
  packages, the other pages, CPI's `layers.md` and the code point to
  once `base-docs-package` is gone; which of them are within the task.
- **The documentation packages' base**: their `template` pin to a
  deprecated package, no `base`; the base they name, and whether at
  this task or their next (Settled names the mrepo packages and
  `pkgm-base-check`, not the documentation packages).
- **The documentation packages' generic pages**: their
  `test-reports/README.md` and `test/` pages are copies of the builder's
  generic pages in the old layout; whether item 4 edits the copies or
  each takes the builder's at its update.
- **`base-docs-hdlc`'s places beyond the six**: which of the further
  places above are practice and which implementation.
- **The "Built:" pointers** in "Principles": whether a pointer to the
  builder is the builder's concern.
- **`known-issues`' apostrophe entry**: whether it stays a known issue
  of no single package, or moves to the builder's or a module's
  `pending`.
- **`base-docs-roadmap`'s and `base-docs-vision`'s builder lines**:
  within item 4, or the backlog's `roadmap-into-cpi` and
  `vision-working-setup`.
- **`pkgm-base-check`'s second principal**: `base-docs-package`'s
  `principal` and its `pending` entry, closed by the deprecation or by
  `pkgm-base-check`'s code (`TEMPLATE`).

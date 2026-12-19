# known-issues

Issues known that belong to no single package: odd behaviour and bugs, kept here so none is lost.

A known issue is an issue, odd behaviour or a bug, not work: it may
never be fixed. What is not built yet is its page's own, not an issue
here.

## Exception patterns

An exception pattern with no execution path yet (`base-docs-hdlc`,
"Single concern", "Happy path, exceptions apart") is placed, in order:

1. **Into the request**, where at hand and simple: completed failed,
   the error inside.
2. **Else a known issue**: in its package's or module's `pending` (its
   `package.json`), or here where it belongs to no single package; its
   trace where there is one.
3. **Else silent**: a timeout's.

A known issue (2) is the behaviour that results (a request waits,
saying nothing); the path not built is the rule's and the vision's, not
an issue.

## Keeping it

- **An entry**: what it is; where it shows, and since when; what it
  affects.
- **Once**: an issue is said in one place: a package's or a module's in
  its `pending` (its `package.json`), one that belongs to no single
  package here; another page that needs it points there, a line.
- **Kept current**: a step that touches an entry says so in its plan;
  an entry fixed is removed (the history is git's); one seen again is
  updated, not added twice.
- **Plain words only**: an entry names what is affected, never a
  private planning item.

## Issues

- **Lack of error handling** (2026-11-29): where an error has no
  handling yet, a request waits instead of failing, and nothing times it
  out yet. Where it is simple, a request is completed failed with the
  error inside, so the error goes on to whoever waits for it. The cases
  known are the entries below that wait or hang: a request waiting on a
  job after a restart, a boot hook line that sends a command on, a file
  in an inbox folder that does not read, a record not shaped as a
  request.

- **A request's commits are checkpoints, not a transaction**
  (2026-12-01): what an action commits on the way is kept at once, and
  what an internal handler writes (the `avro` layer,
  `exec.runtime.link`, a link's structure) is committed outside the
  request altogether; a request that fails after one is undone only in
  part, so the mrepo can be left inconsistent (a link's folder and index
  entry without its variant, or the reverse). Consistency is best
  effort, the happy path built; affects every action that commits more
  than once or calls an internal handler (`boot/deploy`,
  `boot/redeploy`, `boot/teardown`).
- **`boot/redeploy` reads in one execution what it changed**
  (2026-12-01; `mrepo-base-boot`, `redeploy`): it runs a teardown and
  then a deploy in one execution, and the deploy reads the position the
  teardown changed. XPath reads an mrepo's structure (the variants and
  the shortcuts, in the `avro` layer) once an execution, by design
  (`mrepo-base-xpath`, `query`), so the deploy can read a link torn down
  as still there. Latent: the deploy reads the structure only where its
  position's folder is still there (`child.js`; a position is a folder,
  kept by `.keep`), and the teardown has removed it, so redeploy passes
  (the boot test, the boot module's tests); it would show where a folder
  were left at the position. Were it to show, redeploy leaves the tests'
  surface, flagged, untested, and is fixed in its own right when taken
  up. A teardown and a deploy as two requests are not affected.
- **Structure is registered and read for `main` only** (2026-12-02;
  `mrepo-base-xpath`, `query`, `linkAt`): the walk recognises a link
  (its variant `link`, its shortcut) only at a position in `main`, and a
  node's structure is registered for `main`'s positions only, though the
  `avro` layer keys structure by position across every layer. Affects a
  link or a node's kind in any other layer: not recognised.
- **A runtime's own errors are discarded** (seen 2026-11-29): said on
  stderr (`mrepo-base-runtime`), which its start sends to nothing
  (`mrepo-base-runtime`, `start`; a package's program the same); only a
  stall is kept, beside the mrepo (`runtime-stall.json`). No trace of a
  known error condition outside a request.
- **The runtime package's deployed test failed once, saying nothing**
  (2026-11-28): the registry's deploy in the boot hook, "Failed, nothing
  of it kept", the same line, the same assertions: in the pre-release of
  `haiccing/base-package-runtime`, `/test/deployed`, and in the test
  rig's first stage on the runtime ring, in the cloud session; in
  the registry's deployed test; at a boot, an install by hand from the
  full sources, the commission failed. Its failing line, the boot hook's
  registry deploy, reads the deploying mrepo's manifest through XPath
  (`boot/deploy` an action): to watch. In the boot component's
  `/test/boot`, its case of a type file that is no contract failed at
  "and why, to the type file" (the boot failed at the registry's deploy
  as expected, its reason not the registry's load), or `/test/boot`
  stopped after that same case, no summary reported, nothing said. How
  often: in full pre-releases, only inside the full set, after its other
  units ran, two of three runs, the registry's twice in four; the boot
  component's `/test/boot` twice, once in a rig's stage 1 and once in
  six runs of the boot's test; more often under load. Each time the same
  content passed when run again or alone (`--force`), the deployed test
  alone passing whole each time; at the boot, the second install booted.
  A state left by an earlier unit, or the load, is the likelier cause;
  the cause still unknown, not looked into further yet. A failure that
  says nothing is itself one ("Single concern": a failure says why).
- **A command from outside can be taken in before an mrepo's commission
  is finished** (2026-11-27; every mrepo with a `commission` hook, at
  each start of its runtime, `mrepo-base-runtime`): a runtime opens its
  inbox once its `boot` hook is done, its protocols active by then, and
  runs its commission after, the inbox open. Not the boot mrepo's case:
  it has no commission, the registry's deploy is in its `boot` hook.
  Noted, not changed. Affects a command that arrives while the
  commission runs: what the commission does is not all done yet.
- **The `request` type's `processing` default names `path`**, a field
  it does not have (seen 2026-11-29); harmless, a default.
- **A request waiting on a job waits for ever after a restart, saying
  nothing** (2026-11-29; a job waited for, `exec.wait`,
  `mrepo-base-execute`, its output admitted by the runtime,
  `mrepo-base-runtime`): a job runs in the runtime's memory, and its
  output stays queued there until it is admitted into
  `request/pending/default`; a stop admits nothing queued, so after a
  restart the parent stays waiting, with nothing to complete it.
  Nothing times a waiting request out (the `execute` layer's
  housekeeping, not built). Affects an action that waits on a job when
  its runtime is stopped meanwhile.
- **A boot hook line that sends a command on hangs the boot, saying
  nothing** (2026-11-29; an mrepo's `boot` hook, its hooks record's `boot`,
  and the runtime's way back, `mrepo-base-runtime`): the way back runs
  only while the inbox is open, and the boot hook's lines run before it
  opens, so a request one of them sends a command on from waits and is
  never continued. A commission hook's lines run with the inbox open.
  No boot hook does it today.
- **A file in an inbox folder that does not read stops the mrepo,
  saying nothing to its sender** (seen 2026-11-30, in the request
  module's tests; `mrepo-base-request`, `lib/boxes.js`, `checkpoint`;
  the runtime's pass, `mrepo-base-runtime`): an mrepo's inbox folder
  (`<dir>/haicc/inbox/`) is committed into its inbox layer at the start
  of each of its runtime's passes, each record read as JSON first; a
  file there that is not JSON fails that commit, so every pass fails at
  it: nothing is taken in, executed or continued after it. Its only
  trace is on stderr, which an install discards (the entry above). The
  intake itself completes a record that does not read failed, the error
  inside; the folder's commit before it does not. Not seen from a
  sender: `drop` writes whole, renamed into place.
- **A record with a readable command but not shaped as a request stalls
  the mrepo, saying nothing** (seen 2026-11-30; `mrepo-base-request`,
  the intake): the intake admits a record whose value has a command it
  can read, whatever else it holds; one not shaped as a request then
  fails every pass, recording nothing, and the mrepo takes nothing more
  in. Writers into the inbox are trusted (`base-docs-avro`, "Internal is
  trusted"), and the active packages' own writers always write a whole
  request: not seen from them.
- **An mrepo's first service state is laid by several packages, the last
  one counting** (seen 2026-11-30; the service state topic's first
  record, `runtime/service-state/first.json`, laid by
  `base-package-runtime`, `base-package-service`, `base-package-crud`,
  `base-component-docs` and, once brought over, the other packages that
  define a service-managed mrepo; `mrepo-base-boot`, `lay`, runtime
  config from the last package only): the same first state in each, so
  one copy is enough; harmless today. Some released packages that
  define one (the haicc and peer components, the workbench,
  `base-package-splectral`) still lay `runtime/service.json`, and get no
  service state under the new modules until brought over. Its variant,
  `avro/variants/runtime/service-state`, is laid by the runtime package
  in every mrepo, those with no service too (the boot mrepo, the schema
  registry): a variant at a position nothing writes; read through XPath
  such a position is a topic with no record, none. Noted for review, on
  the backlog.
- **Pending is read in commit order, as a folder** (seen 2026-11-30;
  `mrepo-base-request`, `request`, the queue read by the layer's
  `arrived()`): `request/pending/default` declares no structure (a
  folder, no declared constraints), so its requests are taken in the
  order the layer's commits added them, not by an order a declaration
  says; the same order today, one writer and one commit a request.
- **An XPath query over a topic reads all its records, not its latest**
  (2026-11-30; `mrepo-base-xpath`, `query`): a document topic (the
  links' index, the active protocols, the types held) is a folder of
  records, each the whole document as it was. A topic is read logically
  by its variant, flat or bucketed, from the latest back, so `take(1)`
  there is its latest; the code reads the latest
  (`mycelium-topic-folder`'s `latest`), and the actions' readers take
  the latest so (`latestOf`); a filter over its records still selects
  from every record (`links */value/links[uri='local/host']`), so a link
  removed since is still found in an earlier one. Affects an mrepo's own
  lookups by query.
- **A pass that fails loses the XPath log of the requests in it**
  (2026-12-01; `mrepo-base-execute`, the XPath log): an execution writes
  its request's completed `XPathRequest`s as the request ends; a
  runtime's pass that fails before (`failed`) drops what it held, so
  those queries are in no record. The request's own log still has its
  `batch` entries at `verbose`. At stake: every action-side read is a
  record, the deploy's and the teardown's reads and every `goto`'s too.
- **The registry link's variant is laid in every mrepo, the registry's
  too** (2026-11-30; `base-package-runtime`,
  `mrepo/avro/variants/avro/registry/link.json`), as the service state's
  is: the schema registry has no registry link, so its variant names a
  topic nothing writes there. Harmless: read through XPath such a
  position is a topic with no record, none.
- **Released code imports what moved or went** (2026-11-30;
  `mycelium-topic-folder` took the record helpers and the streaming
  folder, `mrepo-base-request` offering none of them; no export is kept
  for released code): `splectral-server` (`nameOf`),
  `mrepo-base-container` (`linkPath`, gone with the link a file), and
  those that imported `shortcutOf`, `shortcutsAt`, `SHORTCUTS` (now the
  `avro` layer's folder), `linked`, `links`, `relink` from
  `mrepo-base-xpath` (`mrepo-base-swarm`, `mrepo-base-container`,
  `splectral-server`), import names that are no longer there, so their
  packages' bundles built from today's modules do not load (the how-to,
  SPLectral and container packages, the workbench and the components
  that carry them); and released code reads the forms of before
  (`/packages/manifest.json`, `/protocols/<name>.json`,
  `/links/<key>.json`: the container replica, `splectral-server`; a
  node's hidden `.shortcuts.json`, a link's key: `mrepo-base-swarm`,
  `mrepo-base-container`; a node's kind written in its document,
  `{"kind":"swarm"}`, `{"kind":"howtos"}`, read now as the variant at
  its position: `mrepo-base-swarm`; and the how-tos that make a node or
  a kind with `crud/create`, which adds a record to a topic that exists
  and makes no node (`base-package-boot`'s `swarm-peer`, `howtos-node`;
  the examples in `haiccing/base-package-builder`'s `howto/continuation-script` and
  `base-package-haicc`'s `howto/script` and `howto/hop`)). Each stays at
  its last release until it is brought over. No check reads the how-to
  scripts while `mrepo-base-howto` is dormant (its `pending`); `howtos.sh`,
  not run (below), skips with why those a scene child cannot hold
  (`howtos-node` and the two needing the install's own boot mrepo with
  stage 2, crud's `notes` with no package laying `notes`). Since
  2026-12-06, `mycelium-git` takes `runtime` as a plane, not a layer
  (`runtime/inbox`, `runtime/done`; `runtime` alone refused): the
  released modules' own tests in the tree that build a `runtime` layer
  (`mrepo-base-boot`'s `build.test.js` and `deploy.test.js`,
  `mrepo-base-container`'s, and those building an mrepo of the runtime
  package's structure with today's modules) fail; not repaired, their
  packages' bundles keeping their own copies.
- **The released world's end-to-end scripts are not run** (2026-12-06;
  every script in `base-linux-haicc`'s `test/` but `core.sh`, the
  package's own test, and the
  boot component's test, `/test/validate`): they install and exercise
  released packages, not active, so they are not part of validation
  until their packages are brought over (`base-docs-hdlc`,
  "Validation"), nor runnable from a fresh clone, whose sources hold
  the active packages' bundles only; `howtos.sh` reads
  `tools/lib/parked.js`, removed. Affects what they covered (the `haicc`
  command end to end, the boot, a swarm, a component and its pages, the
  how-tos): untested until each comes back.
- **A node with a kind and data: one variant a position** (found
  2026-12-02; for the structure discussion): the documentation has a
  node's kind as the variant at its position (a swarm's,
  `haiccing/base-package-swarm/swarm`) and a node's data as a topic in
  its folder, a topic known by its variant, a record type
  (`<type>/record`); one position has one variant, so a node with both
  is not expressed. Today none has both: crud adds to topics that have
  no kind.
- **Some released packages lay the registry link of before**
  (2026-11-30): the packages that define such an mrepo (the haicc and peer
  components, the workbench, `base-package-splectral`, ...) lay
  `mrepo/avro/registry/link.json`, not
  the laid record `avro/registry/link/first.json`, and no links' index:
  under today's modules their mrepos have no registry link (a type not
  held cannot be requested there) and an empty links' index until a
  deploy adds to it.
- **Some packages do not come up whole deployed alone** (2026-11-30):
  `base-package-service` has no commission, so `initialise`, where its
  info is extracted, does not run; `base-package-warm-boot`'s list holds
  no info package; deployed on their own, the generic `info-in-situ`
  test fails for both, against "A package is deployed on its own and
  tested there" ("Validation"). A package with no list
  (`base-package-info`, `-protocol`, `-boot`, `-haicc`) is its ring
  itself. Until resolved, such a package is tested through the ring that
  holds it (the service package through the runtime's).
- **The install's sources read in five places** (2026-12-02; the fourth
  and the fifth 2026-12-06): `mrepo-base-request`'s `sourcesOf` and `available`
  (`lib/sources.js`), which `info/extract` uses, and the how-to runner,
  finding a how-to's script; the boot's own (`mrepo-base-boot`, `fetch`,
  `available`); the registry's (`mrepo-base-avro-registry`,
  `internal/store`); the minimal boot's (`base-boot-boot`, `deploy`)
  and a package's own unpacking (`base-package-unpack`, `unpack/place`),
  `<work>/sources/` found by position: the same reading, each
  its copy, against "Single concern" ("never copied by hand"): folded
  onto the one helper later.
- **A how-to's scene children share the namespace `local`** (2026-12-03,
  `howto`): a child's unique URI is its parent's namespace and its name,
  the scene's children too (`local/docs`); a how-to deploying a name an
  mrepo of the install has already is refused, `in the way`. None of
  today's does; a namespace a how-to's own (each how-to an install under
  its unique URI) comes with stage 2.
- **A runner runs one how-to at a time, not enforced** (2026-12-03,
  `howto`): two `howto/run` requests at one runner both wait, and the
  second's reset tears down the first's scene in mid-run; a run failing
  after its reset leaves another how-to's stepping on a scene that is
  gone (its failed record not counted). Outside the happy path: one at a
  time, as `howtos.sh` runs them.
- **A reset tears down whatever is linked below the scene** (2026-12-03,
  `howto`): what `haicc/mrepos` lists below it goes, deployed by a line
  or not; and below an mrepo whose runtime died nothing is reachable, so
  what it deployed is left, its folders and its runtimes (the scene
  itself torn down all the same). None of today's how-tos links an mrepo
  it did not deploy.
- **Help fails where the URI does not resolve** (2026-12-03, help's
  stage 2): `help/annotate` reads the position through `exec.xpath`, as
  the command would; a URI the query refuses (a filter it does not
  take) fails the help request, the command's own explanation with it,
  where the command would fail the same way. Affects `--flags help` and
  `help <URI>` on such a URI only.
- **`mycelium-container-document`'s `documents` is misnamed**
  (2026-11-30): the module keeps a folder of documents, a file each, not
  a container document (a document that contains records); the module is
  to be removed with its users (`mrepo-base-request`'s side queues,
  `mycelium-value-avro`, `splectral-server`) in SPLectral's stage 1 (not
  built).
- **A request's elapsed time can be negative** (seen 2026-11-30, once,
  in the local run of `b7d3f00`, `base-component-avro-registry`'s
  pre-release; `mrepo-base-execute`, `processing.metrics.ms`,
  `Date.now() - began`): measured by the wall clock, so a clock step
  backward during an action (the local machine is WSL2, its clock
  adjusted) gives a negative time and fails the test asserting `ms >= 0`;
  not reproduced in five re-runs. Fixed by a monotonic clock, not yet
  done.

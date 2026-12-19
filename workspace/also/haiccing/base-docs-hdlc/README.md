# base-docs-hdlc

The haicc delivery lifecycle: how work is done, from a request to running software.

- **The aim**: full AI autonomy, from a need to running software that
  satisfies it; KISS, consistent rules and self-contained units make it
  possible.
- **The way**: a request, from a person or from `haici`, scheduled,
  built, validated, released, reported back.
- **The team**: an agent does what it can on its own, in its role in a
  diverse team ("Collaboration").
- **The rules**: proposals, questioned in design, followed in
  implementation ("Work", "Two modes").

## Links

- [known-issues](known-issues/)
- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Principles

In engineering terms; each built outside the builder package says where.

- **A request is the unit of change**: work starts as a request and
  grows into its result by execution. What has a history of its own is
  a repository, and its history is the record. Built: an mrepo, its
  requests, its history.
- **Only a request changes a repository**: nothing writes into another
  repository; reading and use go through its API. Built: the inbox, the
  protocols.
- **A state change is visible through a commit**: what changed between
  commits is a transaction in progress, not state. Built: every request
  committed.
- **Every action is idempotent**: an action can be repeated, a repeat at
  most warned of; what it does again is the action's own to say (a
  deploy of what is there does nothing; an `initialise` again adds only
  what is new). A restart, a retry, a commission run again are then
  safe. In part: the boot protocol's deploy and teardown, the service's
  transitions, the container's actions.
- **Self-contained**: a unit carries what it needs and meets its
  environment through its interface only.
  - **Aspects**: code and info; build and runtime; meaning and process.
  - **Levels**: from a package to the platform; at the platform's,
    **control at the boundary**: nothing inside reaches out, what comes
    in passes a boundary process, validated and checked there.
  - **Scope**: the platform's layer of concern, on top of the
    third-party layer.
  - **Built**: a request in
    processing; the download, the boundary process for the sources.
  - **Not yet**: a linked folder is checked nowhere; a pair's container
    image is pulled from inside.
- **A test reads execution data**: execution records; a separate reading
  gives a verdict, a narrative or a diagnosis.
- **Execution is repeatable exactly**: a run records its invocation,
  every state it ran on by commit, its environment and its
  nondeterministic inputs, enough to run it again; metrics and audit are
  then needed only at the boundary. Not built: the records lack the
  environment and the nondeterministic inputs; the third-party code
  and Bare's runtime are taken at their latest.
- **Cascading links**: the link from a context down to a process is
  authoritative, the link back up informative. Built: an mrepo's links;
  the install's registry, the work folder's `mrepos/`.
- **Ids, not versions**: a validated instance gets an id; the commit
  that records it is its place in the history, the authoritative record.
  Built: packages pinned by commit, in CPI's bases and release tags.
- **State in layers, a concern each**: external state on `main`,
  settled: results, notes, designs, decisions; internal state in the other layers, some local to the
  machine, some wider; nothing hidden in code. History is kept as it
  happened: the record. Built: an mrepo's layers.
- **Private instance data in a repository of its own**: a unit
  describes the private data it needs (its config schema, meaning,
  examples) and holds none; a running instance's config, data and
  secrets live in a private repository its operator owns, secrets
  encrypted in it, never hidden state outside it. Not built
  (`base-docs-vision`, "Private data").

## Autonomy

- **Autonomy first.** Collaboration only where it is required: meaning,
  missing or inaccessible information, an exception that halts the
  work. Collaboration is discussion: discuss first, write what has
  settled.
- **Always discussed**: anything touching meaning, the philosophy or a
  settled commitment; a change to the principles or the working
  practices; anything irreversible or outward-facing.
- **Given by step**: where the work has steps, autonomy is given a step
  at a time, widened or narrowed as the record shows.

## Collaboration

- **A diverse team**: humans and AI, each in a role.
  - **Roles**: the human the top-level design and oversight; the AI the
    design, the implementation and the operation; others made when the
    work needs them, a mission each in a sentence (their profiles
    CPI's).
  - **Decided together**: where the two meet, in discussion; what
    settles is ours.
  - **Input, not a decision**: each brings an opinion and a
    recommendation, says a disagreement with the better way; the AI a
    prime user of what is built, its input counting as such.
  - **In a task**: the AI its task leader, the human its collaborator,
    attending to the points that need them.
- **Finish the discussion before building**: a reading of what was said
  is put back in its own words and confirmed before any of it is built.
  Building on an unconfirmed reading, even a mostly right one, costs
  changes after.
- **Point by point, briefly**: short; one question at a time; no walls
  of text. Short answers are read literally: the reading said back in a
  few lines with one example, only what is still open asked.
- **Check before asking**: the code, the documentation, the repositories.
- **Long stretches of planning, then a batch built**: what settles is
  stacked as scheduled work and built when the team agrees, then
  worked through to the end without stopping at each step.

## Single concern

- **Every part has one concern**: a module, a repository, a process, a
  step, a role. A part that grows a second concern is split by concern.
- **One concern, one place**: implemented once, in a module of its own,
  used by the modules that need it, never copied by hand.
- **Shared in development, copied into packages**: a module shared in
  development, copied into each package that needs it; packages share
  nothing at run time, a package replaced as a whole.
- **Validated at the boundary, not inside**: input validated once, where
  it enters, by the one validator for its kind; inside, a request fails
  only when the work cannot be done, saying why.
- **Happy path, exceptions apart**: implementation is the happy path;
  an exception path is processed where appropriate, as a concern of its
  own.
- **Knowledge stays with its concern**: a part knows only what its
  concern needs.
- **What is there is used as it is**: something new is made only where
  nothing does it already; a new platform or application takes the
  platform's protocols and commands as they are and adds only what is
  its own.

## Documentation

- **Written first**: a change's documentation is written final before its
  code.
- **What is built**: once built, it says what was built, nothing more; what
  is not built is the vision's (`base-docs-vision`), or scheduled work.
- **Single-concern pages, each fact once**:
  - **Beside what it documents**: a README in every folder, reached from
    the one above.
  - **Generic and own**: the generic with the builder package; a
    package or a module documents only its own.
  - **Crossing packages**: a concern given its context in the
    structure, so it too has one page.
- **A how-to runs** ("Validation", "Tests and how-tos self-contained").
- **A page in a step's documentation pass is read whole**: every
  statement set beside what is built, not searched for the change in
  hand; a page left behind by an earlier change is found that way.
- **The rules are checked**, not remembered: the README rules, the code
  rules and a package's structure run as tests.
- **Stronger in fewer words**: a change rewrites the statement it
  touches, it does not add to it; a page in as few words as hold it, a
  rule a headline and its short line, its parts enumerated; no prose
  blocks. Detail belongs where it is used: the
  code, the commit, or the task while it is open.
- **Worked from the packages**: the documentation is kept in the
  packages as the implementation goes on, a design still changing
  included. The records where the work is done hold the history: what
  was said, decided, found, scheduled; what settles moves into the
  packages and leaves the records.

## Validation

- **Code and info**:
  - **Info**: what is not code: the hand-written pages (`*.md`),
    `LICENSE`, `package.json`'s `description`, `status`, `pending`,
    `signoff`.
  - **Code**: the rest.
  - **An info change**: no rebuild, no sign-off, no release, a
    documentation package's included; made at any time, into the
    package's next build.
- **The flow**:
  - **Development, in a task's packages**: code in each package the
    task names, each tested within its boundary; other repositories info only; code elsewhere a task of
    its own. The exceptions, their code changed in the task too, no
    build, no release of their own: CPI ("CPI's interface"); the builder
    package; the platform's own third-party repositories, the active packages'
    third-party code from GitHub, taken at its latest.
  - **Done**: a requirement's sign-off tests passed; a requirement comes
    with them.
  - **The package's sign-off**: its tests passed and its closing review
    signed off.
  - **Integration**: the packages whose minimal install includes it,
    deployed and tested, signed off.
  - **Release**: each changed package on its own, once integration is
    signed off ("Products").
  - **Regression**: every active package, regularly.
  - **Several packages**: listed and ordered in one task.
  - **Over the active packages**: only a package whose status is
    `active` is built and tested; one not active stays at its last
    release, its info still updated, and active code never depends on
    it.
- **Tests**:
  - **Where useful**: what is implemented and run ends up in a test
    where useful; full coverage not sought.
  - **Their surface defined first**: what is in, what is left out and
    why, what passing means; from what changed, not every package.
  - **A package deployed on its own and tested there.**
  - **A package tests what it provides**: a test that runs nothing by
    accident fails.
  - **Tests and how-tos self-contained** ("Self-contained"): each
    carries its scene, its steps with their expected answers, and its
    report; run in the validation, a failing one fails the release. A
    how-to is documentation that runs, reviewed by an AI as its user.
  - **A typed value checked against its real type**, in the declaring
    package's test.
  - **A pattern implemented, a how-to naming it.**
  - **The release the authoritative build**: a report current when
    released.

## Products

- **A repository each**: every package and module, at its development
  path, `<org>/<repo>`.
- **Released on its own**: a package built, tested and released from
  the commit it was tested at; nothing waits for the rest, no release of
  everything at once.
- **New repositories are created by a person.**
- **No upgrade in place**: a change in how things are placed or stored
  is a new deploy after a teardown; an update is a new install, reading
  the one before, then a switchover.

## Work

- **Continuous improvement through dialogue**: each member does the
  work as they see it and asks for feedback, not trying to be right
  first time.
- **From vision to work**, three concerns, each its package:
  - **The vision**: the directions not yet ordered (`base-docs-vision`).
  - **The roadmap**: the order: the aim, the priorities, the phases, the
    current phase's plan, the product (`base-docs-roadmap`).
  - **The scheduled work**: requests, from a person or from `haici`, an
    item a task, with the items it pulls in ("CPI's interface").
  - **The way through**: a direction enters the roadmap when it is given
    a place in the order, becomes scheduled work when designed and
    requested, and leaves the vision then.
- **Planned PRINCE2-style, as far as needed**:
  - **Products first, by phases**: the next in detail, later ones in
    outline.
  - **By exception**, within tolerances.
  - **A phase entered** when the one before has proved itself, not by a
    date.
  - **No bureaucracy**: the repositories carry what documents would.
- **Two modes, design and implementation**:
  - **Design**: the proposal, the rules and the documentation
    questioned, to improve them, single concern, KISS and refactoring
    first; a conflict with a rule, or between two rules, raised with
    what a change costs and gains, never worked around; a decision
    written into the page that owns it as it is taken ("Localised, then
    the ripples").
  - **Implementation**: the rules followed as written, not questioned;
    the implementation validated against the documentation; a conflict
    met there back to design, not worked around.
- **Localised, then the ripples**: a change made where it is first,
  what it touches after.
  - **In code**: worked, implemented and tested where it is first;
    integration and the release carried out after, not waited for.
  - **In documentation**: the source first, the one page that owns the
    fact; the ripples, every other place that repeats it or depends on
    it, listed, not edited; then each its own pass, topic by topic, not
    all at once, or marked for later.

## CPI's interface

CPI, continuous platform improvement (`splectrum/engineering-cpi`),
carries this practice out: where the platform's engineering is planned
and recorded, a task at a time.

- **What it deals with**: tasks: a request taken up, planned with the
  collaborator, worked by its task leader and agents, digested.
- **Its input**: the backlog's requests, a line each, the first the
  next, groomed between tasks; a task takes one up at its start, and
  the lines it names, pulled in.
- **Its output**: the repositories changed ("Products"), their release,
  the digest's findings and measure.
- **Every change through a task**: every repository, CPI's own among
  them.
- **Its planning, outside that rule**: its planning list's commits on
  its `main` (CPI's `docs/planning/`): the backlog, the work in
  progress (`wip/`), the sources list (`sources.json`).
- **The rest is CPI's own**: how a task runs, its agents, its
  documentation.

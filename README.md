# digests

The digests of the Claude Code sessions' transcripts: what of the work needed the human, measured to make Claude's work more autonomous.

The design: `dev-tooling` (`base-docs-roadmap`, `tasks/dev-tooling/`,
`design/`); how and when a task is digested, and what of its logs
persists: CPI's `docs/execution/digest.md` (`splectrum/engineering-cpi`).

## Layers

Orphan branches of `engineering-cpi`, merged nowhere.

- `digests`: what is kept: the measures, the types, this page.
- `digest-<yyyy-mm>`: a month's findings and session-digests,
  housekept.

## The records

The platform's layout, so its records move into the dev tooling's
mrepo as they are, each topic's variant laid there, and its types into
that package: a folder a topic, named by its type; a record a file
under its 13-digit offset, in the record envelope
(`base-package-runtime`, `types/record.avsc`), its value's type in
`headers.valueType`, its times ISO 8601 text (`base-docs-avro`, "Data
shapes"); the types in `types/`. A later record of the same key
supersedes. Written by hand until the tooling writes them through the
engine, so each cycle checks every record against its type
(`mycelium-avro`, `valid`).

- `session-digest/`: a segment of a session (key `<session>/<segment>`).
- `finding/`: an observation, pointing to its evidence (key
  `<event>/<kind>/<n>`, `n` counting the observations of one kind in
  one event); its `concerns` names a rule as it stood when the finding
  was made (a rule moved or renamed since, its repository's history
  finds it).
- `measure/`: the measures over a span of segments, derived from its
  findings (key: the span's name, `baseline` the first).
- `types/`: `session-digest.avsc`, `finding.avsc`, `measure.avsc`;
  their URIs `dev-env/digests/<type>`, until the dev tooling's package
  holds them. Drafts until then: changed in place, nothing else reading
  them; a field added with its default (`null`, `[]`), so the records
  before it stay valid as they are; a definition changed leaves the
  earlier records as they were made, each read by the definition it
  was made under; none recounted.

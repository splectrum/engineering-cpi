# engineering-cpi

Continuous platform improvement: where the platform's engineering is planned and recorded.

## Layers

- `main`: the permanent state: where the work stands
  (`where-it-stands.md`), the backlog (`backlog/`), the model task
  (`model-task/`), the record of the work.
- `task/<label>`: a work in progress, transient: a fresh branch holding
  a copy of `model-task/` and the task's work.
- `digests`: the digests kept, the measures and the types (the
  `digests` README).
- `digest-<yyyy-mm>`: a month's findings and session-digests,
  housekept (the `digests` README).

## The sources

Each package and module in its own repository (`haiccing/…`,
`splectrum/…`, `pear-full-square/…`); the rules in
`haiccing/base-docs-hdlc`.

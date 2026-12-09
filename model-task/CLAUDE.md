# CLAUDE.md

Follow the rules. This layer is one task's. Where to look:

- The task: `steps.md`; its plan: `plan.md`.
- Its package and additional repositories: `workspace/`; what it
  changes is made there only, never in `sources/`.
- The rules: `haiccing/base-docs-hdlc`'s `README.md` (public, cloned
  read-only to `/home/user/haiccing/base-docs-hdlc`; once `sources/`
  is filled, also in `engineering-cpi`'s
  `sources/code/haiccing/base-docs-hdlc`); where this task changes it,
  its copy in `workspace/also/` from step 6.
- Its commits: `commit.js`, at the commit points (`steps.md`'s notes).
- Every package and module, read-only, and the latest release:
  `engineering-cpi`'s `sources/` (`scripts/sources.sh`, step 3).
- The backlog, the record of the work and this model: `engineering-cpi`'s `main`.

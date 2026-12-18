# The builder's structure (item 1)

The task leader, 2026-12-18: `haiccing/base-package-builder` (c430306) against `haiccing/base-engineering-cpi` (2f4d028), set up in the workspace; modules apart.

## Paths

- **The root**: `LICENSE`, `README.md`, `package.json`, `main.js` in both; `run.js` in the builder only.
- **`handlers/`**: the builder `README.md` and the old per-action records (`bundle/*.json`); the package `README.md` and `mapping.json`.
- **`protocols/`**: the package only.
- **`modules/`**: `README.md` and `third-party.json`, generated, in both; the modules apart.
- **`test/`**: `README.md`, `run.js`, `full.json`, `validate.json`, `validate-in-situ.json`, byte for byte the same in both.
- **`test/generic/`**: the seven generic tests, the same in both.
- **`test/specific/`**: the builder's `handlers`, `pre-release`; the package's `principal`; each its own `README.md`.
- **`test-reports/`**: `README.md` the same in both; `full.json`, `full.md` generated, each the package's own.

## Facts

- **The builder package behind its module**: its own `handlers/` still holds the per-action records the builder module replaced with `mapping.json` (`cpi-package-docs`), and it has no `protocols/`; only its generic layer was pushed to it.
- **Generated files in shared folders**: `main.js`, `modules/README.md`, `modules/third-party.json`, `test-reports/full.*`.
- **A file in one package only, in a shared folder**: the builder's `run.js` at the root.

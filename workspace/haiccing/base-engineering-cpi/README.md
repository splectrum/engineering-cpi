# base-engineering-cpi

CPI's functionality as a package: a task's actions on its layer, and the planning list's on CPI's `main`.

## Links

- [protocols](protocols/)
- [handlers](handlers/)
- [modules](modules/)
- [test](test/)
- [test-reports](test-reports/)

## Usage

- **A task's action**: `bare base-engineering-cpi.bundle cpi/task/<action> [args...] [--x=y]`.
- **The planning list's action**: `bare base-engineering-cpi.bundle cpi/plan/<action> [args...] [--x=y]`.
- **dry-run**: every action takes `--dry-run`, doing everything but what writes or runs.
- **A standalone run**: with `HAICC_BUILD` set, an action runs only when its mapping entry's `build` holds.

## Package

- **Protocols**: `cpi/task` and `cpi/plan`, under the base context `cpi`, described in `protocols/`.
- **The mapping**: `handlers/` maps each action to its handler.
- **The dispatcher**: `main.js`, the bundle's main, generated from the mapping.
- **Its modules**: `base-engineering-cpi`, `base-engineering-cpi-task` and `base-engineering-cpi-plan`, its principal modules.
- **What it carries**: fourteen modules, its three and the eleven they use, listed in `modules/`.
- **Third-party code**: `modules/node_modules/`, present in the bundle only.
- **Its base**: `haiccing/base-package-builder`.
- **Its folders**: declared owned within the builder's: `handlers/mapping/`, `protocols/cpi/`, `test/specific/` and `test-reports/<set>/`.
- **No mrepo side**: no `protocol.js`, no structure at deploy.
- **Known issue**: CPI's scripts and these handlers carry the same functionality until CPI runs on the handlers alone.

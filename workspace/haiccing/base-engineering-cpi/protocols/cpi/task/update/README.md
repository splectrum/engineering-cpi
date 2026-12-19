# cpi/task/update

Brings a package up from sources before test, its modules and its base folders, each base recorded.

## Request

- **Form**: `cpi/task/update <org>/<package> [--bases]`.

## Input

- **package**: the package, a package of the task, as `<org>/<package>`.
- **bases**: records the bases of a package made in the task, its modules' and its base package's, nothing compared or replaced.

## Output

- **Brought up**: the package's modules, and its base folders where it names a base, that differ from sources, copied into the workspace as they are, by the builder's `bundle/module-update` and `bundle/base-update`.
- **The bases recorded**: the commit taken of each module and of the base package, in `workspace/bases.json`.

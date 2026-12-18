# cpi/task/update

Brings in a package's moved-on modules as they are, each module's base recorded.

## Request

- **Form**: `cpi/task/update <org>/<package> [--bases]`.

## Input

- **package**: the package, a package of the task, as `<org>/<package>`.
- **bases**: records the bases of a package made in the task, nothing compared or replaced.

## Output

- **The modules brought in**: the package's moved-on modules copied into the workspace as they are, each base recorded.

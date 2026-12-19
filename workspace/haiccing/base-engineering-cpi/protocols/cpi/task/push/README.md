# cpi/task/push

Pushes a package's signed-off change into its repositories.

## Request

- **Form**: `cpi/task/push [<org>/<package>] <signed-off commit> [--also-only]`.

## Input

- **package**: the package, a package of the task, as `<org>/<package>`, left out with `--also-only`.
- **signed-off commit**: the layer's commit signed off, the last commit line's.
- **also-only**: pushes the additional repositories alone, no package given.

## Output

- **The change pushed**: the package and its additional repositories pushed into local's copies, then its package sign-off.
- **Its modules apart**: a changed module goes by push request after release.

## Known issues

- **Known issue**: local's copies, the checks before pushing and a rerun need a how-to.

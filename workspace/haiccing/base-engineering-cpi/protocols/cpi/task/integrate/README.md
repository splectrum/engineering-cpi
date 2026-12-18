# cpi/task/integrate

Integrates a pushed package with the packages that install it, then signs its integration off.

## Request

- **Form**: `cpi/task/integrate <org>/<package>`.

## Input

- **package**: the package, a package of the task, as `<org>/<package>`.

## Output

- **The package integrated**: the pushed package pre-released, the packages that install it run, then its integration sign-off pushed.

## Known issues

- **Known issue**: how the installing packages are found and run needs a how-to.

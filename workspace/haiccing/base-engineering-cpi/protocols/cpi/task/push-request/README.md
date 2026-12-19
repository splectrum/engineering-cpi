# cpi/task/push-request

Sends a package's changed modules and its base folders by push request, from the release built in the task.

## Request

- **Form**: `cpi/task/push-request <org>/<package>`.

## Input

- **package**: the package, a package of the task, released at release, as `<org>/<package>`.

## Output

- **The modules**: each changed module written into local's copy of its repository by the builder's `bundle/module-push`, committed and pushed to its `main`.
- **The base folders**: where the package names a base, written into local's copy of the package's base package by the builder's `bundle/base-push`, committed and pushed to its `main`.
- **Same**: a module or a base package with nothing to send, said.

## Known issues

- **Known issue**: a module moved on after the release is built has no route yet; it needs a how-to.
- **Known issue**: a base package's `main` moved on since the package took it is not checked before its folders are written over it.
- **Known issue**: the cascade to a base package's own base has no step yet, a process issue needing a how-to.

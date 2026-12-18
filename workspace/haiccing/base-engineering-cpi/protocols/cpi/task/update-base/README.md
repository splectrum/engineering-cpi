# cpi/task/update-base

Brings a repository's copy up to its `main` once `main` has moved on from its base.

## Request

- **Form**: `cpi/task/update-base <org>/<name>`.

## Input

- **repository**: a package or an additional repository of the task, as `<org>/<name>`.

## Output

- **The base brought up**: the repository's copy in the workspace brought to its `main`, its base recorded.

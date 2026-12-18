# cpi/task/setup

Brings a repository into the task's workspace with its base recorded.

## Request

- **Form**: `cpi/task/setup <org>/<name> [--also] [--new]`.

## Input

- **repository**: the repository, as `<org>/<name>`.
- **also**: an additional repository, not a package of the task.
- **new**: with **also**, a new repository whose base is git's empty tree.

## Output

- **The repository set up**: the package, or the additional repository, copied into the task's workspace, its base recorded.

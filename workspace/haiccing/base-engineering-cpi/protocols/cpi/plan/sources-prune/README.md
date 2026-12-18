# cpi/plan/sources-prune

Keeps haicc's list of source folders to the folders that are there, after a task.

## Request

- **Form**: `cpi/plan/sources-prune [--at=<folder>]`.

## Input

- **at**: a folder in the CPI checkout, the current folder by default.

## Output

- **The folders kept**: haicc's list of source folders kept to the folders in `sources/`.

# cpi/task/close

Closes a task's layer by deleting the branch `task/<label>` on origin.

## Request

- **Form**: `cpi/task/close <label> [--at=<folder>]`.

## Input

- **label**: the task's label, lowercase letters, digits and dashes.
- **at**: a folder in CPI's checkout, the current folder by default.

## Output

- **The layer closed**: the branch `task/<label>` deleted on origin.

# cpi/task/open

Opens a task's layer, the branch `task/<label>` made from `main`'s `model-task/`.

## Request

- **Form**: `cpi/task/open <label> [--at=<folder>]`.

## Input

- **label**: the task's label, lowercase letters, digits and dashes.
- **at**: a folder in CPI's checkout, the current folder by default.

## Output

- **The layer opened**: the branch `task/<label>` made from `main`'s task template, its step log empty, pushed.

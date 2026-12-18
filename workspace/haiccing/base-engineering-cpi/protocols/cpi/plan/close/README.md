# cpi/plan/close

Closes a task after it ends, removing its block from `wip/` with every line beneath it.

## Request

- **Form**: `cpi/plan/close <label> --message=<summary> [--at=<folder>]`.

## Input

- **label**: the task's label.
- **message**: the commit's message, the task's summary, required.
- **at**: a folder in the CPI checkout or a layer's worktree, the current folder by default.

## Output

- **The task closed**: the task's block removed from `wip/`, committed and pushed to `main`.

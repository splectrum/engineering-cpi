# cpi/plan/pull

Pulls a backlog line into a task in progress, moving it beneath the task in `wip/`.

## Request

- **Form**: `cpi/plan/pull <label> <item> --message=<text> [--at=<folder>]`.

## Input

- **label**: the task's label.
- **item**: the backlog line's label.
- **message**: the commit's message, required.
- **at**: a folder in the CPI checkout or a layer's worktree, the current folder by default.

## Output

- **The line pulled in**: the backlog line moved beneath the task in `wip/`, committed and pushed to `main`.

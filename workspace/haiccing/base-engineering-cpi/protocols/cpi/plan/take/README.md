# cpi/plan/take

Takes a task up before it starts, moving its backlog line and the lines it pulls in to `wip/`.

## Request

- **Form**: `cpi/plan/take <label> --message=<text> [--at=<folder>]`.

## Input

- **label**: the task's label.
- **message**: the commit's message, required.
- **at**: a folder in the CPI checkout or a layer's worktree, the current folder by default.

## Output

- **The task taken up**: the task's line and the lines it pulls in moved to `wip/`, committed and pushed to `main`.

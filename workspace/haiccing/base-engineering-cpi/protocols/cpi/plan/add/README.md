# cpi/plan/add

Writes a line into CPI's backlog, at its top or before a backlog line.

## Request

- **Form**: `cpi/plan/add <label> <text> --message=<text> [--before=<label>] [--at=<folder>]`.

## Input

- **label**: the new line's label.
- **text**: the new line's text, on one line, which may end with a closing clause naming the backlog lines it pulls in.
- **message**: the commit's message, required.
- **before**: the label of the backlog line to put the new line before, the backlog's top by default.
- **at**: a folder in the CPI checkout or a layer's worktree, the current folder by default.

## Output

- **The line added**: the line written into the backlog, committed and pushed to `main`.

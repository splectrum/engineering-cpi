# cpi/task/commit

Runs a commit line: what came before it committed from the layer's root and pushed.

## Request

- **Form**: `cpi/task/commit [<note>]`.

## Input

- **note**: the commit's note, the last closed line's note by default.

## Output

- **The layer committed**: what came before the commit line committed and pushed, its `done` appended to the step log.

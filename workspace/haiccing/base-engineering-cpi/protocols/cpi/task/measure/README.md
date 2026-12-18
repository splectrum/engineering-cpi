# cpi/task/measure

Measures a task's steps from its layer's logs: time spent, tool runs and failures per step.

## Request

- **Form**: `cpi/task/measure [--at=<folder>]`.

## Input

- **at**: the layer's folder, the current folder by default.

## Output

- **The steps measured**: per step its time, its tool runs and its failures, attached as `measure`.

# cpi/plan/next

Says each task in progress and its next line, or the backlog's first line when none is in progress.

## Request

- **Form**: `cpi/plan/next [--at=<folder>]`.

## Input

- **at**: CPI's main checkout, the current folder by default.

## Output

- **Where the planning stands**: each task in progress with its next line, or else the backlog's first line.

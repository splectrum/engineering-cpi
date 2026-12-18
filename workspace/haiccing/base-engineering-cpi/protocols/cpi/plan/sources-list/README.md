# cpi/plan/sources-list

Rebuilds the sources list from `gh`: the repositories of CPI's organisations.

## Request

- **Form**: `cpi/plan/sources-list --message=<text> [--at=<folder>]`.

## Input

- **message**: the commit's message, required.
- **at**: a folder in the CPI checkout, the current folder by default.

## Output

- **The sources list written**: the organisations' repositories written to the sources list, committed and pushed to `main` when it changed.

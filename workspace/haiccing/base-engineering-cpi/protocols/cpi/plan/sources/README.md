# cpi/plan/sources

Brings CPI's `sources/` to its sources list: the clones, the root over them and the release.

## Request

- **Form**: `cpi/plan/sources [--refresh] [--fetched=<org>/<repo>] [--at=<folder>]`.

## Input

- **refresh**: brings every part up to date, for the planning list's sources update only.
- **fetched**: a repository fetched already, counted with those fetched here.
- **at**: a folder in the CPI checkout, the current folder by default.

## Output

- **The sources brought up**: CPI's `sources/` brought to its sources list.

# test/sources-prune/

The tests of `sources-prune`.

## Fixtures

- **Fixtures**: a stand-in CPI, its `sources/` a link to a scratch folder, haicc a stand-in.

## Tests

- **cpi/plan/sources-prune**: each folder entry gone taken off by haicc, said; the folders there and the other sources kept; sources/ the link resolved.
- **cpi/plan/sources-prune**: every folder there, nothing pruned, haicc not called.
- **cpi/plan/sources-prune**: sources/ or its list not there, thrown, nothing pruned; a usage refused.
- **cpi/plan/sources-prune --dry-run**: the folders to take off said, haicc not called.

## Left out

- **haicc's real list of source folders**: the planning list's, after a task.

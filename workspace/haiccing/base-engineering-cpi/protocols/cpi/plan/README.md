# cpi/plan

The planning list's actions on CPI's `main`, between tasks.

## Links

- [next](next/): says each task in progress and its next line, or the backlog's first line.
- [add](add/): writes a line into the backlog.
- [take](take/): moves a task's backlog line and the lines it pulls in to `wip/`.
- [pull](pull/): moves a backlog line beneath a task in progress.
- [close](close/): removes a task's block from `wip/`.
- [sources](sources/): brings `sources/` to the sources list.
- [sources-list](sources-list/): rebuilds the sources list from CPI's organisations.
- [sources-prune](sources-prune/): keeps haicc's list of source folders to the folders there.
- [platform-state](platform-state/): writes the Platform State Report.

## Concepts

- **Backlog**: `backlog/README.md` on `main`, the lines of work not yet taken up.
- **Backlog line**: a line of work, ``- `<label>`: <text>``.
- **wip/**: `wip/README.md` on `main`, the tasks in progress.
- **Pulling in**: a backlog line moved beneath a task in progress.
- **sources/**: CPI's working folder of clones, the release set and the report, never committed.
- **Sources list**: `scripts/sources.json`, the repositories `sources/` clones.
- **Release set**: `sources/release/`, each package's latest release.
- **Platform State Report**: `sources/platform-state/`, the state of every package and module.

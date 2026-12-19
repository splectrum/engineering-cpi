# base-engineering-cpi-plan

The handlers of the protocol `cpi/plan`: the planning list's actions on CPI's `main`.

## Links

- [external](external/)
- [test](test/)

## Module

- **Its handlers**: one per action of `cpi/plan`, each a function named for its action, exported by `index.js`.
- **The mapping**: the package's `handlers/mapping/mapping.json` joins each action to its handler here.
- **Shared code**: imported by name from `base-engineering-cpi`.
- **The pages validated once**: the backlog and `wip/` are read through one validator, and no action leaves them invalid.
- **Their own commits**: `add`, `take`, `pull`, `close` and `sources-list` commit the pages they wrote alone and push them to `main`.
- **A refused push**: stopped, nothing forced, and a rerun pushes what was left committed.
- **The organisations**: read from CPI's `orgs.json` alone.
- **No guard**: no handler checks another action's state, the sequence being the task leader's.
- **dry-run**: every handler implements it.
- **Known issue**: CPI's planning scripts carry the same work until CPI runs on the handlers alone.

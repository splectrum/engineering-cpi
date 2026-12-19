# base-engineering-cpi-task

The handlers of the protocol `cpi/task`: a task's actions on its layer.

## Links

- [external](external/)
- [test](test/)

## Module

- **Its handlers**: one per action of `cpi/task`, each a function named for its action, exported by `index.js`.
- **The mapping**: the package's `handlers/mapping/mapping.json` joins each action to its handler here.
- **Shared code**: imported by name from `base-engineering-cpi`.
- **Each action its own**: no handler calls another action, `commit` appending its own `done`.
- **Its own commits**: an action's commit is a library call, `push`'s, `push-request`'s and `integrate`'s in local's own copies.
- **The info-only check**: made once, at `commit`, where a change enters the layer's history.
- **No guard**: no handler checks another action's state, the sequence being the task leader's.
- **dry-run**: every handler implements it.
- **Known issue**: CPI's scripts carry the same work until CPI runs on the handlers alone.

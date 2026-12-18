# external/

The module's handlers, one per action of `cpi/plan`.

## Links

- [next](next/)
- [add](add/)
- [take](take/)
- [pull](pull/)
- [close](close/)
- [sources](sources/)
- [sources-list](sources-list/)
- [sources-prune](sources-prune/)
- [platform-state](platform-state/)

## Handlers

- **A handler**: `fn(exec, form)`, named for its action, the form `{ protocol, action, uri, args, flags }`.
- **Logging**: through `exec.log` and `exec.step`, its events in JS style.
- **Its answer**: in natural language, the outcome first, a failure thrown.

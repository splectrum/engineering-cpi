# external/

The module's handlers, one per action of `cpi/task`.

## Links

- [next](next/)
- [route](route/)
- [check](check/)
- [measure](measure/)
- [log](log/)
- [open](open/)
- [commit](commit/)
- [close](close/)
- [setup](setup/)
- [update](update/)
- [update-base](update-base/)
- [test](test/)
- [push](push/)
- [integrate](integrate/)
- [publish](publish/)

## Handlers

- **A handler**: `fn(exec, form)`, named for its action, the form `{ protocol, action, uri, args, flags }`.
- **Logging**: through `exec.log` and `exec.step`, its events in JS style.
- **Its answer**: in natural language, the outcome first, a failure thrown.

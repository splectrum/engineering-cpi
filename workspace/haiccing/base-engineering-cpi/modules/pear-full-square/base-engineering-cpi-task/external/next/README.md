# next

The handler that implements `cpi/task/next`.

## Signature

- **Function**: `next(exec, { flags })`, exported by the module.

## Attachments

- **next**: the line to run, `{ position, step, directive, side, label, what, action, awaiting, last }`, or `{ evaluate, command, last }`, `{ halted, command, last }`, `{ unnamed, last }`, `{ line: null, last }` at the list's end.
- **unplaced**: the entries the walk could not place, `[{ entry, event, step, note }]`, attached only when there are some.

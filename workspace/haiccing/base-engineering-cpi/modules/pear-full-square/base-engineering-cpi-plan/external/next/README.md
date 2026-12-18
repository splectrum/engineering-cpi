# next

The handler that implements `cpi/plan/next`.

## Signature

- **Function**: `next(exec, { flags })`, exported by the module.

## Attachments

- **tasks**: a task each, `{ label, ref, commit, date, said, next, unplaced }`, or `{ label, problem }`.
- **backlog**: with none in progress, the backlog's first line, `{ label, text }`, or `null`.

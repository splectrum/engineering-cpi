# test/cpi-task/

The tests of the reading actions and `log`: `next`, `route`, `check`, `measure`, `log`.

## Fixtures

- **Fixtures**: stand-in layers, lines of a task's copy of the template.

## Tests

- **cpi/task/next**: the next line not yet logged, by its label, its action said, nothing written.
- **cpi/task/next**: a failure, its evaluation to add; a halt; the command `cpi/task/route --evaluate`.
- **cpi/task/next**: an evaluation next, its outcome to log, the route's command `cpi/task/route`.
- **cpi/task/next**: not a task's layer, CPI's main or neither, thrown.
- **cpi/task/route**: a failure's evaluation printed; the route the failed line carries, after it; nothing written.
- **cpi/task/check**: well formed, its lines and its log's entries; a malformed line named.
- **cpi/task/measure**: a layer measured, per step, nothing written; not a layer thrown.
- **cpi/task/log**: an entry appended, its event, label, by and note the arguments; the optional fields flags, typed; nothing before it rewritten.
- **cpi/task/log**: refused at its boundary, or by append's shape check, nothing written; not a task's layer.
- **cpi/task/next**: an entry out of order never stopping it: the next line from the placed entries, the unplaced reported beside it, warned; nothing written.
- **cpi/task/next**: an entry out of order after a failure, or after an evaluation's route, the answer from the placed entries: the failure's own note, the route hint kept.
- **cpi/task/route and cpi/task/measure**: on the entries placed, one out of order passed over; measure saying it left out.
- **cpi/task/check**: each entry's shape checked itself, a bad one named by its line; an entry out of order not judged.
- **cpi/task/route, check and measure**: not a task's layer, CPI's main or neither, thrown as cpi/task/next.
- **cpi/task/log --dry-run**: the entry checked, nothing appended to the step log.

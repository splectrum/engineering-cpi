# measure

The handler that implements `cpi/task/measure`.

## Signature

- **Function**: `measure(exec, { flags })`, exported by the module.

## Attachments

- **measure**: the measures, `{ steps, between, total, toolLog }`, `steps` a step each `{ step, group, directive, timeMs, runs, runsMs, failed, runsNotOk }`, `between` the runs with no step `{ runs, runsMs, runsNotOk }`, `total` the totals `{ from, to, timeMs, runs, runsMs, failed, runsNotOk }`.

# cpi/task/log

Appends an entry to a task's step log.

## Request

- **Form**: `cpi/task/log <event> <label> <by> <note> [--with=<who>] [--outcome=<outcome>] [--signed-off=<true|false>] [--at=<folder>]`.

## Input

- **event**: what happened, one of `done`, `skipped`, `signed-off`, `failed` or `checkpoint`.
- **label**: the line's label, with its pointer where it has one, as one argument.
- **by**: who did it.
- **note**: what was done, in a few words.
- **with**: who worked on it alongside.
- **outcome**: the outcome an evaluation's or a checkpoint's entry records.
- **signed-off**: `true` or `false`, whether the line ended signing off.
- **at**: the layer's folder, the current folder by default.

## Output

- **The entry appended**: the entry, appended to the task's step log.

## Known issues

- **Known issue**: a step's pointer needs a how-to.

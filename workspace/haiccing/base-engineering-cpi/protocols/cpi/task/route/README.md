# cpi/task/route

Prints the lines of a route to add directly after a task's position.

## Request

- **Form**: `cpi/task/route [<line> ...] [--evaluate] [--route=<item>,...] [--item=<n>] [--label=<label>] [--at=<folder>]`.

## Input

- **lines**: the lines to print as given, the route's own when none are given.
- **evaluate**: prints instead the evaluation line for a failure at the position.
- **route**: the route to print, the position's line's own route by default, the failed line's after an evaluation.
- **item**: the number of the plan's item an `item` route drafts, the plan's last item by default.
- **label**: the label of the line drafted for that item, the item's title by default.
- **at**: the layer's folder, the current folder by default.

## Output

- **The route's lines**: the lines to add directly after the task's position, printed, nothing written.

## Known issues

- **Known issue**: the `item` route needs a how-to.

# test/specific/principal/

Tests that the package's principal modules load and that each action is in the mapping.

## What it checks

- **Loading**: `base-engineering-cpi`, `base-engineering-cpi-task` and `base-engineering-cpi-plan` load from `modules/` as the bundle packs them.
- **The actions**: each `cpi/task` and `cpi/plan` action is an entry of the mapping, `build` true and `runtime` false.
- **Their handlers**: each entry's handler is a function its module exports.
- **Dry runs**: every action's dry run reaches its handler and runs nothing.

## Not here

- **What each action does**: the modules' own unit tests.

# update

The handler that implements `cpi/task/update`.

## Signature

- **Function**: `update(exec, { args, flags })`, exported by the module.

## Attachments

- **update**: the package updated, `{ package, moved, base, noteRemoved }`: `moved` the modules replaced, empty for a package without `modules/`; `base` the base folders written, absent where the package names no base.
- **update with bases**: `{ package, recorded, kept }`, the bases recorded.

# base-diff

The handler of `bundle/base-diff`: a package's bundle against its base's repository.

## Function

- **Form**: `baseDiff(exec, { args, flags })`.
- **The folders**: the base folders, each package's `owns` read down the chain from the bundle's `package.json`.

## Boundary

- **Checked once**: the bundle a bundle, the base a folder holding the repository the bundle's `base` names; refused otherwise.

## Exceptions

- **None of its own**: it writes nothing.
- **In doubt, the caller's**: whether a hidden folder that differs is a merge, and a conflict with its merge task, are the caller's.

## Dry run

- **The same run**: it writes nothing, a dry run the same.

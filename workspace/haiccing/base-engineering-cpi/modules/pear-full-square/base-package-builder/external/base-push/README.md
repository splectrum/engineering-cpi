# base-push

The handler of `bundle/base-push`: a package's changes written into its direct base's copy.

## Function

- **Form**: `basePush(exec, { args, flags })`.
- **The folders**: the base folders, written into the direct base's copy, the subfolders the package declares owned kept on both sides.
- **Straight only**: it writes the bundle's folders as they are, never merges.

## Boundary

- **Checked once**: the bundle a bundle, the base a folder holding the repository the bundle's `base` names; refused otherwise.

## Exceptions

- **None of its own**: a conflict and its merge task are the caller's.

## Dry run

- **Nothing written**: what it would write, said.

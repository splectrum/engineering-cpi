# bundle/base-diff

A package's bundle against its base's repository, by the base folders.

## Request

- **Form**: `bundle/base-diff <bundle> --base=<folder>`.

## Input

- **bundle**: the package's bundle.
- **base**: a copy of its base's repository, in sources or local's.

## Output

- **Same or differs**: the base folders, a line a file added, removed or changed.
- **A merge may be in play**: each base folder the package's owned folder hides, where the two differ.

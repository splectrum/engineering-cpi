# bundle/base-push

A push request of a package's changes to its direct base, from its bundle.

## Request

- **Form**: `bundle/base-push <bundle> --base=<folder>`.

## Input

- **bundle**: the package's release, built in the task.
- **base**: local's copy of its direct base's repository.

## Output

- **Written**: the base folders, written into the base's copy, a line a file.
- **Nothing committed**: the copy left written, its commit and push the caller's.

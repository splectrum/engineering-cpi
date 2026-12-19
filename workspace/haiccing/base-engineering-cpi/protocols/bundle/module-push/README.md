# bundle/module-push

A push request of a package's changed modules, from its bundle.

## Request

- **Form**: `bundle/module-push <bundle> --modules=<folder>`.

## Input

- **bundle**: the package's release, built in the task.
- **modules**: the folder holding local's copy of each module's repository, `<org>/<module>`.

## Output

- **Same or written**: each platform module the bundle carries against its repository's copy, a changed one written over it as it is.
- **Nothing committed**: each copy left written, its commit and push the caller's.

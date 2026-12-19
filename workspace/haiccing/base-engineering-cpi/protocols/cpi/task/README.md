# cpi/task

A task's actions on its layer, a branch `task/<label>`.

## Links

- [next](next/): says the next line not yet logged.
- [route](route/): prints a route's lines or a failure's evaluation line to add after the position.
- [check](check/): checks the format of the list and of the log.
- [measure](measure/): measures each step's time, tool runs and failures from the logs.
- [log](log/): appends an entry to the log.
- [open](open/): opens a task's layer from `main`'s model task.
- [commit](commit/): runs a commit line, committing and pushing the layer.
- [close](close/): closes a task's layer by deleting its branch.
- [setup](setup/): brings a repository into the workspace with its base recorded.
- [update](update/): brings a package up from sources before test, its modules and its base's folders.
- [update-base](update-base/): brings a repository's copy up to its moved-on `main`.
- [test](test/): pre-releases a package over the workspace and tests it.
- [push](push/): pushes a package's signed-off change into its repositories.
- [push-request](push-request/): sends a package's changed modules and base folders by push request from its release.
- [integrate](integrate/): deploys and tests the packages including a pushed package, then signs off its integration.
- [publish](publish/): releases a package on its own with `gh`.

## Concepts

- **List**: the layer's `steps.md`, a line a step.
- **Line**: a step of the list, named by its label.
- **Directive**: how a line runs: `C` with the collaborator, `A` autonomous, `N/A` skipped.
- **Side**: where a line runs: `cloud` or `local`.
- **Log**: the layer's `steps.jsonl`, an entry a line of JSON, appended only.
- **Position**: the line where the task stands.
- **Commit line**: a line labelled `commit`, committing and pushing the layer.
- **Evaluation**: a line added after a failure, deciding to resume, route or halt.
- **Route**: the lines a line names to add after the position.
- **Sign-off**: the step log's `signed-off` entry, a review line's done.
- **Checkpoint**: the collaborator's entry closing a `C` line.
- **Workspace**: the layer's `workspace/`, the copies of the task's packages and additional repositories.
- **Package of the task**: a package the task works on.
- **Additional repository**: a repository the task changes beside its packages.
- **Base package**: the package a package is built on, named in its `package.json`'s `base`.
- **Base**: the commit a repository's copy was taken from.
- **Principal module**: a module the package names as its own.
- **Package sign-off**: `signoff.package` in a package's `package.json`, the commit pushed.
- **Integration sign-off**: `signoff.integration` in a package's `package.json`, the commit integrated.

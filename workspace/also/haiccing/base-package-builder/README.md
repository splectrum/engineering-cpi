# base-package-builder

The one-package tools: a package assembled, bundled and pre-released; its actions on bundles; the base of every package.

## Links

- [handlers](handlers/)
- [protocols](protocols/)
- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Usage

- **Pre-release**: `bare base-package-builder.bundle bundle/run pre-release <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...]`.
- **Assemble**: `bare base-package-builder.bundle bundle/run assemble <package folder> [--root=<folder>]`.
- **Bundle**: `bare base-package-builder.bundle bundle/run bundle <package folder> [--out=<folder>] [--org=<org>] [--root=<folder>] [--hosts=<platform>,...]`.
- **An action**: `bare base-package-builder.bundle bundle/<action> <args>`, each action's page at `protocols/bundle/<action>/`.
- **The root**: `--root=<folder>`, the root the packages are built from, its workspaces, platforms, `node_modules` and lockfile, its `sources/` the default out; the current folder by default.
- **The hosts**: `--hosts`, the platforms a bundle's addons are resolved for, the root's by default.
- **The organisation**: `--org`, a bundle's organisation, the package's folder's by default.
- **A tool's answer**: one line of JSON a package.
- **An action's answer**: one answer.
- **Refused**: a missing or unknown name, exit 2.
- **A standalone run**: with `HAICC_BUILD` set, an action's `build` flag checked.

## Package

- **run.js**: the program, taking the tool's name and handing the rest to the module's function of that name (`preRelease`, `assemble`, `bundle`).
- **main.js**: the dispatcher, the bundle's main, generated from `handlers/mapping/mapping.json`.
- **The program**: `bundle/run`, meanwhile `/run`.
- **What it carries**: its module and the test modules, `mrepo-base-info` and `pkgm-base-check`, as every package carries them.
- **Principal**: of its module and of `pkgm-base-check`.
- **The base of all**: every package's base, down its chain; it names no base of its own.
- **Its folders**: it declares its top folders owned, `handlers/`, `protocols/`, `test/` and `test-reports/`.
- **The rules**: how a package takes those folders and sends a change back, `base-package-builder`, its README.
- **The tools**: what each tool does, `base-package-builder`, its README.
- **No mrepo side**: an app is not linked into an mrepo.

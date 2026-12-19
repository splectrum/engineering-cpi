# bundle

The builder's context: a package built, bundled and released, and what passes between a package, its base and its modules.

## Concepts

- **Bundle**: a package built into one file.
- **Release**: a bundle tested and released, a package's runtime state.
- **Sources**: the repositories as they are, a package's, its base's and its modules', the state before test.
- **Base**: the package a package is built on, named in its `package.json`'s `base`.
- **Owned folder**: a named folder a package declares in its `package.json`'s `owns`, with its subfolders.
- **Base folders**: every folder of the base's repository but `modules/`, less the folders the package declares owned, each without the subfolders the package declares owned below it.
- **Platform modules**: the modules under `modules/<org>/<module>`, the third-party code in `modules/node_modules/` apart.
- **Push request**: a change taken from a bundle, written into local's copy of a repository, committed and pushed to its `main` by the caller.
- **Merge**: a change a base takes from a derived package's bundle, in a merge task of its own.
- **Update**: a change taken into a package from sources, before test.

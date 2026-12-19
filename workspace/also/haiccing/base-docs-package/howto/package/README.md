# package

A new package, a clone of the builder package with a specific layer of its own.

Pattern: package

A new package is a clone of the builder package,
`haiccing/base-package-builder`, not built from nothing: its generic
layer kept as it is, the builder's specific layer replaced by the new
package's own, its modules assembled, the two layers checked disjoint.

## Steps

**In development**: these steps act on the packages where they are built, not inside an install: an `sh` procedure, no `steps.haicc`; their check is the pre-release.

```sh
# its repository's LICENSE the builder package's
cmp haiccing/base-package-builder/LICENSE <org>/<new>/LICENSE
# the clone: the builder package's files, its generic layer as it is
git -C haiccing/base-package-builder archive HEAD | tar -x -C <org>/<new>
# the builder's specific layer removed, its reports with it: the new package has none yet
rm -r <org>/<new>/package.json <org>/<new>/README.md <org>/<new>/run.js <org>/<new>/handlers <org>/<new>/test/specific <org>/<new>/main.js <org>/<new>/test-reports/full.json <org>/<new>/test-reports/full.md
# its specific layer: package.json (name, description, modules: the generic layer's and its principal; principal; the builder's other keys; status active, pending [], signoff nulls), its README, a menu
$EDITOR <org>/<new>/package.json <org>/<new>/README.md
# its own tests: test/specific/, its README a menu, a folder a test (README, run.js, a *.test.js)
$EDITOR <org>/<new>/test/specific/README.md <org>/<new>/test/specific/<test>/README.md <org>/<new>/test/specific/<test>/run.js <org>/<new>/test/specific/<test>/<test>.test.js
# its principal module, in its repository beside its LICENSE, a workspace of the root
$EDITOR pear-full-square/<module>/package.json pear-full-square/<module>/README.md pear-full-square/<module>/index.js package.json
# assembled: modules/ and main.js
tools/bare pear-full-square/base-package-builder/package-assemble.js <org>/<new>
# disjoint: its folder against the builder package's over the generic layer, [] expected
tools/bare -e "import('./pear-full-square/base-package-builder/lib/generic.js').then(m => console.log(m.disjoint('<org>/<new>', 'haiccing/base-package-builder')))"
# the check: its pre-release, built, its full set run, its report written
tools/bare pear-full-square/base-package-builder/package-test.js <org>/<new>
```

## Notes

- **Its own test**: at least one, in `test/specific/`, named in no
  set: a package tests what it provides.
- **Its repositories**, the package's and its principal module's, are
  created by the human, each with its `LICENSE`; pushed with
  `sh tools/packages.sh -m "<what>" <org>/<new>`.
- **The generic layer never edited**: what does not apply to the new
  package stays; changed only in the builder package
  (`base-package-builder`, "Builder and package").
- **Fully qualified**: a package is named `<org>/<package>` everywhere,
  its organisation `haiccing` or a platform's (`base-docs-haicc`,
  "Platforms").
- **What it implements** (its patterns) each has a how-to of its own,
  here: follow those too.

# test/release/

The tests of the release's actions: `push`, `integrate`, `publish`.

## Fixtures

- **Fixtures**: local's tree of scratch clones, a stand-in CPI and its layer, the builder, a deployed set and `gh` stand-ins.

## Tests

- **cpi/task/push**: its usage; not a package of the task, not a commit, not in the layer's history, no base, not a layer, thrown.
- **cpi/task/push**: a dry run, everything but the push: said, nothing pushed, each copy back to origin/main.
- **cpi/task/push**: the run: the modules, the additional repositories, no info check here, the package and its signoff.package.
- **cpi/task/push**: again, each there already: nothing pushed, said; a dry run the same.
- **cpi/task/push**: --also-only, the additional repositories alone, no package.
- **cpi/task/push**: a main moved on thrown, named; nothing pushed, the copies clean.
- **cpi/task/integrate**: its usage; not a package of the task; no signoff.package on its main thrown.
- **cpi/task/integrate**: a dry run, the packages it would deploy, nothing run or written.
- **cpi/task/integrate**: a deployed set failing thrown, its output said, nothing signed off; the run, the workspace against its main not checked, signoff.integration pushed; again, there already.
- **cpi/task/publish**: its usage; not a package; no build thrown; a dry run, nothing created; the run, no report checked, its assets; again, there already.
- **cpi/task/publish**: an installer, no modules/: haicc-install.sh at its signoff.package; no signoff.integration checked here.

## Left out

- **GitHub, its releases and the real gh**: `gh` is a stand-in, its calls recorded.
- **Local's real copies**: each is a scratch clone here.
- **The builder's own build and a deployed set**: tested by their own tests.
- **A refused push's merge**: tested by `base-engineering-cpi`'s repos tests.

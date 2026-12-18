# test/workspace/

The tests of the workspace's actions: `setup`, `update`, `update-base`, `test`.

## Fixtures

- **Fixtures**: a stand-in CPI and its layer, GitHub's URLs read as bare repositories, the builder a stand-in.

## Tests

- **cpi/task/setup**: its usage; not a layer's root thrown.
- **cpi/task/setup**: both packages, a run each, their bases recorded, the ignore line once.
- **cpi/task/setup**: --also; a module a package carries refused; an empty repository without --new thrown; --also --new, the empty tree its base; again nothing.
- **cpi/task/setup**: a package again, there with its base: nothing done, its modules/node_modules/ as it was.
- **cpi/task/update**: its usage; not a package of the task set up, absent, mistyped or additional, --bases too; a LICENSE-only package without modules, nothing; the builder moved on, replaced, its base its main, movedOn removed.
- **cpi/task/update**: moved on with other test files thrown, nothing replaced.
- **cpi/task/update**: --bases on a package made in the task, its principal recorded, the shared module's base kept; again nothing.
- **cpi/task/test**: its usage; not a package of the task; a shared module's copies unequal refused, named.
- **cpi/task/test**: each package, its totals; no info check; a unit failing thrown, its totals said.
- **cpi/task/update-base**: its usage; neither a package nor an additional one, no base, thrown.
- **cpi/task/update-base**: at its base, nothing; main moved on, the copy brought up, its base its main, no info check; a conflict thrown, nothing written.
- **cpi/task/setup --dry-run**: the repository checked, nothing copied and no base recorded.
- **cpi/task/update --dry-run**: the modules compared in a scratch clone, the moved-on ones said, nothing brought in.
- **cpi/task/update-base --dry-run**: the diff checked against main, nothing applied.
- **cpi/task/test --dry-run**: the pre-release named, nothing built or run.

## Left out

- **GitHub**: its URLs read as a folder of bare repositories.
- **The builder's own build**: tested by its own tests.
- **The third-party code**: CPI's list is empty.
- **Local's own copies**: only `baseRepo`'s cloud side runs.

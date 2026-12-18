# test/sources/

The tests of `sources`.

## Fixtures

- **Fixtures**: a stand-in CPI with its own `sources/`, GitHub's URLs read as bare repositories, haicc's download a stand-in.

## Tests

- **cpi/plan/sources**: cloned without --refresh, each on its default branch; the root written from the list, its modules the modules organisations', its omissions the active packages', no lockfile; the release composed by haicc's download.
- **cpi/plan/sources**: --refresh fetched to the default branch, checked out under its name; again nothing fetched; without --refresh nothing present changed, the root and the release kept.
- **cpi/plan/sources**: --refresh, a clone not listed removed and named, its organisation folder kept; a folder with none kept; again none removed.
- **cpi/plan/sources**: the active packages' omissions differing, thrown, both named.
- **cpi/plan/sources**: a clone failing, thrown, named; the repositories not yet started left out.
- **cpi/plan/sources**: a third-party list naming an entry twice, or one of another form, thrown, named, nothing cloned.
- **cpi/plan/sources**: a usage refused, an argument or --fetched without a repository; not in a CPI checkout, thrown.
- **cpi/plan/sources --dry-run**: what it would clone, fetch and compose said, its attachment as the run's, nothing written.

## Left out

- **npm's install of the third-party list**: CPI's list is empty, no network.
- **Real GitHub clones and haicc's real download**: run by local and the planning list's sources update.

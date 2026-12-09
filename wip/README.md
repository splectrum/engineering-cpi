# wip/

The tasks in progress, each on its layer `task/<label>`.

- `third-party-housekeeping`: after the repositories' cleaning (`local.md`, 2026-12-09: `modules/node_modules/` out of every package, history included), CPI's scripts brought to packages that no longer carry it: `sources.js` building the root's third-party code from npm by the packages' `third-party.json`, the `.bare` builds from CPI's haicc install (`sources/haicc/sources/addons/`), by hash, which hash is which `<module>/prebuilds/<platform>/<module>.bare` recorded or found; `setup.js`, `update.js`, `integrate.js`, `push.js`, `lib/info.js` and their comments brought to it; the builder's `skipThird` (`base-package-builder`'s `package-assemble.js`) a task on its package; local's integration and release running again. Third-party code taken from npm must not bring back what was cleaned (`prebuilds/`' `.node` builds, upstream projects' tests, websites, docs, CI, lockfiles, benchmarks).

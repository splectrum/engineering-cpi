# workspace/

The package this task works on, copied in as is at `<org>/<name>` (`setup.js`); the additional repositories, info only, at `also/<org>/<name>` (`setup.js --also`, without `modules/node_modules/`).

`bases.json`: each repository's commit its copy was taken from, committed: the package and the additional repositories (`setup.js`), each module the package carries (`update.js`); what `push.js` checks each repository's `main` against.

Written by `test.js` at steps 8 and 10 and by `integrate.js` at 13, ignored: the workspace as the pre-release's root, every module of `sources/code/`'s root copied to `pear-full-square/` with the package's copies on top, `package.json`, and links to `sources/code/`'s `node_modules` and lockfile; `build/`, its output.

`tombstones/<org>/<module>/<path>`: a module's file deleted, an empty file each, committed; the pre-release removes it after copying the module's clone, so the clone's file does not come back.

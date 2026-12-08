# workspace/

The packages and modules this task works on, copied in, a folder each by `<org>/<name>`.

Written by `test.js` at step 10, ignored: the workspace as the pre-release's root, every module of `sources/code/`'s root copied to `pear-full-square/` with the package's copies on top, `package.json`, and links to `sources/code/`'s `node_modules` and lockfile; `build/`, its output.

`tombstones/<org>/<module>/<path>`: a module's file deleted, an empty file each, committed; `test.js` removes it after copying the module's clone, so the clone's file does not come back.

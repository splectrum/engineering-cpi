# workspace/

The package this task works on, copied in as is at `<org>/<name>` (`setup.js`); the additional repositories, info only, at `also/<org>/<name>` (`setup.js --also`, without `modules/node_modules/`).

`bases.json`: each repository's commit its copy was taken from, committed: the package and the additional repositories (`setup.js`), each module the package carries (`update.js`); what `push.js` checks each repository's `main` against.

Written by `test.js` at steps 8 and 10 and by `integrate.js` at 13, ignored: the workspace as the pre-release's root, every module of `sources/code/`'s root copied to `pear-full-square/` with the package's copies on top, `package.json`, and links to `sources/code/`'s `node_modules` and lockfile; `build/`, its output.

`tombstones/<org>/<module>/<path>`: a file deleted from a module the package does not carry, an empty file each, committed; the pre-release removes it after copying the module's clone. A carried module needs none: its copy alone is the root's.

Nothing in `workspace/` is edited before step 6's commit, the workspace as set up (`commit.js`). A module's own `.gitignore` applies here too: a file a module tracks that its `.gitignore` matches is not committed in the layer, and `push.js` would delete it from the module's repository; a known issue (no carried module has such a file).

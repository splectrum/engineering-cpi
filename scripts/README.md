# scripts/

The local scripts for a task's steps, run with Bare from the layer's root: `bare <cpi>/scripts/<script>.js`.

- `open.js <label>`: the layer `task/<label>` from `main`'s `model-task/` (step 2).
- `setup.js <org>/<package>`: the package into `workspace/`, the base; run again, its `node_modules` restored (step 5).
- `update.js <org>/<package>`: the moved-on module copies replaced (step 6).
- `test.js <org>/<package>`: the package's full test set, its totals (steps 7, 9).
- `push.js <org>/<package> <signed-off commit> [--dry-run]`: the change applied to the modules' and the package's repositories, then `signoff.package`; local (step 11).
- `close.js <label>`: the layer deleted, once its `wip/` line is gone; local (step 15).

## Notes

- Install, once: `npm install --ignore-scripts` in `scripts/`.
- Bare: 1.36 (`bare-type` pinned for it).

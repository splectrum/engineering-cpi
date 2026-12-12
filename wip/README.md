# wip/

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `task-leader-tools`: the task leader's tools trimmed to their jobs: the dispatcher returning the next line only, CPI's scripts sharing one helper each, a session starting with the tools and `sources/` in place (`scripts/session.sh`, the environment's setup script calling it, guarded on CPI's checkout; saved once it is on `main`); chosen by the collaborator at grooming, after `scripts-truthful`; pulls in: `next-line-only`, `cpi-scripts-helpers`, `environment-setup`
  - `next-line-only`: `haiccing/base-engineering-cpi`'s `cpi/next` returning the next line only, its walk's refusals out of it ("5 awaits its sign-off", a checkpoint's place refused): the list the task leader's to manage, logic beyond returning the next line not `cpi/next`'s (the collaborator at 5) (`scripts-truthful`).
  - `cpi-scripts-helpers`: CPI's `same()`, in three copies (`integrate.js`, `push.js`, `update.js`), one helper in `scripts/lib/`; `push.js`'s own listing of a package's carried modules replaced by `lib/layer.js`'s `carried()`, as `test.js` and `update.js` use (`cpi-next`, 9.8).
  - `environment-setup`: the environment's setup script building the tool packages at their release commits, and running `scripts/sources.sh` (CPI's `sources/`, `haicc`'s Bare), so every session starts with them.

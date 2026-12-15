# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `third-party-current`: the run-time third-party code current and recorded in one round: `p2p-git` first brought to upstream's fixes since its base, then the packages carrying it taking it, and their other run-time code, current at their update with its record written by the tools, not repinned twice; pulls in: `p2p-git-upstream-fixes`, `pins-to-records`.
  - `p2p-git-upstream-fixes`: upstream isomorphic-git's fixes since `p2p-git`'s base `4912ef3` not taken (`f21142c1`'s tag part, `cd301867`, `90c5773f`, `815284f9`, `dea0848b`, `2e87526b`), and tree entry names checked where a peer's tree is first read (`823843d1`, `e5dbec68`, `4f66eb2c`'s read side), so a merge with `abortOnConflict` false cannot stage an unsafe path; each judged a commit at a time by `p2p-git`'s README rule, a test case each (`git-engines-twin`).
  - `pins-to-records`: for what is added to a package's bundle for run time only (its third-party code in `modules/node_modules/`, as its `third-party.json` records it, and its native addons, the `.bare` builds); not the build and test tools: declared versions kept up by hand between updates dropped (a module's `package.json` versions and GitHub commits), the code taken current at a package's update as its modules are (step 7) and signed off with it; the release's record of what it contains kept (`third-party.json`, the bundle's content hash), written by the tools, never by hand, and resolvable when a repository moves (`p2p-git`'s rename left `d7d154d` unfetchable); `base-docs-hdlc`'s "Ids, not versions" split into records and pins, a principle, discussed first; whether the third-party change in a task (`lib/prerelease.js`) is still needed then (`git-engines`).

# engineering-cpi

Continuous platform improvement: where the platform's engineering is
planned and recorded, a task at a time. What it takes in, what it gives
out, and that every change comes through its tasks:
`haiccing/base-docs-hdlc`, "CPI's interface"; the rest of the rules
there too. CPI's own documentation: [docs/](docs/).

## Its layout

- [backlog/](backlog/): the tasks to do, a line each, and the log of what ran around the tasks.
- [wip/](wip/): the tasks in progress, each on its layer; Waiting, the planning list's pending actions.
- [model-task/](model-task/): the template a task's layer is made from.
- [model-release/](model-release/): the template a release's layer is made from.
- [agents/](agents/): the task leader, the collaborator and the agents'
  profiles.
- [scripts/](scripts/): the scripts a task's steps run.
- `orgs.json`: the organisations CPI's sources come from, each with its
  role: packages, modules, third-party forks.
- [docs/](docs/): how CPI plans and executes its tasks.
- `sources/`, ignored: working folders (`docs/execution/layers.md`).
- The branches `main`, `task/<label>`, `task/release-<label>`,
  `main-update/<label>`, `agent/<run>`: `docs/execution/layers.md`;
  `digests`, `digest-<yyyy-mm>`: the digests, kept and housekept (the
  `digests` README).

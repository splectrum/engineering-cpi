# wip/

## Waiting

The planning list's pending actions on `main`, in order, each with the collaborator's go-ahead where irreversible (`base-docs-hdlc`, "Autonomy"); an entry added and removed here directly, committed on `main` as a task's block is (`docs/planning/cycle.md`).

## In progress

The tasks in progress, each on its layer `task/<label>` (`docs/execution/layers.md`).

- `api-agents`: agents run from the API and managed by local, the next task (grooming, the collaborator): **the code** to run an agent that way, on local, on an API key and its credits, not the account's plan: a profile of `agents/`, its model and its brief given, its answer, its outcome and its cost returned; the key local's alone, never in a repository, a log or a message; **the handover**, from cloud to local and back: cloud asks for an agent in its commit's "For local:" line on `main`, local's dispatcher runs it, checks it and returns its result to the repository; to settle at plan (the task leader's points): the code's home (CPI's `scripts/`, or `base-engineering-cpi`'s module), `claude -p` with the key or the API directly, where a brief too long for the line and a result are kept (a task's layer, or on `main` outside a task), what the agent may write and the permissions it runs with, a limit on a run's cost, a failure's return, how cloud learns a result is there (it watches nothing today), which agent is the first, a reviewer or the digester proposed, reading and reporting only; the builder's own calls to `claude` (`pear-full-square/base-package-builder-test`'s `internal/agent/`) apart, a task of their own if wanted.

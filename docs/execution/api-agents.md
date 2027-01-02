# API agents

An agent run on API credits, not the account's plan: asked for by the task leader, on cloud, run by local, its result returned on a branch; in a task or outside one.

## What fits

- **Read and report**: an API agent reads and answers, nothing else, so a profile that runs, writes or commits does not fit.
- **The profiles that fit**: `plan-reviewer` and `docs-reviewer`; the choice is the task leader's, the script taking any profile in `agents/`.

## The run's branch

- **A branch a run**: `agent/<run>`, `<run>` a label, holds the run's brief and then its result, in `run/`.
- **Made from what is read**: it is made from the commit the agent works on, a task's layer, `main-update/<label>` or `main`.
- **What else is read**: what that commit lacks, such as a page's old version or a task's plan, is put in `run/` beside the brief.
- **An earlier round left out**: what a cold reader must not see, such as an earlier review, is removed on the branch.
- **The task leader's**: the task leader makes the branch, takes over its result and says when it goes.
- **Deleted by local**: local deletes the branch, and its folder where it is still there, when a message says so, cloud's git proxy refusing a deletion.

## The brief

`run/brief.md`, its head what the script reads, its text the agent's request:

```
---
profile: plan-reviewer
limit: 5
---
Review the plan of ...
```

- **`profile`**: the name of a profile in CPI's `agents/`, its model used as the profile gives it.
- **`limit`**: the run's cost limit in dollars, above 0 and at most 5.
- **Nothing else**: the head takes no other field, so a brief cannot widen the tools or the folders.
- **Refused**: a brief missing, not of this form, or with a value outside it is refused, nothing run.
- **The request**: it says what to read and where, and how the answer ends; a review's ends with `SIGNED OFF` or `NOT SIGNED OFF`, alone on its line.

## The message

- **To local**: the line of a commit on `main` (`steps.md`, "The sides"): "For local: run the API agent on `agent/<run>` at `<commit>`."
- **To delete**: "For local: delete `agent/<run>`."

## The run

- **The script**: local's dispatcher runs `scripts/agent.js agent/<run> <commit>` from CPI's checkout, itself, no agent between.
- **A folder of its own**: the script checks the branch out as a worktree of CPI's checkout at `~/agent-runs/<run>`, and removes it once the result is pushed.
- **Two folders read**: the agent sees that folder and CPI's checkout, `sources/` with it, by Claude Code's `--restricted`, which refuses every other.
- **The one exception**: Claude Code's own temporary folder for the session stays readable, so the script puts nothing there and no credential is ever kept in a temporary folder.
- **Three tools**: `Read`, `Grep` and `Glob`; anything else is refused, not asked.
- **The sign-in**: the run is given the collaborator's Console sign-in by name, `ANTHROPIC_PROFILE`, `default` where local sets none.
- **Never the account's plan**: Claude Code falls back to the account without a word, so the script refuses to run where the sign-in's file is not there: `credentials/<name>.json` in `ANTHROPIC_CONFIG_DIR`, `~/.config/anthropic` where it is not set; its presence is looked at, never its content, and that folder is given to the run as well.
- **No other credential**: `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN` and `CLAUDE_CODE_OAUTH_TOKEN`, which would win over the sign-in, are taken out of the run's environment.
- **Its limits**: the brief's cost limit, held by Claude Code, and 30 minutes, held by the script, which ends the run.
- **The budget**: $200 a month, the collaborator's plan's API credit, not carried over; the limit the collaborator sets in the Claude Console, that or lower, holds it, and CPI keeps no tally.

## The result

`run/result.md`, its head what happened, its text the agent's answer as it came, or why there is none:

```
---
outcome: done
cost: 0.87
time: 114
model: claude-opus-5-6
cpi: cf1263d
---
# Review ...
```

- **An answer that came whole**: a success is returned as `done`, also where the run had to be ended after it.
- **`outcome`**: `done`, `failed`, `refused` (nothing run), `cost-limit` or `time-limit`.
- **`cost`**: in dollars, as Claude Code gives it.
- **`time`**: in seconds, for the time limit to be judged by.
- **`model`**: the model that answered.
- **Empty**: `cost`, `time` and `model` where nothing ran or Claude Code gave none.
- **`cpi`**: the commit of CPI's checkout that was read.
- **Always returned**: every outcome is committed and pushed on the run's branch by the script.
- **Not returned**: a branch not there, or neither at the commit given nor holding a result, a result on it not of this form, and a commit or push refused or not seen on the branch, are the dispatcher's to report.
- **No credential in it**: neither the result nor the script's output holds one.
- **Run again**: a result is looked for first, on the branch, then in the folder kept; one on the branch is answered as it is, one in the folder is pushed, and the agent is not run.
- **The folder kept**: where the commit or the push is refused the folder stays, the result in it, until a run again has pushed it.
- **A folder without a result**: one a run was ended in is removed and made again, the agent run.

## After it

- **The dispatcher's check**: the result is on GitHub and the folder is gone.
- **A commit or push refused**: the dispatcher tells the collaborator, and runs the script again on their word.
- **A script that hangs**: after 40 minutes the dispatcher ends it and tells the collaborator.
- **The watch**: the task leader watches the branch on GitHub from the message on, about once a minute, until its commit moves; after two hours at most it looks, says so, and watches again or stops.
- **A new session**: it looks for open `agent/` branches at its start.
- **Taken over**: the task leader keeps the answer where the work is before the branch goes, a task's `research/`, or outside a task what came of it on `main`.
- **A sign-off**: a reviewer's, or its `failed`, is appended to the step log by the task leader (`steps.md`, "The log").
- **Another run**: a failure is not run again by local; the task leader makes a new branch.

## Known issues

- **Known issue**: a script ended before its own time limit leaves its `claude` running, to its cost limit.
- **Known issue**: an answer of Claude Code's that is a list with its result not last is returned as `failed`, without its cost.

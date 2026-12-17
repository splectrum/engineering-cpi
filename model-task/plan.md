# Plan

The task's plan; its items lines of the step list (`steps.md`), nothing
ticked.

## Task

Taken up (the planning list's, `cpi/plan/take`): the task's backlog line
and each line it pulls in, as moved to `wip/`, unchanged.

Restated (plan): the task as the plan settles it, when it changed;
`wip/`'s lines never restated.

## Found

The facts the plan rests on (plan), only facts: what exists, what each
line touches, the boundaries, the constraints and conflicts, how the
task runs; its detail in `research/`. Each open question answered into
"Settled" at plan or plan-review, or kept in `research/` only.

## Settled

What the design decided (plan, plan-review), each with who and when; decisions, not
suggestions.

## Items

Numbered, each `<n>. **<label>**: what it changes, by file; its tests.`,
its title a label, `[a-z0-9][a-z0-9-]*`, the label of its line in the
step list, `- 9.<n>. [...] <label>: ...`; this section read by
`cpi/task/route` for `item <n>`, the items alone in it.

A plan reset adds its item at the end, the next number, and its line
to the list, a route (`engineering-cpi`'s `docs/execution/steps.md`,
"Plan resets").

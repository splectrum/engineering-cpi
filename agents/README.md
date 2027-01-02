# agents/

Who works a task: the task leader, the collaborator, and the agents of
CPI's sessions, offered by Claude Code through `.claude/agents`, a link
to this folder; some also run on API credits, by local
(`docs/execution/api-agents.md`).

## The task leader and the collaborator

- **The task leader** leads the task: runs its steps by the next
  line, briefs and checks the agents, reads the log and decides, commits,
  hands over between the sides, digests its own task
  (`docs/execution/digest.md`); today the session, Claude
  (`task-leader.md`).
- **The collaborator**, the human, attends to specific points: the `C`
  steps are the collaborator's (`docs/execution/steps.md`, "The
  directives"); beside them, a failure the task leader brings by
  exception (`docs/execution/steps.md`, "A failure"), the issues raised,
  at the grooming (`docs/planning/cycle.md`), and what is always discussed.
- **Always discussed**: anything touching meaning, the philosophy or a
  settled commitment; a change to the principles or the working
  practices; anything irreversible or outward-facing.

## The profiles

- `task-leader.md`: a task led with the collaborator; its role rules, and the owned rules every profile takes its own from.
- `refresher.md`: CPI's sources and tools brought up to date at a grooming session's start, and tested; finished before a task is created.
- `task-creator.md`: the next task created once grooming is done and the refresher has finished: the backlog's first entry taken up and its layer opened.
- `dispatcher.md`: the local session; each run of local lines given to an agent, its profile and model by the lines, an API agent run by its script, and each checked.
- `local.md`: a task's push and a release, from its open to its close; no decision.
- `local-close.md`: a task's closing lines, main-update-merge and close, an API agent's branch deleted, and local's waiting entries.
- `local-upkeep.md`: `sources/` pruned and refreshed, and Codeberg brought up to date.
- `plan-reviewer.md`: a task's plan and step list reviewed cold, rule by rule, both sides reported.
- `docs-reviewer.md`: each page checked against the plan and the rules, both sides reported.
- `digester.md`: a task digested from its transcript and its logs, by the task leader with its context and by a fresh agent without.
- `distiller.md`: one self-contained unit made simpler, shorter, consistent within itself.
- `hydrator.md`: a defined set of distilled documentation written out in prose.
- `implementer.md`: a settled plan carried out (its items' lines) from the plan and the rules alone; a conflict back to design, never worked around.
- `researcher.md`: the research still needed after a task's documentation, the pieces brought together, the boundaries named; no design.
- `reviewer.md`: an implementation item or a whole task read cold, its code against its signed-off pages and its pages against the plan, and the rules; where the code or a page fails.

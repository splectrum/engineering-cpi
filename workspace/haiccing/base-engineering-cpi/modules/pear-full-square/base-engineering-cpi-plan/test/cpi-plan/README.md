# test/cpi-plan/

The tests of `next`, `add`, `take`, `pull` and `close`.

## Fixtures

- **Fixtures**: a stand-in `main` and CPI checkouts with bare origins, a task's layer pushed to its branch.

## Tests

- **cpi/plan/next**: the tasks in progress, each its next line from its layer's remote branch, the commands cpi/task's; one not read, said; nothing written.
- **cpi/plan/next**: a task with an out-of-order log, its next line from the placed entries, not a problem; the unplaced reported beside it, warned.
- **cpi/plan/next**: nothing in progress, the backlog's first; the backlog empty, said.
- **cpi/plan/next**: the pages not valid, thrown, each problem said.
- **cpi/plan/next**: not CPI's main, a layer or neither, thrown.
- **cpi/plan/add, /take, /pull, /close**: a task's round trip, each its pages committed alone, the message given, and pushed.
- **cpi/plan/add, /take, /pull, /close**: only the pages written committed, another change left as it was.
- **cpi/plan/add, /take, /pull, /close**: again, nothing written, nothing to push, warned.
- **cpi/plan/take**: a push refused, stopped, nothing forced, the commit kept; again, refused again; brought together by hand, again the push alone.
- **cpi/plan/take, /close**: a commit failed after the pages were written; again, what it left committed with the message given, then pushed.
- **cpi/plan/take, /pull**: a line another backlog line pulls in refused, named, nothing written.
- **cpi/plan/add, /take, /pull, /close**: the pages not valid, refused, nothing written.
- **cpi/plan/add, /take, /pull, /close**: a usage refused by its own name, a refusal nothing written.
- **cpi/plan/add --dry-run**: the line checked, nothing written, committed or pushed.
- **cpi/plan/take --dry-run**: the lines to move checked, nothing written, committed or pushed.
- **cpi/plan/pull --dry-run**: the line to pull checked, nothing written, committed or pushed.
- **cpi/plan/close --dry-run**: the block to remove found, nothing written, committed or pushed.

## Left out

- **GitHub's main and its rules**: the real pushes are local's and cloud's runs on CPI.

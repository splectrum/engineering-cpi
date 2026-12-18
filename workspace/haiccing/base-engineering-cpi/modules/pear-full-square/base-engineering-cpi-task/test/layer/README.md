# test/layer/

The tests of the layer's actions: `open`, `commit`, `close`.

## Fixtures

- **Fixtures**: a stand-in CPI with a bare origin, and its layer `task/x` opened by `open`, a worktree of it.

## Tests

- **cpi/task/open**: the layer from main's model-task/, its log empty, pushed; the checkout left as it was, its folder removed.
- **cpi/task/open**: there already, thrown, nothing pushed; a malformed label refused.
- **the layer set up**: a worktree of CPI's checkout, the additional repository's copy at its base.
- **cpi/task/commit**: its usage; not a layer's root thrown; no message thrown, nothing written.
- **cpi/task/commit**: no commit line next, a note given: what is new committed, its message, pushed, nothing appended.
- **cpi/task/commit**: a commit line next, its own done appended to the step log, no request to cpi/task/log, signedOff the walk's, Step <labels>: <note>, pushed; again nothing appended.
- **cpi/task/commit**: a sign-off awaited, no note thrown; signed off, its commit line signed off.
- **cpi/task/commit**: code in an additional repository thrown, nothing appended, nothing committed; info passing.
- **cpi/task/commit**: an entry out of order passed over, the commit from the entries placed.
- **cpi/task/commit**: a refused push stopped, nothing forced, the commit kept; brought together by hand, again the push alone.
- **cpi/task/close**: the layer deleted, nothing it carries checked; not there, said; a malformed label refused.
- **cpi/task/open --dry-run**: the branch checked, nothing made or pushed.
- **cpi/task/commit --dry-run**: what it would commit said, nothing appended, committed or pushed.
- **cpi/task/close --dry-run**: the branch found, nothing deleted.

## Left out

- **GitHub and the real remotes**: the stand-in's bare repositories stand in.
- **A cloud session's git proxy refusing close's deletion**: local runs `close` alone.

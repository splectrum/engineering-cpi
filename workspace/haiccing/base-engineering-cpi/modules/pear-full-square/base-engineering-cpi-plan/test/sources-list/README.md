# test/sources-list/

The tests of `sources-list`.

## Fixtures

- **Fixtures**: a stand-in CPI with a bare origin, `gh` a stand-in first on `PATH`, its calls recorded.

## Tests

- **cpi/plan/sources-list**: orgs.json's organisations, each its repositories from gh, paged, an archived and a profile one left out; changed, written, committed alone with the message given, pushed; again, unchanged, nothing written, nothing to push.
- **cpi/plan/sources-list**: a dry run, gh read, what it would write, commit and push said, nothing written.
- **cpi/plan/sources-list**: a commit failed after the list was written; again, what it left committed with the message given, then pushed; a push refused, stopped, nothing forced, again the push alone.
- **cpi/plan/sources-list**: gh failing, thrown, nothing written; a usage refused, an argument or no message.

## Left out

- **The real gh and GitHub's lists**: run by local alone, a cloud session's `gh` listing no organisation.

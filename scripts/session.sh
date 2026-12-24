#!/bin/sh
# Session: a session's start, CPI's tools and sources/ in place; run by the
# environment's setup script, from anywhere. scripts/'s packages installed
# when its node_modules/ is absent, at their latest (npm install
# --ignore-scripts --no-package-lock, its node_modules/.package-lock.json
# removed after: no lockfile kept); present, kept as it is (refreshed, the
# folder removed, when npm outdated shows them behind:
# docs/planning/cycle.md); then
# sources.sh without --refresh (sources/ filled where absent, nothing
# present changed: the sources update is the planning list's); all they
# write into sources/session.log, written anew, its last line the outcome:
# ok, or the part that failed and its exit code, read by the task leader
# at the session's start. Exits 0 whatever happened, so the session always
# starts (approved by the collaborator, task-leader-tools).
#   sh <cpi>/scripts/session.sh
cpi=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$cpi/sources"
{
  if (cd "$cpi/scripts" && { [ -d node_modules ] || { npm install --ignore-scripts --no-package-lock && rm -f node_modules/.package-lock.json; }; }); then
    if sh "$cpi/scripts/sources.sh"; then
      echo "session: ok: scripts/'s packages in place, sources/ filled where absent"
    else
      echo "session: failed: sources.sh, exit $?"
    fi
  else
    echo "session: failed: npm install in scripts/, exit $?"
  fi
} > "$cpi/sources/session.log" 2>&1
exit 0

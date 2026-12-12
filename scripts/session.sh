#!/bin/sh
# Session: a session's start, CPI's tools and sources/ in place; run by the
# environment's setup script, from anywhere. scripts/'s packages installed
# as its lockfile has them (npm install --ignore-scripts: the lockfile kept,
# node_modules/ left where it is current), then sources.sh; all they write
# into sources/session.log, written anew, its last line the outcome: ok, or
# the part that failed and its exit code, read by the task leader at the
# session's start. Exits 0 whatever happened, so the session always starts
# (approved by the collaborator, task-leader-tools).
#   sh <cpi>/scripts/session.sh
cpi=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$cpi/sources"
{
  if (cd "$cpi/scripts" && npm install --ignore-scripts); then
    if sh "$cpi/scripts/sources.sh"; then
      echo "session: ok: scripts/'s packages installed, sources/ brought up to date"
    else
      echo "session: failed: sources.sh, exit $?"
    fi
  else
    echo "session: failed: npm install in scripts/, exit $?"
  fi
} > "$cpi/sources/session.log" 2>&1
exit 0

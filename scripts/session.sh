#!/bin/sh
# Session: a session's start, CPI's tools and sources/ in place; run by the
# environment's setup script, from anywhere. scripts/'s packages installed
# when its node_modules/ is absent, at their latest (npm install
# --ignore-scripts --no-package-lock, its node_modules/.package-lock.json
# removed after: no lockfile kept); present, kept as it is (refreshed, the
# folder removed, by the refresher: agents/refresher.md); then
# sources.sh without --refresh (sources/ filled where absent, nothing
# present changed: the sources update is the planning list's); all they
# write into sources/session.log, written anew, each line with its time
# first, its last line the outcome: ok, or the part that failed and its exit
# code, read by the task leader at the session's start; the outcome its
# answered entry's too (lib/log.sh). Exits 0 whatever happened, so the
# session always starts (approved by the collaborator, task-leader-tools).
#   sh <cpi>/scripts/session.sh
cpi=$(cd "$(dirname "$0")/.." && pwd)
. "$cpi/scripts/lib/log.sh"
log_run cpi/plan/session "$@"
log_started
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
} 2>&1 | while IFS= read -r line || [ -n "$line" ]; do printf '%s %s\n' "$(log_time)" "$line"; done > "$cpi/sources/session.log"
last=$(tail -n 1 "$cpi/sources/session.log")
case $last in
  *' session: ok: '*) log_answered ok 0 ;;
  *) log_answered 'not ok' 0 "${last#* }" ;;
esac
exit 0

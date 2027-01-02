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
# answered entry's too (lib/log.sh), taken from the work itself, never read
# back from the log. A session.log that cannot be written: the work done all
# the same, its output on stderr, the outcome failed, saying so (stderr gone
# too, sources.sh is cut off: a known issue). Exits 0
# whatever happened, so the session always starts (approved by the
# collaborator, task-leader-tools).
#   sh <cpi>/scripts/session.sh
cpi=$(cd "$(dirname "$0")/.." && pwd)
. "$cpi/scripts/lib/log.sh"
log_run cpi/plan/session "$@"
log_started
mkdir -p "$cpi/sources"
session=$cpi/sources/session.log
packages () { cd "$cpi/scripts" && { [ -d node_modules ] || { npm install --ignore-scripts --no-package-lock && rm -f node_modules/.package-lock.json; }; }; }
# the work, its outcome on 3, held open by none of its commands
work () {
  if (packages) 3>&-; then
    if sh "$cpi/scripts/sources.sh" 3>&-; then
      echo "ok: scripts/'s packages in place, sources/ filled where absent" >&3
    else
      echo "failed: sources.sh, exit $?" >&3
    fi
  else
    echo "failed: npm install in scripts/, exit $?" >&3
  fi
}
timed () { while IFS= read -r line || [ -n "$line" ]; do printf '%s %s\n' "$(log_time)" "$line"; done; }
outcome=$({ work 2>&1 | { timed > "$session" || timed >&2; }; } 3>&1)
{ echo "session: $outcome" | timed >> "$session"; } 2>/dev/null || outcome="failed: sources/session.log not written; ${outcome}"
case $outcome in
  ok:*) log_answered ok 0 ;;
  *) log_answered 'not ok' 0 "session: $outcome" ;;
esac
exit 0

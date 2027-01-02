#!/bin/sh
# Sources pruned: CPI's planning's (docs/planning/), from CPI's main
# checkout, between tasks, never a task's step. haicc's list of source
# folders, sources/haicc/sources.list, kept to folders that are there: each
# folder: entry whose folder is gone taken off (haicc sources unlink, the
# entry as listed), each said on a line; the folders there and the other
# sources (github:<org>) kept. sources/ reached as sources.sh reaches it,
# the link resolved (pwd -P); not there, nothing done, said.
#   sh <cpi>/scripts/sources-prune.sh
set -eu
cpi=$(cd "$(dirname "$0")/.." && pwd)
. "$cpi/scripts/lib/log.sh"
log_run cpi/plan/sources-prune "$@"
trap 'log_ended $?' EXIT
log_started
[ -d "$cpi/sources" ] || stop 1 "$cpi/sources: not there; nothing pruned"
src=$(cd "$cpi/sources" && pwd -P)
list=$src/haicc/sources.list
[ -f "$list" ] || stop 1 "$list: not there; nothing pruned"
# read whole first: each unlink writes the list again
entries=$(grep '^folder:' "$list" || true)
[ -n "$entries" ] || exit 0
printf '%s\n' "$entries" | while IFS= read -r entry; do
  folder=${entry#folder:}
  [ -d "$folder" ] && continue
  "$src/bin/haicc" sources unlink "$entry" >/dev/null
  printf '%s: gone, taken off %s\n' "$folder" "$list"
done

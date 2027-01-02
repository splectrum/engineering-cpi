# A sh script's run in the tool log (docs/execution/layers.md, "The logs"),
# the shape of log.js's entries written by itself, the logging module not
# there before sources.sh on a fresh container. Sourced, cpi (the CPI
# checkout the script is in) set; always backlog management's pair, the
# scripts cpi/plan's, no step. A pair that cannot be written: no entry, the
# run going on. GNU date, Linux's uuid.
#   log_run <action> [args...]  the run named, first
#   log_started                 its started entry, its usage checked
#   log_answered <outcome> <exit> [why]  its answered entry, its ms
#   log_ended <exit>            the same from its exit, at its end (trap
#                               'log_ended $?' EXIT): 0 ok; refused before
#                               its started entry; any other not ok
#   stop <exit> <why>           the script stopped, why on stderr and in its
#                               answered entry
#   log_time                    a line's time, as the entries'
log_time () { date -u +%Y-%m-%dT%H:%M:%S.%3NZ; }
log_run () {
  log_action=$1 log_said=$* log_why= log_work=
  log_began=$(date +%s%3N) || :
}
# <event> <line> [<outcome>], the run's ms with an outcome; the line a JSON
# string's text, its control characters spaces
log_entry () {
  (
    ms=; [ -z "${3:-}" ] || ms=",\"ms\":$(($(date +%s%3N) - log_began))"
    link="\"guid\":\"$(cat /proc/sys/kernel/random/uuid)\",\"time\":\"$(log_time)\""
    line=$(printf '%s' "$2" | tr '\001-\037\177' ' ' | sed 's/\\/\\\\/g; s/"/\\"/g')
    printf '{"action":"%s","event":"%s","level":"info","step":null%s,%s}\n' "$log_action" "$1" "${3:+,\"outcome\":\"$3\"}" "$link" >> "$cpi/backlog/headline.jsonl"
    printf '{"line":"%s"%s,%s}\n' "$line" "$ms" "$link" >> "$cpi/backlog/detail.jsonl"
  ) 2>/dev/null || :
}
log_started () { log_work=1; log_entry started "$log_said"; }
log_answered () { log_entry answered "$log_said: $1, exit $2${3:+; $3}" "$1"; }
log_ended () {
  if [ "$1" -eq 0 ]; then log_answered ok 0
  elif [ -z "$log_work" ]; then log_answered refused "$1" "$log_why"
  else log_answered 'not ok' "$1" "${log_why:-a command failed, said on stderr}"
  fi
}
stop () { log_why=$2; printf '%s\n' "$2" >&2; exit "$1"; }

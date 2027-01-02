#!/bin/sh
# Sources: what CPI's sources/ is filled from. --refresh, the planning
# list's sources update alone (before a task, docs/planning/cycle.md),
# never a task's: brought up to date, every part. Without it (a session's
# start, through session.sh): each part done only where absent, a fresh
# container filled, nothing present changed. From anywhere. The first
# part, with plain sh, Bare not there yet: base-linux-haicc cloned into
# sources/code/ (--refresh: or fetched to its default branch, the remote's
# HEAD, git ls-remote --symref, checked out under its name; local changes
# stop it), its haicc installed (sources/haicc, its command
# sources/bin/haicc, Bare linked beside it, sources/bin/bare; without
# --refresh, only where sources/bin/haicc is
# absent), haicc's own sources folder registered and sources/release its
# link, the latest Bare downloaded and put in place (without --refresh,
# only where haicc's Bare is absent); then sources.js on that Bare, given
# --refresh too, composing the release (each package's own latest
# release: haicc's download from the packages it writes), its line of JSON
# the answer. sources/ made, then resolved (pwd -P): run from a copy of
# CPI, its sources a link to CPI's own, what haicc registers is CPI's own
# folder, not the copy's. Its run logged, sources.js's with it (lib/log.sh).
#   sh <cpi>/scripts/sources.sh [--refresh]
set -eu
cpi=$(cd "$(dirname "$0")/.." && pwd)
. "$cpi/scripts/lib/log.sh"
log_run cpi/plan/sources "$@"
trap 'log_ended $?' EXIT
refresh=
for a in "$@"; do
  case $a in
    --refresh) refresh=1 ;;
    *) stop 2 "sh <cpi>/scripts/sources.sh [--refresh]" ;;
  esac
done
log_started
mkdir -p "$cpi/sources"
src=$(cd "$cpi/sources" && pwd -P)
linux=$src/code/haiccing/base-linux-haicc
mkdir -p "$src/code/haiccing"
if [ ! -d "$linux/.git" ]; then
  git clone -q --depth 1 https://github.com/haiccing/base-linux-haicc "$linux"
elif [ -n "$refresh" ]; then
  [ -z "$(git -C "$linux" status --porcelain)" ] || stop 1 "haiccing/base-linux-haicc: local changes in $linux; nothing fetched"
  before=$(git -C "$linux" rev-parse HEAD)
  branch=$(git -C "$linux" ls-remote --symref origin HEAD | awk '$1 == "ref:" && $3 == "HEAD" { sub("^refs/heads/", "", $2); print $2 }')
  [ -n "$branch" ] || stop 1 "haiccing/base-linux-haicc: no default branch at origin"
  git -C "$linux" fetch -q --depth 1 origin "$branch"
  git -C "$linux" checkout -q -B "$branch" FETCH_HEAD
  [ "$(git -C "$linux" rev-parse HEAD)" = "$before" ] || set -- "$@" --fetched=haiccing/base-linux-haicc
fi
export HAICC_HOME="$src/haicc"
# --bin outside haicc's own folder (the installer refuses it inside)
[ -z "$refresh" ] && [ -x "$src/bin/haicc" ] || sh "$linux/haicc-install.sh" --home="$HAICC_HOME" --bin="$src/bin" >&2
# haicc's own sources folder, registered (once), sources/release its link:
# the release composed into it by sources.js
mkdir -p "$HAICC_HOME/sources"
grep -Fxq "folder:$HAICC_HOME/sources" "$HAICC_HOME/sources.list" 2>/dev/null || "$src/bin/haicc" sources link "$HAICC_HOME/sources" >/dev/null
[ -L "$src/release" ] || ln -sfn haicc/sources "$src/release"
if [ -n "$refresh" ] || [ ! -x "$HAICC_HOME/bare/bin/bare" ]; then
  "$src/bin/haicc" sources download bare >&2
  # Bare put in place; let through only prereq's exit 3 with its one
  # missing line the sources' (the release not composed yet, the next
  # step's); any other exit or missing line stops it, named
  st=0; pre=$("$src/bin/haicc" prereq) || st=$?
  printf '%s\n' "$pre" >&2
  if [ "$st" -ne 0 ]; then
    missing=$(printf '%s\n' "$pre" | grep '^missing' || true)
    [ "$st" -eq 3 ] && [ "$(printf '%s\n' "$missing" | grep -c .)" -eq 1 ] && printf '%s\n' "$missing" | grep -q '^missing  sources:' || stop 1 "haicc prereq: exit $st${missing:+, $missing}"
  fi
fi
ln -sf "$HAICC_HOME/bare/bin/bare" "$src/bin/bare"
st=0; "$HAICC_HOME/bare/bin/bare" "$cpi/scripts/sources.js" "$@" || st=$?
[ "$st" -eq 0 ] || log_why="sources.js: exit $st, its reason on stderr"
exit "$st"

#!/bin/sh
# Sources: what CPI's sources/ is filled from, brought up to date; run at a
# session's start (through session.sh) and before a task (the planning
# list's, docs/planning/cycle.md), from anywhere. The release part,
# with plain sh, Bare not there yet: base-linux-haicc cloned into
# sources/code/, or fetched to its default branch, the remote's HEAD (git
# ls-remote --symref), checked out under its name (local changes stop it),
# its haicc installed (sources/haicc, its command
# sources/bin/haicc), the pinned Bare and the latest published haiccing
# release downloaded by it (sources/release, a link to haicc's sources);
# then sources.js on that Bare, its line of JSON the answer. sources/ made,
# then resolved (pwd -P): run from a copy of CPI, its sources a link to
# CPI's own, what haicc registers is CPI's own folder, not the copy's.
#   sh <cpi>/scripts/sources.sh
set -eu
cpi=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$cpi/sources"
src=$(cd "$cpi/sources" && pwd -P)
linux=$src/code/haiccing/base-linux-haicc
mkdir -p "$src/code/haiccing"
if [ -d "$linux/.git" ]; then
  [ -z "$(git -C "$linux" status --porcelain)" ] || { echo "haiccing/base-linux-haicc: local changes in $linux; nothing fetched" >&2; exit 1; }
  before=$(git -C "$linux" rev-parse HEAD)
  branch=$(git -C "$linux" ls-remote --symref origin HEAD | awk '$1 == "ref:" && $3 == "HEAD" { sub("^refs/heads/", "", $2); print $2 }')
  [ -n "$branch" ] || { echo "haiccing/base-linux-haicc: no default branch at origin" >&2; exit 1; }
  git -C "$linux" fetch -q --depth 1 origin "$branch"
  git -C "$linux" checkout -q -B "$branch" FETCH_HEAD
  [ "$(git -C "$linux" rev-parse HEAD)" = "$before" ] || set -- "$@" --fetched=haiccing/base-linux-haicc
else
  git clone -q --depth 1 https://github.com/haiccing/base-linux-haicc "$linux"
fi
export HAICC_HOME="$src/haicc"
# --bin outside haicc's own folder (the installer refuses it inside)
sh "$linux/haicc-install.sh" --home="$HAICC_HOME" --bin="$src/bin" >&2
"$src/bin/haicc" sources download bare >&2
"$src/bin/haicc" sources download haiccing >&2
"$src/bin/haicc" prereq >&2
ln -sfn haicc/sources "$src/release"
exec "$HAICC_HOME/bare/bin/bare" "$cpi/scripts/sources.js" "$@"

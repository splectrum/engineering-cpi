#!/bin/sh
# Sources: what CPI's sources/ is filled from, brought up to date; run at a
# task's start (the model task's step 3), from anywhere. The release part,
# with plain sh, Bare not there yet: base-linux-haicc cloned into
# sources/code/, or fetched to its main (local changes stop it), its haicc
# installed (sources/haicc, its command
# sources/bin/haicc), the pinned Bare and the latest published haiccing
# release downloaded by it (sources/release, a link to haicc's sources);
# then sources.js on that Bare, its line of JSON the answer.
#   sh <cpi>/scripts/sources.sh
set -eu
cpi=$(cd "$(dirname "$0")/.." && pwd)
src=$cpi/sources
linux=$src/code/haiccing/base-linux-haicc
mkdir -p "$src/code/haiccing"
if [ -d "$linux/.git" ]; then
  [ -z "$(git -C "$linux" status --porcelain)" ] || { echo "haiccing/base-linux-haicc: local changes in $linux; nothing fetched" >&2; exit 1; }
  before=$(git -C "$linux" rev-parse HEAD)
  git -C "$linux" fetch -q --depth 1 origin main
  git -C "$linux" checkout -q -B main FETCH_HEAD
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

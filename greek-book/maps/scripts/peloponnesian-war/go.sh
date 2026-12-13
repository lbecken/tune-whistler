#!/bin/bash
# Rebuild the Chapter 33 spread 1 war map: spec -> map.mjs -> finish -> spread build and lint.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
node "$D/genspec.mjs" maps/peloponnesian-war.json "$D/roles.json"
node tools/map.mjs maps/peloponnesian-war.json --png
node "$D/finish.mjs" assets/maps/peloponnesian-war.svg "$D/roles.json" assets/maps/p6-c33-s1-peloponnesian-war.svg

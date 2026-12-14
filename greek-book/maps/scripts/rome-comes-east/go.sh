#!/bin/bash
# Rebuild Map 1 "Rome comes east" for p8-c42-s1: spec -> map.mjs -> north arrow, 7 pt minimum.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py" maps/rome-comes-east.json
node tools/map.mjs maps/rome-comes-east.json --png 2>&1 | grep -v "^map: relief"
node "$D/finish.mjs" assets/maps/rome-comes-east.svg 333 13

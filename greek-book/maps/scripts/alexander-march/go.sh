#!/bin/bash
# Rebuild the Chapter 37 spread 2 map: spec -> map.mjs -> min type size + north arrow.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py" maps/p7-c37-s2-march.json
node tools/map.mjs maps/p7-c37-s2-march.json --png $1 2>&1 | grep -v "crosses land" || true
node "$D/finish.mjs" assets/maps/p7-c37-s2-march.svg assets/maps/p7-c37-s2-march.svg ${NX:-412} ${NY:-176}

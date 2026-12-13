#!/bin/bash
# Rebuild the Chapter 36 spread 1 maps: specs -> map.mjs -> 7 pt minimum.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py" maps/p6-c36-s1-macedon.json maps/p6-c36-s1-heartland.json
node tools/map.mjs maps/p6-c36-s1-macedon.json --png --scale=3 2>&1 | grep -v "^map: relief"
node tools/map.mjs maps/p6-c36-s1-heartland.json --png --scale=4 2>&1 | grep -v "^map: relief"
node "$D/finish.mjs" assets/maps/p6-c36-s1-macedon.svg assets/maps/p6-c36-s1-heartland.svg

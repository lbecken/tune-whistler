#!/bin/bash
# Rebuild the Chapter 38 spread 1 map and strip: spec -> map.mjs -> soft washes, north arrow, 7 pt -> PNG preview.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py" maps/p7-c38-s1-kingdoms.json
node tools/map.mjs maps/p7-c38-s1-kingdoms.json 2>&1 | grep -v "^map: relief"
node "$D/finish.mjs" assets/maps/p7-c38-s1-kingdoms.svg 134 101

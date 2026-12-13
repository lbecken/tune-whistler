#!/bin/bash
# Rebuild the Chapter 41 spread 3 map: spec -> map.mjs -> hollow Babylon badge, north arrow, 7 pt -> PNG preview.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py" maps/p7-c41-s3-wonders.json
node tools/map.mjs maps/p7-c41-s3-wonders.json 2>&1 | grep -v "^map: relief"
node "$D/finish.mjs" assets/maps/p7-c41-s3-wonders.svg "${NX:-180}" "${NY:-62}"

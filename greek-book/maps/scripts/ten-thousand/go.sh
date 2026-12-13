#!/bin/bash
# Rebuild the Chapter 35 spread 1 map: spec -> map.mjs -> north arrow -> spread build and lint.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd "$(dirname "$0")/../../.."
python3 "$D/genspec.py" maps/ten-thousand.json
node tools/map.mjs maps/ten-thousand.json --png 2>&1 | grep -v "crosses land" || true
node "$D/finish.mjs" assets/maps/ten-thousand.svg assets/maps/p6-c35-s1-ten-thousand.svg 288 190

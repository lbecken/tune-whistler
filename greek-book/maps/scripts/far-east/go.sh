#!/bin/bash
# Rebuild the Chapter 38 spread 2 maps and strip, then build and lint the spread.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd "$(dirname "$0")/../../.."
python3 "$D/genspec.py" maps/p7-c38-s2-far-east.json
python3 "$D/geninset.py" maps/p7-c38-s2-inset.json
node tools/map.mjs maps/p7-c38-s2-far-east.json --png --scale=3 2>&1 | grep -v '^map:' || true
node tools/map.mjs maps/p7-c38-s2-inset.json 2>&1 | grep -i warn || true
node "$D/finish.mjs" assets/maps/p7-c38-s2-far-east.svg ${NX:-119} ${NY:-45} assets/maps/p7-c38-s2-inset.svg
python3 "$D/genstrip.py" spreads/p7-c38-s2-far-east.html
node tools/build.mjs --only p7-c38-s2 --png --no-pdf 2>&1 | tail -3 && node tools/lint.mjs --only p7-c38-s2

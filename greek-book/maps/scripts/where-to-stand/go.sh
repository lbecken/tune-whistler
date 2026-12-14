#!/bin/bash
# Rebuild the "Where to stand" map, finish it, build and lint the spread.
set -e
D=/tmp/claude-0/s/569447175945/scratchpad/w45s3
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py"
node tools/map.mjs maps/where-to-stand.json ${PNG:+--png --scale=3} 2>&1 | grep -v '^map:' || true
node "$D/finish.mjs" assets/maps/where-to-stand.svg 372 147
node tools/build.mjs --only p8-c45-s3 --png --no-pdf 2>&1 | tail -2 && node tools/lint.mjs --only p8-c45-s3
python3 tools/scopecheck.py | tail -2

#!/bin/bash
# Rebuild "The Greek World at a Glance": map specs, maps, finishing, spread HTML, build and lint.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd /home/user/tune-whistler/greek-book
python3 "$D/genspec.py"
node tools/map.mjs maps/glance-master.json ${PNG:+--png --scale=3} 2>&1 | grep -v '^map:' || true
node tools/map.mjs "$D/glance-reach.json" ${PNG:+--png --scale=3} 2>&1 | grep -v '^map:' || true
mv assets/maps/glance-reach.svg "$D/glance-reach.svg"
node "$D/finish.mjs" assets/maps/glance-master.svg "$D/glance-reach.svg" 82 131.8 84.5 84
python3 "$D/genspread.py"
node tools/build.mjs --only p0-c02 --png --no-pdf 2>&1 | tail -2 && sed 's#<head>#<head><base href="file:///home/user/tune-whistler/greek-book/dist/">#' dist/book.html > "$D/book.html" && node tools/lint.mjs --only p0-c02
python3 tools/scopecheck.py | tail -2

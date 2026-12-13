#!/bin/bash
# Rebuild the Chapter 25 spread 1 map: spec -> map.mjs -> hand-finishing -> spread build and lint.
# Run from anywhere: bash maps/scripts/athenian-empire/go.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cd "$D/../../.."
node "$D/genspec.mjs" maps/athenian-empire.json "$D/roles.json"
node tools/map.mjs maps/athenian-empire.json
node "$D/finish.mjs" assets/maps/athenian-empire.svg "$D/roles.json" assets/maps/p5-c25-s1-athenian-empire.svg
node tools/build.mjs --only p5-c25-s1 --no-pdf --png | tail -1
node tools/lint.mjs --only p5-c25-s1 || true
python3 tools/scopecheck.py | tail -1

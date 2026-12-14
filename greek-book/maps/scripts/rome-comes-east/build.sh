#!/bin/bash
# Full rebuild of p8-c42-s1: map, diagram, spread, build + lint + scopecheck.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
"$D/go.sh"
python3 "$D/gen_diagram.py"
python3 "$D/assemble.py"
cd /home/user/tune-whistler/greek-book
node tools/build.mjs --only p8-c42-s1 --png --no-pdf && node tools/lint.mjs --only p8-c42-s1
python3 tools/scopecheck.py | tail -3

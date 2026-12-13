#!/bin/bash
D=/tmp/claude-0/s/569447175945/scratchpad/w30s2
cd $D && node build.mjs && node _full.mjs > cut.svg && node price.mjs > price.svg && node merge.mjs || exit 1
cd /home/user/tune-whistler/greek-book
node tools/build.mjs --only p5-c30-s2 --no-pdf --png 2>&1 | tail -2 && node tools/lint.mjs --only p5-c30-s2 ; python3 tools/scopecheck.py | tail -2

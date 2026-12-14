#!/bin/bash
# regenerate, build, snapshot and lint the who's-who spread
cd /home/user/tune-whistler/greek-book
python3 /tmp/claude-0/s/569447175945/scratchpad/whoswho/gen.py ${1:-4} && node tools/build.mjs --only p9-c02 --png --no-pdf 2>&1 | tail -1 && cp dist/book.html dist/_p9c02-snap.html && grep -c 'p9c02s1-flow' dist/_p9c02-snap.html && node tools/lint.mjs dist/_p9c02-snap.html --only p9-c02

#!/bin/bash
# Rebuild the Chapter 43 spread 2 map: spec -> map.mjs -> north arrow and 7 pt floor.
set -e
S=/tmp/claude-0/s/569447175945/scratchpad/w43s2
cd /home/user/tune-whistler/greek-book
python3 $S/genspec.py maps/roads-books-took.json
node tools/map.mjs maps/roads-books-took.json --png --scale=3 2>&1 | grep -v "^map: relief"
node $S/finish.mjs assets/maps/roads-books-took.svg 182 92

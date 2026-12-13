#!/bin/bash
# regenerate SVGs, build and lint this spread; retries if another writer's build replaced dist/book.html
cd /home/user/tune-whistler/greek-book
node /tmp/claude-0/s/569447175945/scratchpad/w40s4/gen.mjs >/dev/null || exit 1
for i in 1 2 3 4 5; do
  out=$(node tools/build.mjs --only p7-c40-s4 --png --no-pdf >/dev/null 2>&1 && node tools/lint.mjs --only p7-c40-s4 2>&1)
  if echo "$out" | grep -q antikythera; then echo "$out"; cp dist/preview/p7-c40-s4-antikythera.png /tmp/claude-0/s/569447175945/scratchpad/w40s4/cur.png; break; fi
  sleep 4
done

#!/bin/sh
# rebuild + lint + private copy of book.html for zoom renders; retries when another agent's build races
cd /home/user/tune-whistler/greek-book || exit 1
python3 /tmp/claude-0/s/569447175945/scratchpad/w43s1/gen_strip.py
for i in 1 2 3 4 5 6; do
  node tools/build.mjs --only p8-c43-s1 --png --no-pdf >/tmp/claude-0/s/569447175945/scratchpad/w43s1/b.log 2>&1 && cp dist/book.html dist/_w43s1.html && node tools/lint.mjs --only p8-c43-s1 > /tmp/claude-0/s/569447175945/scratchpad/w43s1/lint.txt 2>&1
  if grep -q p8c43s1 dist/_w43s1.html && grep -q 'p8-c43-s1' /tmp/claude-0/s/569447175945/scratchpad/w43s1/lint.txt; then cat /tmp/claude-0/s/569447175945/scratchpad/w43s1/lint.txt; exit 0; fi
  sleep 8
done
echo "gave up"; cat /tmp/claude-0/s/569447175945/scratchpad/w43s1/b.log

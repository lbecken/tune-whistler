#!/bin/bash
D=/tmp/claude-0/s/569447175945/scratchpad/w40s3
node $D/gen.mjs || exit 1
python3 - <<PY
t=open('$D/template.html').read()
t=t.replace('@@AEO@@',open('$D/aeo.svg').read()).replace('@@DOORS@@',open('$D/doors.svg').read())
open('/home/user/tune-whistler/greek-book/spreads/p7-c40-s3-machines-bodies.html','w').write(t)
PY
cd /home/user/tune-whistler/greek-book
for i in 1 2 3 4 5 6; do
  node tools/build.mjs --only p7-c40-s3 --png --no-pdf >$D/build.log 2>&1 && L=$(node tools/lint.mjs --only p7-c40-s3 2>&1)
  if grep -q p7c40s3 dist/book.html && echo "$L" | grep -q 'p7-c40-s3'; then cp dist/book.html $D/b.html; cp dist/book.html dist/_w40s3.html; cp dist/preview/p7-c40-s3-machines-bodies.png $D/prev.png; echo "$L"; break; fi
  echo "race $i"; tail -3 $D/build.log; sleep 3
done
python3 tools/scopecheck.py | tail -1

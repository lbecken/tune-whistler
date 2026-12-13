#!/bin/bash
D=/tmp/claude-0/s/569447175945/scratchpad/w34s3
python3 $D/cave.py || exit 1
python3 - <<PY
t=open('$D/template.html').read(); s=open('$D/cave.svg').read()
open('/home/user/tune-whistler/greek-book/spreads/p6-c34-s3-plato.html','w').write(t.replace('@@CAVE@@',s))
PY
cd /home/user/tune-whistler/greek-book
for i in 1 2 3 4 5 6; do
  node tools/build.mjs --only p6-c34-s3 --png --no-pdf >/dev/null 2>&1
  cp dist/book.html $D/b.html; L=$(node tools/lint.mjs --only p6-c34-s3 2>&1)
  if grep -q p6c34s3 $D/b.html && echo "$L" | grep -q 'p6-c34-s3'; then cp $D/b.html dist/_w34s3.html; cp dist/preview/p6-c34-s3-plato.png $D/prev.png; echo "$L"; break; fi
  echo "race $i"; sleep 2
done
python3 tools/scopecheck.py | tail -1
for z in "$@"; do NODE_PATH=$(npm root -g) node $D/zoom.js $z; done

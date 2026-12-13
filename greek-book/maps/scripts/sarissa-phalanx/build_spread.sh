#!/bin/bash
# Chapter 36 spread 1: regenerate the phalanx SVG and inject it into the spread file.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
node "$D/gen_phalanx.mjs" "$D/phalanx.svg"
python3 - "$D/template.html" "$D/phalanx.svg" /home/user/tune-whistler/greek-book/spreads/p6-c36-s1-philip.html <<'PY'
import sys
t, s, o = sys.argv[1:4]
html = open(t).read().replace('<!--PHALANX-->', open(s).read())
open(o, 'w').write(html)
print('wrote', o)
PY

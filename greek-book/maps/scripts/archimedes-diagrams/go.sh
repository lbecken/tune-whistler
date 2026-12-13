#!/bin/bash
# Chapter 40 spread 1: regenerate both SVGs and inject them into the spread file.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
node "$D/gen_archimedes.mjs" "$D/arch.svg"
node "$D/gen_euclid.mjs" "$D/euc.svg" 93
python3 - "$D/template.html" "$D/arch.svg" "$D/euc.svg" /home/user/tune-whistler/greek-book/spreads/p7-c40-s1-euclid-archimedes.html <<'PY'
import sys
t, a, e, o = sys.argv[1:5]
html = open(t).read().replace('<!--ARCH-->', open(a).read()).replace('<!--EUCLID-->', open(e).read())
open(o, 'w').write(html)
print('wrote', o)
PY

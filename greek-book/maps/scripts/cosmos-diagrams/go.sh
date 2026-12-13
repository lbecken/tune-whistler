#!/bin/bash
# Regenerate the three SVGs and inject them into the spread between the markers.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$D/out"
node "$D/gen.mjs" "$D/out"
python3 - "$D/out" /home/user/tune-whistler/greek-book/spreads/p7-c40-s2-cosmos.html <<'PY'
import sys, re
d, o = sys.argv[1:3]
h = open(o).read()
for tag, fn in (('ERA', 'era.svg'), ('ARI', 'ari.svg'), ('STRIP', 'strip.svg')):
    svg = open(f'{d}/{fn}').read()
    h, n = re.subn(rf'<!-- {tag}:BEGIN -->.*?<!-- {tag}:END -->', lambda m: f'<!-- {tag}:BEGIN -->\n{svg}\n<!-- {tag}:END -->', h, flags=re.S)
    assert n == 1, tag
open(o, 'w').write(h)
print('injected into', o)
PY

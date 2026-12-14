#!/usr/bin/env python3
"""Generate the 'nearly five centuries' strip for spreads/p8-c43-s1-greeks-under-rome.html
and inject it between <!-- STRIP:BEGIN --> and <!-- STRIP:END -->.
Run from greek-book/:  python3 /tmp/claude-0/s/569447175945/scratchpad/w43s1/gen_strip.py
One SVG unit = 1 mm. The strip spans c1..c24e (408 mm); the spine is at x = 204.
Every date comes from the Ch43 verification log, safe points 2, 6, 10, 11, 14, 19, 21, 22
(and Ch12 s2 / Ch17 s1 printed lines for 'around 100 CE' and 'earthquakes in the 500s CE').
"""
import re, sys

FILE = 'spreads/p8-c43-s1-greeks-under-rome.html'
W, H = 408.0, 38.0
Y0, Y1 = 40, 529            # scale: 40 CE .. 529 CE
X0, X1 = 2.0, 404.0         # drawable range
def X(y): return X0 + (y - Y0) * (X1 - X0) / (Y1 - Y0)
SPINE = 204.0
GUT = (192.0, 216.0)        # no text in here

ACC = '#66752F'   # part VIII accent
INK = '#1E1A17'; SOFT = '#5A5048'; PAPER = '#F5EFE2'; TC = '#B9502B'

P = 'p8c43s1'
out = []
def t(x, y, s, cls, anchor='start'):
    out.append(f'<text class="{P}-{cls}" x="{x:.2f}" y="{y:.2f}"' + (f' text-anchor="{anchor}"' if anchor != 'start' else '') + f'>{s}</text>')

AX = 31.0   # axis y
ROWS = [11.0, 16.2, 21.4, 26.6]

def bar(y0, y1, row, color, fade_in=False, fade_out=False, hatch=False):
    x0, x1 = X(y0), X(y1)
    fill = color
    if hatch:
        fill = f'url(#{P}-hatch)'
    elif fade_in and fade_out:
        fill = f'url(#{P}-fio)'
    elif fade_in:
        fill = f'url(#{P}-fi)'
    elif fade_out:
        fill = f'url(#{P}-fo)'
    out.append(f'<rect x="{x0:.2f}" y="{row-1.05:.2f}" width="{x1-x0:.2f}" height="2.1" rx="1.05" fill="{fill}"' + (f' stroke="{color}" stroke-width=".25"' if hatch else '') + '/>')
    # drop line to axis
    return x0, x1

def drop(x, row, color=SOFT):
    out.append(f'<line x1="{x:.2f}" y1="{row+1.2:.2f}" x2="{x:.2f}" y2="{AX:.2f}" stroke="{color}" stroke-width=".2" stroke-dasharray=".6 .6"/>')

def dot(x, row, color, r=1.15):
    out.append(f'<circle cx="{x:.2f}" cy="{row:.2f}" r="{r}" fill="{color}" stroke="{PAPER}" stroke-width=".35"/>')

def diamond(x, row, color, r=1.45):
    out.append(f'<path d="M{x:.2f},{row-r:.2f} L{x+r:.2f},{row:.2f} L{x:.2f},{row+r:.2f} L{x-r:.2f},{row:.2f} Z" fill="{color}" stroke="{PAPER}" stroke-width=".35"/>')

def lab(x, row, bold, rest, anchor='start'):
    s = f'<tspan class="{P}-b">{bold}</tspan>' + (f' {rest}' if rest else '')
    t(x, row + 0.95, s, 'l', anchor)

# ---- defs
defs = f'''<defs>
<linearGradient id="{P}-fo" x1="0" x2="1"><stop offset="0" stop-color="{ACC}"/><stop offset=".8" stop-color="{ACC}"/><stop offset="1" stop-color="{ACC}" stop-opacity="0"/></linearGradient>
<linearGradient id="{P}-fi" x1="0" x2="1"><stop offset="0" stop-color="{ACC}" stop-opacity="0"/><stop offset=".55" stop-color="{ACC}"/><stop offset="1" stop-color="{ACC}"/></linearGradient>
<linearGradient id="{P}-fo2" x1="0" x2="1"><stop offset="0" stop-color="{ACC}"/><stop offset=".85" stop-color="{ACC}"/><stop offset="1" stop-color="{ACC}" stop-opacity="0"/></linearGradient>
<pattern id="{P}-hatch" width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.3" height="1.3" fill="{PAPER}"/><line x1="0" y1="0" x2="0" y2="1.3" stroke="{TC}" stroke-width=".55"/></pattern>
</defs>'''

# ---- title (top left)
t(0, 4.6, 'From Plutarch to 529 CE: nearly five centuries', 'h')
t(0, 7.9 , 'Drawn to one scale. Faded ends: the year is not known.', 'sub')

# ---- key (top right, right page)
kx = 404.0
def keyitem(x, sym, txt):
    out.append(sym)
    t(x + 3.0, 5.4, txt, 'k')
# measured from the right: three items
k3 = kx - 34; k2 = k3 - 34; k1 = k2 - 40
out.append(f'<rect x="{k1:.2f}" y="3.4" width="5" height="2.1" rx="1.05" fill="{ACC}"/>'); t(k1 + 6.6, 5.4, 'a life or a working period', 'k')
diamond(k2 + 1.5, 4.45, TC); t(k2 + 4.2, 5.4, 'a dated event', 'k')
out.append(f'<rect x="{k3:.2f}" y="3.4" width="5" height="2.1" rx="1.05" fill="url(#{P}-hatch)" stroke="{TC}" stroke-width=".25"/>'); t(k3 + 6.6, 5.4, 'probably, not certain', 'k')

# ---- axis
out.append(f'<line x1="0" y1="{AX}" x2="{W}" y2="{AX}" stroke="{INK}" stroke-width=".35"/>')
for yr in range(50, 529, 10):
    x = X(yr)
    big = yr % 100 == 0
    half = yr % 50 == 0
    hgt = 1.9 if big else (1.3 if half else .7)
    out.append(f'<line x1="{x:.2f}" y1="{AX:.2f}" x2="{x:.2f}" y2="{AX+hgt:.2f}" stroke="{INK}" stroke-width="{.3 if big else .18}"/>')
    if big:
        lbl = f'{yr} CE' if yr == 100 else str(yr)
        t(x + .8, AX + 4.6, lbl, 'tk')

# ---- LEFT PAGE: people and events 45-200
# Plutarch: c. 45 to after 119 (fade out). Priest at Delphi around 100 CE (Ch12).
bar(45, 128, ROWS[0], ACC, fade_out=True)
dot(X(100), ROWS[0], INK, .9)
lab(X(128) + 2, ROWS[0], 'Plutarch', 'born c. 45 · priest at Delphi around 100 · dies after 119')

# Ptolemy observing 127-141
bar(127, 141, ROWS[1], ACC)
lab(X(141) + 2, ROWS[1], 'Ptolemy', 'observes the sky at Alexandria, 127–141')

# Galen 129 - about 200 or later (fade out)
bar(129, 210, ROWS[2], ACC, fade_out=True)
lab(X(129) - 2, ROWS[2], 'Galen', 'born at Pergamon 129 · dies about 200 or later', 'end')

# Hadrian dedicates the Olympieion 131/132
diamond(X(131.5), ROWS[3], TC)
drop(X(131.5), ROWS[3], TC)
lab(X(131.5) - 2.4, ROWS[3], '131/132', 'Hadrian dedicates the Olympieion', 'end')

# Pausanias at work on Book 5 in 174 (170s)
bar(170, 180, ROWS[3], ACC)
dot(X(174), ROWS[3], INK, .9)
lab(X(180) + 2, ROWS[3], 'Pausanias', 'writes his guide, 170s', 'start')

# ---- RIGHT PAGE
# hand-off in the empty stretch
t(X(318) + 0, ROWS[0] + .95, '', 'l')  # placeholder no-op
# Zopyros 385
diamond(X(385), ROWS[1], TC)
drop(X(385), ROWS[1], TC)
lab(X(385) - 2.4, ROWS[1], '385', 'Zopyros, boy boxer: last known Olympic victor', 'end')

# Hypatia: killed March 415 (birth year not known; fade in)
bar(345, 413, ROWS[0], ACC, fade_in=True)
diamond(X(415), ROWS[0], TC)
lab(X(415) + 2.4, ROWS[0], 'Hypatia', 'teaches at Alexandria · killed 415', 'start')

# last Games, probably early 400s
bar(400, 430, ROWS[2], TC, hatch=True)
lab(X(430) + 2, ROWS[2], 'Last Games,', 'probably early 400s', 'start')

# 529
diamond(X(529) - 1.0, ROWS[3], TC)
drop(X(529) - 1.0, ROWS[3], TC)
lab(X(529) - 3.6, ROWS[3], '529', 'Justinian forbids teaching philosophy at Athens', 'end')

# hand-off note in the empty 200s-300s, right page only
t(X(305) - 0, 4.6, '', 'l')
out_handoff = f'<text class="{P}-nx" x="{GUT[1]+4:.2f}" y="{ROWS[2]+.95:.2f}">Meanwhile, the books had to be copied: next spread ▸</text>'
out.append(out_handoff)

# remove empty placeholders
out = [o for o in out if not o.endswith('></text>')]

svg = (f'<svg class="{P}-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:g} {H:g}" role="img" aria-labelledby="{P}-st-t {P}-st-d">\n'
       f'<title id="{P}-st-t">From Plutarch to 529 CE: nearly five centuries, drawn to one scale</title>\n'
       f'<desc id="{P}-st-d">A time strip from about 45 CE to 529 CE. Plutarch, born about 45, a priest at Delphi around 100, dies after 119. '
       f'Ptolemy observes the sky at Alexandria from 127 to 141. Galen, born at Pergamon in 129, dies about 200 or later. '
       f'In 131/132 Hadrian dedicates the Olympieion in Athens. Pausanias writes his guide to Greece in the 170s. '
       f'Then a long gap. In 385 Zopyros, a boy boxer, is the last known Olympic victor. Hypatia, who taught at Alexandria, is killed in 415. '
       f'The last Games were probably in the early 400s. In 529 Justinian forbids teaching philosophy at Athens.</desc>\n'
       + defs + '\n' + '\n'.join(out) + '\n</svg>')

# gutter check on text anchors (rough)
for o in out:
    m = re.match(r'<text class="[^"]+" x="([\d.]+)"', o)
    if m:
        x = float(m.group(1))
        if GUT[0] <= x <= GUT[1]:
            print('WARNING text anchor in gutter:', o[:90], file=sys.stderr)

s = open(FILE, encoding='utf8').read()
s2 = re.sub(r'(<!-- STRIP:BEGIN -->).*?(<!-- STRIP:END -->)', lambda m: m.group(1) + '\n' + svg + '\n' + m.group(2), s, flags=re.S)
if s2 == s and 'STRIP:BEGIN' not in s:
    sys.exit('markers not found')
open(FILE, 'w', encoding='utf8').write(s2)
print('strip injected', len(svg), 'bytes')

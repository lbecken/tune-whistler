#!/usr/bin/env python3
"""Inline SVG dated strip for p7-c38-s2 (Greek Far East). Dates only from the Ch38 Verification log.
Writes the SVG between <!-- STRIP:BEGIN --> and <!-- STRIP:END --> in the spread file."""
import re, sys
F = sys.argv[1] if len(sys.argv) > 1 else 'spreads/p7-c38-s2-far-east.html'
W, H = 125.4, 59.5
X0, X1 = 3.0, 122.0          # x of 300 BCE and 300 CE
def X(y): return X0 + (y + 300) / 600 * (X1 - X0)
P = 'p7c38s2'
GREEK = '#B5623A'; KUSH = '#0F6B6B'; INK = '#1E1A17'; SOFT = '#5A5048'; RULE = '#CDBFAE'
out = []
a = out.append
a(f'<svg class="{P}-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{P}-st-t {P}-st-d">')
a(f'<title id="{P}-st-t">How late the Buddhas are: a dated strip, 300 BCE to 300 CE</title>')
a(f'<desc id="{P}-st-d">A time line from 300 BCE to 300 CE. Alexander died in 323 BCE, just before it starts. Ai Khanoum: founded about 290 to 280 BCE, Greek occupation ends about 145 BCE, abandoned by about 130 BCE at the latest. Greek kings of Bactria and then India: from about the middle of the 200s BCE to around the turn of the era. Coins: Demetrius I, 200 to 190 BCE; Eucratides’ gold coin, about 170 to 135 BCE. Ashoka’s Greek edicts at Kandahar: 3rd century BCE. Menander: mid-2nd century BCE. The Heliodorus pillar: 2nd century BCE. Gandhara’s Buddhist sculpture: from the end of the 1st century CE through the 3rd century CE, with the Cleveland Standing Buddha at 150 to 200 CE. Fuzzy ends mean uncertain dates.</desc>')
a(f'<defs>'
  f'<linearGradient id="{P}-fin" x1="0" x2="1"><stop offset="0" stop-color="{GREEK}" stop-opacity="0"/><stop offset="1" stop-color="{GREEK}" stop-opacity="1"/></linearGradient>'
  f'<linearGradient id="{P}-fout" x1="0" x2="1"><stop offset="0" stop-color="{GREEK}" stop-opacity="1"/><stop offset="1" stop-color="{GREEK}" stop-opacity="0"/></linearGradient>'
  f'<linearGradient id="{P}-kin" x1="0" x2="1"><stop offset="0" stop-color="{KUSH}" stop-opacity="0"/><stop offset="1" stop-color="{KUSH}" stop-opacity="1"/></linearGradient>'
  f'<linearGradient id="{P}-kout" x1="0" x2="1"><stop offset="0" stop-color="{KUSH}" stop-opacity="1"/><stop offset="1" stop-color="{KUSH}" stop-opacity="0"/></linearGradient>'
  f'</defs>')
a(f'<text class="{P}-st-h" x="0" y="5">How late are the Buddhas?</text>')
a(f'<line x1="0" y1="7.2" x2="{W}" y2="7.2" stroke="{INK}" stroke-width=".3"/>')
# grid
AX = 53.0
for yr in (-300, -200, -100, 0, 100, 200, 300):
    x = X(yr)
    dash = '' if yr else ' stroke-dasharray=".8 .6"'
    col = RULE if yr else SOFT
    a(f'<line x1="{x:.2f}" y1="9" x2="{x:.2f}" y2="{AX}" stroke="{col}" stroke-width="{.25 if yr else .35}"{dash}/>')
a(f'<line x1="{X0}" y1="{AX}" x2="{X1}" y2="{AX}" stroke="{INK}" stroke-width=".35"/>')
labs = {-300: '300 BCE', -200: '200 BCE', -100: '100 BCE', 0: 'BCE | CE', 100: '100 CE', 200: '200 CE', 300: '300 CE'}
for yr, t in labs.items():
    x = X(yr); anc = 'start' if yr == -300 else 'end' if yr == 300 else 'middle'
    a(f'<line x1="{x:.2f}" y1="{AX}" x2="{x:.2f}" y2="{AX+1.2}" stroke="{INK}" stroke-width=".35"/>')
    a(f'<text class="{P}-st-ax" x="{x:.2f}" y="{AX+4.1}" text-anchor="{anc}">{t}</text>')
a(f'<text class="{P}-st-sm" x="{X(0)+1:.2f}" y="9.9">turn of the era</text>')
def badge(x, y, n):
    a(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.75" fill="{KUSH}"/><text class="{P}-st-b" x="{x:.2f}" y="{y+0.95:.2f}" text-anchor="middle">{n}</text>')
def bar(y, x0, x1, col, fin=False, fout=False, op=1, h=2.6, kush=False):
    L = min(6.0, (x1-x0)/2.5)
    g = 'k' if kush else 'f'
    if fin:
        a(f'<rect x="{x0:.2f}" y="{y:.2f}" width="{L:.2f}" height="{h}" fill="url(#{P}-{g}in)" opacity="{op}"/>'); x0 += L
    if fout:
        a(f'<rect x="{x1-L:.2f}" y="{y:.2f}" width="{L:.2f}" height="{h}" fill="url(#{P}-{g}out)" opacity="{op}"/>'); x1 -= L
    a(f'<rect x="{x0:.2f}" y="{y:.2f}" width="{max(x1-x0,0.6):.2f}" height="{h}" fill="{col}" opacity="{op}"/>')
def lab(x, y, t, cls='st-c', anc='start'):
    a(f'<text class="{P}-{cls} {P}-st-halo" x="{x:.2f}" y="{y:.2f}" text-anchor="{anc}">{t}</text>')
rows = [13.0, 18.9, 24.8, 30.7, 36.6, 42.5]   # bar tops; label sits just above each bar
BH = 2.0
def row(i, bars, label, badge_n=None, lx=None):
    y = rows[i]
    for b in bars: bar(y, *b)
    x0 = lx if lx is not None else min(b[0] for b in bars)
    if badge_n: badge(x0 - 2.2, y + BH/2, badge_n)
    lab(x0, y - 0.75, label, 'st-c')
# 1 Ai Khanoum
row(0, [(X(-290), X(-130), GREEK, True, True, 1, BH)], 'Ai Khanoum, a Greek city: about 290–280 to about 145 BCE', 1, X(-290)+2.6)
# Greek kings
row(1, [(X(-262), X(12), GREEK, True, True, .5, BH)], 'Greek kings in Bactria, then India: mid-200s BCE to around the turn of the era', None, X(-262))
# coins
row(2, [(X(-200), X(-190), GREEK, False, False, 1, BH), (X(-170), X(-135), GREEK, False, False, 1, BH)], 'Coins: Demetrius I, 200–190 BCE; Eucratides’ gold, about 170–135 BCE', 2)
# Ashoka
row(3, [(X(-300), X(-200), GREEK, False, True, .5, BH)], 'Ashoka’s Greek edicts at Kandahar: 3rd century BCE', 3, X(-300)+2.6)
# Menander + Heliodorus share a row? keep separate
row(4, [(X(-175), X(-125), GREEK, True, True, 1, BH)], 'Menander (Milinda): mid-2nd century BCE', 4)
row(5, [(X(-200), X(-100), GREEK, True, True, .5, BH)], 'Heliodorus pillar: 2nd century BCE', 5)
# Gandhara: label to the left of the bar, on the same row band as Heliodorus's right side
yg = 47.0
bar(yg, X(88), X(300), KUSH, True, False, .55, 3.0, True)
bar(yg, X(150), X(200), KUSH, False, False, 1, 3.0, True)
badge(X(88) - 2.2, yg + 1.5, 6)
lab(X(88) - 4.6, yg + 2.4, 'Gandhara’s Buddhas, Kushan era: end of 1st to 3rd century CE', 'st-k', 'end')
lab(X(175), yg - 0.8, 'Standing Buddha, 150–200 CE', 'st-sm', 'middle')
# Alexander arrow at left
a(f'<text class="{P}-st-sm" x="{W}" y="5" text-anchor="end">Alexander died in 323 BCE, just before this strip begins</text>')
a('</svg>')
svg = '\n'.join(out)
html = open(F, encoding='utf-8').read()
html = re.sub(r'<!-- STRIP:BEGIN -->.*?<!-- STRIP:END -->', '<!-- STRIP:BEGIN -->\n' + svg.replace('\\', '\\\\') + '\n<!-- STRIP:END -->', html, flags=re.S)
open(F, 'w', encoding='utf-8').write(html)
print('strip written into', F)

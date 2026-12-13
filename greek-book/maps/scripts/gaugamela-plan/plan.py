#!/usr/bin/env python3
"""Schematic battle plan of Gaugamela, 331 BCE, for spread p7-c37-s3 (scope prefix p7c37s3-).
Writes plan.svg next to this script. Units: mm (viewBox 190 x H), drawn at 190 mm wide.
Every element follows 'Safe for the plan (Gaugamela, "Schematic only")' in the Verification log of
research/37-alexander.md: Arrian 3.11-15 (Persian order from Darius's captured written order, via
Aristobulus). No terrain, no scale, no compass, no site; numbers only as the log words them.
"""
import os
P = 'p7c37s3-'
W, H = 190, 162.5
PLUM, PLUM_T, PLUM_D = '#7A5A70', '#ECE2E8', '#5E4356'      # Persia: outer plum tone
PURP, PURP_T = '#5B3A7A', '#E4DCEC'                        # Macedon purple
INK, SOFT, PAPER, GROUND, SRC = '#1E1A17', '#5A5048', '#F5EFE2', '#EFE6D3', '#9A3B2E'
o = []
a = o.append


def t(x, y, s, cls='lb', anchor='start', extra=''):
    an = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    a(f'<text class="{P}{cls}" x="{x:.2f}" y="{y:.2f}"{an}{extra}>{s}</text>')


def lines(x, y, rows, cls='lb', anchor='start', lh=3.1):
    for i, r in enumerate(rows):
        t(x, y + i * lh, r, cls, anchor)


def src(s):
    return f'<tspan class="{P}src">{s}</tspan>'


def badge(x, y, n, col=INK):
    a(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="2.15" fill="{col}"/>')
    t(x, y + 0.98, str(n), 'bn', 'middle')


def arrowhead(x, y, ang, col, size=2.4):
    import math
    r = math.radians(ang)
    bx, by = x - size * math.cos(r), y - size * math.sin(r)
    px, py = -math.sin(r) * size * 0.55, math.cos(r) * size * 0.55
    a(f'<path d="M{x:.2f},{y:.2f} L{bx+px:.2f},{by+py:.2f} L{bx-px:.2f},{by-py:.2f} Z" fill="{col}"/>')


def path(d, col, w=0.9, dash=None, op=None):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    oo = f' opacity="{op}"' if op else ''
    a(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{da}{oo}/>')


def chariot(x, y, col=PLUM):
    """tiny scythed chariot, facing down (toward the Macedonians)"""
    a(f'<rect x="{x-0.9:.2f}" y="{y-0.7:.2f}" width="1.8" height="1.4" rx=".2" fill="{col}"/>')
    a(f'<line x1="{x-0.9:.2f}" y1="{y+0.4:.2f}" x2="{x-1.9:.2f}" y2="{y+1.3:.2f}" stroke="{col}" stroke-width=".3"/>')
    a(f'<line x1="{x+0.9:.2f}" y1="{y+0.4:.2f}" x2="{x+1.9:.2f}" y2="{y+1.3:.2f}" stroke="{col}" stroke-width=".3"/>')


def elephant(x, y, col=PLUM_D):
    """tiny elephant silhouette, about 4 x 3 mm"""
    a(f'<path transform="translate({x:.2f},{y:.2f})" fill="{col}" d="M-1.9,0.9 L-1.9,-0.4 C-1.9,-1.4 -1.1,-1.8 0,-1.8 '
      f'C1.0,-1.8 1.6,-1.4 1.8,-0.8 C2.2,-0.7 2.4,-0.1 2.3,0.6 L2.3,1.5 L1.9,1.5 L1.9,0.5 C1.8,0.3 1.7,0.4 1.6,0.6 '
      f'L1.5,1.5 L0.9,1.5 L0.9,0.7 L-0.9,0.7 L-0.9,1.5 L-1.5,1.5 L-1.5,0.7 Z"/>')


# ---------------------------------------------------------------- svg open
a(f'<svg class="{P}plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" '
  'aria-label="Schematic reconstruction of the battle of Gaugamela, 331 BCE, after Arrian; not to scale, site debated. '
  'Panel A, the armies drawn up: the Persian line, from Darius\'s written order captured afterwards, has its right wing '
  '(men of Coele-Syria and Mesopotamia, Medes, Parthians, Sacae, Tapurians, Hyrcanians, Albanians), its center (Darius, '
  'his kinsmen, the apple-bearers, Indians, Carians, Mardian archers, with Greek mercenaries facing the phalanx) and its '
  'left wing (Bactrian cavalry, Daae, Arachotians, Persians, Susians, Cadusians). In front stand 50, 50 and 100 scythed '
  'chariots and about 15 elephants. Facing them: Parmenion with the Thessalian cavalry on the left, the phalanx in the '
  'center, Alexander with the Companion cavalry on the right, and a second line behind, ordered to turn about if '
  'surrounded. Panel B, the battle: 1, Alexander edges to his right; 2, the Persian left rides out to outflank him; '
  '3, a gap opens and Alexander drives a wedge at Darius; 4, Darius flees; 5, some Persians break through to the baggage '
  'and the second line turns about; 6, Parmenion\'s wing is hard pressed.">')
a(f'<desc>Positions and moves follow Arrian, Anabasis 3.11-15, who says the Persian order of battle comes from Darius\'s '
  f'written plan, captured afterwards, as reported by Aristobulus. Terrain, distances and compass direction are not known '
  f'and are not drawn.</desc>')
a(f'<defs><pattern id="{P}hatch" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
  f'<rect width="1.4" height="1.4" fill="{GROUND}"/><line x1="0" y1="0" x2="0" y2="1.4" stroke="#B8A888" stroke-width=".45"/></pattern></defs>')

# ================================================================ KEY (top strip, on the page)
a(f'<rect x="0.3" y="0.9" width="4.6" height="2.4" fill="{PLUM_T}"/><rect x="0.3" y="0.9" width="4.6" height=".6" fill="{PLUM}"/>')
t(6.2, 3.1, 'Persians', 'lc')
a(f'<rect x="20" y="0.9" width="4.6" height="2.4" fill="{PURP}"/>')
t(25.9, 3.1, 'Macedonians', 'lc')
path('M43,2.1 L49,2.1', PURP, 1.0); arrowhead(51.2, 2.1, 0, PURP, 2.2)
path('M54.5,2.1 L60.5,2.1', PLUM, 1.0); arrowhead(62.7, 2.1, 0, PLUM, 2.2)
t(64.6, 3.1, 'moves (Macedonian, Persian)', 'lc')
t(101, 3.1, f'Ancient writer for each element in {src("red italics")} (Arrian, <tspan font-style="italic">Anabasis</tspan>)', 'lc')
t(0.3, 7.6, 'How many? Persians: ancient figures about 250,000 to over a million (the “million Persians” Mythbuster, previous pages);'
  f' Alexander about 47,000 · {src("Arrian")}', 'lc')
a('<g transform="translate(0,10.5)">')
# ================================================================ PANEL A: DRAWN UP
a(f'<rect x="0" y="0" width="{W}" height="65" rx="1.2" fill="{GROUND}"/>')
badge(5.0, 5.4, 'A')
t(9.0, 6.55, 'Drawn up', 'hd')
t(31.0, 6.55, f'The Persian line as Darius’s written order gave it, “afterwards captured” · {src("Arrian 3.11, citing Aristobulus")}', 'lb')

# Persian blocks
PY, PH = 10.5, 15.4
blocks = [
    (3, 58, 'PERSIAN RIGHT WING', '3.11.4', ['Men of Coele-Syria and Mesopotamia,', 'Medes, Parthians, Sacae, Tapurians,', 'Hyrcanians, Albanians']),
    (65, 60, 'CENTER', '3.11.5', ['Darius with his kinsmen and the', '“apple-bearers”; Indians, Carians,', 'Mardian archers']),
    (129, 58, 'PERSIAN LEFT WING', '3.11.3', ['Bactrian cavalry, Daae, Arachotians;', 'Persians, Susians, Cadusians']),
]
for x, w, name, ref, rows in blocks:
    a(f'<rect x="{x}" y="{PY}" width="{w}" height="{PH}" fill="{PLUM_T}"/>')
    a(f'<rect x="{x}" y="{PY}" width="{w}" height="1.1" fill="{PLUM}"/>')
    t(x + 2.0, PY + 4.6, name, 'bh')
    t(x + w - 2.0, PY + 4.6, src(f'Arrian {ref}'), 'lb', 'end')
    lines(x + 2.0, PY + 8.1, rows, 'lc', 'start', 3.05)

# Greek mercenaries, front of the center
a(f'<rect x="65" y="28.2" width="60" height="5.2" fill="{PLUM_T}" stroke="{PLUM}" stroke-width=".3"/>')
t(95, 31.8, f'Greek mercenaries, facing the phalanx · {src("3.11.7")}', 'lc', 'middle')

# chariots and elephants in front
CY = 37.0
for i in range(5):
    chariot(21.6 + i * 5.2, CY)
t(32, CY + 4.6, f'50 scythed chariots · {src("3.11.6–7")}', 'lc', 'middle')
for i in range(5):
    chariot(80.6 + i * 5.2, CY)
elephant(107.4, CY - 0.1)
elephant(113.0, CY - 0.1)
t(95, CY + 4.6, f'50 chariots, about 15 elephants · {src("3.11.6–7")}', 'lc', 'middle')
for i in range(10):
    chariot(135.5 + i * 5.0, CY)
t(158, CY + 4.6, f'100 scythed chariots · {src("3.11.6–7")}', 'lc', 'middle')

# Macedonian line (narrower: the Persian line overlapped it, Arrian 3.13)
MY = 46.0
mac = [(16, 50, 'PARMENION · THESSALIANS'), (68, 54, 'PHALANX'), (124, 50, 'ALEXANDER · COMPANIONS')]
for x, w, name in mac:
    a(f'<rect x="{x}" y="{MY}" width="{w}" height="5.2" fill="{PURP}"/>')
    t(x + w / 2, MY + 3.55, name, 'bt', 'middle')
t(16, MY + 8.3, f'Pharsalians round Parmenion · {src("Arrian 3.11.8–10")}', 'lc')
t(174, MY + 8.3, f'Companion cavalry on the right · {src("Arrian 3.11.8–10")}', 'lc', 'end')
# second line
a(f'<rect x="16" y="{MY+10.6}" width="158" height="5.4" fill="none" stroke="{PURP}" stroke-width=".45" stroke-dasharray="1.4 .9"/>')
t(95, MY + 14.3, f'SECOND LINE, ordered to turn about if surrounded · {src("Arrian 3.12.1")}', 'lb', 'middle')

# ================================================================ PANEL B: THE BATTLE
B = 67.5
a(f'<rect x="0" y="{B}" width="{W}" height="{H-10.5-B}" rx="1.2" fill="{GROUND}"/>')
badge(5.0, B + 5.4, 'B')
t(9.0, B + 6.55, 'The battle', 'hd')
t(31.0, B + 6.55, f'Numbered moves, in the order Arrian tells them · {src("Arrian 3.13–15")}', 'lb')

QY = B + 20.0      # Persian line
NY = B + 56.0      # Macedonian line
# Persian line: right wing, center, left wing; left wing partly moved away (faded original place)
a(f'<rect x="3" y="{QY}" width="58" height="4.6" fill="{PLUM_T}" stroke="{PLUM}" stroke-width=".35"/>')
a(f'<rect x="65" y="{QY}" width="60" height="4.6" fill="{PLUM_T}" stroke="{PLUM}" stroke-width=".35"/>')
a(f'<rect x="129" y="{QY}" width="11" height="4.6" fill="{PLUM_T}" stroke="{PLUM}" stroke-width=".35"/>')
a(f'<rect x="156" y="{QY}" width="31" height="4.6" fill="{PLUM_T}" stroke="{PLUM}" stroke-width=".35"/>')
t(32, QY + 3.35, 'PERSIAN RIGHT', 'bp', 'middle')
t(95, QY + 3.35, 'CENTER', 'bp', 'middle')
t(171.5, QY + 3.35, 'PERSIAN LEFT', 'bp', 'middle')
# Darius
a(f'<path d="M105,{QY+2.3} l1.5,-1.9 l1.5,1.9 l-1.5,1.9 Z" fill="{PLUM_D}"/>')
t(100.0, QY - 1.6, 'Darius', 'lc', 'end')
# gap
a(f'<rect x="140.6" y="{QY-0.6}" width="15" height="5.8" fill="none" stroke="{PLUM}" stroke-width=".35" stroke-dasharray=".9 .7"/>')
t(152.6, QY + 3.3, 'gap', 'li', 'middle')

# Macedonian line
a(f'<rect x="16" y="{NY}" width="50" height="4.6" fill="{PURP}"/>')
a(f'<rect x="68" y="{NY}" width="54" height="4.6" fill="{PURP}"/>')
a(f'<rect x="124" y="{NY}" width="50" height="4.6" fill="{PURP}" opacity=".35"/>')
t(41, NY + 3.3, 'PARMENION', 'bt', 'middle')
t(95, NY + 3.3, 'PHALANX', 'bt', 'middle')
t(149, NY + 3.3, 'ALEXANDER', 'bt', 'middle', f' style="fill:{PURP}"')
# second line
a(f'<rect x="16" y="{NY+8.0}" width="158" height="3.6" fill="none" stroke="{PURP}" stroke-width=".4" stroke-dasharray="1.4 .9"/>')
t(118, NY + 10.75, 'second line', 'li', 'middle')
# baggage (position schematic)
a(f'<rect x="24" y="{NY+17.6}" width="16" height="4.8" fill="url(#{P}hatch)" stroke="{SOFT}" stroke-width=".3"/>')
t(24.0, NY + 26.4, f'baggage <tspan class="{P}li">(placed schematically)</tspan>', 'lb')

# --- 1: Alexander edges to his right
path(f'M162,{NY-1.2} C168,{NY-3} 174,{NY-5} 179,{NY-8.5}', PURP, 1.1)
arrowhead(180.2, NY - 9.4, -36, PURP)
badge(185.4, NY - 4.0, 1, PURP)
# --- 2: Persian left rides out to outflank
path(f'M179,{QY+5.4} C183,{QY+10} 185,{QY+15} 185.5,{QY+19.5}', PLUM, 1.0)
arrowhead(185.6, QY + 21.6, 88, PLUM)
badge(179.0, QY + 15.5, 2, PLUM)
# labels for 1 and 2 (right-hand margin column, between the lines)
lines(176.0, QY + 9.4, ['The Persian left', 'rides out to', f'outflank him · {src("3.13.2")}'], 'lb', 'end')
lines(176.0, NY - 11.4, ['Alexander edges to', f'his right · {src("3.13.1")}'], 'lb', 'end')

# --- 3: wedge at Darius through the gap
path(f'M150,{NY-1.2} C149.6,{QY+22} 148.4,{QY+10} 148.1,{QY+2.5} C147.6,{QY-3.6} 126,{QY-3.4} 111.6,{QY+0.4}', PURP, 1.6)
arrowhead(109.4, QY + 1.2, 166, PURP, 2.8)
badge(142.0, QY + 17.0, 3, PURP)
lines(138.6, QY + 11.0, ['A gap opens;', 'Alexander’s wedge', f'drives at Darius · {src("3.14.2")}'], 'lb', 'end')

# --- 4: Darius flees
path(f'M106.5,{QY-0.6} C105.6,{QY-5} 102,{QY-8} 96,{QY-10}', PLUM, 0.9, '1.6 1')
arrowhead(94.0, QY - 10.6, 196, PLUM)
badge(88.6, QY - 10.6, 4, PLUM)
t(85.2, QY - 9.6, f'Darius flees · {src("3.14")}', 'lb', 'end')

# --- 5: some Persians break through to the baggage; the second line turns about
path(f'M70,{QY+5.4} C70,{QY+18} 67,{NY-8} 67,{NY+2} C67,{NY+12} 36,{NY+9} 34.4,{NY+15.0}', PLUM, 1.0)
arrowhead(34.0, NY + 17.2, 100, PLUM)
badge(73.4, QY + 21.0, 5, PLUM)
lines(76.8, QY + 20.0, ['Some Persians break through to the', 'baggage; the second line turns about', f'· {src("3.14")}'], 'lb')
# second line turning: small purple U-turn
path(f'M57,{NY+11.8} C57,{NY+17} 52,{NY+20.0} 43.6,{NY+20.0}', PURP, 0.8)
arrowhead(41.6, NY + 20.0, 180, PURP, 1.9)

# --- 6: Parmenion hard pressed
path(f'M30,{QY+5.4} L30,{NY-4.2}', PLUM, 1.0)
arrowhead(30, NY - 2.2, 90, PLUM)
path(f'M45,{QY+5.4} L45,{NY-4.2}', PLUM, 1.0)
arrowhead(45, NY - 2.2, 90, PLUM)
for cx in (37.5,):
    a(f'<path d="M{cx-2.2},{NY-6.2} l1.1,1.4 l1.1,-1.4 l1.1,1.4 l1.1,-1.4" fill="none" stroke="{INK}" stroke-width=".35"/>')
badge(9.0, QY + 19.5, 6, PLUM)
lines(5.6, QY + 25.0, ['Parmenion’s wing', 'is hard pressed', f'· {src("3.14")}'], 'lb')

a('</g>')
a('</svg>')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plan.svg'), 'w').write('\n'.join(o))
print('ok')

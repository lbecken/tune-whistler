#!/usr/bin/env python3
"""Battle plan of Chaeronea, August 338 BCE, for spread p6-c36-s2.
Writes plan.svg (inline fragment, scope prefix p6c36s2-). Units: mm (viewBox 190 x 96).
Every item follows 'Safe for the battle plan' in research/36-philip-of-macedon.md (Verification log).
"""
import os
P = 'p6c36s2-'
W, H = 190, 108
BLUE, LBLUE, GOLD, BAND, PURP = '#1D5C85', '#86A6BE', '#B8892B', '#7E5A14', '#5E3F7A'
INK, SOFT, PAPER, GROUND = '#1E1A17', '#5A5048', '#F5EFE2', '#EFE6D3'
o = []
a = o.append

def t(x, y, s, cls='lb', anchor='start', extra=''):
    an = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    a(f'<text class="{P}{cls}" x="{x:.2f}" y="{y:.2f}"{an}{extra}>{s}</text>')

def lines(x, y, rows, cls='lb', anchor='start', lh=3.05):
    for i, r in enumerate(rows):
        t(x, y + i * lh, r, cls, anchor)

def src(s):
    return f'<tspan class="{P}src">{s}</tspan>'

def arrow(d, color, end, ang_pts, w=0.8, dash=None):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    a(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round"{da}/>')
    a(f'<path d="{ang_pts}" fill="{color}"/>')

def badge(x, y, n):
    a(f'<circle cx="{x}" cy="{y}" r="2.1" fill="{INK}"/>')
    t(x, y + 0.95, str(n), 'bn', 'middle')

a(f'<svg class="{P}plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" '
  'aria-label="Reconstruction of the battle of Chaeronea, August 338 BCE, not to scale. The allied line runs from the hill by '
  'Chaeronea on the left to the river Cephissus on the right: Athenians on the left, smaller allies in the center, Thebans and the '
  'Sacred Band on the right. Facing them, Philip leads the Macedonian right wing against the Athenians and Alexander, aged 18, '
  'the left wing against the Thebans. Move 1, from Polyaenus: Philip\'s wing falls back slowly and the Athenians follow. Move 2, '
  'from Diodorus and Plutarch: Alexander\'s wing breaks the Theban line. Move 3, from Polyaenus and Frontinus: Philip turns and '
  'attacks. The Lion and the Macedonian mound mark burials, not battle positions.">')
a(f'<defs><pattern id="{P}hill" width="1.8" height="1.8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">'
  f'<rect width="1.8" height="1.8" fill="#E4D6BC"/><line x1="0" y1="0" x2="0" y2="1.8" stroke="#CDB894" stroke-width=".5"/></pattern></defs>')

# ground
a(f'<rect x="0" y="0" width="{W}" height="{H}" rx="1.2" fill="{GROUND}"/>')
# hill by Chaeronea (left), schematic contours
a(f'<path d="M0,44 C10,42 22,50 26,62 C29,74 26,92 18,108 L0,108 Z" fill="url(#{P}hill)"/>')
a(f'<path d="M0,58 C8,56 16,62 18,72 C20,80 16,94 10,108" fill="none" stroke="#B49E78" stroke-width=".35"/>')
a(f'<path d="M0,72 C5,71 9,75 10,80 C11,88 8,98 4,108" fill="none" stroke="#B49E78" stroke-width=".35"/>')
lines(2.5, 34.0, ['Hill by', 'Chaeronea'], 'pl')
# town marker
a(f'<rect x="4.2" y="97.2" width="2.6" height="2.6" fill="{INK}"/>')
t(8.4, 99.6, 'Chaeronea', 'pl')
# river Cephissus (right)
a(f'<path d="M181,0 C176,12 186,22 180,34 C175,45 185,56 179,68 C174,79 183,92 179,108" fill="none" stroke="#7FA9C4" stroke-width="2.2" stroke-linecap="round"/>')
t(186.2, 54, 'River Cephissus', 'pl', 'middle', ' transform="rotate(90 186.2 54)"')

# ---------- key + numbers ----------
kx = 31.0
for col, lab in [(BLUE, 'Athenians'), (LBLUE, 'smaller allies'), (GOLD, 'Thebans'), (PURP, 'Macedonians')]:
    a(f'<rect x="{kx:.2f}" y="2.6" width="4.6" height="2.2" fill="{col}"/>')
    t(kx + 5.8, 4.65, lab, 'ky')
    kx += 9.0 + len(lab) * 1.32
t(kx + 2.0, 4.65, f'Ancient source for each move in {src("red italics")}', 'ky')
t(31.0, 9.6, f'About 30,000 or more men on each side; ancient writers disagree about which army was larger · {src("Diodorus, Justin")}', 'lb')

t(31.0, 13.4, f'Result: more than 1,000 Athenians killed and at least 2,000 captured · {src("Diodorus")}', 'lb')
a('<g transform="translate(0,5)">')
# ---------- Macedonian line (top) ----------
MY = 40.0
a(f'<rect x="32" y="{MY}" width="40" height="4.2" fill="{PURP}" opacity=".3"/>')
t(52, MY + 3.05, 'PHILIP’S WING', 'bt', 'middle', ' style="fill:#4A2F63"')
a(f'<rect x="75" y="{MY}" width="34" height="4.2" fill="none" stroke="{PURP}" stroke-width=".4" stroke-dasharray="1 .8"/>')
t(92, MY + 3.0, 'center: not described', 'lc', 'middle')
a(f'<rect x="112" y="{MY}" width="48" height="4.2" fill="{PURP}"/>')
t(136, MY + 3.05, 'ALEXANDER’S WING', 'bt', 'middle')
t(112, MY - 2.4, f'Alexander, aged 18, with senior generals · {src("Diodorus")}', 'lb')

# ---------- Allied line (bottom) ----------
AY = 72.0
a(f'<rect x="32" y="{AY}" width="40" height="4.2" fill="{BLUE}"/>')
t(52, AY + 3.05, 'ATHENIANS', 'bt', 'middle')
a(f'<rect x="75" y="{AY}" width="34" height="4.2" fill="{LBLUE}"/>')
t(92, AY + 3.05, 'SMALLER ALLIES', 'bt', 'middle')
a(f'<rect x="112" y="{AY}" width="31" height="4.2" fill="{GOLD}"/>')
t(127.5, AY + 3.05, 'THEBANS', 'bt', 'middle')
# Sacred Band block, broken where Alexander's wing goes through
a(f'<path d="M145,{AY} L154.6,{AY} L156,{AY+2.0} L157.4,{AY} L160,{AY} L160,{AY+4.2} L157.6,{AY+4.2} L156,{AY+2.4} L154.4,{AY+4.2} L145,{AY+4.2} Z" fill="{BAND}"/>')
t(153.6, AY + 7.4, 'Sacred Band', 'lb', 'end')

# span of the allied line
yS = 87.5
a(f'<line x1="32" y1="{yS}" x2="176" y2="{yS}" stroke="{SOFT}" stroke-width=".3"/>')
for xx in (32, 176):
    a(f'<line x1="{xx}" y1="{yS-1.4}" x2="{xx}" y2="{yS+1.4}" stroke="{SOFT}" stroke-width=".3"/>')
a(f'<rect x="63" y="{yS-2.2}" width="82" height="4.4" fill="{GROUND}"/>')
t(104, yS + 0.95, f'allied line: “perhaps a little over a mile” · {src("Pickard-Cambridge, 1914")}', 'li', 'middle')

# ---------- Moves 1 and 3: Philip falls back, then turns ----------
arrow('M36,39.2 L36,30 C36,17 68,17 68,30 L68,67.4', PURP, None, 'M68,69.8 L66.6,66.8 L69.4,66.8 Z', w=1.0)
a(f'<path d="M36,29.6 L34.6,32.6 L37.4,32.6 Z" fill="{PURP}"/>')
arrow('M52,71 L52,47.6', BLUE, None, 'M52,45.4 L50.7,48.2 L53.3,48.2 Z', w=0.9)
badge(74.0, 25.0, 1)
lines(77.3, 24.0, ['Philip’s wing falls back slowly;', f'the Athenians follow · {src("Polyaenus")}'], 'lb')
badge(74.0, 57.0, 3)
lines(77.3, 56.0, ['Philip turns and attacks', f'{src("Polyaenus, Frontinus")}'], 'lb')

# ---------- Move 2: Alexander's wing breaks the Theban line ----------
arrow('M156,44.8 L156,75.4', PURP, None, 'M156,78.0 L154.5,74.8 L157.5,74.8 Z', w=1.1)
badge(115.0, 49.2, 2)
lines(118.4, 50.2, ['Alexander’s wing breaks', f'the Theban line · {src("Diodorus")}'], 'lb')
lines(113.0, 56.4, ['He “is said to have been the first', 'to break the ranks of the Sacred', f'Band of the Thebans” · {src("Plutarch")}'], 'lb')

# ---------- burial markers (schematic) ----------
lx, ly = 114.5, 96.0
a(f'<rect x="{lx-1.8}" y="{ly-0.2}" width="3.6" height="2.4" fill="{SOFT}"/>')
a(f'<path d="M{lx-1.5},{ly-0.2} L{lx-1.5},{ly-2.2} C{lx-1.4},{ly-3.6} {lx+0.2},{ly-3.4} {lx+0.4},{ly-4.6} '
  f'C{lx+0.7},{ly-5.8} {lx+2.0},{ly-5.4} {lx+1.8},{ly-4.0} L{lx+1.5},{ly-0.2} Z" fill="{SOFT}"/>')
t(lx + 3.0, ly - 2.0, 'Lion, over the Theban grave', 'lb')
mx, my = 171.5, 100.8
a(f'<path d="M{mx-4.2},{my} Q{mx},{my-6} {mx+4.2},{my} Z" fill="#A9967A"/>')
t(mx - 5.4, my - 0.4, 'Macedonian mound, near the river', 'lb', 'end')
lines(31.0, 95.2, [f'Lion and mound mark burials, not battle positions · {src("Ma, 2008")}', 'Both markers are placed here schematically'], 'li', 'start', 2.95)

open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plan.svg'), 'w').write('\n'.join(o + ['</g>', '</svg>']))
print('ok')

#!/usr/bin/env python3
"""Great Tumulus (schematic) and Tomb II plan + facade, Aigai (Vergina), for spread p6-c36-s2.
Writes tomb.svg (inline fragment, prefix p6c36s2-). Units: mm (viewBox 125 x H).
Follows 'Safe for the tomb plan and facade' in research/36-philip-of-macedon.md (Verification log):
- mound drawn at its verified proportion (about 100 m across, 12 m high), same scale both ways;
- tomb positions inside the mound are NOT drawn (not verified);
- Tomb II room sizes not to scale (no plan opened); no chests drawn at find-spots, contents as text per room;
- facade simplified: Doric facade, marble double door, painted hunting frieze shown as a faded band, no figures;
- no bones, no star emblem.
"""
import os
P = 'p6c36s2-'
W, H = 125, 97
INK, SOFT = '#1E1A17', '#5A5048'
EARTH, EARTH2, STONE, MARBLE, ROOM = '#D3C09C', '#BBA37C', '#D9CDB6', '#F7F3EA', '#FBF7EE'
o = []
a = o.append

def t(x, y, s, cls='lb', anchor='start', extra=''):
    an = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    a(f'<text class="{P}{cls}" x="{x:.2f}" y="{y:.2f}"{an}{extra}>{s}</text>')

def lines(x, y, rows, cls='lb', anchor='start', lh=3.0):
    for i, r in enumerate(rows):
        t(x, y + i * lh, r, cls, anchor)

def head(x, y, n, s):
    a(f'<circle cx="{x+2.1:.2f}" cy="{y-0.95:.2f}" r="2.1" fill="{INK}"/>')
    t(x + 2.1, y, n, 'bn', 'middle')
    t(x + 5.6, y + 0.1, s, 'pt')

def b(s):
    return f'<tspan font-weight="700">{s}</tspan>'

a(f'<svg class="{P}tomb" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" '
  'aria-label="Schematic drawings, not to scale except the mound. A: the Great Tumulus at Aigai, about 100 meters across and '
  '12 meters high; the positions of the tombs inside it are not shown. B: plan of Tomb II, a vaulted two-room tomb: an '
  'antechamber where a gold chest held a woman\'s bones, and a main chamber where a gold chest held a man\'s burned bones and a '
  'gold oak wreath. C: the Doric facade with its marble double door and a painted hunting scene above, now faded. '
  'Notes on Tombs I, III and IV.">')
a(f'<defs><pattern id="{P}earth" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">'
  f'<rect width="1.6" height="1.6" fill="{EARTH}"/><line x1="0" y1="0" x2="0" y2="1.6" stroke="{EARTH2}" stroke-width=".35"/></pattern>'
  f'<pattern id="{P}fade" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">'
  f'<rect width="2.4" height="2.4" fill="#E9DFCF"/><line x1="0" y1="0" x2="0" y2="2.4" stroke="#DCCDB6" stroke-width=".6"/></pattern></defs>')

# ================= A. the mound =================
head(0, 3.4, 'A', 'The Great Tumulus')
lines(W, 2.2, ['dug by Manolis Andronikos from 1976;', 'unrobbed tombs found in November 1977'], 'li', 'end', 2.9)
gy, mx0, mw, mh = 21.5, 3.0, 100.0, 12.0     # 1 mm = 1 m in both directions
a(f'<path d="M{mx0},{gy} C{mx0+24},{gy-mh*1.333} {mx0+mw-24},{gy-mh*1.333} {mx0+mw},{gy} Z" fill="url(#{P}earth)" stroke="{EARTH2}" stroke-width=".3"/>')
a(f'<line x1="0" y1="{gy}" x2="{W}" y2="{gy}" stroke="{SOFT}" stroke-width=".35"/>')
lines(mx0 + mw / 2, gy - 4.2, ['Tombs I–IV and a heroon lie under the mound;', 'their positions are not shown here'], 'lc', 'middle', 2.85)
# width dimension
yd = gy + 2.6
a(f'<line x1="{mx0}" y1="{yd}" x2="{mx0+mw}" y2="{yd}" stroke="{SOFT}" stroke-width=".25"/>')
for xx in (mx0, mx0 + mw):
    a(f'<line x1="{xx}" y1="{yd-1.2}" x2="{xx}" y2="{yd+1.2}" stroke="{SOFT}" stroke-width=".25"/>')
a(f'<rect x="{mx0+mw/2-14}" y="{yd-1.6}" width="28" height="3.2" fill="#F5EFE2"/>')
t(mx0 + mw / 2, yd + 0.9, 'about 100 m across', 'dm', 'middle')
# height dimension
hx = mx0 + mw + 3.5
a(f'<line x1="{hx}" y1="{gy-mh}" x2="{hx}" y2="{gy}" stroke="{SOFT}" stroke-width=".25"/>')
for yy in (gy - mh, gy):
    a(f'<line x1="{hx-1.2}" y1="{yy}" x2="{hx+1.2}" y2="{yy}" stroke="{SOFT}" stroke-width=".25"/>')
a(f'<line x1="{mx0+mw/2}" y1="{gy-mh}" x2="{hx-1.2}" y2="{gy-mh}" stroke="{SOFT}" stroke-width=".2" stroke-dasharray=".8 .6"/>')
lines(hx + 1.8, gy - 6.6, ['12 m', 'high'], 'dm', 'start', 2.9)
lines(0, gy + 8.4, [f'{b("Today")} the tombs are shown in place inside a museum built as a re-created mound',
                    '(1993; displays from 1997). Aigai became a UNESCO World Heritage Site in 1996.'], 'lb', 'start', 2.95)

# divider
a(f'<line x1="0" y1="38.4" x2="{W}" y2="38.4" stroke="#CFC2AA" stroke-width=".25"/>')

a('<g transform="translate(0,4)">')
# ================= B. plan of Tomb II =================
head(0, 41.2, 'B', 'Tomb II, plan')
t(28.5, 41.3, '· not to scale', 'li')
px, py, wall = 1.0, 47.5, 1.5
L1, L2, Wd = 20.0, 20.0, 24.0      # drawn equal: room sizes were not verified
outer_w = L1 + L2 + wall * 3
a(f'<rect x="{px}" y="{py}" width="{outer_w}" height="{Wd+wall*2}" fill="{STONE}" stroke="{SOFT}" stroke-width=".3"/>')
a(f'<rect x="{px+wall}" y="{py+wall}" width="{L1}" height="{Wd}" fill="{ROOM}"/>')
a(f'<rect x="{px+wall*2+L1}" y="{py+wall}" width="{L2}" height="{Wd}" fill="{ROOM}"/>')
dy = py + wall + Wd / 2
a(f'<rect x="{px+wall+L1-0.1}" y="{dy-3.0}" width="{wall+0.2}" height="6.0" fill="{ROOM}"/>')
fxr = px + outer_w
a(f'<rect x="{fxr}" y="{py-1.4}" width="2.2" height="{Wd+wall*2+2.8}" fill="{MARBLE}" stroke="{SOFT}" stroke-width=".3"/>')
a(f'<rect x="{fxr-wall-0.1}" y="{dy-3.2}" width="{wall+2.4}" height="6.4" fill="{ROOM}"/>')
a(f'<line x1="{fxr+1.1}" y1="{dy-3.2}" x2="{fxr+1.1}" y2="{dy+3.2}" stroke="{SOFT}" stroke-width=".35"/>')
cxm, cxa = px + wall + L1 / 2, px + wall * 2 + L1 + L2 / 2
lines(cxm, py + 6.4, ['MAIN', 'CHAMBER'], 'rm', 'middle', 2.9)
lines(cxm, py + 13.4, ['gold chest with', 'a man’s burned', 'bones; gold', 'oak wreath'], 'lc', 'middle', 2.8)
lines(cxa, py + 6.4, ['ANTE-', 'CHAMBER'], 'rm', 'middle', 2.9)
lines(cxa, py + 13.4, ['gold chest', 'with a', 'woman’s bones'], 'lc', 'middle', 2.8)
yb = py + Wd + wall * 2 + 3.4
t(px, yb, '◂ back', 'li')
t(fxr + 2.2, yb, 'facade and entrance ▸', 'li', 'end')

# ================= C. facade =================
cx0 = 60.0
head(cx0, 41.2, 'C', 'Tomb II, facade')
t(cx0 + 30.0, 41.3, '· simplified', 'li')
fw = 44.0
fx = W - fw - 1.6
base = 79.0
top_c = 61.5
a(f'<rect x="{fx-1.2}" y="{base}" width="{fw+2.4}" height="1.5" fill="{STONE}" stroke="{SOFT}" stroke-width=".25"/>')
a(f'<rect x="{fx}" y="{top_c}" width="{fw}" height="{base-top_c}" fill="{MARBLE}" stroke="{SOFT}" stroke-width=".3"/>')
for xx in (fx, fx + fw - 3.4):
    a(f'<rect x="{xx}" y="{top_c}" width="3.4" height="{base-top_c}" fill="#EFE8DA" stroke="{SOFT}" stroke-width=".25"/>')
for xx in (fx + 10.4, fx + fw - 13.8):
    a(f'<rect x="{xx}" y="{top_c}" width="3.4" height="{base-top_c}" fill="#EFE8DA" stroke="{SOFT}" stroke-width=".25"/>')
    for k in (0.85, 1.7, 2.55):
        a(f'<line x1="{xx+k:.2f}" y1="{top_c+1.5}" x2="{xx+k:.2f}" y2="{base-0.6}" stroke="#CFC4AF" stroke-width=".18"/>')
    a(f'<rect x="{xx-0.6}" y="{top_c}" width="4.6" height="1.2" fill="#E2D8C4" stroke="{SOFT}" stroke-width=".2"/>')
dx0, dx1 = fx + 16.2, fx + fw - 16.2
a(f'<rect x="{dx0-1.0}" y="{top_c+3.6}" width="{dx1-dx0+2.0}" height="{base-top_c-3.6}" fill="#E6DFD0" stroke="{SOFT}" stroke-width=".3"/>')
a(f'<rect x="{dx0}" y="{top_c+4.6}" width="{dx1-dx0}" height="{base-top_c-4.6}" fill="#F2EEE5" stroke="{SOFT}" stroke-width=".25"/>')
a(f'<line x1="{(dx0+dx1)/2}" y1="{top_c+4.6}" x2="{(dx0+dx1)/2}" y2="{base}" stroke="{SOFT}" stroke-width=".3"/>')
for yy in (top_c + 9.5, top_c + 14):
    a(f'<line x1="{dx0+0.7}" y1="{yy}" x2="{dx1-0.7}" y2="{yy}" stroke="#CFC4AF" stroke-width=".2"/>')
arch_y = top_c - 2.4
a(f'<rect x="{fx-0.4}" y="{arch_y}" width="{fw+0.8}" height="2.4" fill="#EAE2D2" stroke="{SOFT}" stroke-width=".25"/>')
fr_y = arch_y - 3.4
a(f'<rect x="{fx-0.4}" y="{fr_y}" width="{fw+0.8}" height="3.4" fill="#F3EDE1" stroke="{SOFT}" stroke-width=".25"/>')
n = 9
step = (fw + 0.8 - 2.2) / (n - 1)
for k in range(n):
    a(f'<rect x="{fx-0.4+k*step:.2f}" y="{fr_y}" width="2.2" height="3.4" fill="#6F8798"/>')
c_y = fr_y - 1.2
a(f'<rect x="{fx-1.2}" y="{c_y}" width="{fw+2.4}" height="1.2" fill="#E2D8C4" stroke="{SOFT}" stroke-width=".25"/>')
pf_h = 7.4
pf_y = c_y - pf_h
a(f'<rect x="{fx-0.6}" y="{pf_y}" width="{fw+1.2}" height="{pf_h}" fill="url(#{P}fade)" stroke="{SOFT}" stroke-width=".25"/>')
a(f'<rect x="{fx-1.4}" y="{pf_y-1.3}" width="{fw+2.8}" height="1.3" fill="#E2D8C4" stroke="{SOFT}" stroke-width=".25"/>')
# side labels with leaders (left of the facade)
def lead(x1, y1, x2, y2):
    a(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{SOFT}" stroke-width=".25"/>')
    a(f'<circle cx="{x2:.2f}" cy="{y2:.2f}" r=".5" fill="{SOFT}"/>')
lx = fx - 3.0
lines(lx, pf_y + 2.6, ['painted hunting', 'scene, now faded'], 'lb', 'end', 2.9)
lead(lx + 0.6, pf_y + 3.4, fx + 3.0, pf_y + 3.4)
lines(lx, fr_y + 6.0, ['Doric facade'], 'lb', 'end')
lead(lx + 0.6, fr_y + 5.2, fx + 1.6, fr_y + 1.7)
lines(lx, top_c + 9.6, ['marble', 'double door'], 'lb', 'end', 2.9)
lead(lx + 0.6, top_c + 10.4, dx0 + 2.0, top_c + 10.4)

# divider and other tombs
a(f'<line x1="0" y1="82.4" x2="{W}" y2="82.4" stroke="#CFC2AA" stroke-width=".25"/>')
lines(0, 85.8, [f'{b("Tomb I")} small cist tomb, 3.5 × 2.1 m, robbed in antiquity;',
                'Hades carrying off Persephone painted on its north wall'], 'lb', 'start', 2.95)
lines(64.0, 85.8, [f'{b("Tomb III")} silver jar: bones of a youth of 13–15,',
                   'probably Alexander the Great’s son Alexander IV'], 'lb', 'start', 2.95)
lines(64.0, 91.7, [f'{b("Tomb IV and heroon")} almost destroyed'], 'lb')

open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tomb.svg'), 'w').write('\n'.join(o + ['</g>', '</svg>']))
print('ok')

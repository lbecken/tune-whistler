#!/usr/bin/env python3
"""Chapter 41 spread 3 (p7-c41-s3): two original diagrams, inline SVG, 1 unit = 1 pt.
 1. assets/diagrams/p7-c41-s3-heights.svg  - heights to one scale (190 mm wide)
 2. assets/diagrams/p7-c41-s3-built.svg    - when the wonders were built (109 mm wide)
Figures only from the Verification log of research/41-drama-in-stone.md, table "Safe for the diagrams":
 Pyramid about 146.7 m (Petrie, measured; base about 230 m a side, summary 56); Lighthouse "over 100 m" (Ch39);
 Colossus about 30 m or more (ancient figure, 70 cubits); Zeus over 12 m (modern estimate, Ch17); Nike monument 5.64 m (measured).
 Timeline row: Pyramid c. 2550; Zeus about 430; Mausoleum mid-4th c.; Artemision rebuilt after 356; Lighthouse and Colossus
 early 3rd c.; Colossus falls about 226; no date for the Gardens; no "all seven together" bar. Antipater around 100 BCE (summary 51).
 Alexander 356-323 BCE (printed in Ch34/Ch37).
Usage: python3 gen.py <repo root>
"""
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
PT = 72 / 25.4
INK, SOFT, ACC, PAPER = '#2E2620', '#6A625B', '#0F6B6B', '#F5EFE2'
SAND, SANDL = '#C9A66B', '#E7D6B4'
S = 'p7c41s3'

def style(extra=''):
    return f'''<style>
.{S} .{S}-t{{font-family:'Source Sans 3',Arial,sans-serif;font-size:7.4px;fill:{INK}}}
.{S} .{S}-tb{{font-family:'Source Sans 3',Arial,sans-serif;font-size:7.8px;font-weight:700;fill:{INK}}}
.{S} .{S}-ts{{font-family:'Source Sans 3',Arial,sans-serif;font-size:7px;fill:{SOFT}}}
.{S} .{S}-ti{{font-family:'Source Serif 4',Georgia,serif;font-size:7.2px;font-style:italic;fill:{SOFT}}}
.{S} .{S}-meas{{fill:{SAND};stroke:{INK};stroke-width:.6}}
.{S} .{S}-est{{fill:{PAPER};fill-opacity:.6;stroke:{ACC};stroke-width:.9;stroke-dasharray:2.4 1.6}}
.{S} .{S}-gnd{{stroke:{INK};stroke-width:.7}}
.{S} .{S}-hair{{stroke:{SOFT};stroke-width:.4;fill:none}}
.{S} .{S}-arr{{stroke:{ACC};stroke-width:.8;fill:none}}
.{S} .{S}-arrh{{fill:{ACC}}}
.{S} .{S}-person{{fill:{INK}}}
{extra}</style>'''

def up_arrow(x, y, n=9):
    return (f'<path class="{S}-arr" d="M{x:.1f} {y:.1f}V{y-n:.1f}"/>'
            f'<path class="{S}-arrh" d="M{x-2.2:.1f} {y-n+2.8:.1f}L{x:.1f} {y-n-1:.1f}L{x+2.2:.1f} {y-n+2.8:.1f}Z"/>')

def person(x, ground, h):
    # simple standing figure, h = height in pt
    head = h * 0.13; body_w = h * 0.24
    return (f'<g class="{S}-person"><circle cx="{x:.2f}" cy="{ground-h+head:.2f}" r="{head:.2f}"/>'
            f'<path d="M{x-body_w/2:.2f} {ground-h+head*2.1:.2f}h{body_w:.2f}l{-body_w*0.12:.2f} {h*0.42:.2f}h{-body_w*0.18:.2f}'
            f'l{-body_w*0.06:.2f} {h*0.33:.2f}h{-body_w*0.1:.2f}l{-body_w*0.06:.2f} {-h*0.33:.2f}h{-body_w*0.18:.2f}Z"/></g>')

def text(x, y, s, cls='t', anchor='start'):
    return f'<text class="{S}-{cls}" x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}">{s}</text>'

# ---------------------------------------------------------------- 1. heights
W, H = 190 * PT, 45.5 * PT
G = H - 16            # ground line
k = 0.60              # pt per metre, main scale
out = []
out.append(f'<line class="{S}-gnd" x1="4" y1="{G}" x2="{W*0.585:.1f}" y2="{G}"/>')
# Great Pyramid (measured): base 230 m, height 146.7 m
px0 = 8; pb = 230 * k; ph = 146.7 * k
out.append(f'<path class="{S}-meas" d="M{px0} {G}L{px0+pb/2:.1f} {G-ph:.1f}L{px0+pb:.1f} {G}Z"/>')
out.append(f'<path d="M{px0+pb/2:.1f} {G-ph:.1f}L{px0+pb:.1f} {G}" stroke="#A88850" stroke-width="0" fill="none"/>')
out.append(f'<path d="M{px0+pb/2:.1f} {G-ph:.1f}L{px0+pb*0.62:.1f} {G}L{px0+pb:.1f} {G}Z" fill="#B08F58"/>')
out.append(text(px0+pb/2+24, G-ph+2, 'Great Pyramid', 'tb'))
out.append(text(px0+pb/2+24, G-ph+10.5, 'about 146.7 m, original height', 't'))
out.append(text(px0+pb/2+24, G-ph+18.5, 'measured by Petrie, 1880s', 'ts'))
out.append(text(px0+pb/2, G+8.5, 'base about 230 m a side', 'ts', 'middle'))
# Lighthouse: over 100 m, schematic three tiers (Ch39 reconstruction), dashed
lx = px0 + pb + 52; lh = 100 * k
tiers = [(0, 0.57, 14), (0.57, 0.86, 9.5), (0.86, 1.0, 6.5)]
d = ''
for a, b, w in tiers:
    d += f'M{lx-w:.1f} {G-a*lh:.1f}V{G-b*lh:.1f}H{lx+w:.1f}V{G-a*lh:.1f}'
out.append(f'<path class="{S}-est" d="{d}"/>')
out.append(up_arrow(lx, G-lh-2, 10))
out.append(text(lx+18, G-lh+4, 'Lighthouse', 'tb'))
out.append(text(lx+18, G-lh+12.5, 'over 100 m;', 't'))
out.append(text(lx+18, G-lh+20.5, 'exact height unknown', 't'))
out.append(text(lx+18, G-lh+28.5, 'outline schematic', 'ts'))
# small things at main scale, then a pointer to the enlargement
sx = lx + 88
small = [('c', 30, 3.2), ('z', 12, 4), ('n', 5.64, 1.6)]
xx = sx
for kind, m, w in small:
    cls = 'meas' if kind == 'n' else 'est'
    out.append(f'<rect class="{S}-{cls}" x="{xx-w/2:.1f}" y="{G-m*k:.2f}" width="{w}" height="{m*k:.2f}" style="stroke-dasharray:none;stroke-width:.4"/>')
    xx += 7
out.append(person(xx, G, 1.8 * k))
bx0, bx1 = sx - 5, xx + 3
out.append(f'<path class="{S}-hair" d="M{bx0:.1f} {G+3}V{G+5}H{bx1:.1f}V{G+3}"/>')
out.append(text(bx1, G+12, 'enlarged ×4 at right', 'ts', 'end'))
# enlargement panel
ix0 = W * 0.585; k4 = k * 4
out.append(f'<rect x="{ix0:.1f}" y="2" width="{W-ix0-2:.1f}" height="{G+12:.1f}" fill="none" stroke="{SOFT}" stroke-width=".45" stroke-dasharray="1 1.5"/>')
out.append(text(ix0+5, 11, 'Enlarged ×4', 'tb'))
out.append(f'<line class="{S}-gnd" x1="{ix0+4:.1f}" y1="{G}" x2="{W-6:.1f}" y2="{G}"/>')
cx = ix0 + 16; ch = 30 * k4
out.append(f'<rect class="{S}-est" x="{cx-6:.1f}" y="{G-ch:.1f}" width="12" height="{ch:.1f}" rx="6"/>')
out.append(up_arrow(cx, G-ch-2, 8))
out.append(text(cx+10, G-ch+3, 'Colossus of Rhodes', 'tb'))
out.append(text(cx+10, G-ch+11.5, 'about 30 m or more', 't'))
out.append(text(cx+10, G-ch+19.5, '70 cubits,', 'ts'))
out.append(text(cx+10, G-ch+27, 'an ancient figure;', 'ts'))
out.append(text(cx+10, G-ch+34.5, 'pose unknown', 'ts'))
zx = ix0 + 132; zh = 12 * k4
out.append(f'<rect class="{S}-est" x="{zx-7:.1f}" y="{G-zh:.1f}" width="14" height="{zh:.1f}" rx="3"/>')
out.append(up_arrow(zx, G-zh-2, 8))
out.append(text(zx, G-zh-22, 'Zeus at Olympia', 'tb', 'middle'))
out.append(text(zx, G-zh-14, 'over 12 m, modern estimate', 't', 'middle'))
nx = ix0 + 186; nh = 5.64 * k4
out.append(f'<path class="{S}-meas" d="M{nx-5:.1f} {G}V{G-nh*0.42:.1f}H{nx-2.5:.1f}V{G-nh:.1f}H{nx+2.5:.1f}V{G-nh*0.42:.1f}H{nx+5:.1f}V{G}Z"/>')
nr = W - 6
out.append(text(nr, G-nh-13, 'Nike of Samothrace', 'tb', 'end'))
out.append(text(nr, G-nh-5, '5.64 m, measured', 't', 'end'))
hx = ix0 + 204
out.append(person(hx, G, 1.8 * k4))
out.append(text(hx, G+8, 'a person', 'ts', 'middle'))
# key
kx = 8; ky = 9
out.append(f'<rect class="{S}-meas" x="{kx}" y="{ky-6}" width="10" height="6"/>' + text(kx+14, ky, 'measured', 't'))
out.append(f'<rect class="{S}-est" x="{kx+56}" y="{ky-6}" width="10" height="6"/>' + text(kx+70, ky, 'ancient figure or modern estimate', 't'))
out.append(up_arrow(kx+189, ky+1, 6) + text(kx+195, ky, 'or more', 't'))
desc = ('Heights drawn to one scale. Solid: measured. Dashed: an ancient figure or a modern estimate; an arrow means "or more". '
        'Great Pyramid about 146.7 m originally, base about 230 m a side, measured by Petrie in the 1880s. Lighthouse over 100 m, exact height unknown, outline schematic. '
        'Colossus of Rhodes about 30 m or more (70 cubits, an ancient figure; pose unknown). Zeus at Olympia over 12 m (a modern estimate). '
        'Nike of Samothrace monument 5.64 m, measured. A person for scale. The four smallest are repeated four times larger in a panel on the right.')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" id="{S}-heights" class="{S}-heights" width="190mm" height="45.5mm" viewBox="0 0 {W:.2f} {H:.2f}" role="img" aria-labelledby="{S}-h-title {S}-h-desc">'
       f'<title id="{S}-h-title">How tall were the wonders? Heights to one scale</title><desc id="{S}-h-desc">{desc}</desc>'
       + style() + ''.join(out) + '</svg>\n')
os.makedirs(f'{ROOT}/assets/diagrams', exist_ok=True)
open(f'{ROOT}/assets/diagrams/p7-c41-s3-heights.svg', 'w').write(svg)

# ---------------------------------------------------------------- 2. when built
W2, H2 = 109 * PT, 40 * PT
LX = 64                # label column width
A0, A1 = LX + 4, LX + 18        # segment A: 2600..2500 BCE
B0, B1 = LX + 42, W2 - 6        # segment B: 500..50 BCE
def xa(y): return A0 + (2600 - y) / 100 * (A1 - A0)
def xb(y): return B0 + (500 - y) / 450 * (B1 - B0)
top = 16; step = 12.2
rows = ['Great Pyramid', 'Statue of Zeus', 'Mausoleum', 'Temple of Artemis', 'Lighthouse', 'Colossus', 'Hanging Gardens']
o = []
axis_y = top + step * len(rows) - 2
# Alexander band
o.append(f'<rect x="{xb(356):.1f}" y="{top-9}" width="{xb(323)-xb(356):.1f}" height="{axis_y-top+9:.1f}" fill="{ACC}" fill-opacity=".10"/>')
o.append(text((xb(356)+xb(323))/2, top-11, 'Alexander', 'ts', 'middle'))
# Antipater line
o.append(f'<line x1="{xb(100):.1f}" y1="{top-9}" x2="{xb(100):.1f}" y2="{axis_y}" stroke="{INK}" stroke-width=".6" stroke-dasharray="1.6 1.4"/>')
o.append(text(xb(100), top-11, 'Antipater', 'ts', 'middle'))
for i, r in enumerate(rows):
    y = top + i * step
    o.append(text(LX, y + 2.6, r, 't', 'end'))
    o.append(f'<line x1="{A0}" y1="{y}" x2="{B1}" y2="{y}" stroke="{SOFT}" stroke-width=".25" stroke-opacity=".5"/>')
def dot(x, y): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.6" fill="{ACC}"/>'
def band(x0, x1, y): return f'<rect x="{x0:.1f}" y="{y-2.6:.1f}" width="{x1-x0:.1f}" height="5.2" rx="2.6" fill="{ACC}" fill-opacity=".45"/>'
y = top; o.append(dot(xa(2550), y)); o.append(text(xa(2550)+5, y+2.6, 'c. 2550', 'ts'))
y += step; o.append(dot(xb(430), y)); o.append(text(xb(430)+5, y+2.6, 'about 430', 'ts'))
y += step; o.append(band(xb(375), xb(325), y)); o.append(text(xb(325)+4, y+2.6, 'mid-4th century', 'ts'))
y += step; o.append(dot(xb(356), y)); o.append(f'<path d="M{xb(356):.1f} {y}H{xb(300):.1f}" stroke="{ACC}" stroke-width="1" stroke-dasharray="1.6 1.4"/>')
o.append(f'<path class="{S}-arrh" d="M{xb(300):.1f} {y-2.4:.1f}L{xb(300)+4:.1f} {y}L{xb(300):.1f} {y+2.4:.1f}Z"/>')
o.append(text(xb(300)+7, y+2.6, 'rebuilt after the fire of 356', 'ts'))
y += step; o.append(band(xb(300), xb(250), y)); o.append(text(xb(250)+4, y+2.6, 'early 3rd century', 'ts'))
y += step; o.append(band(xb(300), xb(250), y))
o.append(f'<path d="M{xb(250):.1f} {y}H{xb(226):.1f}" stroke="{ACC}" stroke-width="1.6"/>')
o.append(f'<path d="M{xb(226)-2.4:.1f} {y-2.4:.1f}l4.8 4.8m0 -4.8l-4.8 4.8" stroke="#A33A2A" stroke-width="1.2"/>')
o.append(text(xb(226)+5, y+2.6, 'falls about 226', 'ts'))
y += step; o.append(text(B0, y+2.6, 'no date known; may never have existed', 'ti'))
# axis
o.append(f'<path d="M{A0} {axis_y}H{A1}M{B0} {axis_y}H{B1}" stroke="{INK}" stroke-width=".6"/>')
mid = (A1 + B0) / 2 + 2
o.append(f'<path d="M{mid-5:.1f} {axis_y+3}l3 -6M{mid-1:.1f} {axis_y+3}l3 -6" stroke="{INK}" stroke-width=".6"/>')
for yr, f in [(2500, xa)] + [(v, xb) for v in (500, 400, 300, 200, 100)]:
    x = f(yr); o.append(f'<line x1="{x:.1f}" y1="{axis_y}" x2="{x:.1f}" y2="{axis_y+2.5}" stroke="{INK}" stroke-width=".6"/>')
    o.append(text(x, axis_y + 10, str(yr), 'ts', 'middle'))
o.append(text(B1, axis_y + 10, 'BCE', 'ts', 'end'))
desc2 = ('When the wonders were built, on a time line broken between 2500 and 500 BCE. Great Pyramid c. 2550 BCE; statue of Zeus about 430; '
         'Mausoleum mid-4th century; Temple of Artemis rebuilt after the fire of 356; Lighthouse early 3rd century; Colossus early 3rd century, falls about 226; '
         'Hanging Gardens: no date known, and they may never have existed. A shaded band marks Alexander’s life, 356 to 323 BCE, and a dashed line Antipater’s list, around 100 BCE.')
svg2 = (f'<svg xmlns="http://www.w3.org/2000/svg" id="{S}-built" class="{S}-built" width="109mm" height="40mm" viewBox="0 0 {W2:.2f} {H2:.2f}" role="img" aria-labelledby="{S}-b-title {S}-b-desc">'
        f'<title id="{S}-b-title">When were the wonders built?</title><desc id="{S}-b-desc">{desc2}</desc>'
        + style() + ''.join(o) + '</svg>\n')
open(f'{ROOT}/assets/diagrams/p7-c41-s3-built.svg', 'w').write(svg2)
print('wrote heights and built SVGs')

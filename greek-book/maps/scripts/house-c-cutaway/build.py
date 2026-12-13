#!/usr/bin/env python3
"""Assemble spreads/p5-c29-s1-morning-at-home.html: cutaway SVG (house.py) + callouts + inset + text."""
import json, subprocess, os, html
HERE = os.path.dirname(os.path.abspath(__file__))
frag = subprocess.run(['python3', os.path.join(HERE, 'house.py'), os.path.join(HERE, 'anchors.json')], capture_output=True, text=True, check=True).stdout
A = json.load(open(os.path.join(HERE, 'anchors.json')))
P = 'p5c29s1'
BLUE = '#1D5C85'

svg = []
def s(x): svg.append(x)

# ---------------- callouts ----------------
# (num, found?, title, lines, label x, label y, anchor key, align, elbow points)
F, R = '●', '○'
CALL = [
    (1, F, 'Street door and passage', ['A passage led from the street', 'to the courtyard'], 2, 161, 'door', 'start', None),
    (2, F, 'Courtyard', ['Small and open, on the', 'south side of the house'], 150, 139, 'court', 'start', None),
    (3, F, 'Main room', ['Faces the courtyard', 'from the north'], 2, 147, 'main', 'start', None),
    (4, F, 'Shop', ['Its own street door, well and', 'cistern; presumably rented out'], 124, 158, 'shop', 'start', None),
    (5, F, 'Bathroom?', ['A small room with a drain:', 'probably a bathroom'], 2, 72, 'bath', 'start', None),
    (6, F, 'Weaving room', ['Loomweights were found here;', 'the loom is reconstructed'], 2, 56, 'loom', 'start', None),
    (7, F, 'Walls and floors', ['Sun-dried mud brick on a low', 'stone base; floors of rolled', 'clay over hard earth'], 2, 88, 'socle', 'start', None),
    (8, R, 'Roof', ['Clay tiles, probably sloping', 'in toward the courtyard'], 148, 36, 'roof', 'start', None),
    (9, R, 'Upper floor and stair', ['Probable, the excavators think,', 'though no stairs were found'], 98, 20, 'upper', 'start', None),
    (10, R, 'Painted plaster', ['Red above a white band,', 'as at Olynthus'], 52, 36, 'plaster', 'start', None),
    (11, F, 'Well', ['Courtyard wells averaged', 'about 10 m deep'], 150, 152, 'well', 'start', None),
    (12, F, 'Brazier', ['Cooking on an open hearth or a', 'portable brazier; no chimney', 'has been found'], 150, 124, 'brazier', 'start', None),
    (13, F, 'Next door: House D', ['A bronze workshop. Someone here', 'cursed three bronze founders', 'by name on a lead tablet'], 2, 130, 'nextdoor', 'start', None),
]
LH = 3.05
for num, mk, title, lines, lx, ly, key, align, elbow in CALL:
    ax, ay = A[key]
    # text block
    s(f'<g class="{P}-call">')
    s(f'<circle cx="{lx+1.75:.2f}" cy="{ly-0.95:.2f}" r="1.75" fill="{BLUE}"/>')
    s(f'<text class="{P}-n" x="{lx+1.75:.2f}" y="{ly:.2f}">{num}</text>')
    s(f'<text class="{P}-t" x="{lx+4.4:.2f}" y="{ly:.2f}">{html.escape(title)} <tspan class="{P}-mk">{mk}</tspan></text>')
    for i, ln in enumerate(lines):
        s(f'<text class="{P}-c" x="{lx+4.4:.2f}" y="{ly + LH*(i+1):.2f}">{html.escape(ln)}</text>')
    s('</g>')
    CALL_LEADER = None

# leaders drawn separately so they sit under labels: start at label edge
lead_svg = []
for num, mk, title, lines, lx, ly, key, align, elbow in CALL:
    ax, ay = A[key]
    w = max(len(title) * 1.78 + 9.5, max(len(l) for l in lines) * 1.2 + 4.4)
    if ax > lx + w: st = (lx + w + 0.6, ly - 0.9)
    elif ax < lx: st = (lx - 0.6, ly - 0.9)
    else: st = (ax, ly + LH * len(lines) + 0.8) if ay > ly else (ax, ly - 3.2)
    pts = [st, (ax, ay)]
    d = 'M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in pts)
    lead_svg.append(f'<path class="{P}-ld" d="{d}"/><circle class="{P}-dot" cx="{ax:.2f}" cy="{ay:.2f}" r=".65"/>')

# ---------------- legend ----------------
legend = f'''<g class="{P}-legend">
<text class="{P}-c" x="140" y="12"><tspan class="{P}-mk">{F}</tspan> found by the excavators</text>
<text class="{P}-c" x="140" y="15.2"><tspan class="{P}-mk">{R}</tspan> reconstructed</text>
<line x1="140" y1="17.6" x2="145" y2="17.6" stroke="#2C5C7E" stroke-width=".3" stroke-dasharray="1 .6"/>
<text class="{P}-c" x="146.2" y="18.5">dashed: reconstructed</text>
<text class="{P}-c" x="140" y="22"><tspan class="{P}-cs">Size:</tspan> about 17 m square (approx.)</text>
</g>'''

# ---------------- dimension line along the street front (D to C) ----------------
def off(p, dx, dy): return (p[0] + dx, p[1] + dy)
Dp, Cp = A['D'], A['C']
# offset outward (+Y in plan = down-right on page): project (0, +2.2 m)
ox, oy = 2.2 * 5.3 * 0.86, 2.2 * 5.3 * 0.50
d0, d1 = off(Dp, ox, oy), off(Cp, ox, oy)
dim = f'''<g class="{P}-dim">
<line x1="{Dp[0]+ox*0.25:.2f}" y1="{Dp[1]+oy*0.25:.2f}" x2="{d0[0]+ox*0.15:.2f}" y2="{d0[1]+oy*0.15:.2f}" stroke="#5A5048" stroke-width=".18"/>
<line x1="{Cp[0]+ox*0.25:.2f}" y1="{Cp[1]+oy*0.25:.2f}" x2="{d1[0]+ox*0.15:.2f}" y2="{d1[1]+oy*0.15:.2f}" stroke="#5A5048" stroke-width=".18"/>
<line x1="{d0[0]:.2f}" y1="{d0[1]:.2f}" x2="{d1[0]:.2f}" y2="{d1[1]:.2f}" stroke="#5A5048" stroke-width=".22"/>
<circle cx="{d0[0]:.2f}" cy="{d0[1]:.2f}" r=".5" fill="#5A5048"/><circle cx="{d1[0]:.2f}" cy="{d1[1]:.2f}" r=".5" fill="#5A5048"/>
</g>'''
mx, my = (d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2
import math
ang = math.degrees(math.atan2(d1[1] - d0[1], d1[0] - d0[0]))
dim += f'<text class="{P}-t" transform="translate({mx+1.2:.2f},{my+3.6:.2f}) rotate({ang:.2f})" text-anchor="middle">About 17 m <tspan class="{P}-ci">(approx.)</tspan></text>'

# ---------------- Olynthus inset ----------------
IX, IY = 2, 176    # top-left
sc = 0.60          # mm per metre
bw, bd = 86.6 * sc, 35.5 * sc
ins = [f'<g class="{P}-inset">']
ins.append(f'<text class="{P}-ti" x="{IX}" y="{IY}">For comparison: Olynthus</text>')
ins.append(f'<text class="{P}-c" x="{IX}" y="{IY+3.2}">In the north: a planned town laid out from about</text>')
ins.append(f'<text class="{P}-c" x="{IX}" y="{IY+6.2}">430 BCE, destroyed 348. One block held ten houses.</text>')
by = IY + 9.0
# streets around the block
ins.append(f'<rect x="{IX:.2f}" y="{by:.2f}" width="{bw:.2f}" height="{bd:.2f}" fill="#E6D7B6" stroke="#3A2E25" stroke-width=".25"/>')
pw = bw / 5
for i in range(5):
    for j in range(2):
        x = IX + i * pw; y = by + j * bd / 2
        fill = '#D9C49C' if not (i == 1 and j == 0) else '#C9A97A'
        ins.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{pw:.2f}" height="{bd/2:.2f}" fill="{fill}" stroke="#3A2E25" stroke-width=".18"/>')
# label one plot
px, py = IX + 1 * pw + pw / 2, by + bd / 4
ins.append(f'<text class="{P}-cs" x="{px:.2f}" y="{py+0.9:.2f}" text-anchor="middle">17 m</text>')
# House C at the same scale
hx, hy = IX + bw + 5.5, by + 1.4
hc = [(0, 0.1), (17.75, 4.25), (16.0, 18.25), (0, 17.25)]
ins.append('<polygon points="' + ' '.join(f'{hx+x*sc:.2f},{hy+y*sc*0.98:.2f}' for x, y in hc) + f'" fill="#D9C49C" stroke="{BLUE}" stroke-width=".3"/>')
ins.append(f'<text class="{P}-cs" x="{hx+5.3:.2f}" y="{hy+6.6:.2f}" text-anchor="middle">House C</text>')
ins.append(f'<text class="{P}-c" x="{hx-0.5:.2f}" y="{hy+15.4:.2f}">same scale</text>')
# scale bar
sbx, sby = IX, by + bd + 3.2
ins.append(f'<line x1="{sbx:.2f}" y1="{sby:.2f}" x2="{sbx+20*sc:.2f}" y2="{sby:.2f}" stroke="#3A2E25" stroke-width=".35"/>')
for t in (0, 10, 20):
    ins.append(f'<line x1="{sbx+t*sc:.2f}" y1="{sby-0.8:.2f}" x2="{sbx+t*sc:.2f}" y2="{sby+0.2:.2f}" stroke="#3A2E25" stroke-width=".25"/>')
ins.append(f'<text class="{P}-c" x="{sbx+20*sc+1.2:.2f}" y="{sby+0.9:.2f}">20 m</text>')
ins.append('</g>')
ins.append(f'<text class="{P}-c" x="2" y="{IY-5.5}" font-style="italic">Plan redrawn after The Athenian Agora XIV (1972), fig. 41</text>')

svgdoc = f'''<svg class="{P}-cut" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 208" width="190mm" height="208mm" role="img" aria-labelledby="{P}-tt {P}-dd">
<title id="{P}-tt">Cutaway reconstruction of House C, an Athenian house of about 430–400 BCE</title>
<desc id="{P}-dd">A bird's-eye cutaway of an irregular, roughly square house of mud brick on stone footings, with most walls cut low to show the rooms. A small open courtyard with a well and a brazier lies toward the back right; a passage leads to it from the street door on the left. The main room, with a chest, table, stool and lampstand, faces the courtyard. Along the back, a woman stands at an upright loom; a small room has a drain. A street-front shop has its own door, a well and a cistern. A tiled roof covers the rooms on the right and slopes toward the courtyard. Above the back rooms a dashed outline shows a probable upper storey and wooden stair. At left, the edge of the neighbouring workshop shows a hearth and a wooden post. An inset compares a block of ten house plots at Olynthus with House C at the same scale.</desc>
<g class="{P}-draw">{frag}</g>
{''.join(lead_svg)}
{''.join(svg)}
{legend}
{''.join(ins)}
</svg>'''

# ---------------- himation diagram (small) ----------------
him = f'''<svg class="{P}-him" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60.67 38" width="60.67mm" height="38mm" role="img" aria-label="Diagram: one uncut rectangle of wool, seven or eight feet long, worn as a cloak over a short tunic">
<text class="{P}-ti" x="0" y="3.6">How a rectangle became a cloak</text>
<rect x="0.5" y="9" width="34" height="13" fill="#E7DCC4" stroke="#3A2E25" stroke-width=".25"/>
<path d="M0.5,9 h34 M0.5,22 h34" stroke="#B79A72" stroke-width=".8"/>
<text class="{P}-c" x="17.5" y="16.6" text-anchor="middle">uncut wool</text>
<line x1="0.5" y1="25.2" x2="34.5" y2="25.2" stroke="#5A5048" stroke-width=".2"/>
<line x1="0.5" y1="24.1" x2="0.5" y2="26.3" stroke="#5A5048" stroke-width=".2"/><line x1="34.5" y1="24.1" x2="34.5" y2="26.3" stroke="#5A5048" stroke-width=".2"/>
<text class="{P}-c" x="17.5" y="29.4" text-anchor="middle">7–8 feet</text>
<text class="{P}-c" x="17.5" y="32.6" text-anchor="middle">(about 2.1–2.4 m)</text>
<path d="M37,15.5 h5 m-1.7,-1.5 l1.7,1.5 l-1.7,1.5" fill="none" stroke="#5A5048" stroke-width=".3"/>
<g transform="translate(52,5.2) scale(1.0)">
<circle cx="0" cy="2.6" r="2.2" fill="#B07A55" stroke="#3A2E25" stroke-width=".15"/>
<path d="M-2.2,2.4 a2.2,2.2 0 0 1 4.4,0 q-1,-.7 -2.2,-.5Z" fill="#3A2A20"/>
<path d="M-0.7,4.6 h1.4 v1 h-1.4Z" fill="#B07A55"/>
<path d="M-4,6.2 Q0,5 4,6.2 L4.6,14 L4.0,22 L4.4,29 L-4.6,29 L-3.8,20 L-4.4,13Z" fill="#E7DCC4" stroke="#3A2E25" stroke-width=".2"/>
<path d="M-4,6.2 Q-1,6 1,7 L4.4,16.5 L4.1,20.5 L-3.9,10.4Z" fill="#CBBC9C" stroke="#3A2E25" stroke-width=".15"/>
<path d="M-4.3,13 Q0,15.5 4.5,16.4" fill="none" stroke="#A8977A" stroke-width=".2"/>
<path d="M-4,21 Q0,22.5 4.1,21.6" fill="none" stroke="#A8977A" stroke-width=".2"/>
<path d="M4,6.6 L6.1,14.6 L5.0,15 L3.6,9.6Z" fill="#B07A55"/>
<path d="M-2.4,29 v1.6 M2.2,29 v1.6" stroke="#B07A55" stroke-width=".9"/>
</g>
</svg>'''

html_out = open(os.path.join(HERE, 'template.html')).read().replace('%%CUTAWAY%%', svgdoc).replace('%%HIMATION%%', him)
open('/home/user/tune-whistler/greek-book/spreads/p5-c29-s1-morning-at-home.html', 'w').write(html_out)
print('ok', len(html_out))

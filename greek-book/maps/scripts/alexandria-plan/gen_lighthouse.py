#!/usr/bin/env python3
"""Reconstruction drawing of the Lighthouse of Alexandria (Pharos), for spread p7-c39-s1.
Strictly after the Ch39 Verification log, "Safe for the reconstruction drawing (Lighthouse)":
three tiers (square, octagonal, round) after al-Balawi (1165, via Cetin and Ahmed 2023) and the coins;
proportions from his widths (approx.) and his tier heights 31 : 15 : 4 (proportion only);
height printed only as "over 100 m"; statue = generic figure; tritons and Egyptian-style colossi/doorway
as probable; no mirror, no mosque, no ramp. A human figure is drawn to the same scale.
Later life in four dated steps, after safe points 31-33 and Corrections 1.55, 1.57.
Writes /home/user/tune-whistler/greek-book/assets/diagrams/p7-c39-s1-lighthouse.svg
"""
import math
OUT = '/home/user/tune-whistler/greek-book/assets/diagrams/p7-c39-s1-lighthouse.svg'
PT = 72 / 25.4
W_MM, H_MM = 109.2, 186.5
W, H = W_MM * PT, H_MM * PT
def mm(v): return v * PT
C = 'p7c39s1-'

# ------------------------------------------------------------- geometry (metres -> mm)
K = 0.86                       # mm per metre (drawing scale; no scale bar printed)
QAMA = 2.2                     # m per qama, for proportion only (log: "over 100 m")
h1, h2, h3 = 31 * QAMA, 15 * QAMA, 4 * QAMA
w0, w1, w2, w3 = 30.6, 26.6, 16.4, 8.7
hp = 4.5                       # podium (height not known: drawn low)
CX = mm(53.5)
GROUND = mm(128.0)             # top of the islet / foot of the podium
def X(m): return CX + mm(m * K)
def Y(m): return GROUND - mm(m * K)

P = []; A = P.append
A('<defs>'
  f'<linearGradient id="{C}lh-sq" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#F7F1E4"/><stop offset=".55" stop-color="#EEE5D2"/><stop offset="1" stop-color="#D8CAB0"/></linearGradient>'
  f'<linearGradient id="{C}lh-cyl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#E6DBC5"/><stop offset=".35" stop-color="#FAF5EA"/><stop offset="1" stop-color="#CDBEA2"/></linearGradient>'
  f'<radialGradient id="{C}lh-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFD27A" stop-opacity=".95"/><stop offset=".45" stop-color="#F2A43A" stop-opacity=".55"/><stop offset="1" stop-color="#F2A43A" stop-opacity="0"/></radialGradient>'
  f'<linearGradient id="{C}lh-sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D6E4E7"/><stop offset="1" stop-color="#BFD3D8"/></linearGradient>'
  '</defs>')

# sea band and islet
seaY = GROUND + mm(5.5)
A(f'<rect x="0" y="{seaY:.1f}" width="{W:.1f}" height="{mm(11):.1f}" fill="url(#{C}lh-sea)"/>')
for i in range(9):
    yy = seaY + mm(2.0 + i * 1.1)
    A(f'<path d="M{mm(1):.1f} {yy:.1f} ' + ' '.join(f'q{mm(1.5):.1f} {-mm(.45):.1f} {mm(3):.1f} 0' for _ in range(35)) + f'" class="{C}lh-wave"/>')
isl = [(-27, 0), (-24, -1.5), (-16, -3.2), (16, -3.4), (24, -1.8), (28.5, 0)]
A(f'<path d="M{X(-31):.1f} {seaY + mm(1.5):.1f} L{X(-29):.1f} {GROUND + mm(1.2):.1f} Q{X(-24):.1f} {GROUND - mm(.6):.1f} {X(-18):.1f} {GROUND:.1f} L{X(19):.1f} {GROUND:.1f} Q{X(25):.1f} {GROUND - mm(.4):.1f} {X(29):.1f} {GROUND + mm(1.6):.1f} L{X(32):.1f} {seaY + mm(1.5):.1f} Z" class="{C}lh-rock"/>')

# podium (base about 30.6 m wide)
A(f'<rect x="{X(-w0/2):.1f}" y="{Y(hp):.1f}" width="{mm(w0*K):.1f}" height="{mm(hp*K):.1f}" class="{C}lh-stone"/>')
A(f'<line x1="{X(-w0/2):.1f}" x2="{X(w0/2):.1f}" y1="{Y(hp)+mm(.7):.1f}" y2="{Y(hp)+mm(.7):.1f}" class="{C}lh-thin"/>')

# tier 1: square (slight batter)
b1, t1 = w1, w1 - 1.6
y0, y1 = hp, hp + h1
A(f'<path d="M{X(-b1/2):.1f} {Y(y0):.1f} L{X(-t1/2):.1f} {Y(y1):.1f} L{X(t1/2):.1f} {Y(y1):.1f} L{X(b1/2):.1f} {Y(y0):.1f} Z" class="{C}lh-face" fill="url(#{C}lh-sq)"/>')
# course lines
for i in range(1, 22):
    yy = y0 + i * (h1 / 22)
    hw = (b1 + (t1 - b1) * (yy - y0) / h1) / 2
    A(f'<line x1="{X(-hw):.1f}" x2="{X(hw):.1f}" y1="{Y(yy):.1f}" y2="{Y(yy):.1f}" class="{C}lh-course"/>')
# windows
for r in range(7):
    yy = y0 + 9 + r * 8.2
    for c in (-6.5, 0, 6.5):
        A(f'<rect x="{X(c) - mm(.55):.1f}" y="{Y(yy + 2.6):.1f}" width="{mm(1.1):.1f}" height="{mm(2.6*K):.1f}" class="{C}lh-win"/>')
# Egyptian-style doorway at the foot (probable)
dw, dh = 4.6, 8.0
A(f'<path d="M{X(-dw/2 - 1.6):.1f} {Y(y0):.1f} L{X(-dw/2 - 1.2):.1f} {Y(y0+dh+1.8):.1f} L{X(dw/2 + 1.2):.1f} {Y(y0+dh+1.8):.1f} L{X(dw/2 + 1.6):.1f} {Y(y0):.1f} Z" class="{C}lh-door-frame"/>')
A(f'<rect x="{X(-dw/2):.1f}" y="{Y(y0+dh):.1f}" width="{mm(dw*K):.1f}" height="{mm(dh*K):.1f}" class="{C}lh-door"/>')
A(f'<line x1="{X(-dw/2 - 1.3):.1f}" x2="{X(dw/2 + 1.3):.1f}" y1="{Y(y0+dh+.9):.1f}" y2="{Y(y0+dh+.9):.1f}" class="{C}lh-thin"/>')
# cornice 1
A(f'<rect x="{X(-t1/2 - 1.2):.1f}" y="{Y(y1 + 1.6):.1f}" width="{mm((t1 + 2.4)*K):.1f}" height="{mm(1.6*K):.1f}" class="{C}lh-stone"/>')
# tritons at the corners (probable): small figures blowing conches
def triton(x, y, s):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s} 1)" class="{C}lh-triton">'
            f'<path d="M0 0 C-1.2 -2.2 -0.6 -4.6 0.6 -6.2 C1.4 -7.2 1.2 -8.4 0.4 -9.2 C1.8 -9.4 2.6 -8.2 2.4 -7 C2.2 -5.6 1.4 -4.4 1.8 -2.8 C2.1 -1.6 3.2 -0.8 4.2 -1.2 C3.6 0 1.6 0.4 0 0 Z"/>'
            f'<circle cx="0.9" cy="-10.6" r="1.25"/>'
            f'<path d="M2 -9.9 L5.6 -12.4 L5.9 -11.2 Z"/></g>')
A(triton(X(-t1/2 + 1.0), Y(y1 + 1.6), -1))
A(triton(X(t1/2 - 1.0), Y(y1 + 1.6), 1))

# tier 2: octagonal (front face + two receding faces)
y2a, y2b = y1 + 1.6, y1 + 1.6 + h2
f = w2 * 0.414 / 1.0           # front face width of a regular octagon of width w2
A(f'<rect x="{X(-w2/2):.1f}" y="{Y(y2b):.1f}" width="{mm(w2*K):.1f}" height="{mm(h2*K):.1f}" class="{C}lh-face2"/>')
A(f'<rect x="{X(-f/2):.1f}" y="{Y(y2b):.1f}" width="{mm(f*K):.1f}" height="{mm(h2*K):.1f}" class="{C}lh-face" fill="#F6F0E3"/>')
A(f'<rect x="{X(f/2):.1f}" y="{Y(y2b):.1f}" width="{mm((w2/2 - f/2)*K):.1f}" height="{mm(h2*K):.1f}" class="{C}lh-face3"/>')
for i in range(1, 10):
    yy = y2a + i * (h2 / 10)
    A(f'<line x1="{X(-w2/2):.1f}" x2="{X(w2/2):.1f}" y1="{Y(yy):.1f}" y2="{Y(yy):.1f}" class="{C}lh-course"/>')
for r in range(3):
    yy = y2a + 6 + r * 8.5
    A(f'<rect x="{X(0) - mm(.55):.1f}" y="{Y(yy + 2.6):.1f}" width="{mm(1.1):.1f}" height="{mm(2.6*K):.1f}" class="{C}lh-win"/>')
A(f'<rect x="{X(-w2/2 - 1.0):.1f}" y="{Y(y2b + 1.4):.1f}" width="{mm((w2 + 2.0)*K):.1f}" height="{mm(1.4*K):.1f}" class="{C}lh-stone"/>')

# tier 3: round, open, with the fire
y3a, y3b = y2b + 1.4, y2b + 1.4 + h3
A(f'<rect x="{X(-w3/2):.1f}" y="{Y(y3b):.1f}" width="{mm(w3*K):.1f}" height="{mm(h3*K):.1f}" class="{C}lh-face" fill="url(#{C}lh-cyl)"/>')
A(f'<ellipse cx="{X(0):.1f}" cy="{Y((y3a+y3b)/2 + 1):.1f}" rx="{mm(11):.1f}" ry="{mm(9):.1f}" fill="url(#{C}lh-glow)"/>')
for c in (-3.1, -1.05, 1.05, 3.1):
    pass
A(f'<rect x="{X(-2.9):.1f}" y="{Y(y3b - .8):.1f}" width="{mm(5.8*K):.1f}" height="{mm((h3 - 1.6)*K):.1f}" class="{C}lh-open"/>')
for c in (-3.25, -1.1, 1.1, 3.25):
    A(f'<rect x="{X(c) - mm(.35):.1f}" y="{Y(y3b - .8):.1f}" width="{mm(.7):.1f}" height="{mm((h3 - 1.6)*K):.1f}" class="{C}lh-col"/>')
A(f'<path d="M{X(-1.6):.1f} {Y(y3a + .8):.1f} C{X(-2.2):.1f} {Y(y3a + 3.2):.1f} {X(-.4):.1f} {Y(y3a + 4):.1f} {X(0):.1f} {Y(y3a + 6.6):.1f} C{X(.5):.1f} {Y(y3a + 4.2):.1f} {X(2.2):.1f} {Y(y3a + 3.4):.1f} {X(1.6):.1f} {Y(y3a + .8):.1f} Z" class="{C}lh-flame"/>')
A(f'<rect x="{X(-w3/2 - .8):.1f}" y="{Y(y3b + 1.0):.1f}" width="{mm((w3 + 1.6)*K):.1f}" height="{mm(1.0*K):.1f}" class="{C}lh-stone"/>')
# statue on top: generic figure (which god or ruler is unknown)
st = y3b + 1.0
A(f'<g class="{C}lh-statue" transform="translate({X(0):.1f} {Y(st):.1f})">'
  f'<rect x="-{mm(1.4):.1f}" y="-{mm(1.1):.1f}" width="{mm(2.8):.1f}" height="{mm(1.1):.1f}"/>'
  f'<path d="M-2.2 -3.1 L-1.6 -9.6 L-2.4 -14.4 L-1.1 -16.2 L1.1 -16.2 L2.4 -14.4 L1.6 -9.6 L2.2 -3.1 Z"/>'
  f'<circle cx="0" cy="-18.1" r="1.75"/><path d="M2.3 -15.6 L4.6 -19.6 L4.6 -24 L5.3 -24 L5.3 -19.2 L3.0 -14.8 Z"/></g>')
TOP = Y(st) - 24.5

# Egyptian-style colossi at the foot (probable): king and queen as Isis
def colossus(x, crown):
    s = f'<g class="{C}lh-coloss" transform="translate({x:.1f} {Y(hp):.1f})">'
    s += f'<rect x="-3.2" y="-1.4" width="6.4" height="1.4"/>'
    s += '<path d="M-1.7 -1.4 L-1.9 -9 L-2.6 -13.6 L-1.4 -15.2 L1.4 -15.2 L2.6 -13.6 L1.9 -9 L1.7 -1.4 Z"/>'
    s += '<circle cx="0" cy="-16.6" r="1.6"/>'
    if crown == 'king':
        s += '<path d="M-1.6 -17.2 L-1.3 -20.4 L0 -21.4 L1.3 -20.4 L1.6 -17.2 Z"/>'
    else:
        s += '<path d="M-1.8 -17.6 L1.8 -17.6 L1.2 -18.6 L-1.2 -18.6 Z"/><circle cx="0" cy="-19.8" r="1.1"/>'
    return s + '</g>'
A(colossus(X(-10.4), 'king'))
A(colossus(X(10.4), 'queen'))
# a person, to scale (1.7 m)
px, py = X(-14.0), Y(hp)
hh = mm(1.7 * K)
A(f'<g class="{C}lh-person"><circle cx="{px:.2f}" cy="{py - hh + .55:.2f}" r=".55"/><rect x="{px - .38:.2f}" y="{py - hh + 1.1:.2f}" width=".76" height="{hh - 1.1:.2f}"/></g>')
# a ship (not to scale claim; drawn small)
sx, sy = X(-40), seaY + mm(3.0)
A(f'<g class="{C}lh-ship" transform="translate({sx:.1f} {sy:.1f})"><path d="M-14 -2 L13 -2 C11 2 7 3.4 0 3.4 C-7 3.4 -11.5 2 -14 -2 Z" class="{C}lh-hull"/>'
  f'<line x1="-1" y1="-2" x2="-1" y2="-22" class="{C}lh-mast"/><path d="M-9.5 -20 L7.5 -20 L6.4 -6 L-8.4 -6 Z" class="{C}lh-sail"/></g>')

# ------------------------------------------------------------- labels and callouts
L = []
def text(x, y, s, cls, anchor='start', lh=8.2):
    lines = s.split('\n')
    if len(lines) == 1:
        return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}">{lines[0]}</text>'
    ts = ''.join(f'<tspan x="{x:.1f}" dy="{0 if i == 0 else lh}">{l}</tspan>' for i, l in enumerate(lines))
    return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}">{ts}</text>'
TAGC = {'C': '#7B5A8C', 'A': '#2F6283', 'U': '#2E6B5C', 'W': '#A4462A'}
def tag(x, y, k):
    return (f'<g class="{C}tag"><rect x="{x:.1f}" y="{y - 7.2:.1f}" width="9.4" height="9.4" rx="1.6" fill="{TAGC[k]}"/>'
            f'<text x="{x + 4.7:.1f}" y="{y - .1:.1f}" text-anchor="middle" class="{C}tagt">{k}</text></g>')
def callout(side, ty, tx_target, ty_target, head, body, tags, probable=False, dot=True):
    """side 'L' or 'R'; text block at ty (baseline of head)"""
    if side == 'L':
        x = mm(2.0); anchor = 'start'; lx = mm(33.5)
    else:
        x = W - mm(2.0); anchor = 'end'; lx = W - mm(33.5)
    out = []
    tx_ = x
    # tags in front of the head
    if side == 'L':
        for i, k in enumerate(tags): out.append(tag(x + i * 11, ty, k))
        hx = x + len(tags) * 11 + (1.5 if tags else 0)
        out.append(text(hx, ty, head, f'{C}ch'))
        out.append(text(x, ty + 8.6, body, f'{C}cb', 'start'))
    else:
        for i, k in enumerate(reversed(tags)): out.append(tag(x - 9.4 - i * 11, ty, k))
        hx = x - len(tags) * 11 - (1.5 if tags else 0)
        out.append(text(hx, ty, head, f'{C}ch', 'end'))
        out.append(text(x, ty + 8.6, body, f'{C}cb', 'end'))
    # leader from the head line end to the target
    ly = ty - 2.6
    out.append(f'<path d="M{lx:.1f} {ly:.1f} L{tx_target:.1f} {ty_target:.1f}" class="{C}lead"/>'
               + (f'<circle cx="{tx_target:.1f}" cy="{ty_target:.1f}" r="1.3" class="{C}leaddot"/>' if dot else ''))
    return ''.join(out)

# header
L.append(text(mm(2), mm(5.2), 'RECONSTRUCTION', f'{C}kick'))
L.append(text(mm(2), mm(10.6), 'The Lighthouse', f'{C}ttl'))
L.append(text(mm(2), mm(14.6), 'early 3rd century BCE', f'{C}sub'))
# evidence key (top right)
ex = W - mm(2)
keys = [('C', 'Roman coins of Alexandria'), ('A', 'medieval Arab descriptions'), ('U', 'underwater blocks'), ('W', 'ancient writers')]
L.append(text(ex, mm(4.2), 'WHAT RESTS ON WHAT', f'{C}keyh', 'end'))
for i, (k, s) in enumerate(keys):
    yy = mm(8.0) + i * mm(3.35)
    L.append(tag(ex - 9.4, yy + 2.4, k))
    L.append(text(ex - 12.2, yy + 1.4, s, f'{C}kt', 'end'))

# callouts (targets on the drawing)
L.append(callout('L', mm(27), X(-.3), Y(st) - 15, 'Statue on top', 'which god or ruler\nstood here is unknown', ['C']))
L.append(callout('L', mm(45), X(-1.5), Y(y3a + 3), 'Fire at night', 'to guide ships; no\nmirror (see Mythbuster)', ['W']))
L.append(callout('L', mm(64), X(-w2/2 + 1.5), Y((y2a + y2b)/2), 'Eight-sided', 'middle tier; the top\ntier was round', ['A', 'C']))
L.append(callout('L', mm(87), X(-t1/2 + 2), Y(y0 + h1 * .55), 'Square lower tier', 'three tiers in all,\nas medieval visitors\nmeasured them', ['A', 'C']))
L.append(callout('L', mm(106), X(-14.0) - .6, Y(hp) - mm(1.7 * K) - 2.2, 'A person, to scale', '', [], dot=False))
L.append(callout('L', mm(119), X(-w0/2 + .5), Y(hp/2), 'Base about 30 m wide', 'approximate', ['A']))
L.append(callout('R', mm(48), X(t1/2 + .3), Y(y1 + .9), 'Tritons at the corners', 'probable: the coins\nshow them', ['C']))
L.append(callout('R', mm(76), X(t1/2 - 2.5), Y(y0 + h1 * .7), 'Pale stone', '“white marble” (Strabo);\ngranite blocks lie on\nthe seabed', ['W', 'U']))
L.append(callout('R', mm(103), X(10.4), Y(hp) - 12, 'Egyptian-style statues', 'of a king and a queen\nas Isis, and a doorway:\nprobable', ['U']))
L.append(callout('R', mm(124), X(24), GROUND + mm(.5), 'A small islet', 'at the east end of\nPharos island: probable', ['U']))
# height bracket
bx = X(w0/2) + mm(3.0)
L.append(f'<path d="M{bx - 3:.1f} {TOP:.1f} H{bx + 3:.1f} M{bx:.1f} {TOP:.1f} V{GROUND:.1f} M{bx - 3:.1f} {GROUND:.1f} H{bx + 3:.1f}" class="{C}brk"/>')
GAPC = mm(37)
L.append(f'<g transform="translate({bx + 3.4:.1f} {GAPC:.1f}) rotate(-90)">'
         f'<text x="0" y="0" class="{C}brkt" text-anchor="middle">OVER 100 M</text>'
         f'<text x="0" y="8.2" class="{C}brki" text-anchor="middle">exact height unknown</text></g>')
L.append(text(W / 2, GROUND + mm(15.6), 'Drawn to one scale from medieval measurements, which are approximate; the ship is not to scale.', f'{C}fn', 'middle'))

# ------------------------------------------------------------- later life strip
SY = mm(148.5)
L.append(f'<line x1="{mm(2):.1f}" x2="{W - mm(2):.1f}" y1="{SY:.1f}" y2="{SY:.1f}" class="{C}srule"/>')
L.append(text(mm(2), SY + mm(4.4), 'WHAT HAPPENED TO IT', f'{C}keyh'))
steps = [
    ('1303', 'Many earthquakes\ndamaged it. After\nthe quake of 1303\nit was a ruin.'),
    ('1326–1349', 'Ibn Battuta saw it\nstanding in 1326,\nin ruins in 1349.\nIt fell completely\nin the later 14th\ncentury.'),
    ('1477', 'Sultan Qaitbay\nbuilt a fort on the\nLighthouse site.'),
    ('Since 1994', 'French-led teams (CEAlex)\nhave mapped thousands of\nseabed blocks from the\nLighthouse and other ancient\nbuildings, some weighing tens\nof tonnes. In 2025, 22 were\nlifted to be scanned.'),
]
CWS = [mm(24.5), mm(25.5), mm(21.5), mm(33.7)]
x = mm(2)
for i, (yr, body) in enumerate(steps):
    cw = CWS[i]
    cy = SY + mm(9.6)
    L.append(f'<circle cx="{x + 3.4:.1f}" cy="{cy - 2.6:.1f}" r="3.6" class="{C}sdot"/>')
    L.append(f'<text x="{x + 3.4:.1f}" y="{cy - .1:.1f}" text-anchor="middle" class="{C}snum">{i + 1}</text>')
    L.append(text(x + 9.5, cy, yr, f'{C}syr'))
    L.append(text(x, cy + mm(4.4), body, f'{C}sb', lh=8.3))
    if i < 3:
        L.append(f'<line x1="{x + cw - mm(1.4):.1f}" x2="{x + cw - mm(1.4):.1f}" y1="{cy + mm(1.5):.1f}" y2="{SY + mm(35):.1f}" class="{C}srule2"/>')
    x += cw
# the fact that this "it stands there today" is not in the log is avoided: replaced below
STYLE = f'''
.p7c39s1 .{C}lh-wave{{fill:none;stroke:#9DB8C0;stroke-width:.45}}
.p7c39s1 .{C}lh-rock{{fill:#C9BBA0;stroke:#6B563F;stroke-width:.6}}
.p7c39s1 .{C}lh-stone{{fill:#E9DFCA;stroke:#5A4632;stroke-width:.6}}
.p7c39s1 .{C}lh-face{{stroke:#5A4632;stroke-width:.7}}
.p7c39s1 .{C}lh-face2{{fill:#E4D8C0;stroke:#5A4632;stroke-width:.7}}
.p7c39s1 .{C}lh-face3{{fill:#D3C4A6;stroke:#5A4632;stroke-width:.5}}
.p7c39s1 .{C}lh-course{{stroke:#BFAF92;stroke-width:.3}}
.p7c39s1 .{C}lh-thin{{stroke:#5A4632;stroke-width:.4}}
.p7c39s1 .{C}lh-win{{fill:#5A4632;opacity:.75}}
.p7c39s1 .{C}lh-door{{fill:#4A3B2C}}
.p7c39s1 .{C}lh-door-frame{{fill:#DCCDB0;stroke:#5A4632;stroke-width:.5}}
.p7c39s1 .{C}lh-triton path,.p7c39s1 .{C}lh-triton circle{{fill:#8C7A5E;stroke:#4A3B2C;stroke-width:.3}}
.p7c39s1 .{C}lh-open{{fill:#7A4A22}}
.p7c39s1 .{C}lh-col{{fill:#EFE6D3;stroke:#5A4632;stroke-width:.3}}
.p7c39s1 .{C}lh-flame{{fill:#F5B342;stroke:#C46A1C;stroke-width:.4}}
.p7c39s1 .{C}lh-statue rect,.p7c39s1 .{C}lh-statue path,.p7c39s1 .{C}lh-statue circle{{fill:#8C7A5E;stroke:#4A3B2C;stroke-width:.35}}
.p7c39s1 .{C}lh-coloss rect,.p7c39s1 .{C}lh-coloss path,.p7c39s1 .{C}lh-coloss circle{{fill:#A89A84;stroke:#4A3B2C;stroke-width:.35}}
.p7c39s1 .{C}lh-person{{fill:#1E1A17}}
.p7c39s1 .{C}lh-hull{{fill:#7A5C3E;stroke:#3E2F22;stroke-width:.4}}
.p7c39s1 .{C}lh-mast{{stroke:#3E2F22;stroke-width:.7}}
.p7c39s1 .{C}lh-sail{{fill:#F4ECDA;stroke:#5A4632;stroke-width:.45}}
.p7c39s1 .{C}tagt{{font:700 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#fff}}
.p7c39s1 .{C}kick{{font:700 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#7B5A8C;letter-spacing:.16em}}
.p7c39s1 .{C}ttl{{font:600 17px 'Cormorant Garamond','Cormorant',Garamond,Georgia,serif;fill:#1E1A17}}
.p7c39s1 .{C}sub{{font:italic 400 7.6px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#4A3E34}}
.p7c39s1 .{C}keyh{{font:700 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#7B5A8C;letter-spacing:.12em}}
.p7c39s1 .{C}kt{{font:400 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2B231D}}
.p7c39s1 .{C}ch{{font:700 7.4px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#1E1A17}}
.p7c39s1 .{C}cb{{font:400 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#4A3E34}}
.p7c39s1 .{C}lead{{fill:none;stroke:#5A4632;stroke-width:.45}}
.p7c39s1 .{C}leaddot{{fill:#5A4632}}
.p7c39s1 .{C}brk{{fill:none;stroke:#7B5A8C;stroke-width:.6}}
.p7c39s1 .{C}brkt{{font:700 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#7B5A8C;letter-spacing:.08em}}
.p7c39s1 .{C}brki{{font:italic 400 7px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#7B5A8C}}
.p7c39s1 .{C}fn{{font:italic 400 7px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#4A3E34}}
.p7c39s1 .{C}srule{{stroke:#7B5A8C;stroke-width:1.2}}
.p7c39s1 .{C}srule2{{stroke:#CDBFAE;stroke-width:.4}}
.p7c39s1 .{C}sdot{{fill:#7B5A8C}}
.p7c39s1 .{C}snum{{font:700 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#fff}}
.p7c39s1 .{C}syr{{font:700 8px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#1E1A17}}
.p7c39s1 .{C}sb{{font:400 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2B231D}}
'''
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" id="{C}lighthouse" class="{C}lighthouse" width="{W_MM}mm" height="{H_MM}mm" viewBox="0 0 {W:.2f} {H:.2f}" role="img" aria-labelledby="{C}lh-title {C}lh-desc">'
       f'<title id="{C}lh-title">The Lighthouse of Alexandria: a reconstruction drawing</title>'
       f'<desc id="{C}lh-desc">Reconstruction of the Lighthouse on its islet at the east end of Pharos island: a square lower tier, the tallest, an eight-sided middle tier and a round top tier with a fire, and a statue on top whose identity is unknown. '
       'Tags show what each part rests on: Roman coins of Alexandria (the statue, the tritons, the tiers), medieval Arab descriptions (the three tiers and their widths), the underwater blocks (granite, Egyptian-style statues of a king and a queen as Isis, a doorway, the islet) and ancient writers (white marble, the fire at night). '
       'A person is drawn to the same scale. Height: over 100 metres; exact height unknown. No mirror is drawn. '
       'Below, four steps: earthquakes, a ruin after 1303; Ibn Battuta saw it standing in 1326 and in ruins in 1349, and it fell completely in the later 14th century; in 1477 Sultan Qaitbay built a fort on the site; since 1994 French-led archaeologists have mapped thousands of blocks from the Lighthouse and other ancient buildings, and in 2025 22 blocks were lifted to be scanned.</desc>'
       f'<style>{STYLE}</style>' + ''.join(P) + ''.join(L) + '</svg>')
open(OUT, 'w').write(svg)
print('wrote', OUT, len(svg) // 1024, 'KB; tower top mm', round(TOP / PT, 1), 'ground', round(GROUND / PT, 1))

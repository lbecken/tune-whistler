#!/usr/bin/env python3
"""Generate the two inline SVGs (Epidauros plan, Athens inset) and write the spread file."""
import math, sys

P = 'p5c28s3'
ACC = '#1D5C85'      # part V accent
INK = '#1E1A17'

def f(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')

# ---------------------------------------------------------------- PLAN
W, H = 190.0, 144.0
OX, OY = 95.0, 85.0
S = 1.06             # mm per metre
A0, A1 = -12.0, 192.0   # angular extent of the seating, degrees (math convention, y up)

def pt(r, a):
    t = math.radians(a)
    return OX + r * S * math.cos(t), OY - r * S * math.sin(t)

def arc(r, a0, a1):
    x0, y0 = pt(r, a0); x1, y1 = pt(r, a1)
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 0  # going counter-clockwise in math terms = counter-clockwise on screen? (y flipped) -> sweep 0
    return f'M{f(x0)},{f(y0)} A{f(r*S)},{f(r*S)} 0 {large} {sweep} {f(x1)},{f(y1)}'

def sector(r0, r1, a0, a1):
    x0, y0 = pt(r1, a0); x1, y1 = pt(r1, a1)
    x2, y2 = pt(r0, a1); x3, y3 = pt(r0, a0)
    large = 1 if abs(a1 - a0) > 180 else 0
    return (f'M{f(x0)},{f(y0)} A{f(r1*S)},{f(r1*S)} 0 {large} 0 {f(x1)},{f(y1)} '
            f'L{f(x2)},{f(y2)} A{f(r0*S)},{f(r0*S)} 0 {large} 1 {f(x3)},{f(y3)} Z')

R_ORCH = 10.0
R_L0, NL = 12.0, 34
ROW = 0.84
R_L1 = R_L0 + NL * ROW          # 40.56
R_U0 = R_L1 + 1.9               # walkway
NU = 21
R_U1 = R_U0 + NU * ROW          # ~60.1

LOWER = '#D8C6A0'; LOWER_L = '#A8936A'
UPPER = '#C9D3D6'; UPPER_L = '#8C9CA2'
PAPER = '#F5EFE2'

o = []
o.append(f'<svg class="{P}-plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}mm" height="{f(H)}mm" role="img" aria-labelledby="{P}-pt {P}-pd">')
o.append(f'<title id="{P}-pt">Simplified plan of the theater at Epidauros</title>')
o.append(f'<desc id="{P}-pd">Plan seen from above. A bowl of seats wraps a little more than halfway round a circular dancing floor. '
         f'The lower tier of 34 rows is cut into 12 wedges by 13 stairways; a walkway separates it from the upper tier of 21 rows, '
         f'cut into 22 wedges by 23 stairways and tinted differently because it was added later. Side entrances with gateways '
         f'lead in between the ends of the seating and the stage building, of which only foundations survive.</desc>')
o.append(f'<defs><pattern id="{P}-hatch" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
         f'<line x1="0" y1="0" x2="0" y2="1.2" stroke="#8A7E70" stroke-width=".22"/></pattern></defs>')

# ground: a soft hillside tone behind the seating
o.append(f'<path d="{sector(R_L0-0.6, R_U1+3.2, A0-2, A1+2)}" fill="#E6DCC6" opacity=".55"/>')
# tiers
o.append(f'<path d="{sector(R_L0, R_L1, A0, A1)}" fill="{LOWER}"/>')
o.append(f'<path d="{sector(R_U0, R_U1, A0, A1)}" fill="{UPPER}"/>')
# rows
rows = []
for i in range(1, NL):
    rows.append(arc(R_L0 + i * ROW, A0, A1))
o.append(f'<path d="{" ".join(rows)}" fill="none" stroke="{LOWER_L}" stroke-width=".13"/>')
rows = []
for i in range(1, NU):
    rows.append(arc(R_U0 + i * ROW, A0, A1))
o.append(f'<path d="{" ".join(rows)}" fill="none" stroke="{UPPER_L}" stroke-width=".13"/>')
# seats of honour: the front row
o.append(f'<path d="{sector(R_L0, R_L0 + ROW, A0, A1)}" fill="{ACC}" opacity=".9"/>')
# stairways
st = []
for k in range(13):
    a = A0 + (A1 - A0) * k / 12
    x0, y0 = pt(R_L0 + ROW, a); x1, y1 = pt(R_L1, a)
    st.append(f'M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}')
o.append(f'<path d="{" ".join(st)}" stroke="{PAPER}" stroke-width=".95" fill="none"/>')
st = []
for k in range(23):
    a = A0 + (A1 - A0) * k / 22
    x0, y0 = pt(R_U0, a); x1, y1 = pt(R_U1, a)
    st.append(f'M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}')
o.append(f'<path d="{" ".join(st)}" stroke="{PAPER}" stroke-width=".85" fill="none"/>')
# outlines
o.append(f'<path d="{sector(R_L0, R_L1, A0, A1)}" fill="none" stroke="#7D6A4A" stroke-width=".3"/>')
o.append(f'<path d="{sector(R_U0, R_U1, A0, A1)}" fill="none" stroke="#6F7F86" stroke-width=".3"/>')
o.append(f'<path d="{arc(R_U1 + .5, A0, A1)}" fill="none" stroke="#6F7F86" stroke-width=".6"/>')
# orchestra
o.append(f'<circle cx="{f(OX)}" cy="{f(OY)}" r="{f(R_ORCH*S)}" fill="#EFE5CF"/>')
o.append(f'<circle cx="{f(OX)}" cy="{f(OY)}" r="{f((R_ORCH+0.19)*S)}" fill="none" stroke="#B9A57E" stroke-width=".55"/>')
o.append(f'<circle cx="{f(OX)}" cy="{f(OY)}" r=".55" fill="#8A7A5C" stroke="{PAPER}" stroke-width=".2"/>')
# orchestra dimension
o.append(f'<path d="M{f(OX-R_ORCH*S+.6)},{f(OY-3)} L{f(OX+R_ORCH*S-.6)},{f(OY-3)}" stroke="{ACC}" stroke-width=".22" '
         f'marker-start="url(#{P}-ar)" marker-end="url(#{P}-ar)"/>')
o.append(f'<text class="{P}-dim" x="{f(OX)}" y="{f(OY-4.2)}">about 20 m</text>')

# stage building and stage front (footprints)
SK0, SK1 = 14.0, 21.0
PR0 = 11.0
hw = 13.5
o.append(f'<rect x="{f(OX-hw*S)}" y="{f(OY+PR0*S)}" width="{f(2*hw*S)}" height="{f((SK0-PR0)*S)}" fill="{UPPER}" stroke="#6F7F86" stroke-width=".3"/>')
o.append(f'<rect x="{f(OX-hw*S)}" y="{f(OY+SK0*S)}" width="{f(2*hw*S)}" height="{f((SK1-SK0)*S)}" fill="url(#{P}-hatch)" stroke="#5A5048" stroke-width=".35" stroke-dasharray="1.1 .7"/>')

# side entrances: gateways between the end of the seating and the stage building
def gate(sign):
    ax, ay = pt(R_L0 + 9, A0 if sign > 0 else A1)
    bx, by = OX + sign * (hw + 1.2) * S, OY + (PR0 + 0.4) * S
    g = [f'<path d="M{f(ax)},{f(ay)} L{f(bx)},{f(by)}" stroke="#7D6A4A" stroke-width=".55"/>']
    for t in (0.0, 0.5, 1.0):
        x = ax + (bx - ax) * t; y = ay + (by - ay) * t
        g.append(f'<rect x="{f(x-.75)}" y="{f(y-.75)}" width="1.5" height="1.5" fill="#B9A57E" stroke="#7D6A4A" stroke-width=".25"/>')
    return g, (ax + bx) / 2, (ay + by) / 2
gl, glx, gly = gate(-1); o += gl
gr, grx, gry = gate(1); o += gr
# entry arrows
for sign in (-1, 1):
    x0 = OX + sign * 34 * S; y0 = OY + 17 * S
    x1 = OX + sign * 25 * S; y1 = OY + 11 * S
    o.append(f'<path d="M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}" stroke="#7D6A4A" stroke-width=".3" stroke-dasharray=".8 .6" marker-end="url(#{P}-ar2)"/>')

o.insert(5, f'<defs><marker id="{P}-ar" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="2.2" markerHeight="2.2" orient="auto-start-reverse">'
            f'<path d="M0,0 L4,2 L0,4 Z" fill="{ACC}"/></marker>'
            f'<marker id="{P}-ar2" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="2.4" markerHeight="2.4" orient="auto">'
            f'<path d="M0,0 L4,2 L0,4 Z" fill="#7D6A4A"/></marker></defs>')

# overall width dimension
yd = OY - (R_U1 + .5) * S - 3.2
o.append(f'<path d="M{f(OX-R_U1*S)},{f(yd)} L{f(OX+R_U1*S)},{f(yd)}" stroke="{ACC}" stroke-width=".22" marker-start="url(#{P}-ar)" marker-end="url(#{P}-ar)"/>')
for sx in (-1, 1):
    o.append(f'<path d="M{f(OX+sx*R_U1*S)},{f(yd-1.2)} L{f(OX+sx*R_U1*S)},{f(yd+5)}" stroke="{ACC}" stroke-width=".15"/>')
o.append(f'<text class="{P}-dim" x="{f(OX)}" y="{f(yd-1.2)}">about 120 m across</text>')

# ---- labels ------------------------------------------------------------
def badge(x, y, n):
    return (f'<circle cx="{f(x)}" cy="{f(y)}" r="1.85" fill="{ACC}" stroke="{PAPER}" stroke-width=".35"/>'
            f'<text class="{P}-nb" x="{f(x)}" y="{f(y+.95)}">{n}</text>')

def lead(pts):
    d = 'M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in pts)
    x, y = pts[-1]
    return (f'<path class="{P}-ld" d="{d}"/>'
            f'<circle cx="{f(x)}" cy="{f(y)}" r=".55" class="{P}-dot"/>')

def label(x, y, n, title, lines, anchor='start'):
    """badge at (x, y-1), title to its right (or left), caption lines below"""
    g = []
    if anchor == 'start':
        g.append(badge(x + 1.85, y - .95, n))
        tx = x + 4.6
        g.append(f'<text class="{P}-t" x="{f(tx)}" y="{f(y)}">{title}</text>')
        for i, l in enumerate(lines):
            g.append(f'<text class="{P}-c" x="{f(tx)}" y="{f(y + 3.25*(i+1))}">{l}</text>')
    else:
        g.append(badge(x - 1.85, y - .95, n))
        tx = x - 4.6
        g.append(f'<text class="{P}-t e" x="{f(tx)}" y="{f(y)}">{title}</text>')
        for i, l in enumerate(lines):
            g.append(f'<text class="{P}-c e" x="{f(tx)}" y="{f(y + 3.25*(i+1))}">{l}</text>')
    return g

lab = []
LX = 0.0
p1 = pt((R_U0 + R_U1) / 2, 140)
lab += [lead([(31, 30.5), (p1[0], p1[1])])]
lab += label(LX, 27, 1, 'Upper tier', ['21 rows in 22 wedges,', 'with 23 stairways.', 'Added in the 100s BCE'])
p2 = pt((R_L1 + R_U0) / 2, 150)
lab += [lead([(24.5, 47.5), (p2[0], p2[1])])]
lab += label(LX, 44, 2, 'Walkway', ['<tspan font-style="italic">diazoma</tspan>, between', 'the two tiers'])
p3 = pt((R_L0 + R_L1) / 2, 172)
lab += [lead([(27.5, 61.5), (p3[0], p3[1])])]
lab += label(LX, 58, 3, 'Lower tier', ['34 rows in 12 wedges,', 'between 13 stairways.', 'Late 300s BCE'])
p4 = pt(R_L0 + .45, 188)
lab += [lead([(30.5, 104.5), (p4[0], p4[1])])]
lab += label(LX, 101, 4, 'Seats of honor', ['<tspan font-style="italic">proedria</tspan>: the front row,', 'and two rows halfway up'])
p8 = (OX - 9, OY + 12.4*S)
lab += [lead([(36, 117.5), (p8[0], 117.5), (p8[0], p8[1])])]
lab += label(LX, 114, 8, 'Raised stage front', ['<tspan font-style="italic">proskenion</tspan>, added in', 'the 100s BCE'])
RX = W
p5 = (OX + 6.5, OY + 3.5)
lab += [lead([(158, 30.5), (p5[0], p5[1])])]
lab += label(RX, 27, 5, 'Dancing floor', ['<tspan font-style="italic">orchestra</tspan>, “dancing place”:', 'a full stone-ringed circle,', 'rare to survive. The stone', 'at its center may have', 'held an altar'], anchor='end')
lab += [lead([(161, 104.5), (grx + .6, gry - .4)])]
lab += label(RX, 101, 6, 'Side entrances', ['<tspan font-style="italic">parodoi</tspan>, with gateways', '(partly restored)'], anchor='end')
p7 = (OX + 9, OY + 18.5*S)
lab += [lead([(158, 117.5), (p7[0], 117.5), (p7[0], p7[1])])]
lab += label(RX, 114, 7, 'Stage building', ['<tspan font-style="italic">skene</tspan>, “tent” or “booth”:', 'foundations only; what', 'stood on them is a guess'], anchor='end')
o += lab

# title, legend, scale
o.append(f'<text class="{P}-ti" x="0" y="4.6">Epidauros: the theater from above</text>')
o.append(f'<text class="{P}-ts" x="0" y="8.6">Simplified plan, drawn from published measurements</text>')
ly = 131.0
o.append(f'<rect x="0" y="{f(ly-2.4)}" width="5" height="3" fill="{LOWER}" stroke="#7D6A4A" stroke-width=".25"/>')
o.append(f'<text class="{P}-c" x="6.6" y="{f(ly)}">Built in the late 300s BCE</text>')
o.append(f'<rect x="0" y="{f(ly+2.4)}" width="5" height="3" fill="{UPPER}" stroke="#6F7F86" stroke-width=".25"/>')
o.append(f'<text class="{P}-c" x="6.6" y="{f(ly+4.8)}">Added in the 100s BCE</text>')
o.append(f'<rect x="0" y="{f(ly+7.2)}" width="5" height="3" fill="url(#{P}-hatch)" stroke="#5A5048" stroke-width=".3" stroke-dasharray="1.1 .7"/>')
o.append(f'<text class="{P}-c" x="6.6" y="{f(ly+9.6)}">Foundations only</text>')
# scale bar 0–50 m
sx0, sy = OX - 25 * S, 136.0
o.append(f'<rect x="{f(sx0)}" y="{f(sy)}" width="{f(25*S)}" height="1.1" fill="{INK}"/>')
o.append(f'<rect x="{f(sx0+25*S)}" y="{f(sy)}" width="{f(25*S)}" height="1.1" fill="{PAPER}" stroke="{INK}" stroke-width=".22"/>')
o.append(f'<rect x="{f(sx0)}" y="{f(sy)}" width="{f(50*S)}" height="1.1" fill="none" stroke="{INK}" stroke-width=".22"/>')
for v, xx in ((0, sx0), (25, sx0 + 25*S), (50, sx0 + 50*S)):
    o.append(f'<text class="{P}-sb" x="{f(xx)}" y="{f(sy+4.4)}">{v}{" m" if v==50 else ""}</text>')
o.append('</svg>')
PLAN = '\n'.join(o)

# ---------------------------------------------------------------- ATHENS INSET
AW, AH = 93.0, 58.0
a = []
a.append(f'<svg class="{P}-ath" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(AW)} {f(AH)}" width="{f(AW)}mm" height="{f(AH)}mm" role="img" aria-labelledby="{P}-at {P}-ad">')
a.append(f'<title id="{P}-at">Athens about 450 BCE: a reconstruction</title>')
a.append(f'<desc id="{P}-ad">Plan of a hillside below the Acropolis with rows of wooden benches facing a dancing floor, '
         f'drawn both as a dashed circle and as a dashed rectangle because its shape is debated, and a small rectangular wooden '
         f'stage building with one door. A faint crane arm stands behind it.</desc>')
a.append(f'<defs><pattern id="{P}-wood" width="2" height="2" patternUnits="userSpaceOnUse">'
         f'<rect width="2" height="2" fill="#C99E6E"/><line x1="0" y1=".5" x2="2" y2=".5" stroke="#A97E50" stroke-width=".2"/></pattern></defs>')
cx, cy = 46.5, 37.0
# hillside: soft ground and contours
a.append(f'<path d="M0,{f(cy+4)} Q{f(cx)},{f(cy-40)} {f(AW)},{f(cy+4)} Z" fill="#E6DCC6" opacity=".6"/>')
for i, k in enumerate((0, 1, 2)):
    yy = cy - 31 - 0 + i * 0
    a.append(f'<path d="M{f(4+i*5)},{f(cy+2-i*1)} Q{f(cx)},{f(cy-44+i*7)} {f(AW-4-i*5)},{f(cy+2-i*1)}" fill="none" stroke="#B8A888" stroke-width=".25" stroke-dasharray="1.4 .8" opacity=".8"/>')
# wooden benches: straight runs in a fan round the dancing floor (form reconstructed)
segs = []
for i in range(8):
    r = 14.6 + i * 2.0
    pts_ = []
    for ang in (152, 121, 90, 59, 28):
        t = math.radians(ang)
        pts_.append((cx + r * 1.3 * math.cos(t), cy - r * 0.66 * math.sin(t)))
    segs.append('M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in pts_))
a.append(f'<path d="{" ".join(segs)}" fill="none" stroke="#9C7246" stroke-width="1" stroke-linejoin="miter"/>')
a.append(f'<path d="{" ".join(segs)}" fill="none" stroke="#D9B98E" stroke-width=".42" stroke-linejoin="miter"/>')
# front benches for officials: one straight row
a.append(f'<path d="M{f(cx-7.5)},{f(cy-8.3)} L{f(cx+7.5)},{f(cy-8.3)}" stroke="{ACC}" stroke-width="1.2"/>')
# dancing floor alternatives
a.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="6.6" fill="#EFE5CF" stroke="#6E5F48" stroke-width=".35" stroke-dasharray="1.2 .7"/>')
a.append(f'<rect x="{f(cx-11.5)}" y="{f(cy-6.6)}" width="23" height="12.4" fill="none" stroke="#B9502B" stroke-width=".35" stroke-dasharray="1.2 .7"/>')
# wooden stage building with one door
a.append(f'<rect x="{f(cx-12)}" y="{f(cy+7.4)}" width="24" height="5" fill="url(#{P}-wood)" stroke="#7A5532" stroke-width=".35"/>')
a.append(f'<rect x="{f(cx-1.5)}" y="{f(cy+7.0)}" width="3" height="1.1" fill="#EFE5CF" stroke="#7A5532" stroke-width=".25"/>')
# ghosted crane arm behind
a.append(f'<path d="M{f(cx+7)},{f(cy+16.6)} L{f(cx+14)},{f(cy+7)}" stroke="#6E5F48" stroke-width=".55" stroke-dasharray="1 .6" opacity=".75"/>')
a.append(f'<circle cx="{f(cx+7)}" cy="{f(cy+16.6)}" r=".8" fill="none" stroke="#6E5F48" stroke-width=".35" opacity=".75"/>')

def alab(x, y, s, cls='c', anchor=''):
    return f'<text class="{P}-{cls}{" " + anchor if anchor else ""}" x="{f(x)}" y="{f(y)}">{s}</text>'
def ald(pts):
    d = 'M' + ' L'.join(f'{f(x)},{f(y)}' for x, y in pts)
    x, y = pts[-1]
    return f'<path class="{P}-ld" d="{d}"/><circle cx="{f(x)}" cy="{f(y)}" r=".45" class="{P}-dot"/>'
a.append(alab(cx, 3.4, 'Slope below the Acropolis', 'hill', 'm'))
a.append(ald([(19, 12.6), (cx - 1.3*26.6*math.cos(math.radians(28))*0.92, cy - 0.66*26.6*math.sin(math.radians(28))*1.25 )]))
a.append(alab(0, 10.4, 'Wooden seating', 't'))
a.append(ald([(76, 12.6), (cx + 6.5, cy - 8.3)]))
a.append(alab(AW, 7.2, 'Front benches', 't', 'e'))
a.append(alab(AW, 10.4, 'for officials', 'c', 'e'))
a.append(ald([(17.5, 40.5), (cx - 11.5, cy + 2.5)]))
a.append(alab(0, 35.4, 'Dancing floor:', 't'))
a.append(alab(0, 38.6, 'circle or rectangle?', 'c'))
a.append(alab(0, 41.8, '(debated)', 'c'))
a.append(ald([(19.5, 53.2), (cx - 8, cy + 11)]))
a.append(alab(0, 51, 'Wooden stage', 't'))
a.append(alab(0, 54.2, 'building, one door', 'c'))
a.append(ald([(74, 53.2), (cx + 11.2, cy + 10.8)]))
a.append(alab(AW, 51, 'Crane (mechane)', 't', 'e'))
a.append(alab(AW, 54.2, 'position guessed', 'c', 'e'))
a.append('</svg>')
ATH = '\n'.join(a)

tpl = open(sys.argv[1]).read()
out = tpl.replace('<!--PLAN-->', PLAN).replace('<!--ATHENS-->', ATH)
open(sys.argv[2], 'w').write(out)
print('ok')

#!/usr/bin/env python3
"""Generate the Acropolis site plan SVG (spread millimetres) for p5-c27-s1 and splice it into the spread.
Geometry: traced in source-pixel coordinates from Luckenbach 1905 Fig. 20 (Commons, 3840 px wide copy),
scale bar 100 m = 679 px (6.79 px/m). Parthenon, Nike temple, Chalkotheke, Old Temple and Older Parthenon
are drawn to the dossier's measured sizes at the positions and angles of the Luckenbach plan."""
import math, sys, random

P = 'p5c27s1'
S = 0.12          # mm per source px
OX, OY = 860, 100 # source px at page x=0, y=76.51
PY0 = 71.5
PXM = 6.79        # source px per metre

def T(px, py):
    return ((px - OX) * S, (py - OY) * S + PY0)

def pts(lst):
    return ' '.join('%.2f,%.2f' % T(*p) for p in lst)

def rrect(cx, cy, Lm, Wm, ang_deg, du=0.0, dv=0.0):
    """corners (px) of a rect Lm x Wm metres centred at (cx,cy) px, long axis at ang_deg (screen, + = clockwise)."""
    a = math.radians(ang_deg)
    ux, uy = math.cos(a), math.sin(a)
    vx, vy = -uy, ux
    cx += (du * ux + dv * vx) * PXM
    cy += (du * uy + dv * vy) * PXM
    hl, hw = Lm / 2 * PXM, Wm / 2 * PXM
    return [(cx - hl * ux - hw * vx, cy - hl * uy - hw * vy), (cx + hl * ux - hw * vx, cy + hl * uy - hw * vy),
            (cx + hl * ux + hw * vx, cy + hl * uy + hw * vy), (cx - hl * ux + hw * vx, cy - hl * uy + hw * vy)]

def local(cx, cy, ang_deg, u, v):
    a = math.radians(ang_deg)
    ux, uy = math.cos(a), math.sin(a)
    vx, vy = -uy, ux
    return (cx + (u * ux + v * vx) * PXM, cy + (u * uy + v * vy) * PXM)

out = []
A = out.append

# ---------------------------------------------------------------- palette
INK = '#1E1A17'; SOFT = '#5A5048'; ACC = '#1D5C85'
STONE = '#DCCAA2'; STONE_D = '#C9B386'; SUMMIT = '#EFE4CA'; FOUND = '#F3EBD8'
HACH = '#9C8A66'

# ---------------------------------------------------------------- summit outline (inner face of the circuit wall)
circuit = [(1097, 522), (1110, 457), (1250, 387), (1437, 280), (1543, 233), (2150, 223), (2307, 237), (2353, 287),
           (2627, 413), (2687, 467), (2793, 507), (2900, 520), (2953, 540), (3047, 713), (3167, 1020),
           (2003, 1153), (1250, 897), (1063, 870), (1068, 801)]
summit = circuit + [(1168, 772), (1185, 767), (1150, 622), (1100, 632)]

# hachures: short strokes on the outward side of the circuit
random.seed(27)
hach = []
lens = []
for i in range(len(circuit) - 1):
    (x1, y1), (x2, y2) = circuit[i], circuit[i + 1]
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy)
    nx, ny = dy / L, -dx / L          # outward for a clockwise (screen) ring
    step = 6.0                         # px between strokes (0.72 mm)
    n = int(L / step)
    for k in range(n + 1):
        t = k / max(n, 1)
        if (i == 0 and t < .05) or (i == len(circuit) - 2 and t > .95):
            continue
        x, y = x1 + dx * t, y1 + dy * t
        # cliff height: long on N, E, S; short at the bastion and the north-west corner
        base = 48 if i not in (0, 16, 17) else 26
        if i == 1: base = 38
        ln = base * (0.55 + 0.45 * random.random()) * (1.0 if k % 2 == 0 else 0.62)
        x0, y0 = x + nx * 5, y + ny * 5
        xe, ye = x + nx * (5 + ln), y + ny * (5 + ln)
        hach.append('M%.2f,%.2fL%.2f,%.2f' % (*T(x0, y0), *T(xe, ye)))

# soft slope band (outer offset, smoothed by hand)
slope = [(1080, 470), (1230, 330), (1420, 220), (1540, 170), (2160, 160), (2330, 180), (2400, 240), (2660, 360),
         (2810, 450), (2980, 470), (3060, 520), (3150, 700), (3260, 1030), (3200, 1090), (2010, 1230),
         (1230, 975), (1050, 950), (990, 860), (1000, 700), (1040, 560)]
A('<g class="%s-ground">' % P)
A('<polygon points="%s" fill="#E9DDC2" opacity=".55"/>' % pts(slope))
A('<path d="%s" fill="none" stroke="%s" stroke-width=".16" stroke-linecap="round" opacity=".85"/>' % (''.join(hach), HACH))
A('<polygon points="%s" fill="%s"/>' % (pts(summit), SUMMIT))
A('</g>')

# ---------------------------------------------------------------- Older Parthenon (12) foundations, under the Parthenon
PC = (2116, 844); PA = -12.5
pre = rrect(*PC, 76.82, 31.39, PA, du=3.66, dv=0.6)
A('<polygon points="%s" fill="none" stroke="%s" stroke-width=".22" stroke-dasharray=".5 .5" opacity=".9"/>' % (pts(pre), SOFT))

# ---------------------------------------------------------------- foundations-only buildings (dashed)
def found(poly, fill=FOUND):
    A('<polygon points="%s" fill="%s" stroke="%s" stroke-width=".28" stroke-dasharray="1 .6" stroke-linejoin="round"/>' % (pts(poly), fill, SOFT))

# Old Temple of Athena (7): 43.44 x 21.34 m, 6 x 12
OT = (1940, 517.4); OA = -7.3
found(rrect(*OT, 43.44, 21.34, OA))
found(rrect(*OT, 31.0, 11.6, OA), fill='none')
for i in range(12):
    for v in (-9.9, 9.9):
        u = -20.3 + i * (40.6 / 11)
        x, y = T(*local(*OT, OA, u, v))
        A('<circle cx="%.2f" cy="%.2f" r=".45" fill="none" stroke="%s" stroke-width=".18"/>' % (x, y, SOFT))
for j in range(1, 5):
    for u in (-20.3, 20.3):
        v = -9.9 + j * (19.8 / 5)
        x, y = T(*local(*OT, OA, u, v))
        A('<circle cx="%.2f" cy="%.2f" r=".45" fill="none" stroke="%s" stroke-width=".18"/>' % (x, y, SOFT))

# Brauronion (4): enclosure outline from Luckenbach; stoa reconstructed
found([(1272, 768), (1505, 740), (1476, 972), (1272, 912)])
A('<polygon points="%s" fill="none" stroke="%s" stroke-width=".22" stroke-dasharray=".35 .45"/>' %
  (pts([(1284, 872), (1470, 924), (1474, 962), (1284, 908)]), SOFT))

# Chalkotheke (5): 43 x 14.2 m
CH = (1627, 975); CA = 18.9
found(rrect(*CH, 43.0, 14.2, CA))

# Bronze Athena (3): base only (diamond as on Luckenbach)
found([(1563, 549), (1594, 580), (1563, 611), (1532, 580)])

# ---------------------------------------------------------------- Mycenaean wall (13): fragments
A('<polygon points="%s" fill="#CDBB95" stroke="%s" stroke-width=".25"/>' % (pts([(1252, 766), (1284, 766), (1262, 912), (1228, 905)]), SOFT))
for (x, y) in [(1262, 790), (1255, 820), (1250, 850), (1246, 880), (1270, 800), (1265, 838), (1258, 870)]:
    X, Y = T(x, y)
    A('<ellipse cx="%.2f" cy="%.2f" rx=".9" ry=".6" fill="none" stroke="%s" stroke-width=".15"/>' % (X, Y, SOFT))

# ---------------------------------------------------------------- Nike bastion + temple (2)
A('<polygon points="%s" fill="#E6D9BB" stroke="%s" stroke-width=".3" stroke-linejoin="round"/>' %
  (pts([(1068, 801), (1168, 779), (1228, 782), (1232, 892), (1063, 870)]), INK))

def standing(poly, w=.32):
    A('<polygon points="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (pts(poly), STONE, INK, w))

NK = (1113, 823.5); NA = 4
standing(rrect(*NK, 8.27, 5.64, NA))
for u in (-3.4, 3.4):
    for v in (-2.1, -0.7, 0.7, 2.1):
        x, y = T(*local(*NK, NA, u, v))
        A('<circle cx="%.2f" cy="%.2f" r=".22" fill="%s"/>' % (x, y, INK))

# ---------------------------------------------------------------- Propylaia (1)
standing([(1097, 522), (1172, 494), (1200, 612), (1100, 632)])            # NW wing
standing([(1168, 772), (1240, 758), (1246, 818), (1180, 830)])            # SW wing
standing([(1150, 622), (1322, 588), (1357, 733), (1185, 767)])            # central hall
# gate wall with five doorways
gw = [(1274, 600), (1306, 735)]
(gx1, gy1), (gx2, gy2) = gw
segs = [0, .1, .2, .32, .42, .58, .68, .8, .9, 1]   # wall pieces between 5 doors
for k in range(0, len(segs) - 1, 2):
    a, b = segs[k], segs[k + 1]
    A('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width=".9"/>' %
      (*T(gx1 + (gx2 - gx1) * a, gy1 + (gy2 - gy1) * a), *T(gx1 + (gx2 - gx1) * b, gy1 + (gy2 - gy1) * b), INK))
# west and east porticoes (6 Doric each) and 6 Ionic inside
def colrow(p1, p2, n, r=.42):
    for k in range(n):
        t = k / (n - 1)
        X, Y = T(p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t)
        A('<circle cx="%.2f" cy="%.2f" r="%s" fill="%s"/>' % (X, Y, r, INK))
colrow((1161, 634), (1192, 757), 6)
colrow((1317, 603), (1346, 722), 6)
colrow((1206, 666), (1252, 656), 3, .38)
colrow((1215, 708), (1262, 698), 3, .38)

# ---------------------------------------------------------------- Parthenon (6): 30.88 x 69.50 m, 8 x 17
standing(rrect(*PC, 69.50 + 2.4, 30.88 + 2.4, PA), w=.25)       # steps
A('<polygon points="%s" fill="#E4D5B1" stroke="%s" stroke-width=".22"/>' % (pts(rrect(*PC, 69.50, 30.88, PA)), INK))
# cella block and porches (simplified)
A('<polygon points="%s" fill="%s" stroke="%s" stroke-width=".3"/>' % (pts(rrect(*PC, 48.6, 21.8, PA)), STONE, INK))
A('<polygon points="%s" fill="#E9DCBC" stroke="%s" stroke-width=".18"/>' % (pts(rrect(*PC, 44.6, 17.8, PA, du=0)), INK))
a1 = local(*PC, PA, -9.5, -10.9); a2 = local(*PC, PA, -9.5, 10.9)
A('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width=".9"/>' % (*T(*a1), *T(*a2), INK))
cols = []
for i in range(17):
    u = -33.715 + (3.69 if i > 0 else 0) + (i - 1) * 4.29 if i > 0 else -33.715
    if i == 16:
        u = 33.715
    for v in (-14.405, 14.405):
        cols.append((u, v))
for j in range(1, 7):
    v = -14.405 + 3.68 + (j - 1) * 4.29
    for u in (-33.715, 33.715):
        cols.append((u, v))
for (u, v) in cols:
    x, y = T(*local(*PC, PA, u, v))
    A('<circle cx="%.2f" cy="%.2f" r=".72" fill="%s"/>' % (x, y, INK))
for u in (-27.4, 27.4):        # porches, 6 columns each
    for j in range(6):
        v = -9.7 + j * 3.88
        x, y = T(*local(*PC, PA, u, v))
        A('<circle cx="%.2f" cy="%.2f" r=".55" fill="%s"/>' % (x, y, INK))
for u in (-19.5, -14.0):       # west room, 4 columns
    for v in (-4.3, 4.3):
        x, y = T(*local(*PC, PA, u, v))
        A('<circle cx="%.2f" cy="%.2f" r=".45" fill="%s"/>' % (x, y, INK))
for k in range(9):             # east room, U-shaped colonnade
    u = -6.5 + k * 3.2
    for v in (-6.6, 6.6):
        x, y = T(*local(*PC, PA, u, v))
        A('<circle cx="%.2f" cy="%.2f" r=".32" fill="%s"/>' % (x, y, INK))
for v in (-3.3, 0, 3.3):
    x, y = T(*local(*PC, PA, 19.1, v))
    A('<circle cx="%.2f" cy="%.2f" r=".32" fill="%s"/>' % (x, y, INK))

# ---------------------------------------------------------------- Pandroseion (9) + olive
A('<polygon points="%s" fill="#E8E2C4" stroke="%s" stroke-width=".26" stroke-linejoin="round"/>' %
  (pts([(1930, 368), (1838, 394), (1846, 454), (1962, 439)]), SOFT))
ox, oy = T(1880, 425)
A('<g transform="translate(%.2f %.2f)"><circle r="1.25" fill="#7D8A4E" opacity=".9"/><circle cx="-.5" cy="-.35" r=".55" fill="#9AA766"/>'
  '<circle cx=".55" cy=".2" r=".5" fill="#6B7840"/></g>' % (ox, oy))

# ---------------------------------------------------------------- Erechtheion (8)
standing([(1917, 300), (2000, 292), (2004, 340), (2117, 329), (2125, 421), (2012, 430), (2014, 462),
          (1964, 466), (1962, 436), (1930, 368), (1925, 350)])
# inner walls
A('<polyline points="%s" fill="none" stroke="%s" stroke-width=".3"/>' % (pts([(1936, 352), (2098, 337), (2105, 420)]), INK))
A('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width=".3"/>' % (*T(2030, 343), *T(2037, 428), INK))
colrow((2110, 338), (2117, 412), 6, .4)          # east porch
colrow((1925, 306), (1993, 299), 4, .4)          # north porch front
colrow((1972, 458), (2006, 455), 4, .36)         # maidens' porch, 4 in front
colrow((1972, 446), (2006, 443), 2, .36)         # and 2 behind

# ---------------------------------------------------------------- circuit wall (drawn over the summit edge)
A('<polyline points="%s" fill="none" stroke="%s" stroke-width=".7" stroke-linejoin="round"/>' % (pts(circuit[:-2]), '#4A4038'))
A('<polyline points="%s" fill="none" stroke="%s" stroke-width=".7" stroke-linejoin="round"/>' % (pts(circuit[-3:]), '#4A4038'))
# drums in the north wall (14): little circles along the stretch north of the Erechtheion and Old Temple
for k in range(9):
    x = 1700 + k * 32
    X, Y = T(x, 228 - (x - 1543) * (10 / 607))
    A('<circle cx="%.2f" cy="%.2f" r=".55" fill="%s" stroke="%s" stroke-width=".18"/>' % (X, Y, SUMMIT, INK))

# ---------------------------------------------------------------- texts / reconstructed: altar (10), Hygieia (11)
ax, ay = T(2470, 575)
A('<rect x="%.2f" y="%.2f" width="5.2" height="3.2" fill="none" stroke="%s" stroke-width=".28" stroke-dasharray=".35 .4"/>' % (ax - 2.6, ay - 1.6, SOFT))
hx, hy = T(1378, 714)
A('<circle cx="%.2f" cy="%.2f" r=".9" fill="none" stroke="%s" stroke-width=".28" stroke-dasharray=".35 .4"/>' % (hx, hy, SOFT))

# ---------------------------------------------------------------- Panathenaic Way
route = [(860, 812), (960, 790), (1060, 752), (1120, 716), (1167, 694), (1340, 660), (1480, 672), (1640, 690),
         (1880, 708), (2160, 662), (2330, 618), (2440, 584)]
def smooth(p):
    d = 'M%.2f,%.2f' % T(*p[0])
    for i in range(1, len(p) - 1):
        mx, my = (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2
        d += ' Q%.2f,%.2f %.2f,%.2f' % (*T(*p[i]), *T(mx, my))
    d += ' L%.2f,%.2f' % T(*p[-1])
    return d
A('<path d="%s" fill="none" stroke="%s" stroke-width=".55" stroke-dasharray="1.4 .8" stroke-linecap="round" opacity=".95"/>' % (smooth(route), ACC))
ex, ey = T(*route[-1]); px_, py_ = T(*route[-2])
ang = math.degrees(math.atan2(ey - py_, ex - px_))
A('<path d="M0,0 L-2.2,-1.1 L-1.7,0 L-2.2,1.1 Z" fill="%s" transform="translate(%.2f %.2f) rotate(%.1f)"/>' % (ACC, ex, ey, ang))

# ---------------------------------------------------------------- number badges
def badge(n, x, y, lx=None, ly=None):
    X, Y = T(x, y)
    if lx is not None:
        LX, LY = T(lx, ly)
        A('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width=".25"/>' % (X, Y, LX, LY, ACC))
        A('<circle cx="%.2f" cy="%.2f" r=".45" fill="%s"/>' % (LX, LY, ACC))
    A('<circle cx="%.2f" cy="%.2f" r="2.05" fill="%s" stroke="#F5EFE2" stroke-width=".35"/>' % (X, Y, ACC))
    A('<text x="%.2f" y="%.2f" class="%s-nb">%d</text>' % (X, Y + .93, P, n))

BADGES = {
    1: (1252, 560, 1252, 640),
    2: (1035, 760, 1100, 815),
    3: (1563, 500, 1563, 556),
    4: (1395, 820),
    5: (1640, 972),
    6: (2165, 832),
    7: (1810, 545),
    8: (2065, 382),
    9: (1795, 380, 1858, 420),
    10: (2470, 520, 2470, 560),
    11: (1420, 755, 1384, 720),
    12: (2490, 960, 2420, 930),
    13: (1180, 920, 1242, 880),
    14: (1880, 175, 1860, 222),
}

# ---------------------------------------------------------------- labels in the plan
def text(x, y, s, cls, anchor=None):
    a = ' text-anchor="%s"' % anchor if anchor else ''
    A('<text x="%.2f" y="%.2f" class="%s"%s>%s</text>' % (x, y, ' '.join('%s-%s' % (P, c) for c in cls.split()), a, s))

for n, b in BADGES.items():
    badge(n, *b)

# route label, along the west approach
text(12.5, 140.0, 'Panathenaic', 'rt')
text(12.5, 143.1, 'Way', 'rt')
# big area label
X, Y = T(2900, 790)
text(X, Y, 'THE ROCK', 'big', 'middle')
text(X, Y + 3.6, 'about 300 m long,', 'c', 'middle')
text(X, Y + 6.8, '130 m wide', 'c', 'middle')
# theatre pointer (south-east, off the plan)
text(250, 207.4, 'Theater of Dionysus on the', 'c', 'middle')
text(250, 210.5, 'south slope below', 'c', 'middle')
A('<path d="M250,212.6 v3.2" stroke="%s" stroke-width=".3" fill="none"/><path d="M248.9,214.9 L250,216.6 L251.1,214.9 Z" fill="%s"/>' % (SOFT, SOFT))
text(250, 207.4 - 3.4, '→ Chapter 28', 'xr', 'middle')

# ---------------------------------------------------------------- legend block (south-west corner, left page)
LX, LY = 12.0, 189.0
text(LX, LY, 'The Acropolis about 400 BCE', 'ti')
y = LY + 4.6
def sw(kind, y):
    if kind == 'stand':
        A('<rect x="%.2f" y="%.2f" width="4.4" height="2.8" fill="%s" stroke="%s" stroke-width=".3"/>' % (LX, y - 2.3, STONE, INK))
    elif kind == 'found':
        A('<rect x="%.2f" y="%.2f" width="4.4" height="2.8" fill="%s" stroke="%s" stroke-width=".28" stroke-dasharray="1 .6"/>' % (LX, y - 2.3, FOUND, SOFT))
    elif kind == 'text':
        A('<rect x="%.2f" y="%.2f" width="4.4" height="2.8" fill="none" stroke="%s" stroke-width=".28" stroke-dasharray=".35 .4"/>' % (LX, y - 2.3, SOFT))
    elif kind == 'route':
        A('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width=".55" stroke-dasharray="1.4 .8"/>' % (LX, y - .9, LX + 4.4, y - .9, ACC))
for kind, s in [('stand', 'Standing today, ruined or rebuilt'), ('found', 'Foundations only'),
                ('text', 'Known from texts; position reconstructed'), ('route', 'Panathenaic Way: ramp up the west slope;')]:
    sw(kind, y)
    text(LX + 6, y, s, 'c')
    y += 3.6
text(LX + 6, y - .6, 'line across the top reconstructed', 'c')
y += 3.0

# scale bar (from Luckenbach's 0-100 m bar) and north arrow
sbx, sby = 12.0, y + 2.6
m = PXM * S   # mm per metre
A('<rect x="%.2f" y="%.2f" width="%.2f" height=".9" fill="%s"/>' % (sbx, sby, 25 * m, INK))
A('<rect x="%.2f" y="%.2f" width="%.2f" height=".9" fill="#F5EFE2" stroke="%s" stroke-width=".2"/>' % (sbx + 25 * m, sby, 25 * m, INK))
for v, lab in [(0, '0'), (25, '25'), (50, '50 m')]:
    text(sbx + v * m, sby + 3.9, lab, 'sb', 'middle' if v < 50 else 'middle')
nx, ny = 62.0, sby + 1.6
A('<path d="M%.2f,%.2f l1.6,4.6 l-1.6,-1.2 l-1.6,1.2 Z" fill="%s"/>' % (nx, ny - 2.2, INK))
text(nx, ny - 3.0, 'N', 'nn', 'middle')

text(100, 212.6, 'Redrawn from H. Luckenbach’s plan (1905). Parthenon, Nike temple, Old Temple and', 'n')
text(100, 215.6, 'Chalkotheke drawn to their measured sizes; Parthenon interior simplified.', 'n')
for (x, y, s_) in [(2116, 1012, 'Parthenon'), (2020, 272, 'Erechtheion'), (1230, 470, 'Propylaia')]:
    X, Y = T(x, y)
    text(X, Y, s_, 't', 'middle')

KEY = [
 (1, 'Propylaia, 437–432 BCE', 'Gateway by Mnesikles; never finished'),
 (2, 'Temple of Athena Nike, c. 427–424 BCE', 'On the Mycenaean bastion; parapet c. 410'),
 (3, 'Bronze Athena by Phidias', 'Older than the Parthenon’s statue; base only'),
 (4, 'Sanctuary of Artemis Brauronia', '400s BCE; outline only'),
 (5, 'Chalkotheke, c. 450 BCE', 'The bronze store'),
 (6, 'Parthenon, 447–432 BCE', 'Athena’s great temple; Iktinos and Kallikrates'),
 (7, 'Old Temple of Athena, c. 529–520 BCE', 'Burned 480; whether any part still stood is disputed'),
 (8, 'Erechtheion, c. 421–406 BCE', 'Housed Athena’s ancient wooden statue'),
 (9, 'Pandroseion', 'Enclosure with Athena’s sacred olive'),
 (10, 'Great altar of Athena', 'Position reconstructed'),
 (11, 'Athena Hygieia (Health), 430s BCE', 'Pericles’ bronze statue, by the gateway'),
 (12, 'Older Parthenon, c. 488–480 BCE', 'Never finished; foundations under the Parthenon'),
 (13, 'Mycenaean wall', 'Bronze Age fragments'),
 (14, 'North wall, after 479 BCE', 'Burnt column drums built in'),
]
KX = [12.0, 76.0, 140.0]; KY0 = 229.0; KH = 7.0
A('<line x1="12" y1="223.9" x2="202" y2="223.9" stroke="#1D5C85" stroke-width=".5"/>')
for idx, (n, name, desc) in enumerate(KEY):
    col = 0 if idx < 5 else (1 if idx < 10 else 2)
    row = idx if idx < 5 else (idx - 5 if idx < 10 else idx - 10)
    x, y = KX[col], KY0 + row * KH
    A('<circle cx="%.2f" cy="%.2f" r="1.85" fill="#1D5C85"/>' % (x + 1.85, y - .9))
    A('<text x="%.2f" y="%.2f" class="%s-nb %s-nbk">%d</text>' % (x + 1.85, y, P, P, n))
    text(x + 5.0, y, name, 'kn')
    text(x + 5.0, y + 3.1, desc, 'c')
svg_body = '\n'.join(out)

STYLE = f"""
.{P} .{P}-fig {{ margin: 0; position: relative; z-index: 0; }}
.{P} .{P}-plan {{ display: block; width: 432mm; height: 280mm; }}
.{P} .{P}-plan text {{ font-family: var(--f-sans); fill: #1E1A17; paint-order: stroke; stroke: #F5EFE2; stroke-width: .6px; stroke-linejoin: round; }}
.{P} .{P}-plan .{P}-nb {{ font-size: 2.65px; font-weight: 700; fill: #fff; stroke: none; text-anchor: middle; }}
.{P} .{P}-plan .{P}-c {{ font-size: 2.55px; fill: #3A322C; }}
.{P} .{P}-plan .{P}-n {{ font-size: 2.5px; fill: #5A5048; font-style: italic; stroke: none; }}
.{P} .{P}-plan .{P}-rt {{ font-size: 2.65px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; fill: #1D5C85; }}
.{P} .{P}-plan .{P}-xr {{ font-size: 2.55px; font-weight: 700; fill: #1D5C85; }}
.{P} .{P}-plan .{P}-ti {{ font-size: 3.2px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; fill: #1D5C85; stroke: none; }}
.{P} .{P}-plan .{P}-sb {{ font-size: 2.5px; fill: #3A322C; stroke: none; }}
.{P} .{P}-plan .{P}-nn {{ font-size: 2.8px; font-weight: 700; stroke: none; }}
.{P} .{P}-plan .{P}-kn {{ font-size: 2.6px; font-weight: 700; fill: #1E1A17; stroke: none; }}
.{P} .{P}-plan .{P}-nbk {{ font-size: 2.5px; }}
.{P} .{P}-plan .{P}-t {{ font-size: 2.6px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; fill: #3A322C; }}
.{P} .{P}-plan .{P}-big {{ font-size: 3.4px; font-weight: 700; letter-spacing: .4em; fill: #8A7A5E; stroke: none; }}
"""

if __name__ == '__main__':
    tpl = open(sys.argv[1]).read()
    html = tpl.replace('/*{{PLANSTYLE}}*/', STYLE.strip()).replace('<!--{{PLANSVG}}-->', svg_body)
    open(sys.argv[2], 'w').write(html)
    print('ok', len(svg_body))

#!/usr/bin/env python3
"""Generate spreads/p5-c29-s2-out-in-the-city.html (Chapter 29, spread 2).
Plan of the Agora about 400 BCE redrawn from the dossier's 'Safe for the plan' table
(positions in metres, x east, y north, origin = Agora XIV Plate 5 scale zero)."""
import math, io
from fontTools.ttLib import TTFont

ROOT = '/home/user/tune-whistler/greek-book'
FD = ROOT + '/node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-%s-normal.woff2'
_fonts = {}
def font(w):
    if w not in _fonts:
        f = TTFont(FD % w)
        _fonts[w] = (f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm)
    return _fonts[w]
def tw(s, size, w=400, ls=0.0):
    cmap, hmtx, upm = font(w)
    tot = 0
    for ch in s:
        g = cmap.get(ord(ch)) or cmap.get(ord('n'))
        tot += hmtx[g][0]
    return tot / upm * size + ls * size * len(s)
def wrap(s, size, width, w=400, first_indent=0.0):
    words = s.split(' ')
    lines, cur, lim = [], '', width - first_indent
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if tw(t, size, w) <= lim or not cur:
            cur = t
        else:
            lines.append(cur); cur = wd; lim = width
    if cur: lines.append(cur)
    return lines

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

# ------------------------------------------------------------------ plan geometry
SC = 0.65
def P(x, y):
    return (2 + (x + 100) * SC, 52 + (290 - y) * SC)
def pts(seq):
    return ' '.join('%.2f,%.2f' % P(x, y) for x, y in seq)
def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

S = io.StringIO()
w = S.write
PX = 'p5c29s2'

w(f'<svg class="{PX}-plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 250" width="190mm" height="250mm" role="img" aria-labelledby="{PX}-pt {PX}-pd">\n')
w(f'<title id="{PX}-pt">The Agora of Athens about 400 BCE: a plan</title>\n')
w(f'<desc id="{PX}-pd">A plan of the Agora, north at the top. The Panathenaic Way crosses the open square diagonally from the north-west corner to the south-east. Along the west side, below the hill with the Hephaisteion, stand the Royal Stoa, the Stoa of Zeus, the Old and New Council Houses and the round Tholos; a boundary stone marks the south-west entrance, with houses and workshops beyond. The Painted Stoa lies at the north-west corner, north of the road, near the Altar of the Twelve Gods. In the south-west corner is a walled enclosure whose name is disputed; along the south side are South Stoa I, the south-east fountain house and the Mint. Plane trees stand in the square. Thirteen numbered buildings are explained in a key.</desc>\n')
w('<defs>\n')
w(f'<pattern id="{PX}-hatch" patternUnits="userSpaceOnUse" width="1.4" height="1.4" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.4" stroke="#9E8B6E" stroke-width=".28"/></pattern>\n')
w(f'<pattern id="{PX}-hatchT" patternUnits="userSpaceOnUse" width="1.2" height="1.2" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="1.2" stroke="#B9502B" stroke-width=".25" opacity=".7"/></pattern>\n')
w(f'<g id="{PX}-tree"><ellipse cx=".55" cy=".35" rx="1.55" ry=".6" fill="#7D6B4C" opacity=".2"/><circle cx="-.55" cy="-.2" r="1.05" fill="#6F7B4F"/><circle cx=".6" cy="-.35" r="1.05" fill="#86916A"/><circle cx="0" cy="-1.05" r="1.0" fill="#8E9A70"/><circle cx="-.2" cy="-1.3" r=".45" fill="#A7B088"/></g>\n')
w('</defs>\n')

# frame and ground
FT = 42.33
w(f'<rect x="0" y="{FT}" width="190" height="{250-FT:.2f}" fill="#E9DFC8"/>\n')
# Kolonos Agoraios hill: soft contours in the west
hill = [
    [(-104, 305), (-30, 305), (-28, 262), (-36, 214), (-40, 176), (-46, 140), (-70, 118), (-104, 112)],
    [(-104, 296), (-44, 300), (-42, 252), (-48, 208), (-52, 178), (-66, 150), (-104, 138)],
    [(-104, 262), (-70, 268), (-58, 236), (-60, 206), (-74, 178), (-104, 170)],
]
fills = ['#E2D5B8', '#DBCDAD', '#D4C5A3']
for poly, f in zip(hill, fills):
    # smooth closed path via quadratic midpoints
    pp = [P(*p) for p in poly]
    d = 'M%.2f,%.2f ' % ((pp[0][0] + pp[-1][0]) / 2, (pp[0][1] + pp[-1][1]) / 2)
    for i in range(len(pp)):
        a = pp[i]; b = pp[(i + 1) % len(pp)]
        d += 'Q%.2f,%.2f %.2f,%.2f ' % (a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    w(f'<path d="{d}Z" fill="{f}" stroke="#C3B28E" stroke-width=".18"/>\n')
# the open square
sq = [(-6, 274), (150, 274), (166, 210), (164, 44), (128, 32), (119, 25), (38, 49), (27, 66), (-6, 66)]
w(f'<polygon points="{pts(sq)}" fill="#F3ECDD" opacity=".9"/>\n')

# Panathenaic Way
way = [(-34, 306), (-12, 290), (12, 270), (20, 240), (175, 30), (192, 8)]
wp = ' '.join('%.2f,%.2f' % P(*p) for p in way)
w(f'<polyline points="{wp}" fill="none" stroke="#D9C7A2" stroke-width="6.2" stroke-linejoin="round" stroke-linecap="butt"/>\n')
w(f'<polyline points="{wp}" fill="none" stroke="#E6D8BA" stroke-width="5.2" stroke-linejoin="round"/>\n')
w(f'<polyline points="{wp}" fill="none" stroke="#B9A47C" stroke-width=".22" stroke-dasharray="1.2 .8" stroke-linejoin="round" transform="translate(0,0)"/>\n')

# Great Drain (west side)
dr = [(3, 244), (3, 160), (1, 120), (2, 72)]
w(f'<polyline points="{pts(dr)}" fill="none" stroke="#5F8CA6" stroke-width=".45" stroke-dasharray="1.6 .7"/>\n')

# shops and houses: positions imagined (hatched)
def hatchblock(x0, y0, x1, y1):
    w(f'<polygon points="{pts(rect(x0,y0,x1,y1))}" fill="url(#{PX}-hatch)" stroke="#9E8B6E" stroke-width=".18" stroke-dasharray=".6 .4"/>\n')
for (x0, y0, x1, y1) in [(170, 60, 184, 78), (168, 82, 184, 100), (170, 104, 185, 124), (168, 128, 184, 146), (170, 150, 185, 168),
                         (-34, 86, -21, 98), (-18, 84, -10, 97), (-36, 72, -24, 83), (-20, 70, -9, 81)]:
    hatchblock(x0, y0, x1, y1)

# plane trees (positions imagined)
trees = [(54, 206), (78, 214), (66, 150), (92, 196), (118, 168), (48, 120), (96, 120), (138, 128), (130, 196), (74, 96), (112, 86), (150, 160), (36, 168), (148, 92)]
for (x, y) in trees:
    X, Y = P(x, y)
    w(f'<use href="#{PX}-tree" transform="translate({X:.2f} {Y:.2f}) scale(1.35)"/>\n')

# buildings
BF = '#C2704A'; BS = '#7E3A1F'
def solid(poly, extra=''):
    w(f'<polygon points="{pts(poly)}" fill="{BF}" stroke="{BS}" stroke-width=".25" stroke-linejoin="round"{extra}/>\n')
def dashed(poly):
    w(f'<polygon points="{pts(poly)}" fill="#F0DCCB" fill-opacity=".85" stroke="#B9502B" stroke-width=".3" stroke-dasharray="1 .6" stroke-linejoin="round"/>\n')
def coldots(a, b, n, inset_dir, inset=1.4):
    (x0, y0), (x1, y1) = a, b
    for i in range(n):
        t = (i + .5) / n
        x = x0 + (x1 - x0) * t + inset_dir[0] * inset
        y = y0 + (y1 - y0) * t + inset_dir[1] * inset
        X, Y = P(x, y)
        w(f'<circle cx="{X:.2f}" cy="{Y:.2f}" r=".32" fill="#F6E9DC"/>\n')

# 1 Royal Stoa: core 7.57 E-W x 17.72 N-S, centre (0,258); 8 columns on the east front; wings about 400 dashed
dashed(rect(3.8, 249.1, 8.2, 253.4)); dashed(rect(3.8, 262.6, 8.2, 266.9))
solid(rect(-3.8, 249.1, 3.8, 266.9)); coldots((3.8, 249.1), (3.8, 266.9), 8, (-1, 0), 1.2)
# 2 Painted Stoa: depth 11.51 m; west end excavated, length restored (about 46 m)
dashed(rect(16, 276, 62, 287.5))
solid(rect(16, 276, 30, 287.5)); coldots((16, 276), (62, 276), 15, (0, 1), 1.2)
# 3 Altar of the Twelve Gods (40, 232): small marker
solid(rect(37, 229, 43, 235)); w(f'<polygon points="{pts(rect(38.6,230.6,41.4,233.4))}" fill="#F3ECDD"/>\n')
# 4 Stoa of Zeus x -23..0, y 200..243
solid(rect(-23, 200, 0, 243)); coldots((0, 200), (0, 243), 14, (-1, 0), 1.3)
# 5 Hephaisteion x -95..-62, y 186..202 (peristyle outline + cella)
w(f'<polygon points="{pts(rect(-95,186,-62,202))}" fill="#D9A27F" stroke="{BS}" stroke-width=".25"/>\n')
solid(rect(-89, 189.5, -68, 198.5))
# 6 Old Council House x -35..-11, y 137..161
solid(rect(-35, 137, -11, 161))
# 7 New Council House x -52..-36, y 145..165
solid(rect(-52, 145, -36, 165))
# 8 Tholos centre (-34,115), outer diameter about 18 m
X, Y = P(-34, 115)
w(f'<circle cx="{X:.2f}" cy="{Y:.2f}" r="{9*SC:.2f}" fill="{BF}" stroke="{BS}" stroke-width=".25"/>\n')
w(f'<circle cx="{X:.2f}" cy="{Y:.2f}" r="{6.6*SC:.2f}" fill="#E8C3A8" stroke="{BS}" stroke-width=".15"/>\n')
# 9 Boundary stone (-8,103)
X, Y = P(-8, 103)
w(f'<rect x="{X-.75:.2f}" y="{Y-.75:.2f}" width="1.5" height="1.5" fill="#3A322C" transform="rotate(45 {X:.2f} {Y:.2f})"/>\n')
# 10 SW enclosure x -4..27, y 33..64 (walled; draw wall ring)
w(f'<polygon points="{pts(rect(-4,33,27,64))}" fill="#EBD3C0" stroke="{BS}" stroke-width=".25"/>\n')
w(f'<polygon points="{pts(rect(-2.6,34.4,25.6,62.6))}" fill="#F3E6DA" stroke="{BF}" stroke-width=".9"/>\n')
# 11 South Stoa I: front from (38,47) to (119,23), about 15 m deep
dx, dy = 119 - 38, 23 - 47; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = uy, -ux  # south-pointing normal
ss = [(38, 47), (119, 23), (119 + nx * 15, 23 + ny * 15), (38 + nx * 15, 47 + ny * 15)]
solid(ss)
# room partitions (15 rooms)
for i in range(1, 15):
    t = i / 15
    ax, ay = 38 + dx * t + nx * 4.2, 47 + dy * t + ny * 4.2
    bx, by = 38 + dx * t + nx * 15, 47 + dy * t + ny * 15
    (AX, AY), (BX, BY) = P(ax, ay), P(bx, by)
    w(f'<line x1="{AX:.2f}" y1="{AY:.2f}" x2="{BX:.2f}" y2="{BY:.2f}" stroke="#F1D9C7" stroke-width=".18"/>\n')
(AX, AY), (BX, BY) = P(38 + nx * 4.2, 47 + ny * 4.2), P(119 + nx * 4.2, 23 + ny * 4.2)
w(f'<line x1="{AX:.2f}" y1="{AY:.2f}" x2="{BX:.2f}" y2="{BY:.2f}" stroke="#F1D9C7" stroke-width=".18"/>\n')
coldots((38, 47), (119, 23), 22, (nx, ny), 1.3)
# 12 SE Fountain House centre (129,19), 18.20 x 6.80
w(f'<polygon points="{pts(rect(129-9.1,19-3.4,129+9.1,19+3.4))}" fill="#8DB1C4" stroke="#2F5F78" stroke-width=".25"/>\n')
# 13 Mint x 138..162, y 6..34 (built about 400?)
solid(rect(138, 6, 162, 34))
w(f'<polygon points="{pts(rect(141,9,159,31))}" fill="#E3B496" stroke="{BS}" stroke-width=".15"/>\n')

# ---- labels on the plan
def label(x, y, s, cls, anchor='start', rot=None):
    X, Y = (x, y)
    tr = f' transform="rotate({rot:.2f} {X:.2f} {Y:.2f})"' if rot is not None else ''
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    w(f'<text class="{PX}-{cls}" x="{X:.2f}" y="{Y:.2f}"{a}{tr}>{esc(s)}</text>\n')

# road label along the diagonal
(ax, ay), (bx, by) = P(20, 240), P(175, 30)
ang = math.degrees(math.atan2(by - ay, bx - ax))
mx, my = P(117, 108)
label(mx, my + 0.9, 'PANATHENAIC WAY · unpaved', 'road', 'middle', ang)
# drain label
X, Y = P(3, 200)
label(X + 1.9, Y, 'GREAT DRAIN', 'drain', 'middle', 90)
# hill label
X, Y = P(-78, 172)
label(X, Y, 'KOLONOS AGORAIOS', 'hill', 'middle')
label(X, Y + 3.0, 'hill', 'hills', 'middle')
# houses labels
label(53.5, 176.9, 'Houses and workshops', 'sm', 'middle')
X, Y = P(165, 112)
label(X, Y, 'SHOPS AND HOUSES', 'shop', 'middle', 90)
# square label
X, Y = P(72, 70)
label(X, Y, 'THE SQUARE', 'sqr', 'middle')

# numbered badges (number, badge position in plan metres, optional leader target)
badges = [
    (1, (-12, 258), (-3.8, 258)),
    (2, (39, 281.7), None),
    (3, (49, 238), (43, 234)),
    (4, (-11.5, 221.5), None),
    (5, (-78.5, 194), None),
    (6, (-23, 149), None),
    (7, (-44, 155), None),
    (8, (-34, 115), None),
    (9, (-8, 110.5), (-8, 104.4)),
    (10, (11.5, 48.5), None),
    (11, (76, 27.5), None),
    (12, (129, 31), (129, 22.4)),
    (13, (150, 20), None),
]
for n, (bx_, by_), tgt in badges:
    X, Y = P(bx_, by_)
    if tgt:
        TX, TY = P(*tgt)
        w(f'<line x1="{X:.2f}" y1="{Y:.2f}" x2="{TX:.2f}" y2="{TY:.2f}" stroke="#1E1A17" stroke-width=".2"/>\n')
    w(f'<circle cx="{X:.2f}" cy="{Y:.2f}" r="2.05" fill="#1D5C85" stroke="#F5EFE2" stroke-width=".35"/>\n')
    w(f'<text class="{PX}-nn" x="{X:.2f}" y="{Y+0.95:.2f}">{n}</text>\n')

# ---------------- key panel (NE)
KX, KY, KW = 117.5, 45.0, 72.5
key = [
    ('Royal Stoa', '500s BCE: a small colonnaded hall, repaired after the Persians sacked Athens in 480. Wings added about 400 (dashed).'),
    ('Painted Stoa', 'about 470–460 BCE, built by Peisianax, Cimon’s brother-in-law. Its west end was found in 1981; its full length is unknown.'),
    ('Altar of the Twelve Gods', 'about 522 BCE.'),
    ('Stoa of Zeus', 'designed about 430 BCE, finished after 421.'),
    ('Hephaisteion', 'temple on the hill, mid-400s BCE (scholars disagree).'),
    ('Old Council House', 'early 400s BCE.'),
    ('New Council House', 'late 400s BCE, barely big enough for the 500 councillors.'),
    ('Tholos', '470–460 BCE: the councillors on duty worked and dined in this round building. → Chapter 26'),
    ('Boundary stone', 'about 500 BCE. → Chapter 13'),
    ('Heliaia? or Aiakeion?', 'walled enclosure of the early 400s BCE, about 26.5 × 31 m inside. What it was is disputed.'),
    ('South Stoa I', 'late 400s BCE: 15 rooms about 4.9 m square where officials dined on couches, usually seven to a room.'),
    ('Southeast Fountain House', 'late 500s BCE.'),
    ('Mint', 'built about 400 BCE? In the 300s it struck bronze coins; no trace of silver-working has been found.'),
]
FS, LH = 2.6, 3.28
inner_x = KX + 7.2
inner_w = KW - 7.2 - 2.2
y = KY + 9.4
lines_out = []
for i, (nm, tx) in enumerate(key, 1):
    head = nm + ' '
    hw = tw(head, FS, 700)
    ls = wrap(tx, FS, inner_w, 400, first_indent=hw)
    lines_out.append((i, nm, ls, y))
    y += LH * len(ls) + 0.95
KH = y - KY + 0.6
w(f'<rect x="{KX}" y="{KY}" width="{KW}" height="{KH:.2f}" fill="#F7F2E7" stroke="#1D5C85" stroke-width=".3"/>\n')
w(f'<rect x="{KX}" y="{KY}" width="{KW}" height="1.1" fill="#1D5C85"/>\n')
w(f'<text class="{PX}-kt" x="{KX+3:.2f}" y="{KY+5.2:.2f}">KEY · WHAT STOOD WHERE, ABOUT 400 BCE</text>\n')
for (i, nm, ls, yy) in lines_out:
    cx = KX + 4.1
    w(f'<circle cx="{cx:.2f}" cy="{yy-0.85:.2f}" r="1.6" fill="#1D5C85"/>\n')
    w(f'<text class="{PX}-kn" x="{cx:.2f}" y="{yy-0.08:.2f}">{i}</text>\n')
    for j, ln in enumerate(ls):
        ln_e = esc(ln)
        ln_e = ln_e.replace('→ Chapter', '<tspan class="{0}-kx">→ Chapter'.format(PX))
        if '→ Chapter' in ln:
            ln_e += '</tspan>'
        if j == 0:
            w(f'<text class="{PX}-ke" x="{inner_x:.2f}" y="{yy:.2f}"><tspan class="{PX}-kb">{esc(nm)}</tspan> {ln_e}</text>\n')
        else:
            w(f'<text class="{PX}-ke" x="{inner_x:.2f}" y="{yy + j*LH:.2f}">{ln_e}</text>\n')
KEY_BOTTOM = KY + KH

# ---------------- title, legend, scale (SW)
TX0, TY0 = 3.0, 186.0
w(f'<text class="{PX}-ti" x="{TX0}" y="{TY0}">THE AGORA</text>\n')
w(f'<text class="{PX}-ti2" x="{TX0}" y="{TY0+4.6:.2f}">about 400 BCE</text>\n')
note = 'Redrawn from the excavators’ plan of the late 400s (Agora XIV, Plate 5, 1972) and the Painted Stoa dig (Shear, 1984). Positions within about 5 m. Nothing built after 400 BCE is shown.'
yy = TY0 + 9.2
for ln in wrap(note, 2.5, 39.5):
    w(f'<text class="{PX}-nt" x="{TX0}" y="{yy:.2f}">{esc(ln)}</text>\n'); yy += 3.15
yy += 1.6
# legend rows
def lg(sw, txt):
    global yy
    sx = TX0
    if sw == 'solid':
        w(f'<rect x="{sx}" y="{yy-2.1:.2f}" width="4.4" height="2.6" fill="{BF}" stroke="{BS}" stroke-width=".25"/>\n')
    elif sw == 'dash':
        w(f'<rect x="{sx}" y="{yy-2.1:.2f}" width="4.4" height="2.6" fill="#F0DCCB" stroke="#B9502B" stroke-width=".3" stroke-dasharray="1 .6"/>\n')
    elif sw == 'tree':
        w(f'<use href="#{PX}-tree" x="{sx+2.2:.2f}" y="{yy:.2f}"/>\n')
    elif sw == 'hatch':
        w(f'<rect x="{sx}" y="{yy-2.1:.2f}" width="4.4" height="2.6" fill="url(#{PX}-hatch)" stroke="#9E8B6E" stroke-width=".18" stroke-dasharray=".6 .4"/>\n')
    elif sw == 'drain':
        w(f'<line x1="{sx}" y1="{yy-.8:.2f}" x2="{sx+4.4}" y2="{yy-.8:.2f}" stroke="#5F8CA6" stroke-width=".45" stroke-dasharray="1.6 .7"/>\n')
    w(f'<text class="{PX}-lg" x="{sx+6.2:.2f}" y="{yy:.2f}">{esc(txt)}</text>\n')
    yy += 3.75
lg('solid', 'Excavated')
lg('dash', 'Outline restored or new about 400')
lg('tree', 'Plane trees, planted by Cimon:')
w(f'<text class="{PX}-lg" x="{TX0+6.2:.2f}" y="{yy-0.75:.2f}">positions imagined</text>\n'); yy += 3.0
lg('hatch', 'Shops and houses: positions imagined')
# scale bar 0..50 m
sy = 244.6
x0 = TX0; x50 = TX0 + 50 * SC
w(f'<rect x="{x0}" y="{sy-1.1:.2f}" width="{25*SC:.2f}" height="1.1" fill="#1E1A17"/>\n')
w(f'<rect x="{x0+25*SC:.2f}" y="{sy-1.1:.2f}" width="{25*SC:.2f}" height="1.1" fill="#F7F2E7" stroke="#1E1A17" stroke-width=".2"/>\n')
w(f'<text class="{PX}-sb" x="{x0}" y="{sy+2.9:.2f}" text-anchor="start">0</text>\n')
w(f'<text class="{PX}-sb" x="{x0+25*SC:.2f}" y="{sy+2.9:.2f}" text-anchor="middle">25</text>\n')
w(f'<text class="{PX}-sb" x="{x50:.2f}" y="{sy+2.9:.2f}" text-anchor="middle">50 m</text>\n')
# north arrow
nx_, ny_ = 44.0, 245.0
w(f'<polygon points="{nx_:.2f},{ny_-5:.2f} {nx_+1.7:.2f},{ny_+1.2:.2f} {nx_:.2f},{ny_:.2f} {nx_-1.7:.2f},{ny_+1.2:.2f}" fill="#1E1A17"/>\n')
w(f'<text class="{PX}-na" x="{nx_:.2f}" y="{ny_-6.2:.2f}" text-anchor="middle">N</text>\n')
w('</svg>\n')
PLAN = S.getvalue()

# ------------------------------------------------------------------ price chart
C = io.StringIO(); c = C.write
CW, CH = 125.33, 80.67
c(f'<svg class="{PX}-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {CW} {CH}" width="{CW}mm" height="{CH}mm" role="img" aria-labelledby="{PX}-ct {PX}-cd">\n')
c(f'<title id="{PX}-ct">What a day’s pay bought in Athens, 422–408 BCE</title>\n')
c(f'<desc id="{PX}-cd">A chart in which each square is one drachma, a skilled builder’s pay for one day on the Erechtheion in 408/7 BCE. A juror’s daily pay was half a square, the theater grant a third, a medimnos of wheat in 414 six to six and a half squares, one man’s wheat for a year at most about 45 squares, and a small house sold by the state in 414 105 squares.</desc>\n')
c(f'<rect x="0" y="0" width="{CW}" height="1.1" fill="#1D5C85"/>\n')
c(f'<text class="{PX}-cti" x="0" y="6.6">PAY AND PRICES, COUNTED IN DAYS</text>\n')
c(f'<rect x="{CW-62.5:.2f}" y="3.5" width="2.5" height="2.5" fill="#1D5C85"/>\n')
c(f'<text class="{PX}-csub" x="{CW-58.9:.2f}" y="5.75">= 1 drachma = a skilled builder’s pay for one</text>\n')
c(f'<text class="{PX}-csub" x="{CW-58.9:.2f}" y="8.95">day on the Erechtheion, 408/7 BCE</text>\n')
LBLW = 45.0
GX = LBLW + 3.0
PITCH = 2.9; SQ = 2.38; PER = 27
rows = [
    ('A builder’s day', '1 drachma · 408/7 BCE', 1.0, 'full'),
    ('A juror’s pay for a day', '3 obols · by 422 BCE', 0.5, 'full'),
    ('Theater grant', '2 obols · late 400s BCE', 1/3, 'full'),
    ('Wheat, one medimnos (about 52 liters)', '6–6½ drachmas · 414 BCE', 6.5, 'range6'),
    ('One man’s wheat for a year', 'at most about 45 drachmas · 414 prices', 45, 'est'),
    ('A small house sold by the state', '105 drachmas · 414 BCE', 105, 'full'),
]
y = 14.6
for (nm, sub, val, kind) in rows:
    nrows = max(1, math.ceil(val / PER - 1e-9))
    blockh = max(nrows * PITCH, 6.2)
    c(f'<line x1="0" y1="{y-3.1:.2f}" x2="{CW}" y2="{y-3.1:.2f}" stroke="#CFC4B0" stroke-width=".18"/>\n')
    nl = wrap(nm, 2.75, LBLW, 700)
    ty = y - 0.55
    for ln in nl:
        c(f'<text class="{PX}-cn" x="0" y="{ty:.2f}">{esc(ln)}</text>\n'); ty += 3.1
    for ln in wrap(sub, 2.55, LBLW):
        c(f'<text class="{PX}-cs" x="0" y="{ty:.2f}">{esc(ln)}</text>\n'); ty += 3.0
    labh = ty - y + 0.4
    # squares
    full = int(math.floor(val + 1e-9)); frac = val - full
    for k in range(full):
        r_, cc = divmod(k, PER)
        sx = GX + cc * PITCH; sy_ = y - 2.4 + r_ * PITCH
        if kind == 'est':
            c(f'<rect x="{sx:.2f}" y="{sy_:.2f}" width="{SQ}" height="{SQ}" fill="#8FB0C7"/>\n')
        else:
            c(f'<rect x="{sx:.2f}" y="{sy_:.2f}" width="{SQ}" height="{SQ}" fill="#1D5C85"/>\n')
    if kind == 'range6':
        k = 6; sx = GX + k * PITCH; sy_ = y - 2.4
        c(f'<rect x="{sx:.2f}" y="{sy_:.2f}" width="{SQ/2:.2f}" height="{SQ}" fill="#8FB0C7"/>\n')
        c(f'<rect x="{sx:.2f}" y="{sy_:.2f}" width="{SQ}" height="{SQ}" fill="none" stroke="#1D5C85" stroke-width=".18" stroke-dasharray=".5 .35"/>\n')
    elif frac > 0.01:
        k = full; r_, cc = divmod(k, PER)
        sx = GX + cc * PITCH; sy_ = y - 2.4 + r_ * PITCH
        c(f'<rect x="{sx:.2f}" y="{sy_:.2f}" width="{SQ}" height="{SQ}" fill="none" stroke="#1D5C85" stroke-width=".2"/>\n')
        c(f'<rect x="{sx:.2f}" y="{sy_:.2f}" width="{SQ*frac:.2f}" height="{SQ}" fill="#1D5C85"/>\n')
    # value at end of squares for multi-row items
    if val >= 10:
        lastk = full - 1; r_, cc = divmod(lastk, PER)
        vx = GX + cc * PITCH + SQ + 1.4; vy = y - 2.4 + r_ * PITCH + 2.15
        c(f'<text class="{PX}-cv" x="{vx:.2f}" y="{vy:.2f}">{int(val)}</text>\n')
    y += max(blockh, labh) + 3.1
CHART_END = y
c(f'<text class="{PX}-cf" x="0" y="{CH-0.6:.2f}">Sources: Erechtheion accounts (IG I³ 476); Pritchett (1956); Boegehold (1995); Aristotle, Athenian Constitution 28.3.</text>\n')
c('</svg>\n')
CHART = C.getvalue()

# ------------------------------------------------------------------ the spread
CSS = f'''
  <style>
    /* scoped to this spread (p5-c29-s2): Agora plan, price chart, feature blocks */
    .{PX} .xref {{ font: 700 7.2pt/1 var(--f-sans); color: var(--accent); white-space: nowrap; font-style: normal; }}
    .{PX} .xref::before {{ content: "\\2192\\2009"; }}
    .{PX} .{PX}-fig {{ margin: 0; position: relative; z-index: 0; }}
    .{PX} .{PX}-fig svg {{ display: block; }}
    .{PX} .{PX}-plan text {{ font-family: var(--f-sans); fill: #1E1A17; }}
    .{PX} .{PX}-plan .{PX}-road {{ font-size: 2.6px; font-weight: 700; letter-spacing: .16em; fill: #6E5A3A; }}
    .{PX} .{PX}-plan .{PX}-drain {{ font-size: 2.5px; font-weight: 700; letter-spacing: .14em; fill: #3F6E80; }}
    .{PX} .{PX}-plan .{PX}-hill {{ font-size: 2.7px; font-style: italic; font-weight: 600; letter-spacing: .14em; fill: #6E5F48; }}
    .{PX} .{PX}-plan .{PX}-hills {{ font-size: 2.5px; font-style: italic; fill: #6E5F48; }}
    .{PX} .{PX}-plan .{PX}-sm {{ font-size: 2.5px; font-style: italic; fill: #5A5048; }}
    .{PX} .{PX}-plan .{PX}-shop {{ font-size: 2.5px; font-weight: 700; letter-spacing: .14em; fill: #7A6A50; }}
    .{PX} .{PX}-plan .{PX}-sqr {{ font-size: 3.4px; font-weight: 700; letter-spacing: .4em; fill: #A08E70; }}
    .{PX} .{PX}-plan .{PX}-nn {{ font-size: 2.75px; font-weight: 700; fill: #FFFFFF; text-anchor: middle; }}
    .{PX} .{PX}-plan .{PX}-kt {{ font-size: 2.6px; font-weight: 700; letter-spacing: .12em; fill: #1D5C85; }}
    .{PX} .{PX}-plan .{PX}-kn {{ font-size: 2.5px; font-weight: 700; fill: #FFFFFF; text-anchor: middle; }}
    .{PX} .{PX}-plan .{PX}-ke {{ font-size: 2.6px; fill: #2B2420; }}
    .{PX} .{PX}-plan .{PX}-kb {{ font-weight: 700; fill: #1E1A17; }}
    .{PX} .{PX}-plan .{PX}-kx {{ font-weight: 700; fill: #1D5C85; }}
    .{PX} .{PX}-plan .{PX}-ti {{ font-size: 4.2px; font-weight: 700; letter-spacing: .14em; fill: #1D5C85; }}
    .{PX} .{PX}-plan .{PX}-ti2 {{ font-family: var(--f-display); font-size: 4.6px; font-style: italic; font-weight: 600; fill: #1E1A17; }}
    .{PX} .{PX}-plan .{PX}-nt {{ font-size: 2.5px; fill: #4A4038; }}
    .{PX} .{PX}-plan .{PX}-lg {{ font-size: 2.55px; fill: #2B2420; }}
    .{PX} .{PX}-plan .{PX}-sb {{ font-size: 2.5px; fill: #2B2420; }}
    .{PX} .{PX}-plan .{PX}-na {{ font-size: 3px; font-weight: 700; }}
    .{PX} .{PX}-chart text {{ font-family: var(--f-sans); fill: #1E1A17; }}
    .{PX} .{PX}-chart .{PX}-cti {{ font-size: 2.9px; font-weight: 700; letter-spacing: .14em; fill: #1D5C85; }}
    .{PX} .{PX}-chart .{PX}-csub {{ font-size: 2.55px; fill: #4A4038; }}
    .{PX} .{PX}-chart .{PX}-cn {{ font-size: 2.75px; font-weight: 700; }}
    .{PX} .{PX}-chart .{PX}-cs {{ font-size: 2.55px; fill: #5A5048; }}
    .{PX} .{PX}-chart .{PX}-cv {{ font-size: 2.75px; font-weight: 700; fill: #1D5C85; }}
    .{PX} .{PX}-chart .{PX}-cf {{ font-size: 2.5px; font-style: italic; fill: #5A5048; }}
    .{PX} .{PX}-head h1 {{ font-size: 42pt; white-space: nowrap; }}
    .{PX} .{PX}-sq {{ font: 400 8pt/10.6pt var(--f-sans); color: var(--ink); padding: 3mm 0 0 3mm; }}
    .{PX} .{PX}-sq h3, .{PX} .{PX}-blk h3 {{ font: 600 15pt/15.5pt var(--f-display); color: var(--ink); margin: 0 0 1.2mm; }}
    .{PX} .{PX}-sq p, .{PX} .{PX}-blk p {{ margin: 0; }}
    .{PX} .{PX}-blk {{ font: 400 8pt/10.6pt var(--f-sans); color: var(--ink); border-top: .6mm solid var(--accent); padding-top: 2.2mm; }}
    .{PX} .{PX}-school {{ font: 400 9.2pt/13pt var(--f-serif); }}
    .{PX} .{PX}-school h3 {{ margin-bottom: 1.6mm; }}
    .{PX} .{PX}-school p + p {{ text-indent: 4mm; }}
    .{PX} .{PX}-pair {{ display: grid; grid-template-columns: 1.55fr 1fr; gap: 2mm; align-items: end; min-height: 0; }}
    .{PX} .{PX}-pair img {{ display: block; width: 100%; height: 100%; object-fit: cover; }}
    .{PX} .{PX}-pair .{PX}-jug {{ height: 100%; min-height: 0; }}
    .{PX} .{PX}-pair .{PX}-flask {{ height: 60%; object-fit: contain; background: #fff0; }}
    .{PX} .{PX}-cap {{ font: 400 7.6pt/10pt var(--f-sans); color: var(--ink-soft); margin: 0; }}
    .{PX} .{PX}-cap b {{ color: var(--ink); }}
    .{PX} .box.myth .claim {{ font-size: 10.5pt; line-height: 13pt; }}
    .{PX} .box.myth .truth {{ font-size: 8.8pt; line-height: 12.2pt; }}
  </style>
'''

HTML = f'''<section class="spread {PX}" data-part="5" data-chapter="29" data-title="A Day in Athens" data-from="-430" data-to="-400" data-dates="Out in the city, about 430–400 BCE">
{CSS}
  <!-- ===================== LEFT PAGE: the Agora plan ===================== -->
  <figure class="{PX}-fig" style="grid-column: c1 / c12e; grid-row: r1 / r12e">
{PLAN}  </figure>

  <header class="chapter-head {PX}-head" style="grid-column: c1 / c7e; grid-row: r1 / r2e">
    <div class="kicker">Chapter 29 · A Day in Athens</div>
    <h1>Where Athens Met</h1>
  </header>
  <p class="standfirst" style="grid-column: c8 / c12e; grid-row: r1 / r2e; align-self: start">By mid-morning the house is empty of men and boys. Sons of families who can pay go to their teachers; their fathers head for <b>the Agora</b>, the open square where Athenians shopped, gossiped and ran their city.</p>

  <div class="{PX}-sq" style="grid-column: c1 / c3e; grid-row: r3 / r5e">
    <h3>Shops and shade</h3>
    <p>Cimon planted the Agora with plane trees. By 400 BCE stoas (colonnaded halls) and public offices lined its edges. A speech of about 400 BCE says each Athenian had a favorite place near the Agora to sit and talk: a perfumer’s, a barber’s or a cobbler’s shop (Lysias 24.20). By the 300s BCE market officials checked weights, measures and grain prices; official weights were stamped “public”.</p>
  </div>

  <!-- ===================== RIGHT PAGE ===================== -->
  <figure class="fig" style="grid-column: c13 / c21e; grid-row: r1 / r3e">
    <img data-img="c29s2-douris-school-cup" style="--pos: 50% 30%" alt="Red-figure painting on the outside of a cup: a bearded teacher and a boy with lyres, a seated teacher holding an open roll before a standing boy, and a seated bearded man with a stick">
  </figure>
  <p class="{PX}-cap" style="grid-column: c22 / c24e; grid-row: r1 / r3e; align-self: end"><b>Lessons on a cup.</b> On this cup signed by the painter Douris, a boy learns the lyre (left) and a teacher holds an open roll, the start of a heroic poem, while a boy stands before him; a bearded man with a stick, probably the boy’s attendant, looks on. The museum notes that such lessons really took place in different rooms. About 485 BCE, a generation before this chapter’s day. Found at Cerveteri, Italy; Antikensammlung, Berlin.</p>

  <div class="text {PX}-school cols-2" style="grid-column: c13 / c20e; grid-row: r4 / r6e">
    <h3>Three teachers, one bill</h3>
    <p>Athens had no state schools: families paid private teachers. In Plato’s <i>Protagoras</i> a boy goes first to the writing master, who gives him “the works of great poets, which he reads sitting on a bench at school”, to learn by heart <span class="xref" data-chapter="7">Chapter 7</span>. Plato also mentions the writing master drawing lines on a tablet for a beginner to follow. The lyre teacher comes next, and then “they send them to the master of gymnastic” (tr. B. Jowett, 1892).</p>
    <p>In Aristophanes’ <i>Clouds</i> (423 BCE) a speaker praising the good old days remembers the boys marching together to the music master: “All the lads of one town, though the snow peppered down” (tr. B. B. Rogers, 1924).</p>
  </div>

  <aside class="box myth" style="grid-column: c21 / c24e; grid-row: r4 / r6e">
    <p class="claim">Every child in Athens went to school.</p>
    <p class="truth">Schools were private and charged fees, so they were for boys whose families could pay. The rich, says Plato’s Protagoras, “begin to go to school soonest and leave off latest” (tr. Jowett). No school for girls appears in the evidence. Sparta: <span class="xref" data-chapter="16">Chapter 16</span></p>
  </aside>

  <figure class="fig contain" style="grid-column: c13 / c15e; grid-row: r7 / r8e">
    <img data-img="c29s2-owl-tetradrachm" alt="Both sides of a silver coin: the helmeted head of Athena, and an owl with an olive sprig">
    <figcaption><b>Four days’ pay.</b> Silver four-drachma coin, Athens, 449–407 BCE; 2.3 cm across. Cleveland Museum of Art.</figcaption>
  </figure>
  <div class="{PX}-blk" style="grid-column: c16 / c20e; grid-row: r7 / r8e">
    <h3>Owls, obols, drachmas</h3>
    <p>Six obols made a drachma, a silver coin of about 4.36 grams; the four-drachma “owl” weighed about 17.4 grams. On the Erechtheion in 408/7 BCE skilled workers earned a drachma a day. Citizens, foreigners and enslaved workers were paid the same rate, but enslaved workers’ pay went to their owners.</p>
  </div>
  <figure class="{PX}-fig" style="grid-column: c13 / c20e; grid-row: r9 / r12e">
{CHART}  </figure>

  <div class="{PX}-blk stack tight" style="grid-column: c21 / c24e; grid-row: r7 / r12e">
    <h3>Oil and exercise</h3>
    <p>The third teacher was the trainer, the master of exercise. Cimon turned the Academy into “a well watered grove, which he provided with clear running-tracks and shady walks” (Plutarch, tr. B. Perrin, 1914). Athletes oiled their bodies, then scraped off oil and dust with a strigil. Sport: <span class="xref" data-chapter="17">Chapter 17</span></p>
    <div class="{PX}-pair grow">
      <img class="{PX}-jug" data-img="c29s2-strigil-jug" style="object-position: 50% 62%" alt="Black jug with a red-figure young man in a cloak holding up a curved scraper beside a pillar">
      <img class="{PX}-flask" data-img="c29s2-oil-flask" alt="Small round black-glazed oil flask with a wide flat mouth">
    </div>
    <p class="{PX}-cap"><b>Scraper and flask.</b> Left: a young man holds a strigil on a jug from Athens, about 430 BCE, 21.6 cm tall. Right: an Athenian oil flask, about 510 BCE, 8.9 cm tall. Both Metropolitan Museum of Art.</p>
  </div>
</section>
'''
open(ROOT + '/spreads/p5-c29-s2-out-in-the-city.html', 'w').write(HTML)
print('key bottom', round(KEY_BOTTOM, 1), 'chart end', round(CHART_END, 1), 'of', CH)

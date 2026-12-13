#!/usr/bin/env python3
"""Schematic reconstruction plan of ancient Alexandria, for spread p7-c39-s1.
Base: Terrain Tiles (AWS Open Data / Mapzen) terrarium DEM, zoom 14, Web Mercator (fetch.py, dem.py).
Today's coastline = 0.5 m contour of that DEM. Ancient shore = the same, minus the silted isthmus
(where the Heptastadion stood), drawn soft: approximate. Every feature carries one of three evidence
classes from the Ch39 Verification log, "Safe for the plan (map 1)":
  arch  = located by archaeology   (solid ink, filled symbols, upright labels)
  strabo= known from Strabo's description only (terracotta, dashed, open squares, italic labels)
  conj  = conjecture               (slate grey, dotted, grey labels)
Writes /home/user/tune-whistler/greek-book/assets/maps/p7-c39-s1-alexandria.svg
"""
import math, io, base64, sys, os
sys.setrecursionlimit(100000)
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dem import load, lonlat2px

OUT = '/home/user/tune-whistler/greek-book/assets/maps/p7-c39-s1-alexandria.svg'
W_MM, H_MM = 190.0, 180.0
PT = 72 / 25.4
W, H = W_MM * PT, H_MM * PT
LAT_T, LAT_B, LON_R = 31.2252, 31.1497, 29.9450
_, Yt = lonlat2px(29.9, LAT_T)
_, Yb = lonlat2px(29.9, LAT_B)
S = H_MM / (Yb - Yt)             # mm per DEM px
X1, _ = lonlat2px(LON_R, 31.2)
X0 = X1 - W_MM / S
MPP = 156543.03 * math.cos(math.radians(31.19)) / 2 ** 14   # metres per DEM px

def P(lon, lat):
    x, y = lonlat2px(lon, lat)
    return ((x - X0) * S * PT, (y - Yt) * S * PT)
def mm(v): return v * PT
def inv(xpt, ypt):
    """plan pt -> DEM px"""
    return xpt / PT / S + X0, ypt / PT / S + Yt

# ------------------------------------------------------------------ DEM, masks
dem = load()
x0i, y0i = int(math.floor(X0)) - 2, int(math.floor(Yt)) - 2
x1i, y1i = int(math.ceil(X1)) + 3, int(math.ceil(Yb)) + 3
D = dem[y0i:y1i, x0i:x1i].astype(np.float32)
Ds = nd.gaussian_filter(D, 2.4)
low = (Ds <= 0.5) & (Ds > -0.35)
lab, n = nd.label(low)
# the open sea: the low component touching the top-left corner
sea_id = lab[2, 2]
sea_mod = lab == sea_id
# tidy: fill tiny holes, drop specks
sea_mod = nd.binary_opening(sea_mod, iterations=1)
lab2, n2 = nd.label(sea_mod)
sz = nd.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
sea_mod = lab2 == (1 + int(np.argmax(sz)))
land_mod = ~sea_mod
lab3, n3 = nd.label(land_mod)
sz3 = nd.sum(np.ones_like(lab3), lab3, range(1, n3 + 1))
for i, s_ in enumerate(sz3, 1):
    if s_ < 900: land_mod[lab3 == i] = False
sea_mod = ~land_mod
# lake: heavy-smoothed inland low ground
Dh = nd.gaussian_filter(D, 5.0)
lake = (Dh < -0.6) & land_mod
lake = nd.binary_opening(lake, iterations=3)
labl, nl = nd.label(lake)
szl = nd.sum(np.ones_like(labl), labl, range(1, nl + 1))
keep = np.zeros_like(lake)
for i, s_ in enumerate(szl, 1):
    if s_ > 4000: keep |= labl == i
lake = nd.binary_closing(keep, iterations=6)
lake = nd.binary_fill_holes(lake)
print("lake px", lake.sum(), "cand", ((Dh < -0.6) & land_mod).sum(), "sizes", sorted(szl)[-5:] if nl else 0)

# isthmus zone (silted since antiquity): polygon in lon/lat, rasterised into DEM index space
from PIL import ImageDraw
ISTH = [(29.8660, 31.2052), (29.8800, 31.2050), (29.8880, 31.2046), (29.8915, 31.2028), (29.8905, 31.2005),
        (29.8860, 31.1985), (29.8800, 31.1958), (29.8740, 31.1935), (29.8690, 31.1940), (29.8650, 31.1990)]
def raster_poly(poly):
    im = Image.new('L', (D.shape[1], D.shape[0]), 0)
    q = []
    for lon, lat in poly:
        x, y = lonlat2px(lon, lat); q.append((x - x0i, y - y0i))
    ImageDraw.Draw(im).polygon(q, fill=255)
    return np.asarray(im) > 127
isth = raster_poly(ISTH)
ISTH2 = [(29.8500, 31.2000), (29.8590, 31.2010), (29.8650, 31.1990), (29.8662, 31.1950), (29.8600, 31.1925), (29.8500, 31.1935)]
isth |= raster_poly(ISTH2)
land_anc = land_mod & ~isth
# Pharos island must stay an island: keep components (it is the NW lobe)
landf_mod = nd.gaussian_filter(land_mod.astype(np.float32), 1.0)

# ------------------------------------------------------------------ raster (relief + water)
DPI = 220
RW, RH = int(round(W_MM / 25.4 * DPI)), int(round(H_MM / 25.4 * DPI))
def resample(a, order=1):
    xs = (np.arange(RW) + .5) / RW * W_MM / S + X0 - x0i - .5
    ys = (np.arange(RH) + .5) / RH * H_MM / S + Yt - y0i - .5
    gy, gx = np.meshgrid(ys, xs, indexing='ij')
    return nd.map_coordinates(a, [gy, gx], order=order, mode='nearest')
mmpr = W_MM / RW                         # mm per raster px
E = resample(nd.gaussian_filter(np.maximum(D, 0), 5.5))
LA = resample(land_anc.astype(np.float32))
LK = resample(lake.astype(np.float32))
# soft (approximate) ancient shore and lake edge: feather about 1.1 mm
LA = nd.gaussian_filter(LA, 1.1 / mmpr)
LK = nd.gaussian_filter(LK, 1.3 / mmpr)
mpr = mmpr / S * MPP
Z = nd.gaussian_filter(E, 2.0)
gy, gx = np.gradient(Z)
ex = 4.5
dzdx = gx / mpr * ex; dzdn = -gy / mpr * ex
nrm = np.sqrt(dzdx ** 2 + dzdn ** 2 + 1)
shade = np.zeros_like(Z)
for az, wt in [(315, .55), (270, .2), (0, .15), (225, .1)]:
    a, alt = math.radians(az), math.radians(45)
    lx, ly, lz = math.sin(a) * math.cos(alt), math.cos(a) * math.cos(alt), math.sin(alt)
    shade += wt * np.maximum(0, (-dzdx * lx - dzdn * ly + lz) / nrm)
flat = math.sin(math.radians(45)); dv = shade - flat
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
Lc, Sc, Hc, Hi = hx('#EFE6D0'), hx('#7A6248'), hx('#FBF7EC'), hx('#E2D2AE')
SEA, SEA2, LAKE = hx('#CFDFE4'), hx('#E2ECEE'), hx('#C7DCD3')
col = np.broadcast_to(Lc, Z.shape + (3,)).copy()
ht = np.clip((Z - 4) / 18, 0, 1)[..., None] * 0.7
col = col + (Hi - col) * ht
t = np.clip(-dv / flat, 0, 1)[..., None] * 0.75
col = np.where(dv[..., None] < 0, col + (Sc - col) * t, col)
t = np.clip(dv / (1 - flat), 0, 1)[..., None] * 0.55
col = np.where(dv[..., None] >= 0, col + (Hc - col) * t, col)
dist = nd.distance_transform_edt(LA < .5) * mmpr
halo = np.clip(1 - dist / 2.6, 0, 1)[..., None]
seac = SEA + (SEA2 - SEA) * halo
m = np.clip(LA, 0, 1)[..., None]
img = col * m + seac * (1 - m)
k = np.clip(LK, 0, 1)[..., None] * m
img = img * (1 - k) + LAKE * k
buf = io.BytesIO()
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(buf, 'JPEG', quality=80, optimize=True, progressive=True)
RELIEF = base64.b64encode(buf.getvalue()).decode()

# ------------------------------------------------------------------ today's coastline vector
def contours(f, lvl):
    b = f > lvl
    def interp(p, q):
        (y1, x1), (y2, x2) = p, q
        v1, v2 = f[y1, x1], f[y2, x2]
        t = (lvl - v1) / (v2 - v1) if v2 != v1 else .5
        return (x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)
    idx = np.argwhere((b[:-1, :-1] != b[1:, :-1]) | (b[:-1, :-1] != b[:-1, 1:]) | (b[:-1, :-1] != b[1:, 1:]))
    edges = []
    for y, x in idx:
        c = [(y, x), (y, x + 1), (y + 1, x + 1), (y + 1, x)]
        E_ = {0: (c[0], c[1]), 1: (c[1], c[2]), 2: (c[2], c[3]), 3: (c[3], c[0])}
        cut = [e for e in range(4) if b[E_[e][0]] != b[E_[e][1]]]
        pts = [interp(*E_[e]) for e in cut]
        if len(pts) == 2: edges.append((pts[0], pts[1]))
        elif len(pts) == 4: edges.append((pts[0], pts[1])); edges.append((pts[2], pts[3]))
    key = lambda p: (round(p[0], 4), round(p[1], 4))
    adj = {}
    for i, (a, c) in enumerate(edges):
        adj.setdefault(key(a), []).append(i); adj.setdefault(key(c), []).append(i)
    used = [False] * len(edges); lines = []
    for i in range(len(edges)):
        if used[i]: continue
        used[i] = True; line = [edges[i][0], edges[i][1]]
        for end in (1, 0):
            while True:
                p = line[-1] if end else line[0]; nxt = None
                for j in adj.get(key(p), []):
                    if not used[j]: nxt = j; break
                if nxt is None: break
                used[nxt] = True; a, c = edges[nxt]
                q = c if key(a) == key(p) else a
                if end: line.append(q)
                else: line.insert(0, q)
        lines.append(line)
    return lines
def dp(pts, eps):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1]); ab = b - a; L = np.hypot(*ab); arr = np.array(pts)
    d = np.hypot(arr[:, 0] - a[0], arr[:, 1] - a[1]) if L == 0 else np.abs(ab[0] * (arr[:, 1] - a[1]) - ab[1] * (arr[:, 0] - a[0])) / L
    i = int(np.argmax(d))
    if d[i] > eps: return dp(pts[:i + 1], eps)[:-1] + dp(pts[i:], eps)
    return [pts[0], pts[-1]]
COAST = []
for ln in contours(nd.gaussian_filter(land_mod.astype(np.float32), 2.2), .5):
    if len(ln) < 30: continue
    q = [((x + x0i - X0) * S * PT, (y + y0i - Yt) * S * PT) for x, y in ln]
    q = dp(q, .35)
    COAST.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in q))

# ------------------------------------------------------------------ helpers
def path(pts, smooth=True, close=False):
    pts = [P(*p) for p in pts]
    if close: pts = pts + [pts[0], pts[1]]
    if not smooth or len(pts) < 3:
        return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    s = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]; p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        s += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return s
LH = {}
def text(x, y, s, cls, anchor='start', rot=None, lh=8.4):
    tr = f' transform="rotate({rot} {x:.1f} {y:.1f})"' if rot is not None else ''
    lines = s.split('\n')
    if len(lines) == 1:
        return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}"{tr}>{lines[0]}</text>'
    ts = ''.join(f'<tspan x="{x:.1f}" dy="{0 if i == 0 else lh}">{l}</tspan>' for i, l in enumerate(lines))
    return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}"{tr}>{ts}</text>'
C = 'p7c39s1-'

# axis of the city: the ridge between harbor and lake runs about 22 deg north of east
ANG = math.radians(22)
ux, uy = math.cos(ANG), -math.sin(ANG)       # along the axis (screen coords, y down)
vx, vy = math.sin(ANG), math.cos(ANG)         # across (towards the lake)
CEN = P(29.9020, 31.1950)                     # crossing of the two main streets (schematic)

parts = []; A = parts.append
A('<defs>'
  f'<clipPath id="{C}clip"><rect width="{W:.1f}" height="{H:.1f}"/></clipPath>'
  f'<radialGradient id="{C}rq" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#B5562F" stop-opacity=".30"/><stop offset=".65" stop-color="#B5562F" stop-opacity=".16"/><stop offset="1" stop-color="#B5562F" stop-opacity="0"/></radialGradient>'
  f'<radialGradient id="{C}gridfade" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>'
  f'<mask id="{C}gridmask" maskUnits="userSpaceOnUse" x="0" y="0" width="{W:.1f}" height="{H:.1f}">'
  f'<ellipse cx="{CEN[0]:.1f}" cy="{CEN[1]:.1f}" rx="{mm(52):.1f}" ry="{mm(15.5):.1f}" transform="rotate({-22} {CEN[0]:.1f} {CEN[1]:.1f})" fill="url(#{C}gridfade)"/></mask>'
  f'<marker id="{C}arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 L2.5 5 Z" class="{C}arrs"/></marker>'
  f'<marker id="{C}arrk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 L2.5 5 Z" class="{C}arrk"/></marker>'
  '</defs>')
A(f'<g clip-path="url(#{C}clip)">')
A(f'<image href="data:image/jpeg;base64,{RELIEF}" x="0" y="0" width="{W:.1f}" height="{H:.1f}" preserveAspectRatio="none"/>')
for d in COAST: A(f'<path d="{d}" class="{C}coast"/>')

# Royal Quarter tint (Strabo; extent conjecture): soft, no boundary
rq = P(29.9080, 31.2040)
A(f'<ellipse cx="{rq[0]:.1f}" cy="{rq[1]:.1f}" rx="{mm(15):.1f}" ry="{mm(7.5):.1f}" transform="rotate(-22 {rq[0]:.1f} {rq[1]:.1f})" fill="url(#{C}rq)"/>')

# schematic street grid (conjecture), masked to a soft city-shaped area; no walls drawn
G = []
step = mm(4.6)
for i in range(-13, 14):
    ox, oy = CEN[0] + vx * i * step * .62, CEN[1] + vy * i * step * .62
    G.append(f'M{ox - ux * mm(60):.1f} {oy - uy * mm(60):.1f} L{ox + ux * mm(60):.1f} {oy + uy * mm(60):.1f}')
for j in range(-16, 17):
    ox, oy = CEN[0] + ux * j * step, CEN[1] + uy * j * step
    G.append(f'M{ox - vx * mm(25):.1f} {oy - vy * mm(25):.1f} L{ox + vx * mm(25):.1f} {oy + vy * mm(25):.1f}')
A(f'<g mask="url(#{C}gridmask)"><path d="{" ".join(G)}" class="{C}grid"/></g>')
# the two main streets (Strabo: two, crossing at right angles; lines schematic)
cw0 = (CEN[0] - ux * mm(42), CEN[1] - uy * mm(42)); cw1 = (CEN[0] + ux * mm(44), CEN[1] + uy * mm(44))
A(f'<path d="M{cw0[0]:.1f} {cw0[1]:.1f} L{cw1[0]:.1f} {cw1[1]:.1f}" class="{C}main"/>')
cs0 = (CEN[0] - vx * mm(12.5), CEN[1] - vy * mm(12.5)); cs1 = (CEN[0] + vx * mm(14), CEN[1] + vy * mm(14))
A(f'<path d="M{cs0[0]:.1f} {cs0[1]:.1f} L{cs1[0]:.1f} {cs1[1]:.1f}" class="{C}main"/>')

# Heptastadion (Strabo only; line approximate)
HEP = [(29.8783, 31.2070), (29.8835, 31.2023), (29.8892, 31.1976)]
A(f'<path d="{path(HEP)}" class="{C}hep"/>')
A(f'<path d="{path(HEP)}" class="{C}strabo-l"/>')
# canal arrow to the Nile (Strabo only; route not drawn on the plan)
ca0, ca1 = P(29.9335, 31.1800), P(29.9440, 31.1845)
A(f'<path d="M{ca0[0]:.1f} {ca0[1]:.1f} L{ca1[0]:.1f} {ca1[1]:.1f}" class="{C}strabo-l" marker-end="url(#{C}arrs)"/>'.replace('arrs)', 'arr)'))
A('</g>')

# ------------------------------------------------------------------ symbols and labels
L = []
def arch_pt(lon, lat):
    x, y = P(lon, lat); L.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.5" class="{C}apt"/>'); return x, y
def strabo_pt(lon, lat):
    x, y = P(lon, lat); L.append(f'<rect x="{x - 2.2:.1f}" y="{y - 2.2:.1f}" width="4.4" height="4.4" class="{C}spt"/>'); return x, y
def conj_pt(lon, lat):
    x, y = P(lon, lat); L.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.3" class="{C}cpt"/>'); return x, y

# Lighthouse: located by archaeology, at Fort Qaitbay
x, y = P(29.885, 31.214)
L.append(f'<g transform="translate({x:.1f} {y:.1f})" class="{C}lh"><path d="M-2.6 2.4 L-2.1 -3.6 L-1.2 -3.6 L-1.0 -7.6 L1.0 -7.6 L1.2 -3.6 L2.1 -3.6 L2.6 2.4 Z"/>'
         f'<path d="M0 -8.4 L1.3 -10.4 L0 -12.2 L-1.3 -10.4 Z" class="{C}fire"/></g>')
L.append(text(x + 5, y - 9, 'The Lighthouse', f'{C}a {C}b'))
L.append(text(x + 5, y - 1.5, 'at Fort Qaitbay', f'{C}a {C}sm'))
# Pharos island
x, y = P(29.8805, 31.2098); L.append(text(x, y, 'PHAROS', f'{C}isl', 'middle', rot=-28))
x, y = P(29.8815, 31.2078); L.append(text(x, y, 'ISLAND', f'{C}isl', 'middle', rot=-28))
# Heptastadion label
x, y = P(29.8858, 31.2022); L.append(text(x + 4, y + 1, 'Heptastadion', f'{C}s {C}b'))
L.append(text(x + 4, y + 8.6, 'causeway, 7 stades;', f'{C}s {C}sm'))
L.append(text(x + 4, y + 16.2, 'line approximate', f'{C}s {C}sm'))
# harbors (Strabo)
x, y = P(29.8975, 31.2132); L.append(text(x, y, 'GREAT', f'{C}hb', 'middle')); L.append(text(x, y + 9.5, 'HARBOR', f'{C}hb', 'middle'))
x, y = P(29.8668, 31.2005); L.append(text(x, y, 'EUNOSTUS', f'{C}hb', 'middle'))
L.append(text(x, y + 8.4, '“or Happy Return”', f'{C}s {C}sm', 'middle'))
# Royal harbor / Antirrhodus / Timonium: underwater survey, approximate
x, y = arch_pt(29.9048, 31.2108); L.append(text(x + 4.5, y + 2.5, 'royal harbor, approx.', f'{C}a {C}sm'))
x, y = arch_pt(29.8975, 31.2075); L.append(text(x - 4.5, y + 2.4, 'Antirrhodus island, approx.', f'{C}a {C}sm', 'end'))
x, y = arch_pt(29.8925, 31.2048); L.append(text(x - 4.5, y - 3.2, 'Timonium, approx.', f'{C}a {C}sm', 'end'))
# Lochias (conjecture)
x, y = conj_pt(29.9078, 31.2146); L.append(text(x + 4.5, y + 2.4, 'Cape Lochias?', f'{C}c'))
# Royal Quarter
x, y = P(29.9105, 31.2072); L.append(text(x, y, 'ROYAL QUARTER', f'{C}s {C}reg'))
L.append(text(x, y + 8.2, 'palaces: “a fourth or', f'{C}s {C}sm'))
L.append(text(x, y + 15.8, 'even a third” of the city', f'{C}s {C}sm'))
# Canopic Way + cross street
x, y = P(29.8890, 31.1875); L.append(text(x, y, 'Canopic Way (line schematic)', f'{C}c', 'middle', rot=-22))
x, y = cw1; L.append(text(x + 5, y + 8, 'Canopic Gate', f'{C}s {C}b'))
x, y = strabo_pt(*(29.9478, 31.2156));
# grid label
x, y = P(29.9180, 31.1925); L.append(text(x, y, 'street grid: schematic', f'{C}c', 'middle', rot=-22))
# Rhakotis
x, y = P(29.8805, 31.1910); L.append(text(x, y, 'RHAKOTIS', f'{C}s {C}reg', 'middle'))
L.append(text(x, y + 8, 'Egyptian district,', f'{C}s {C}sm', 'middle'))
L.append(text(x, y + 15.6, 'once a village', f'{C}s {C}sm', 'middle'))
# Serapeum: located by archaeology
x, y = arch_pt(29.90, 31.18)
L.append(text(x + 5, y + 1, 'Serapeum', f'{C}a {C}b'))
L.append(text(x + 5, y + 8.6, 'temple of Serapis, and', f'{C}a {C}sm'))
L.append(text(x + 5, y + 16.2, '“Pompey’s Pillar”', f'{C}a {C}sm'))
# Necropolis (Strabo only)
x, y = strabo_pt(29.8695, 31.1870); L.append(text(x - 4.5, y + 2.6, 'Necropolis', f'{C}s {C}b', 'end'))
L.append(text(x - 4.5, y + 10.2, 'city of the dead', f'{C}s {C}sm', 'end'))
# Lake
x, y = P(29.9055, 31.1690); L.append(text(x, y, 'LAKE MAREOTIS', f'{C}lake', 'middle'))
L.append(text(x, y + 9.5, 'ancient shore uncertain', f'{C}sm {C}lk2', 'middle'))
x, y = strabo_pt(29.9190, 31.1820); L.append(text(x + 4.5, y + 2.6, 'lake harbor', f'{C}s {C}b'))
x, y = ca1; L.append(text(x - 2, y - 7, 'canals to the Nile', f'{C}s {C}sm', 'end', rot=-23))
# sea
x, y = P(29.9000, 31.2238); L.append(text(x, y, 'MEDITERRANEAN SEA', f'{C}sea', 'middle'))
# Canopus pointer (top-right, off the plan)
ka = P(29.9372, 31.2205); kb = P(29.9432, 31.2238)
L.append(f'<path d="M{ka[0]:.1f} {ka[1]:.1f} L{kb[0]:.1f} {kb[1]:.1f}" class="{C}kline" marker-end="url(#{C}arrk)"/>')
L.append(text(ka[0] - 2, ka[1] + 8, 'to Canopus and the', f'{C}sm {C}ink', 'end'))
L.append(text(ka[0] - 2, ka[1] + 15.5, 'Canopic mouth of the Nile', f'{C}sm {C}ink', 'end'))

# ------------------------------------------------------------------ furniture (in the NW sea)
F = []
fx, fy, fw = mm(3), mm(3), mm(58)
th = mm(26)
F.append(f'<g class="{C}panel"><rect x="{fx:.1f}" y="{fy:.1f}" width="{fw:.1f}" height="{th:.1f}"/>'
         f'<rect x="{fx + 2.2:.1f}" y="{fy + 2.2:.1f}" width="{fw - 4.4:.1f}" height="{th - 4.4:.1f}" class="{C}inner"/>'
         f'<line x1="{fx + 2.2:.1f}" x2="{fx + fw - 2.2:.1f}" y1="{fy + 2.2:.1f}" y2="{fy + 2.2:.1f}" class="{C}acc"/></g>')
F.append(text(fx + fw / 2, fy + mm(9.2), 'Alexandria', f'{C}title', 'middle'))
F.append(text(fx + fw / 2, fy + mm(13.9), 'SCHEMATIC PLAN, AFTER STRABO;', f'{C}sub', 'middle'))
F.append(text(fx + fw / 2, fy + mm(17.0), 'ANCIENT COASTLINE', f'{C}sub', 'middle'))
F.append(text(fx + fw / 2, fy + mm(21.2), 'Reconstruction: after Strabo and the', f'{C}note', 'middle'))
F.append(text(fx + fw / 2, fy + mm(24.1), 'archaeological surveys', f'{C}note', 'middle'))
TFX, TFW = fx, fw
fw = mm(67); kh = mm(64)
fx = mm(3); ky = H - mm(3) - kh
F.append(f'<g class="{C}panel"><rect x="{fx:.1f}" y="{ky:.1f}" width="{fw:.1f}" height="{kh:.1f}"/>'
         f'<rect x="{fx + 2.2:.1f}" y="{ky + 2.2:.1f}" width="{fw - 4.4:.1f}" height="{kh - 4.4:.1f}" class="{C}inner"/></g>')
F.append(text(fx + mm(3.6), ky + mm(6.4), 'KEY: HOW WE KNOW WHERE IT WAS', f'{C}keyh'))
sx = fx + mm(3.8); tx = fx + mm(15)
yy = ky + mm(12.2)
rows = [
    ('arch', 'Located by archaeology', 'excavation or underwater survey'),
    ('strabo', 'Known from Strabo’s description only', 'placed approximately'),
    ('conj', 'Conjecture', 'drawn schematically'),
]
for k, l1, l2 in rows:
    cy = yy - 2.6
    if k == 'arch':
        F.append(f'<circle cx="{sx + 3:.1f}" cy="{cy:.1f}" r="2.5" class="{C}apt"/><text x="{sx + 8:.1f}" y="{cy + 2.6:.1f}" class="{C}a {C}b">Aa</text>')
    elif k == 'strabo':
        F.append(f'<rect x="{sx + .8:.1f}" y="{cy - 2.2:.1f}" width="4.4" height="4.4" class="{C}spt"/><path d="M{sx + 8:.1f} {cy:.1f} h14" class="{C}strabo-l"/>')
    else:
        F.append(f'<circle cx="{sx + 3:.1f}" cy="{cy:.1f}" r="2.3" class="{C}cpt"/><path d="M{sx + 8:.1f} {cy:.1f} h14" class="{C}main"/>')
    F.append(text(tx, yy - 2.2, l1, f'{C}ln {C}b {C}k-{k}'))
    F.append(text(tx, yy + 5.6, l2, f'{C}ln2'))
    yy += mm(7.6)
# base items
F.append(f'<line x1="{fx + mm(3.6):.1f}" x2="{fx + fw - mm(3.6):.1f}" y1="{yy - mm(3.4):.1f}" y2="{yy - mm(3.4):.1f}" class="{C}rule"/>')
cy = yy - 1.2
F.append(f'<path d="M{sx:.1f} {cy:.1f} h22" class="{C}coast"/>')
F.append(text(tx, cy + 2.4, 'Today’s coastline (elevation data)', f'{C}ln'))
yy += mm(5.2); cy = yy - 1.2
F.append(f'<rect x="{sx:.1f}" y="{cy - 4:.1f}" width="22" height="8" class="{C}softsw"/>')
F.append(text(tx, cy + 2.4, 'Ancient shore: soft edge = approximate', f'{C}ln'))
yy += mm(5.2); cy = yy - 1.2
F.append(f'<ellipse cx="{sx + 11:.1f}" cy="{cy:.1f}" rx="11" ry="4" fill="url(#{C}rq)"/>')
F.append(text(tx, cy + 2.4, 'Royal Quarter: extent unknown', f'{C}ln'))
# not-drawn note
yy += mm(4.4)
F.append(f'<line x1="{fx + mm(3.6):.1f}" x2="{fx + fw - mm(3.6):.1f}" y1="{yy - mm(1.6):.1f}" y2="{yy - mm(1.6):.1f}" class="{C}rule"/>')
F.append(text(fx + mm(3.6), yy + mm(2.2), 'NOT DRAWN: SITE UNKNOWN', f'{C}keyh'))
F.append(text(fx + mm(3.6), yy + mm(6.0),
              'the Sema (tomb of Alexander) · the Museum and\nthe Library · the city walls · the five districts\nnamed after letters of the alphabet', f'{C}ln', lh=8.6))
# Strabo's description: note panel in the lake (bottom right)
nw, nh = mm(57), mm(31.5)
nx0, ny0 = W - mm(3) - nw, H - mm(3) - nh
F.append(f'<g class="{C}panel"><rect x="{nx0:.1f}" y="{ny0:.1f}" width="{nw:.1f}" height="{nh:.1f}"/>'
         f'<rect x="{nx0 + 2.2:.1f}" y="{ny0 + 2.2:.1f}" width="{nw - 4.4:.1f}" height="{nh - 4.4:.1f}" class="{C}inner"/></g>')
F.append(text(nx0 + mm(3.6), ny0 + mm(6.4), 'THE CITY STRABO SAW', f'{C}keyh'))
F.append(text(nx0 + mm(3.6), ny0 + mm(11.0),
              'Shaped like a Macedonian cloak (chlamys),\nabout 30 stades long. Two main streets, each\n“exceeding a plethrum in breadth”, crossed at\nright angles (tr. Hamilton and Falconer, 1857).\nDiodorus says the streets were angled so that\nthe cool summer north winds blew through.', f'{C}ln', lh=8.7))
# north arrow
nx, ny = TFX + TFW + mm(6), mm(11)
F.append(f'<g transform="translate({nx:.1f} {ny:.1f})"><path d="M0 -11 L4.4 6.5 L0 3.4 L-4.4 6.5 Z" class="{C}north"/>'
         f'<text x="0" y="-13.5" text-anchor="middle" class="{C}a {C}b {C}nost">N</text></g>')

STYLE = f'''
.p7c39s1 .{C}coast{{fill:none;stroke:#6E8A98;stroke-width:.55;stroke-linejoin:round;opacity:.9}}
.p7c39s1 .{C}grid{{fill:none;stroke:#66737D;stroke-width:.35;stroke-dasharray:.9 1.6;opacity:.85}}
.p7c39s1 .{C}main{{fill:none;stroke:#56636D;stroke-width:1.25;stroke-dasharray:.2 2.4;stroke-linecap:round}}
.p7c39s1 .{C}hep{{fill:none;stroke:#F3EBDA;stroke-width:4.2;stroke-linecap:round;opacity:.9}}
.p7c39s1 .{C}strabo-l{{fill:none;stroke:#A4462A;stroke-width:1.5;stroke-dasharray:3.6 2}}
.p7c39s1 .{C}arrs{{fill:#A4462A}}
.p7c39s1 .{C}arrk{{fill:#4A3E34}}
.p7c39s1 .{C}kline{{fill:none;stroke:#4A3E34;stroke-width:.7}}
.p7c39s1 .{C}apt{{fill:#2B231D;stroke:#F6F0E1;stroke-width:.9}}
.p7c39s1 .{C}spt{{fill:#F6F0E1;stroke:#A4462A;stroke-width:1.1}}
.p7c39s1 .{C}cpt{{fill:none;stroke:#5E6B75;stroke-width:1;stroke-dasharray:.9 1.1}}
.p7c39s1 .{C}lh path{{fill:#2B231D;stroke:#F6F0E1;stroke-width:.6}}
.p7c39s1 .{C}lh path.{C}fire{{fill:#D9822B;stroke:none}}
.p7c39s1 .{C}plan text{{paint-order:stroke;stroke:#F6F0E1;stroke-width:2.2px;stroke-linejoin:round}}
.p7c39s1 .{C}panel text,.p7c39s1 text.{C}nost{{stroke:none}}
.p7c39s1 .{C}a{{font:400 7.8px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2B231D}}
.p7c39s1 .{C}s{{font:italic 400 7.8px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#A4462A}}
.p7c39s1 .{C}c{{font:italic 400 7.4px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#56636D}}
.p7c39s1 .{C}b{{font-weight:700}}
.p7c39s1 .{C}sm{{font-size:7px;font-weight:400}}
.p7c39s1 .{C}ink{{font:400 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#4A3E34}}
.p7c39s1 .{C}reg{{font-weight:600;font-style:normal;letter-spacing:.14em;font-size:7.6px}}
.p7c39s1 .{C}isl{{font:600 8.4px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#2B231D;letter-spacing:.2em}}
.p7c39s1 .{C}hb{{font:italic 600 8.6px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#A4462A;letter-spacing:.2em;stroke:#E2ECEE}}
.p7c39s1 .{C}sea{{font:italic 400 9px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#2F6283;letter-spacing:.32em;stroke:#DCE8EA}}
.p7c39s1 .{C}lake{{font:italic 400 9px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#2F6B5E;letter-spacing:.32em;stroke:#DCE7E3}}
.p7c39s1 .{C}lk2{{font-family:'Source Serif 4','Source Serif Pro',Georgia,serif;font-style:italic;fill:#2F6B5E;stroke:#DCE7E3}}
.p7c39s1 .{C}panel rect{{fill:#F7F2E5;stroke:#5A4632;stroke-width:.8}}
.p7c39s1 .{C}panel rect.{C}inner{{fill:none;stroke-width:.3}}
.p7c39s1 .{C}acc{{stroke:#7B5A8C;stroke-width:2.2}}
.p7c39s1 .{C}title{{font:600 17px 'Cormorant Garamond','Cormorant',Garamond,Georgia,serif;fill:#2B231D;stroke:none}}
.p7c39s1 .{C}sub{{font:600 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2B231D;letter-spacing:.05em;stroke:none}}
.p7c39s1 .{C}note{{font:italic 400 7.4px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#4A3E34;stroke:none}}
.p7c39s1 .{C}keyh{{font:700 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#7B5A8C;letter-spacing:.12em;stroke:none}}
.p7c39s1 .{C}ln{{font:400 7.2px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2B231D;stroke:none}}
.p7c39s1 .{C}ln2{{font:italic 400 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#5A4A3C;stroke:none}}
.p7c39s1 .{C}k-arch{{fill:#2B231D}}
.p7c39s1 .{C}k-strabo{{fill:#A4462A}}
.p7c39s1 .{C}k-conj{{fill:#56636D}}
.p7c39s1 .{C}softsw{{fill:#EFE6D0;stroke:#B9C9CF;stroke-width:2.4;stroke-opacity:.6}}
.p7c39s1 .{C}rule{{stroke:#B9AC94;stroke-width:.4}}
.p7c39s1 .{C}north{{fill:#2B231D}}
'''
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" id="{C}plan" class="{C}plan" width="{W_MM}mm" height="{H_MM}mm" viewBox="0 0 {W:.2f} {H:.2f}" role="img" aria-labelledby="{C}plan-title {C}plan-desc">'
       f'<title id="{C}plan-title">Alexandria: schematic plan, after Strabo; ancient coastline</title>'
       f'<desc id="{C}plan-desc">Reconstruction plan of ancient Alexandria on the strip of land between the Mediterranean Sea and Lake Mareotis. '
       'Features located by archaeology are drawn in dark ink: the Lighthouse at Fort Qaitbay, the Serapeum hill with Pompey’s Pillar, and, approximately, the royal harbor, Antirrhodus island and the Timonium in the Great Harbor. '
       'Features known only from Strabo are drawn in terracotta: the Heptastadion causeway to Pharos island, the Great Harbor and the Eunostus harbor, the Royal Quarter, the Egyptian district of Rhakotis, the Necropolis, the Canopic Gate, the lake harbor and the canals to the Nile. '
       'Conjectures are drawn in grey: the street grid, the line of the Canopic Way and the cross street, and Cape Lochias. '
       'Not drawn, because their sites are unknown: the tomb of Alexander, the Museum and the Library, the city walls and the lettered districts. Today’s coastline is shown as a thin line.</desc>'
       f'<style>{STYLE}</style>' + ''.join(parts) + ''.join(L) + ''.join(F) + '</svg>')
open(OUT, 'w').write(svg)
lon0 = (X0 / 256 + 6694 * 0) and None
print('wrote', OUT, len(svg) // 1024, 'KB', 'X0', X0, 'left lon', (X0 + 9549 * 256) / (2 ** 14 * 256) * 360 - 180)

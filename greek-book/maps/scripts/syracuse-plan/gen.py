#!/usr/bin/env python3
"""Plan of the siege of Syracuse, 414-413 BCE, for spread p6-c33-s3.
Base: Terrain Tiles (AWS Open Data / Mapzen) terrarium DEM, zoom 14, Web Mercator.
Coast = 0.5 m contour of that DEM (modern coast). All works = reconstructions (dashed).
Writes /home/user/tune-whistler/greek-book/assets/maps/p6-c33-s3-syracuse.svg
"""
import math, io, base64, json, sys, os
sys.setrecursionlimit(100000)
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dem import load, lonlat2px

OUT = '/home/user/tune-whistler/greek-book/assets/maps/p6-c33-s3-syracuse.svg'
W_MM, H_MM = 216.0, 199.5
PT = 72 / 25.4
W, H = W_MM * PT, H_MM * PT
_, Yt = lonlat2px(15.3, 37.128)
_, Yb = lonlat2px(15.3, 36.999)
S = H_MM / (Yb - Yt)            # mm per DEM px
X1, _ = lonlat2px(15.355, 37.0)
X0 = X1 - W_MM / S
KM_MM = 1 / (S / 7.62 * 1000) if False else None

def P(lon, lat):
    x, y = lonlat2px(lon, lat)
    return ((x - X0) * S * PT, (y - Yt) * S * PT)

def mm(v): return v * PT

# metres per DEM px at 37.06 N, zoom 14
MPP = 156543.03 * math.cos(math.radians(37.06)) / 2 ** 14
PT_PER_KM = 1000 / MPP * S * PT

# ---------------------------------------------------------------- DEM, mask
dem = load()
x0i, y0i = int(math.floor(X0)), int(math.floor(Yt))
x1i, y1i = int(math.ceil(X1)) + 1, int(math.ceil(Yb)) + 1
D = dem[y0i:y1i, x0i:x1i].astype(np.float32)
Ds = nd.gaussian_filter(D, 1.2)
land = Ds > 0.5
# fill sea specks not connected to the open sea (inland low ground, the marsh area)
lab, n = nd.label(~land)
sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
keep = 1 + int(np.argmax(sizes))
land = land | ((lab != keep) & (lab > 0))
# drop tiny islands
lab, n = nd.label(land)
sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
for i, sz in enumerate(sizes, 1):
    if sz < 400: land[lab == i] = False
landf = nd.gaussian_filter(land.astype(np.float32), 1.0)

# ---------------------------------------------------------------- hillshade raster
DPI = 230
RW, RH = int(round(W_MM / 25.4 * DPI)), int(round(H_MM / 25.4 * DPI))
def resample(a):
    # map raster pixel -> DEM index
    xs = (np.arange(RW) + .5) / RW * W_MM / S + X0 - x0i - .5
    ys = (np.arange(RH) + .5) / RH * H_MM / S + Yt - y0i - .5
    gy, gx = np.meshgrid(ys, xs, indexing='ij')
    return nd.map_coordinates(a, [gy, gx], order=1, mode='nearest')
E = resample(np.maximum(Ds, 0))
LM = resample(landf)
mpr = (W_MM / RW) / S * MPP           # metres per raster px
Z = nd.gaussian_filter(E, 1.4)
gy, gx = np.gradient(Z)
ex = 9.0
dzdx = gx / mpr * ex
dzdn = -gy / mpr * ex
nl = np.sqrt(dzdx ** 2 + dzdn ** 2 + 1)
shade = np.zeros_like(Z)
for az, wt in [(315, .55), (270, .2), (0, .15), (225, .1)]:
    a, alt = math.radians(az), math.radians(45)
    lx, ly, lz = math.sin(a) * math.cos(alt), math.cos(a) * math.cos(alt), math.sin(alt)
    shade += wt * np.maximum(0, (-dzdx * lx - dzdn * ly + lz) / nl)
flat = math.sin(math.radians(45))
dv = shade - flat
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
Lc, Sc, Hc, Hi = hx('#EFE6D0'), hx('#6B563F'), hx('#FBF7EC'), hx('#DCC9A3')
SEA, SEA2 = hx('#D3E2E6'), hx('#E3ECEE')
col = np.broadcast_to(Lc, Z.shape + (3,)).copy()
ht = np.clip((Z - 20) / 60, 0, 1)[..., None] * 0.75     # warmer on high ground (Epipolae)
col = col + (Hi - col) * ht
t = np.clip(-dv / flat, 0, 1)[..., None] * 0.8
col = np.where(dv[..., None] < 0, col + (Sc - col) * t, col)
t = np.clip(dv / (1 - flat), 0, 1)[..., None] * 0.6
col = np.where(dv[..., None] >= 0, col + (Hc - col) * t, col)
# sea with a light halo along the coast
dist = nd.distance_transform_edt(LM < .5) * (W_MM / RW)  # mm from land
halo = np.clip(1 - dist / 2.2, 0, 1)[..., None]
seac = SEA + (SEA2 - SEA) * halo
m = np.clip((LM - .35) / .3, 0, 1)[..., None]
img = col * m + seac * (1 - m)
buf = io.BytesIO()
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(buf, 'JPEG', quality=80, optimize=True, progressive=True)
RELIEF = base64.b64encode(buf.getvalue()).decode()
mk = Image.fromarray((np.clip((LM - .35) / .3, 0, 1) * 255).astype(np.uint8)).resize((RW // 2, RH // 2), Image.BILINEAR)
b2 = io.BytesIO(); mk.save(b2, 'PNG', optimize=True)
MASK = base64.b64encode(b2.getvalue()).decode()

# ---------------------------------------------------------------- coastline vector
def contours(f, lvl):
    h, w = f.shape
    b = f > lvl
    segs = {}
    def interp(p, q):
        (y1, x1), (y2, x2) = p, q
        v1, v2 = f[y1, x1], f[y2, x2]
        t = (lvl - v1) / (v2 - v1) if v2 != v1 else .5
        return (x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)
    idx = np.argwhere((b[:-1, :-1] != b[1:, :-1]) | (b[:-1, :-1] != b[:-1, 1:]) | (b[:-1, :-1] != b[1:, 1:]))
    edges = []
    for y, x in idx:
        c = [(y, x), (y, x + 1), (y + 1, x + 1), (y + 1, x)]
        k = sum((1 << i) for i, p in enumerate(c) if b[p])
        if k in (0, 15): continue
        E_ = {0: ((y, x), (y, x + 1)), 1: ((y, x + 1), (y + 1, x + 1)), 2: ((y + 1, x + 1), (y + 1, x)), 3: ((y + 1, x), (y, x))}
        cut = [e for e in range(4) if b[E_[e][0]] != b[E_[e][1]]]
        pts = [(e, interp(*E_[e])) for e in cut]
        if len(pts) == 2: edges.append((pts[0][1], pts[1][1]))
        elif len(pts) == 4:
            edges.append((pts[0][1], pts[1][1])); edges.append((pts[2][1], pts[3][1]))
    # link
    key = lambda p: (round(p[0], 4), round(p[1], 4))
    adj = {}
    for i, (a, c) in enumerate(edges):
        adj.setdefault(key(a), []).append(i); adj.setdefault(key(c), []).append(i)
    used = [False] * len(edges); lines = []
    for i in range(len(edges)):
        if used[i]: continue
        used[i] = True
        line = [edges[i][0], edges[i][1]]
        for end in (1, 0):
            while True:
                p = line[-1] if end else line[0]
                nxt = None
                for j in adj.get(key(p), []):
                    if not used[j]: nxt = j; break
                if nxt is None: break
                used[nxt] = True
                a, c = edges[nxt]
                q = c if key(a) == key(p) else a
                if end: line.append(q)
                else: line.insert(0, q)
        lines.append(line)
    return lines

def dp(pts, eps):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1])
    ab = b - a; L = np.hypot(*ab)
    arr = np.array(pts)
    if L == 0: d = np.hypot(arr[:, 0] - a[0], arr[:, 1] - a[1])
    else: d = np.abs(ab[0] * (arr[:, 1] - a[1]) - ab[1] * (arr[:, 0] - a[0])) / L
    i = int(np.argmax(d))
    if d[i] > eps:
        return dp(pts[:i + 1], eps)[:-1] + dp(pts[i:], eps)
    return [pts[0], pts[-1]]

coast_lines = contours(landf, .5)
COAST = []
for ln in coast_lines:
    if len(ln) < 12: continue
    q = [((x + x0i - X0) * S * PT, (y + y0i - Yt) * S * PT) for x, y in ln]
    q = dp(q, .25)
    COAST.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in q))

# ---------------------------------------------------------------- inset (Sicily)
land50 = json.load(open('/home/user/tune-whistler/greek-book/tools/cache/ne_50m_land.geojson'))
IB = (12.3, 36.55, 15.75, 38.35)
IW_MM = 52.0
kx = math.cos(math.radians(37.45))
IH_MM = IW_MM * (IB[3] - IB[1]) / ((IB[2] - IB[0]) * kx)
def IP(lon, lat):
    return (mm((lon - IB[0]) * kx / ((IB[2] - IB[0]) * kx) * IW_MM), mm((IB[3] - lat) / (IB[3] - IB[1]) * IH_MM))
INSET = []
for f in land50['features']:
    g = f['geometry']
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    for poly in polys:
        r = poly[0]
        if not any(IB[0] - 1 < p[0] < IB[2] + 1 and IB[1] - 1 < p[1] < IB[3] + 1 for p in r): continue
        q = [IP(*p) for p in r]
        q = dp(q, .3)
        INSET.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in q) + 'Z')

# ---------------------------------------------------------------- drawing helpers
def path(pts, smooth=True):
    pts = [P(*p) for p in pts]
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

def offset(pts, d):
    """parallel polyline offset by d pt (in plan space), returns plan-space points"""
    q = [P(*p) for p in pts]
    out = []
    for i, (x, y) in enumerate(q):
        a = q[max(0, i - 1)]; b = q[min(len(q) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
        out.append((x - dy / L * d, y + dx / L * d))
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in out)

def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;')

def text(x, y, s, cls, anchor='start', rot=None):
    tr = f' transform="rotate({rot} {x:.1f} {y:.1f})"' if rot is not None else ''
    lines = s.split('\n')
    if len(lines) == 1:
        return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}"{tr}>{lines[0]}</text>'
    ts = ''.join(f'<tspan x="{x:.1f}" dy="{0 if i == 0 else LH.get(cls.split()[0], 8.6)}">{l}</tspan>' for i, l in enumerate(lines))
    return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}"{tr}>{ts}</text>'
LH = {'c33s3-lb': 8.6, 'c33s3-sm': 8.0, 'c33s3-it': 8.4, 'c33s3-lg': 9.4, 'c33s3-ln': 8.6, 'c33s3-tw': 9.0}

def badge(x, y, n):
    return (f'<g class="c33s3-badge"><circle cx="{x:.1f}" cy="{y:.1f}" r="5.6"/>'
            f'<text x="{x:.1f}" y="{y + 2.75:.1f}" text-anchor="middle">{n}</text></g>')

# ---------------------------------------------------------------- the works (all reconstructions)
CIRCLE = (15.262, 37.0845)
dbl = [(15.262, 37.0815), (15.2635, 37.0775), (15.265, 37.0725), (15.2665, 37.0685)]   # double wall to marsh edge
dbl_sea = [(15.2665, 37.0685), (15.2685, 37.0640), (15.2705, 37.0605)]                 # last stretch, unfinished by the sea
north = [(15.262, 37.0875), (15.2615, 37.0925), (15.2612, 37.0975)]                    # north wall, unfinished
north_gap = [(15.2612, 37.0975), (15.2610, 37.1040)]
cw1 = [(15.2815, 37.0790), (15.275, 37.0805), (15.268, 37.0815), (15.2625, 37.0808)]  # Syracusan counter-wall 1
cw2 = [(15.2800, 37.0655), (15.274, 37.0650), (15.2690, 37.0638), (15.2650, 37.0628)]  # counter-work 2, across the marsh
gyl = [(15.2885, 37.0846), (15.2855, 37.0862), (15.275, 37.0905), (15.262, 37.0950), (15.249, 37.0980), (15.237, 37.0982)]  # Gylippus' slanting wall
marsh = [(15.2545, 37.0700), (15.2600, 37.0716), (15.2665, 37.0700), (15.2725, 37.0668), (15.2770, 37.0640),
         (15.2745, 37.0612), (15.2700, 37.0590), (15.2640, 37.0560), (15.2585, 37.0575), (15.2540, 37.0625)]
city = [(15.2780, 37.0822), (15.2850, 37.0842), (15.2925, 37.0846), (15.3010, 37.0830), (15.3020, 37.0740),
        (15.2990, 37.0690), (15.3010, 37.0600), (15.3000, 37.0525), (15.2930, 37.0530), (15.2880, 37.0600),
        (15.2840, 37.0650), (15.2800, 37.0690), (15.2772, 37.0760)]
anapus = [(15.180, 37.0675), (15.198, 37.0655), (15.215, 37.0615), (15.232, 37.0580), (15.246, 37.0585),
          (15.256, 37.0570), (15.264, 37.0548), (15.2705, 37.0520)]
retreat = [(15.2600, 37.0590), (15.2585, 37.0470), (15.2610, 37.0330), (15.2640, 37.0180), (15.2650, 37.0040)]

parts = []
A = parts.append

# defs
A('<defs>'
  '<pattern id="c33s3-hatch" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">'
  '<line x1="0" y1="0" x2="0" y2="4.2" class="c33s3-hl"/></pattern>'
  '<pattern id="c33s3-cityhatch" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">'
  '<line x1="0" y1="0" x2="0" y2="3.2" class="c33s3-chl"/></pattern>'
  '<marker id="c33s3-arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">'
  '<path d="M0 0 L10 5 L0 10 L2.5 5 Z" class="c33s3-arrhead"/></marker>'
  '<marker id="c33s3-arrk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">'
  '<path d="M0 0 L10 5 L0 10 L2.5 5 Z" class="c33s3-arrk"/></marker>'
  f'<mask id="c33s3-landmask" maskUnits="userSpaceOnUse" x="0" y="0" width="{W:.1f}" height="{H:.1f}"><image href="data:image/png;base64,{MASK}" x="0" y="0" width="{W:.1f}" height="{H:.1f}" preserveAspectRatio="none"/></mask>'
  f'<clipPath id="c33s3-clip"><rect width="{W:.1f}" height="{H:.1f}"/></clipPath>'
  '</defs>')
A(f'<g clip-path="url(#c33s3-clip)">')
A(f'<image href="data:image/jpeg;base64,{RELIEF}" x="0" y="0" width="{W:.1f}" height="{H:.1f}" preserveAspectRatio="none"/>')
for d in COAST: A(f'<path d="{d}" class="c33s3-coast"/>')
# river
A(f'<path d="{path(anapus)}" class="c33s3-river"/>')
# marsh
A(f'<g mask="url(#c33s3-landmask)"><path d="{path(marsh + [marsh[0]])}Z" class="c33s3-marsh"/>')
# city extent
A(f'<path d="{path(city + [city[0]])}Z" class="c33s3-city"/></g>')
# works: Syracusan (red)
A(f'<path d="{path(cw1)}" class="c33s3-syr"/>')
A(f'<path d="{path(cw2)}" class="c33s3-syr c33s3-stk"/>')
A(f'<path d="{path(gyl)}" class="c33s3-syr c33s3-gyl"/>')
# Athenian (blue)
cx, cy = P(*CIRCLE)
A(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{mm(2.6):.1f}" class="c33s3-ath c33s3-circ"/>')
A(f'<path d="{offset(dbl, 1.5)}" class="c33s3-ath"/><path d="{offset(dbl, -1.5)}" class="c33s3-ath"/>')
A(f'<path d="{offset(dbl_sea, 1.5)}" class="c33s3-ath c33s3-dot"/><path d="{offset(dbl_sea, -1.5)}" class="c33s3-ath c33s3-dot"/>')
A(f'<path d="{path(north)}" class="c33s3-ath c33s3-dot"/>')
A(f'<path d="{path(north_gap)}" class="c33s3-ath c33s3-faint"/>')
# retreat arrow
A(f'<path d="{path(retreat)}" class="c33s3-retreat" marker-end="url(#c33s3-arr)"/>')
# Thapsus arrow at top edge
tx_, ty_ = P(15.2300, 37.1155)
A(f'<path d="M{tx_:.1f} {ty_:.1f} l-6 -18" class="c33s3-kline" marker-end="url(#c33s3-arrk)"/>')
A('</g>')

# --- symbols: attested places (filled), reconstructed (open, "approx.")
def dot(lon, lat, cls='c33s3-pt'):
    x, y = P(lon, lat); return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.1" class="{cls}"/>', x, y
def odot(lon, lat):
    x, y = P(lon, lat); return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.1" class="c33s3-opt"/>', x, y

L = []
s, x, y = dot(15.22, 37.09); L.append(s); L.append(text(x + 3, y - 6, 'Euryelus', 'c33s3-lb c33s3-b', 'middle')); L.append(text(x - 4, y + 10.5, 'pass at the west end;\na Syracusan fort here\nin 413 (position unknown)', 'c33s3-sm', 'middle'))
s, x, y = odot(15.2505, 37.1003); L.append(s); L.append(text(x - 4, y - 4, 'Labdalum fort, approx.', 'c33s3-lb', 'end'))
# Circle
L.append(text(cx + 9, cy - 3.5, 'The Circle', 'c33s3-lb c33s3-b c33s3-blue')); L.append(text(cx + 9, cy + 4.5, 'at Syca, approx.', 'c33s3-sm'))
# Epipolae region label
ex_, ey_ = P(15.2440, 37.0918)
L.append(text(ex_, ey_, 'E P I P O L A E', 'c33s3-reg', 'middle', rot=-8))
# cliff labels
x, y = P(15.212, 37.0815); L.append(text(x, y, 'cliffs', 'c33s3-sm c33s3-ital c33s3-brown', 'middle', rot=-14))
# Trogilus
s, x, y = odot(15.2612, 37.1055); L.append(s); L.append(text(x + 4.5, y - 3, 'Trogilus?', 'c33s3-lb')); L.append(text(x + 4.5, y + 5, 'position reconstructed', 'c33s3-sm'))
# north wall label
x, y = P(15.2613, 37.0990); L.append(text(x + 4, y, 'north wall,', 'c33s3-sm c33s3-blue c33s3-b')); L.append(text(x + 4, y + 7.5, 'unfinished', 'c33s3-sm c33s3-blue'))
# double wall label
x, y = P(15.2652, 37.0745); L.append(text(x - 5, y - 2, 'Athenian double wall,', 'c33s3-sm c33s3-blue c33s3-b', 'end')); L.append(text(x - 5, y + 6, '“seven or eight stades”', 'c33s3-sm c33s3-blue', 'end')); L.append(text(x - 5, y + 14, '(about 1.2–1.4 km)', 'c33s3-sm c33s3-blue', 'end'))
x, y = P(15.2705, 37.0605); L.append(text(x + 4, y + 7, 'unfinished', 'c33s3-sm c33s3-blue')); L.append(text(x + 4, y + 14, 'by the sea', 'c33s3-sm c33s3-blue'))
# counter-walls
x, y = P(15.2680, 37.0814); L.append(text(x, y + 9, 'counter-wall 1', 'c33s3-sm c33s3-red', 'start', rot=-3))
x, y = P(15.2745, 37.0650); L.append(text(x, y - 4.5, 'counter-work 2', 'c33s3-sm c33s3-red', 'middle', rot=3))
# Gylippus wall
x, y = P(15.2745, 37.0907); L.append(text(x + 2, y - 5, 'Gylippus’ slanting wall', 'c33s3-sm c33s3-red c33s3-b', 'middle', rot=-16))
# marsh
x, y = P(15.2595, 37.0650); L.append(text(x, y, 'marsh', 'c33s3-it', 'middle')); L.append(text(x, y + 7.5, '(Lysimeleia)', 'c33s3-sm c33s3-ital', 'middle'))
# city
x, y = P(15.2905, 37.0762); L.append(text(x, y, 'SYRACUSE', 'c33s3-city-t', 'middle')); L.append(text(x, y + 8, 'in 414: extent', 'c33s3-sm', 'middle')); L.append(text(x, y + 15.5, 'uncertain', 'c33s3-sm', 'middle'))
x, y = P(15.2935, 37.0605); L.append(text(x - 7, y + 2, 'Ortygia', 'c33s3-sm c33s3-ital', 'end'))
# Great Harbor
x, y = P(15.2835, 37.0478); L.append(text(x, y, 'GREAT', 'c33s3-sea', 'middle')); L.append(text(x, y + 10, 'HARBOR', 'c33s3-sea', 'middle'))
x, y = P(15.3010, 37.0480); L.append(text(x + 5, y, 'harbor mouth', 'c33s3-sm c33s3-ital c33s3-seat'))
# Plemmyrium
s, x, y = dot(15.32, 37.02); L.append(s); L.append(text(x + 4.5, y + 2.5, 'Plemmyrium', 'c33s3-lb c33s3-b'))
x2, y2 = P(15.3105, 37.0205); L.append(text(x + 4.5, y + 10.5, 'headland', 'c33s3-sm'))
# Daskon
s, x, y = dot(15.29, 37.04); L.append(s); L.append(text(x + 4, y + 7.5, 'Daskon', 'c33s3-lb'))
# Olympieion
x, y = P(15.25, 37.05)
L.append(f'<g class="c33s3-temple" transform="translate({x:.1f} {y:.1f})"><path d="M-3.4 -1.2 L0 -3.6 L3.4 -1.2 Z"/><rect x="-3.4" y="-0.8" width="6.8" height="0.9"/>'
         f'<rect x="-3" y="0.4" width="0.9" height="2.6"/><rect x="-0.45" y="0.4" width="0.9" height="2.6"/><rect x="2.1" y="0.4" width="0.9" height="2.6"/><rect x="-3.6" y="3.1" width="7.2" height="0.9"/></g>')
L.append(text(x, y + 12, 'Olympieion', 'c33s3-lb', 'middle'))
# Anapus
x, y = P(15.2165, 37.0608); L.append(text(x, y - 3, 'Anapus', 'c33s3-riv', 'middle', rot=12))
# sea label north
x, y = P(15.2600, 37.1180); L.append(text(x, y, 'S E A', 'c33s3-sea', 'middle'))
# Thapsus
L.append(text(tx_ - 8, ty_ - 22, 'to Thapsus', 'c33s3-sm c33s3-ital', 'middle'))
# retreat label
x, y = P(15.2650, 37.0120); L.append(text(x + 7, y - 4, 'The retreat, 413:', 'c33s3-lb c33s3-b c33s3-red')); L.append(text(x + 7, y + 4.5, 'toward the river Assinarus,', 'c33s3-sm')); L.append(text(x + 7, y + 12.5, 'off the plan (see inset)', 'c33s3-sm'))

# numbered steps
B = []
for n, (lon, lat, dx, dy) in {1: (15.22, 37.09, -19, -4), 2: CIRCLE + (-9, -10), 3: (15.2795, 37.0800, 1, 12),
                               4: (15.2370, 37.0982, -9, 0), 5: (15.2770, 37.0530, 0, 0), 6: (15.2610, 37.0330, -10, 0)}.items():
    x, y = P(lon, lat); B.append(badge(x + dx, y + dy, n))

# ---------------------------------------------------------------- furniture (east sea panel)
fx = mm(152.3); fw = mm(51.2)
F = []
# cartouche
F.append(f'<g class="c33s3-panel"><rect x="{fx:.1f}" y="{mm(5):.1f}" width="{fw:.1f}" height="{mm(23):.1f}"/>'
         f'<rect x="{fx + 2.2:.1f}" y="{mm(5) + 2.2:.1f}" width="{fw - 4.4:.1f}" height="{mm(23) - 4.4:.1f}" class="c33s3-inner"/>'
         f'<line x1="{fx + 2.2:.1f}" x2="{fx + fw - 2.2:.1f}" y1="{mm(5) + 2.2:.1f}" y2="{mm(5) + 2.2:.1f}" class="c33s3-acc"/></g>')
F.append(text(fx + fw / 2, mm(13.4), 'The siege of Syracuse', 'c33s3-title', 'middle'))
F.append(text(fx + fw / 2, mm(19.0), '414–413 BCE', 'c33s3-sub', 'middle'))
F.append(text(fx + fw / 2, mm(23.6), 'Every wall line is a reconstruction', 'c33s3-sm c33s3-ital', 'middle'))
# legend
ly0 = mm(31); lh = mm(87)
F.append(f'<g class="c33s3-panel"><rect x="{fx:.1f}" y="{ly0:.1f}" width="{fw:.1f}" height="{lh:.1f}"/>'
         f'<rect x="{fx + 2.2:.1f}" y="{ly0 + 2.2:.1f}" width="{fw - 4.4:.1f}" height="{lh - 4.4:.1f}" class="c33s3-inner"/></g>')
F.append(text(fx + mm(3.5), ly0 + mm(6.2), 'KEY', 'c33s3-keyh'))
rows = [
    ('dbl', 'Athenian walls: approximate line'),
    ('adot', 'Athenian wall, unfinished'),
    ('circ', 'The Circle (Athenian fort)'),
    ('syr', 'Syracusan counter-works:\napproximate line'),
    ('pt', 'Attested place'),
    ('opt', 'Place reconstructed, approx.'),
    ('marsh', 'Marsh (Thucydides)'),
    ('city', 'City in 414, extent uncertain'),
    ('ret', 'Athenian retreat, 413'),
    ('badge', 'Steps of the siege (see left)'),
]
yy = ly0 + mm(11.5)
sx = fx + mm(3.6); tx = fx + mm(13.2)
for k, lbl in rows:
    cyy = yy - 2.4
    if k == 'dbl': F.append(f'<path d="M{sx:.1f} {cyy - 1.5:.1f} h22 M{sx:.1f} {cyy + 1.5:.1f} h22" class="c33s3-ath"/>')
    elif k == 'adot': F.append(f'<path d="M{sx:.1f} {cyy:.1f} h22" class="c33s3-ath c33s3-dot"/>')
    elif k == 'circ': F.append(f'<circle cx="{sx + 11:.1f}" cy="{cyy:.1f}" r="4.2" class="c33s3-ath c33s3-circ"/>')
    elif k == 'syr': F.append(f'<path d="M{sx:.1f} {cyy:.1f} h22" class="c33s3-syr"/>')
    elif k == 'pt': F.append(f'<circle cx="{sx + 11:.1f}" cy="{cyy:.1f}" r="2.1" class="c33s3-pt"/>')
    elif k == 'opt': F.append(f'<circle cx="{sx + 11:.1f}" cy="{cyy:.1f}" r="2.1" class="c33s3-opt"/>')
    elif k == 'marsh': F.append(f'<rect x="{sx + 1:.1f}" y="{cyy - 3.5:.1f}" width="20" height="7" class="c33s3-marsh"/>')
    elif k == 'city': F.append(f'<rect x="{sx + 1:.1f}" y="{cyy - 3.5:.1f}" width="20" height="7" class="c33s3-city"/>')
    elif k == 'ret': F.append(f'<path d="M{sx:.1f} {cyy:.1f} h16" class="c33s3-retreat" marker-end="url(#c33s3-arr)"/>')
    elif k == 'badge': F.append(badge(sx + 11, cyy, '1'))
    F.append(text(tx, yy, lbl, 'c33s3-ln'))
    yy += mm(6.3) + (mm(3.0) if '\n' in lbl else 0)
# note
F.append(f'<line x1="{fx + mm(3.5):.1f}" x2="{fx + fw - mm(3.5):.1f}" y1="{yy - mm(2.6):.1f}" y2="{yy - mm(2.6):.1f}" class="c33s3-rule"/>')
F.append(text(fx + mm(3.5), yy + mm(0.8), 'Modern coastline, simplified from\nelevation data. Wall lines drawn from\nThucydides 6.96–7.6.', 'c33s3-note'))
# scale bar + north arrow
BLX = mm(15); BLW = mm(IW_MM) + 6
IY = H - mm(4) - mm(IH_MM) - 3
sbx, sby = BLX + mm(3.5), IY - mm(12)
km = PT_PER_KM
F.append(f'<g class="c33s3-panel"><rect x="{BLX:.1f}" y="{sby - mm(3.6):.1f}" width="{BLW:.1f}" height="{mm(11):.1f}"/></g>')
F.append(f'<rect x="{sbx:.1f}" y="{sby + 1:.1f}" width="{km / 2:.1f}" height="2.4" class="c33s3-sbk"/><rect x="{sbx + km / 2:.1f}" y="{sby + 1:.1f}" width="{km / 2:.1f}" height="2.4" class="c33s3-sbw"/>'
         f'<rect x="{sbx + km:.1f}" y="{sby + 1:.1f}" width="{km:.1f}" height="2.4" class="c33s3-sbk"/>')
for v, xx in [('0', 0), ('1', km), ('2 km', 2 * km)]:
    F.append(text(sbx + xx, sby - 1.5, v, 'c33s3-sm', 'middle' if v != '2 km' else 'middle'))
mi = km * 1.609344
F.append(f'<path d="M{sbx:.1f} {sby + 6:.1f} h{mi:.1f} M{sbx:.1f} {sby + 4.4:.1f} v3.2 M{sbx + mi:.1f} {sby + 4.4:.1f} v3.2" class="c33s3-sbl"/>')
F.append(text(sbx + mi + 3, sby + 9, '1 mile', 'c33s3-sm'))
nx_, ny_ = BLX + BLW - mm(7), sby + mm(3.0)
F.append(f'<g transform="translate({nx_:.1f} {ny_:.1f})"><path d="M0 -10 L4 6 L0 3.2 L-4 6 Z" class="c33s3-north"/>'
         f'<text x="0" y="-12.5" text-anchor="middle" class="c33s3-lb c33s3-b">N</text></g>')

# inset: Sicily, bottom-right of left part? place at x=fx, below scale
ix, iy = BLX + 3, IY + 3
INS = [f'<g transform="translate({ix:.1f} {iy:.1f})">',
       f'<rect x="-3" y="-3" width="{mm(IW_MM) + 6:.1f}" height="{mm(IH_MM) + 6:.1f}" class="c33s3-panelr"/>',
       f'<clipPath id="c33s3-iclip"><rect width="{mm(IW_MM):.1f}" height="{mm(IH_MM):.1f}"/></clipPath>',
       f'<rect width="{mm(IW_MM):.1f}" height="{mm(IH_MM):.1f}" class="c33s3-isea"/>',
       '<g clip-path="url(#c33s3-iclip)">' + ''.join(f'<path d="{d}" class="c33s3-iland"/>' for d in INSET) + '</g>']
sx_, sy_ = IP(15.28, 37.07); ax, ay = IP(15.25, 36.75)
INS.append(f'<rect x="{sx_ - 3.5:.1f}" y="{sy_ - 3.5:.1f}" width="7" height="7" class="c33s3-iframe"/>')
INS.append(f'<circle cx="{ax:.1f}" cy="{ay:.1f}" r="1.9" class="c33s3-ipt"/>')
INS.append(f'<path d="M{sx_ - 1.5:.1f} {sy_ + 3.5:.1f} Q{sx_ - 6:.1f} {(sy_ + ay) / 2:.1f} {ax + 0.5:.1f} {ay - 2.6:.1f}" class="c33s3-iret" marker-end="url(#c33s3-arr)"/>')
INS.append(text(sx_ - 6, sy_ - 1, 'Syracuse', 'c33s3-sm c33s3-b', 'end'))
INS.append(text(ax - 4, ay + 2.5, 'Assinarus', 'c33s3-sm c33s3-b', 'end'))
INS.append(text(ax - 4, ay + 10, 'by the usual identification', 'c33s3-sm', 'end'))
cx_, cy_ = IP(13.9, 37.55); INS.append(text(cx_, cy_, 'SICILY', 'c33s3-ireg', 'middle'))
INS.append('</g>')

STYLE = '''
.p6c33s3 .c33s3-coast{fill:none;stroke:#8A6A4A;stroke-width:.6;stroke-linejoin:round}
.p6c33s3 .c33s3-river{fill:none;stroke:#7FA6BB;stroke-width:1.1;stroke-linecap:round}
.p6c33s3 .c33s3-marsh{stroke:#5E8A7A;stroke-width:.5;stroke-dasharray:1.6 1.4}
.p6c33s3 .c33s3-hl{stroke:#5E8A7A;stroke-width:.6}
.p6c33s3 .c33s3-city{stroke:#5A4632;stroke-width:.7;stroke-dasharray:3 2}
.p6c33s3 .c33s3-chl{stroke:#8A6A4A;stroke-width:.55;opacity:.75}
.p6c33s3 .c33s3-ath{fill:none;stroke:#1D5C85;stroke-width:1.25;stroke-dasharray:4.2 2.2;stroke-linecap:butt}
.p6c33s3 .c33s3-circ{stroke-width:1.5;fill:rgba(29,92,133,.10)}
.p6c33s3 .c33s3-dot{stroke-dasharray:.1 2.6;stroke-linecap:round;stroke-width:1.7}
.p6c33s3 .c33s3-faint{stroke-dasharray:.1 2.6;stroke-linecap:round;stroke-width:1.2;opacity:.35}
.p6c33s3 .c33s3-syr{fill:none;stroke:#A3232E;stroke-width:1.5;stroke-dasharray:4.2 2.2}
.p6c33s3 .c33s3-gyl{stroke-width:1.9}
.p6c33s3 .c33s3-stk{stroke-dasharray:2.4 1.6}
.p6c33s3 .c33s3-retreat{fill:none;stroke:#A3232E;stroke-width:1.6;stroke-dasharray:1.2 2.4;stroke-linecap:round;opacity:.95}
.p6c33s3 .c33s3-arrhead{fill:#A3232E}
.p6c33s3 .c33s3-arrk{fill:#5A4A3C}
.p6c33s3 .c33s3-kline{fill:none;stroke:#5A4A3C;stroke-width:.8}
.p6c33s3 .c33s3-pt{fill:#2E2620;stroke:#F6F0E1;stroke-width:.8}
.p6c33s3 .c33s3-opt{fill:#F6F0E1;stroke:#2E2620;stroke-width:.9}
.p6c33s3 .c33s3-temple path,.p6c33s3 .c33s3-temple rect{fill:#2E2620}
.p6c33s3 .c33s3-badge circle{fill:#6E3B3B;stroke:#F7F2E5;stroke-width:1}
.p6c33s3 .c33s3-badge text{font:700 7.6px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#fff}
.p6c33s3 .c33s3-plan text{paint-order:stroke;stroke:#F6F0E1;stroke-width:2.2px;stroke-linejoin:round}
.p6c33s3 .c33s3-badge text,.p6c33s3 .c33s3-panel text{stroke:none}
.p6c33s3 .c33s3-lb{font:400 7.6px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2E2620}
.p6c33s3 .c33s3-b{font-weight:700}
.p6c33s3 .c33s3-sm{font:400 7px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#5A4A3C}
.p6c33s3 .c33s3-ital{font-style:italic;font-family:'Source Serif 4','Source Serif Pro',Georgia,serif}
.p6c33s3 .c33s3-it{font:italic 400 7.8px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#3E5F55}
.p6c33s3 .c33s3-blue{fill:#1D5C85}
.p6c33s3 .c33s3-red{fill:#A3232E}
.p6c33s3 .c33s3-brown{fill:#7A5C3E}
.p6c33s3 .c33s3-reg{font:600 9px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#7C6347;letter-spacing:.12em}
.p6c33s3 .c33s3-city-t{font:700 8.4px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2E2620;letter-spacing:.14em}
.p6c33s3 .c33s3-sea{font:italic 400 9px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#1D5C85;letter-spacing:.28em;stroke:#E3ECEE}
.p6c33s3 .c33s3-seat{fill:#1D5C85;stroke:#E3ECEE}
.p6c33s3 .c33s3-riv{font:italic 400 7.4px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#3F7192}
.p6c33s3 .c33s3-panel rect{fill:#F7F2E5;stroke:#5A4632;stroke-width:.8}
.p6c33s3 .c33s3-panel rect.c33s3-inner{fill:none;stroke-width:.3}
.p6c33s3 .c33s3-panelr{fill:#F7F2E5;stroke:#5A4632;stroke-width:.8}
.p6c33s3 .c33s3-acc{stroke:#6E3B3B;stroke-width:2.2}
.p6c33s3 .c33s3-title{font:600 15px 'Cormorant Garamond','Cormorant',Garamond,Georgia,serif;fill:#2E2620;stroke:none}
.p6c33s3 .c33s3-sub{font:600 8px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2E2620;letter-spacing:.06em;stroke:none}
.p6c33s3 .c33s3-keyh{font:700 7.2px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#6E3B3B;letter-spacing:.16em;stroke:none}
.p6c33s3 .c33s3-ln{font:400 7.2px 'Source Sans 3','Source Sans Pro',Arial,sans-serif;fill:#2E2620;stroke:none}
.p6c33s3 .c33s3-note{font:italic 400 7px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#5A4A3C;stroke:none}
.p6c33s3 .c33s3-rule{stroke:#B9AC94;stroke-width:.4}
.p6c33s3 .c33s3-sbk{fill:#2E2620}
.p6c33s3 .c33s3-sbw{fill:#F7F2E5;stroke:#2E2620;stroke-width:.5}
.p6c33s3 .c33s3-sbl{fill:none;stroke:#2E2620;stroke-width:.6}
.p6c33s3 .c33s3-north{fill:#2E2620}
.p6c33s3 .c33s3-isea{fill:#D3E2E6}
.p6c33s3 .c33s3-iland{fill:#EFE6D0;stroke:#8A6A4A;stroke-width:.4}
.p6c33s3 .c33s3-iframe{fill:none;stroke:#6E3B3B;stroke-width:1.1}
.p6c33s3 .c33s3-ipt{fill:#A3232E;stroke:#F6F0E1;stroke-width:.6}
.p6c33s3 .c33s3-iret{fill:none;stroke:#A3232E;stroke-width:1.2;stroke-dasharray:1 2;stroke-linecap:round}
.p6c33s3 .c33s3-ireg{font:400 7.6px 'Source Serif 4','Source Serif Pro',Georgia,serif;fill:#7C6347;letter-spacing:.24em}
'''
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" id="c33s3-plan" class="c33s3-plan" width="{W_MM}mm" height="{H_MM}mm" viewBox="0 0 {W:.2f} {H:.2f}" role="img" aria-labelledby="c33s3-plan-title c33s3-plan-desc">'
       '<title id="c33s3-plan-title">The siege of Syracuse, 414–413 BCE</title>'
       '<desc id="c33s3-plan-desc">Plan of Syracuse and the plateau of Epipolae with the Great Harbor. Dashed lines show the approximate, reconstructed lines of the Athenian walls (the Circle, the double wall to the Great Harbor, the unfinished north wall) and the Syracusan counter-works, including Gylippus’ slanting wall. Numbers 1 to 6 mark the steps of the siege. An inset locates Syracuse and the river Assinarus in Sicily. Modern coastline.</desc>'
       f'<style>{STYLE}</style>' + ''.join(parts) + ''.join(L) + ''.join(B) + ''.join(F) + ''.join(INS) + '</svg>')
svg = svg.replace('class="c33s3-marsh"', 'class="c33s3-marsh" fill="url(#c33s3-hatch)"').replace('class="c33s3-city"', 'class="c33s3-city" fill="url(#c33s3-cityhatch)"')
open(OUT, 'w').write(svg)
print('wrote', OUT, len(svg) // 1024, 'KB; pt/km', round(PT_PER_KM, 1), 'mm/km', round(PT_PER_KM / PT, 2), 'inset h mm', round(IH_MM, 1))

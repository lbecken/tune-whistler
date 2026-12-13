#!/usr/bin/env python3
"""Generator for the gods' family tree on spreads/p9-c01-s1-whos-who-gods.html.
Units are millimetres (viewBox 0 0 W H, drawn at W mm wide). Writes the SVG between
<!-- TREE:BEGIN --> and <!-- TREE:END --> in the spread file and reports collisions."""
import re, sys, itertools
from fontTools.ttLib import TTFont

ROOT = '/home/user/tune-whistler/greek-book'
SPREAD = ROOT + '/spreads/p9-c01-s1-whos-who-gods.html'
FD = ROOT + '/node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-%s.woff2'
FONTS = {k: TTFont(FD % k) for k in ('400-normal', '400-italic', '600-normal', '700-normal')}

def tw(s, size, face='400-normal', ls=0.0):
    f = FONTS[face]; cmap = f.getBestCmap(); hm = f['hmtx']; upm = f['head'].unitsPerEm
    w = sum(hm[cmap.get(ord(c), cmap[ord('n')])][0] for c in s) / upm * size
    return w + ls * size * max(len(s) - 1, 0)

W, H = 190, 142
P = 'p9c01s1'
INK, SOFT, ACC = '#1E1A17', '#5A5048', '#B9502B'
GOLD_F, GOLD_S = '#E9CF95', '#A27822'
BOXF, BOXS = '#FBF8F1', '#8C8077'
FAM = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif"
S_NAME, S_SUB = 2.82, 2.68           # 8 pt and 7.6 pt
LH_NAME, LH_SUB = 3.3, 3.05
PADX, PADT, PADB = 1.5, 1.05, 0.95

bands = [  # (top, bottom, label, tint)
    (0, 34, 'FIRST POWERS', True),
    (34, 58, 'TITANS AND KIN', False),
    (58, 86, 'THEIR CHILDREN', True),
    (86, 118, 'CHILDREN OF ZEUS', False),
    (118, 142, 'HEROES', True),
]

# id: (cx, cy, [(text, kind)], style)   kind: n = name, s = sub (italic grey), m = mortal tag
N = {
  'chaos':   (30, 11, [('Chaos','n'),('a gap','s')], 'first'),
  'gaia':    (72, 11, [('Gaia','n'),('Earth','s')], 'first'),
  'tartarus':(128, 11, [('Tartarus','n')], 'first'),
  'eros':    (162, 11, [('Eros','n'),('Love','s')], 'first'),
  'pontus':  (14, 27.5, [('Pontus','n'),('Sea','s')], 'plain'),
  'ouranos': (102, 27.5, [('Ouranos','n'),('Sky','s')], 'plain'),
  'nereus':  (14, 47, [('Nereus','n')], 'plain'),
  'iapetus': (56, 47, [('Iapetus','n')], 'plain'),
  'more':    (84, 47, [('and nine','s'),('more Titans','s')], 'text'),
  'kronos':  (117, 47, [('Kronos','n')], 'plain'),
  'rhea':    (137, 47, [('Rhea','n')], 'plain'),
  'aphro':   (181.5, 47, [('Aphrodite','n')], 'oly'),
  'thetis':  (14, 72, [('Thetis','n'),('a Nereid','s')], 'plain'),
  'peleus':  (32, 72, [('Peleus','n')], 'plain'),
  'atlas':   (50, 72, [('Atlas','n')], 'plain'),
  'prom':    (67, 72, [('Prometheus','n')], 'plain'),
  'hestia':  (87, 72, [('Hestia','n')], 'half'),
  'demeter': (104, 72, [('Demeter','n')], 'oly'),
  'hades':   (120, 72, [('Hades','n')], 'plain'),
  'poseidon':(137, 72, [('Poseidon','n')], 'oly'),
  'zeus':    (152, 72, [('Zeus','n')], 'oly'),
  'hera':    (169, 72, [('Hera','n')], 'oly'),
  'perseph': (40, 104, [('Persephone','n'),('with Demeter','s')], 'plain'),
  'athena':  (59.15, 104, [('Athena','n'),('with Metis','s')], 'oly'),
  'apollo':  (75.95, 104, [('Apollo','n'),('Artemis','n'),('with Leto','s')], 'oly'),
  'hermes':  (92.55, 104, [('Hermes','n'),('with Maia','s')], 'oly'),
  'dion':    (110.8, 104, [('Dionysus','n'),('with Semele','s')], 'half'),
  'muses':   (130.75, 104, [('the Muses','n'),('with Memory','s')], 'plain'),
  'ares':    (160.5, 104, [('Ares','n')], 'oly'),
  'heph':    (181, 104, [('Hephaestus','n')], 'oly'),
  'achilles':(23, 131, [('Achilles','n')], 'plain'),
  'perseus': (104, 131, [('Perseus','n'),('with Danae','s')], 'plain'),
  'heracles':(124, 131, [('Heracles','n'),('with Alcmene','s')], 'plain'),
  'sarpedon':(143.5, 131, [('Sarpedon','n'),('in the Iliad','s')], 'plain'),
}

def box(k):
    cx, cy, lines, st = N[k]
    face = lambda kind: '600-normal' if kind == 'n' else '400-italic'
    size = lambda kind: S_NAME if kind == 'n' else S_SUB
    w = max(tw(t, size(kd), face(kd)) for t, kd in lines) + 2 * PADX
    h = PADT + sum(LH_NAME if kd == 'n' else LH_SUB for _, kd in lines) + PADB
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)

B = {k: box(k) for k in N}
top = lambda k: B[k][1]; bot = lambda k: B[k][3]; lft = lambda k: B[k][0]; rgt = lambda k: B[k][2]
cx = lambda k: N[k][0]; cy = lambda k: N[k][1]

segs = []   # (x1,y1,x2,y2,kind)  kind: d = descent, u = union, v = variant (dashed)
def L(*pts, kind='d'):
    for (a, b) in zip(pts, pts[1:]):
        segs.append((a[0], a[1], b[0], b[1], kind))

def family(parent_pt, kids, ybus, kind='d'):
    xs = [cx(k) for k in kids] + [parent_pt[0]]
    L(parent_pt, (parent_pt[0], ybus), kind=kind)
    if min(xs) < max(xs):
        L((min(xs), ybus), (max(xs), ybus), kind=kind)
    for k in kids:
        L((cx(k), ybus), (cx(k), top(k)), kind=kind)

def union(a, b):
    y = cy(a)
    segs.append((rgt(a), y, lft(b), y, 'u'))
    return ((rgt(a) + lft(b)) / 2, y)

# Gaia alone bore Ouranos and Pontus
family((cx('gaia'), bot('gaia')), ['pontus', 'ouranos'], 19.5)
# Ouranos with Gaia: the Titans
family((cx('ouranos'), bot('ouranos')), ['iapetus', 'more', 'kronos', 'rhea'], 39)
# Pontus: Nereus; Nereus: Thetis (one of the Nereids)
L((cx('pontus'), bot('pontus')), (cx('nereus'), top('nereus')))
L((cx('nereus'), bot('nereus')), (cx('thetis'), top('thetis')))
# Aphrodite from the sea foam (Hesiod): dashed
L((rgt('ouranos'), cy('ouranos')), (cx('aphro'), cy('ouranos')), (cx('aphro'), top('aphro')), kind='v')
# Iapetus: Atlas, Prometheus
family((cx('iapetus'), bot('iapetus')), ['atlas', 'prom'], 63)
# Kronos and Rhea: the six
kr = union('kronos', 'rhea')
family(kr, ['hestia', 'demeter', 'hades', 'poseidon', 'zeus', 'hera'], 63)
# Thetis and Peleus: Achilles
tp = union('thetis', 'peleus')
L(tp, (tp[0], top('achilles')))
# Zeus and Hera: Ares
zh = union('zeus', 'hera')
L(zh, (zh[0], top('ares')))
# Hera: Hephaestus (variant: dashed)
L((cx('hera'), bot('hera')), (cx('hera'), 94), (cx('heph'), 94), (cx('heph'), top('heph')), kind='v')
# Zeus with other partners
ZB = 90
family((cx('zeus'), bot('zeus')), ['perseph', 'athena', 'apollo', 'hermes', 'dion', 'muses'], ZB)
# Zeus: heroes with mortal mothers
HX = 143.5
L((HX, ZB), (HX, 121))
L((cx('perseus'), 121), (cx('sarpedon'), 121))
for k in ('perseus', 'heracles', 'sarpedon'):
    L((cx(k), 121), (cx(k), top(k)))

# free labels: (x, baseline, text, anchor, size, face, fill)
labels = [
    (50, 18.6, 'alone', 'middle', S_SUB, '400-italic', SOFT),
    (103.6, 36.4, 'with Gaia', 'start', S_SUB, '400-italic', SOFT),
    (145, 26.4, 'from the sea foam', 'middle', S_SUB, '400-italic', ACC),
    (114, 140.4, 'Heracles was Perseus’ great-grandson', 'middle', S_SUB, '400-italic', SOFT),
]
badges = [('aphro', '1'), ('heph', '2'), ('hestia', '3'), ('dion', '3'), ('zeus', '4')]

# ------------------------------------------------------------------ checks
def lab_rect(x, y, t, anc, size, face):
    w = tw(t, size, face)
    x0 = x - w / 2 if anc == 'middle' else (x if anc == 'start' else x - w)
    return (x0, y - 0.72 * size, x0 + w, y + 0.22 * size)

rects = {k: B[k] for k in N}
for i, (x, y, t, a, s, f, c) in enumerate(labels):
    rects['label:' + t] = lab_rect(x, y, t, a, s, f)
for k, n in badges:
    bx, by = B[k][0] - 0.5, B[k][1] + 0.1
    rects['badge:%s' % k] = (bx - 1.75, by - 1.75, bx + 1.75, by + 1.75)

problems = []
def ov(a, b, m=0.0):
    return a[0] < b[2] + m and b[0] < a[2] + m and a[1] < b[3] + m and b[1] < a[3] + m
for (ka, ra), (kb, rb) in itertools.combinations(rects.items(), 2):
    if ka.startswith('badge:') and ka[6:] == kb: continue
    if kb.startswith('badge:') and kb[6:] == ka: continue
    if ov(ra, rb, 0.8): problems.append('overlap %s / %s' % (ka, kb))
def seg_hits(s, r, shrink=0.25):
    x1, y1, x2, y2, _ = s
    r = (r[0] + shrink, r[1] + shrink, r[2] - shrink, r[3] - shrink)
    if x1 == x2:
        return r[0] < x1 < r[2] and min(y1, y2) < r[3] and max(y1, y2) > r[1]
    return r[1] < y1 < r[3] and min(x1, x2) < r[2] and max(x1, x2) > r[0]
for s in segs:
    for k, r in rects.items():
        if seg_hits(s, r): problems.append('line %s crosses %s' % (tuple(round(v, 1) for v in s[:4]), k))
for k, r in rects.items():
    if r[0] < 5.5 or r[2] > W - 0.05 or r[1] < 0 or r[3] > H:
        problems.append('outside: %s %s' % (k, tuple(round(v, 1) for v in r)))

# ------------------------------------------------------------------ draw
o = []
o.append(f'<svg class="{P}-tree" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" role="img" aria-labelledby="{P}-tt {P}-td">')
o.append(f'<title id="{P}-tt">Family tree of the Greek gods, as this book tells it</title>')
o.append(f'<desc id="{P}-td">Five generations in bands: the first powers (Chaos, Gaia, Tartarus, Eros, and Gaia\'s sons Pontus and Ouranos); the Titans and their kin; their children, including Zeus and his five brothers and sisters; the children of Zeus; and heroes with a divine parent. Gold boxes mark the Twelve Olympians; numbered flags mark other versions explained in the notes.</desc>')
o.append(f'<g font-family="{FAM}">')
for (t0, t1, lab, tint) in bands:
    if tint:
        o.append(f'<rect x="0" y="{t0}" width="{W}" height="{t1 - t0}" fill="#EAE0CB" fill-opacity=".5"/>')
    yc = (t0 + t1) / 2
    o.append(f'<text transform="translate(3.1 {yc:.2f}) rotate(-90)" text-anchor="middle" font-size="2.47" font-weight="700" letter-spacing=".3" fill="{ACC}">{lab}</text>')
o.append(f'<line x1="5.2" y1="0" x2="5.2" y2="{H}" stroke="{ACC}" stroke-width=".25"/>')
for (x1, y1, x2, y2, k) in segs:
    if k == 'u':
        for d in (-.5, .5):
            o.append(f'<line x1="{x1:.2f}" y1="{y1 + d:.2f}" x2="{x2:.2f}" y2="{y2 + d:.2f}" stroke="{SOFT}" stroke-width=".26"/>')
    elif k == 'v':
        o.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{ACC}" stroke-width=".36" stroke-dasharray="1.1 .8"/>')
    else:
        o.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{SOFT}" stroke-width=".3" stroke-linecap="square"/>')
for k, (x, y, lines, st) in N.items():
    x0, y0, x1, y1 = B[k]
    w, h = x1 - x0, y1 - y0
    if st == 'oly':
        o.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" rx=".9" fill="{GOLD_F}" stroke="{GOLD_S}" stroke-width=".3"/>')
    elif st == 'half':
        o.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" rx=".9" fill="{BOXF}"/>')
        o.append(f'<path d="M{x0:.2f} {y0:.2f}H{x1:.2f}L{x0:.2f} {y1:.2f}Z" fill="{GOLD_F}"/>')
        o.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" rx=".9" fill="none" stroke="{GOLD_S}" stroke-width=".3"/>')
    elif st == 'first':
        o.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" rx=".9" fill="{BOXF}" stroke="{ACC}" stroke-width=".35"/>')
    elif st == 'mortal':
        o.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" rx=".9" fill="none" stroke="{BOXS}" stroke-width=".22"/>')
    elif st == 'plain':
        o.append(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" rx=".9" fill="{BOXF}" stroke="{BOXS}" stroke-width=".22"/>')
    yy = y0 + PADT
    for t, kd in lines:
        lh, s = (LH_NAME, S_NAME) if kd == 'n' else (LH_SUB, S_SUB)
        base = yy + (lh + 0.66 * s) / 2
        if kd == 'n':
            fw = '700' if st in ('oly', 'half') else '600'
            o.append(f'<text x="{x:.2f}" y="{base:.2f}" text-anchor="middle" font-size="{s}" font-weight="{fw}" fill="{INK}">{t}</text>')
        else:
            o.append(f'<text x="{x:.2f}" y="{base:.2f}" text-anchor="middle" font-size="{s}" font-style="italic" fill="{SOFT}">{t}</text>')
        yy += lh
for (x, y, t, a, s, f, c) in labels:
    o.append(f'<text x="{x:.2f}" y="{y:.2f}" text-anchor="{a}" font-size="{s}" font-style="italic" fill="{c}">{t}</text>')
for k, n in badges:
    bx, by = B[k][0] - 0.5, B[k][1] + 0.1
    o.append(f'<circle cx="{bx:.2f}" cy="{by:.2f}" r="1.75" fill="{ACC}"/>')
    o.append(f'<text x="{bx:.2f}" y="{by + 0.95:.2f}" text-anchor="middle" font-size="2.68" font-weight="700" fill="#FFFFFF">{n}</text>')
o.append('</g></svg>')
svg = '\n'.join(o)

html = open(SPREAD).read()
html2 = re.sub(r'(<!-- TREE:BEGIN -->).*?(<!-- TREE:END -->)', lambda m: m.group(1) + '\n' + svg + '\n' + m.group(2), html, flags=re.S)
open(SPREAD, 'w').write(html2)
names = sum(1 for k in N if N[k][3] != 'text') + sum(1 for k in N for t, kd in N[k][2] if t.startswith('with '))
print('nodes', len(N), 'names (nodes + mothers):', names)
print('\n'.join(problems) if problems else 'no collisions')
for k in ('aphro', 'heph', 'hera', 'apollo', 'perseph', 'achilles'):
    print(k, tuple(round(v, 1) for v in B[k]))

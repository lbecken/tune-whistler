#!/usr/bin/env python3
"""Generator for spreads/p5-c27-s2-parthenon-architecture.html (Chapter 27, spread 2).
All measurements from research/27-acropolis.md (verified log)."""
import math, html

P = 'p5c27s2'
OUT = '/home/user/tune-whistler/greek-book/spreads/p5-c27-s2-parthenon-architecture.html'

INK = '#1E1A17'; SOFT = '#5A5048'; TC = '#B9502B'; ACC = '#1D5C85'
LINE = '#6E6255'; MARBLE = '#EFE8DA'; MARBLE2 = '#E4DAC6'; MARBLE3 = '#D6CAB2'

def f(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')

def pts(seq):
    return ' '.join(f'{f(x)},{f(y)}' for x, y in seq)

def text(x, y, s, cls, anchor=None, extra=''):
    a = f' text-anchor="{anchor}"' if anchor else ''
    return f'<text x="{f(x)}" y="{f(y)}" class="{P}-{cls}"{a}{extra}>{s}</text>'

def lines(x, y, rows, cls, lh, anchor=None):
    out = []
    for i, r in enumerate(rows):
        out.append(text(x, y + i * lh, r, cls, anchor))
    return '\n'.join(out)

def badge(x, y, n, r=2.05):
    return (f'<circle cx="{f(x)}" cy="{f(y)}" r="{r}" class="{P}-bd"/>'
            f'<text x="{f(x)}" y="{f(y + 0.95)}" class="{P}-bn" text-anchor="middle">{n}</text>')

# =====================================================================
# 1. ELEVATION, EXAGGERATED (190 x 118 mm)
# =====================================================================
def elevation():
    W, H = 190, 118
    s = 3.9             # mm per metre
    k = 20              # exaggeration of the refinements
    cx, Y0 = 95.5, 94.0
    X = lambda xm: cx + xm * s
    Y = lambda ym: Y0 - ym * s
    hw = 16.1
    Rf = 0.069 * k; Re = 0.052 * k; L = 0.07 * k; E = 0.018 * k
    fl = lambda x: Rf * (1 - (x / hw) ** 2)
    en = lambda x: 10.43 + Re * (1 - (x / hw) ** 2)
    axes = [-14.405, -10.725, -6.435, -2.145, 2.145, 6.435, 10.725, 14.405]
    o = []
    o.append(f'<svg class="{P}-elev" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" role="img" aria-labelledby="{P}-et {P}-ed">')
    o.append(f'<title id="{P}-et">The east front of the Parthenon, with its refinements exaggerated</title>')
    o.append(f'<desc id="{P}-ed">Front view of the Parthenon: three steps, eight Doric columns, the beams above them and a triangular gable. The steps and beams bow upward in the middle, the columns lean in and swell, and the two corner columns are thicker and closer to their neighbors, all drawn twenty times bigger than in reality. A small true-proportion drawing of the same front sits at top right.</desc>')
    o.append(f'<defs><linearGradient id="{P}-cg" x1="0" y1="0" x2="1" y2="0">'
             f'<stop offset="0" stop-color="#E2D8C3"/><stop offset=".32" stop-color="#F6F1E6"/>'
             f'<stop offset=".7" stop-color="#E6DCC8"/><stop offset="1" stop-color="#CFC2A9"/></linearGradient>'
             f'<marker id="{P}-ar" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="{TC}"/></marker></defs>')
    def band(x0, x1, top, bot, n=60):
        up = [(X(x0 + (x1 - x0) * i / n), Y(top(x0 + (x1 - x0) * i / n))) for i in range(n + 1)]
        dn = [(X(x1 - (x1 - x0) * i / n), Y(bot(x1 - (x1 - x0) * i / n))) for i in range(n + 1)]
        return up + dn
    for half, dtop, dbot, col in [(hw + 1.4, 1.0, 1.5, MARBLE3), (hw + 0.7, 0.5, 1.0, MARBLE2), (hw, 0.0, 0.5, MARBLE)]:
        o.append(f'<polygon points="{pts(band(-half, half, lambda x, d=dtop: fl(x) - d, lambda x, d=dbot: fl(x) - d))}" fill="{col}" stroke="{LINE}" stroke-width=".22"/>')
    tops = []; geo = []
    for a in axes:
        corner = abs(a) > 14
        db = 1.95 + 0.04 * (k - 1) if corner else 1.91
        rb = db / 2; rt = rb * 0.79
        bx, by = a, fl(a)
        tx = a - L * a / 14.405
        ty = en(tx) - 0.95
        tops.append(tx); geo.append((bx, by, tx, ty, rb, rt))
        n = 40
        left, right = [], []
        for i in range(n + 1):
            t = i / n
            cxm = bx + (tx - bx) * t; cym = by + (ty - by) * t
            r = rb + (rt - rb) * t + E * math.sin(math.pi * t)
            left.append((X(cxm - r), Y(cym))); right.append((X(cxm + r), Y(cym)))
        o.append(f'<polygon points="{pts(left + right[::-1])}" fill="url(#{P}-cg)" stroke="{LINE}" stroke-width=".22"/>')
        for u in (-0.84, -0.6, -0.33, 0, 0.33, 0.6, 0.84):
            fp = []
            for i in range(0, n + 1, 4):
                t = i / n
                cxm = bx + (tx - bx) * t; cym = by + (ty - by) * t
                r = rb + (rt - rb) * t + E * math.sin(math.pi * t)
                fp.append((X(cxm + u * r), Y(cym)))
            o.append(f'<polyline points="{pts(fp)}" fill="none" stroke="#C9BCA3" stroke-width=".14"/>')
        e0 = ty; e1 = ty + 0.5; a1 = en(tx)
        ech = [(X(tx - rt), Y(e0)), (X(tx - rt - 0.42), Y(e1)), (X(tx + rt + 0.42), Y(e1)), (X(tx + rt), Y(e0))]
        o.append(f'<polygon points="{pts(ech)}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
        o.append(f'<rect x="{f(X(tx - rt - 0.5))}" y="{f(Y(a1))}" width="{f((2 * rt + 1.0) * s)}" height="{f((a1 - e1) * s)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
    ex0, ex1 = -15.95, 15.95
    o.append(f'<polygon points="{pts(band(ex0, ex1, lambda x: en(x) + 1.35, lambda x: en(x)))}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
    o.append(f'<polygon points="{pts(band(ex0, ex1, lambda x: en(x) + 2.75, lambda x: en(x) + 1.35))}" fill="#E9E1D0" stroke="{LINE}" stroke-width=".22"/>')
    o.append(f'<polygon points="{pts(band(-16.45, 16.45, lambda x: en(x) + 3.30, lambda x: en(x) + 2.75))}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
    tw = 0.86
    trig = [ex0 + tw / 2]
    for i in range(7):
        if i > 0:
            trig.append(tops[i])
        trig.append((tops[i] + tops[i + 1]) / 2)
    trig.append(ex1 - tw / 2)
    for t in trig:
        yb = en(t) + 1.35; yt = en(t) + 2.75
        o.append(f'<rect x="{f(X(t - tw / 2))}" y="{f(Y(yt))}" width="{f(tw * s)}" height="{f((yt - yb) * s)}" fill="#CDBFA5" stroke="{LINE}" stroke-width=".18"/>')
        for g in (-0.15, 0.15):
            o.append(f'<line x1="{f(X(t + g))}" y1="{f(Y(yt) + .5)}" x2="{f(X(t + g))}" y2="{f(Y(yb))}" stroke="#A89A80" stroke-width=".2"/>')
    c0 = en(-16.45) + 3.30; apex = 17.95 + Re
    tymp = [(X(-15.6), Y(en(-15.6) + 3.30)), (X(0), Y(apex - 0.62)), (X(15.6), Y(en(15.6) + 3.30))]
    o.append(f'<polygon points="{pts(tymp)}" fill="#E6DDCB" stroke="none"/>')
    rake_o = [(X(-16.45), Y(c0)), (X(0), Y(apex)), (X(16.45), Y(c0))]
    rake_i = [(X(15.25), Y(en(15.25) + 3.30)), (X(0), Y(apex - 0.62)), (X(-15.25), Y(en(-15.25) + 3.30))]
    o.append(f'<polygon points="{pts(rake_o + rake_i)}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
    o.append(text(X(0), Y(15.2), 'sculpture left out', 'ghost', 'middle'))
    # overlays
    o.append(f'<line x1="{f(X(-hw))}" y1="{f(Y(0))}" x2="{f(X(hw))}" y2="{f(Y(0))}" class="{P}-ref"/>')
    o.append(f'<polyline points="{pts([(X(-hw + 2 * hw * i / 80), Y(fl(-hw + 2 * hw * i / 80))) for i in range(81)])}" class="{P}-hl"/>')
    o.append(f'<line x1="{f(X(-16.45))}" y1="{f(Y(c0))}" x2="{f(X(16.45))}" y2="{f(Y(c0))}" class="{P}-ref"/>')
    o.append(f'<polyline points="{pts([(X(-16.45 + 32.9 * i / 80), Y(en(-16.45 + 32.9 * i / 80) + 3.30)) for i in range(81)])}" class="{P}-hl"/>')
    def axis_at(idx, y):
        bx, by, tx, ty, rb, rt = geo[idx]
        return bx + (tx - bx) * (y - by) / (ty - by)
    for idx, a in enumerate(axes):
        y_top = 10.43 + (7.6 if abs(a) > 14 else 0.4)
        cls = 'ax' if abs(a) > 14 else 'axs'
        o.append(f'<line x1="{f(X(a))}" y1="{f(Y(fl(a)))}" x2="{f(X(axis_at(idx, y_top)))}" y2="{f(Y(y_top))}" class="{P}-{cls}"/>')
    # entasis straight edge on column 7 (right side)
    bx, by, tx, ty, rb, rt = geo[6]
    o.append(f'<line x1="{f(X(bx + rb))}" y1="{f(Y(by))}" x2="{f(X(tx + rt))}" y2="{f(Y(ty))}" class="{P}-ref2"/>')
    # rise arrow
    o.append(f'<line x1="{f(X(0))}" y1="{f(Y(0) - .2)}" x2="{f(X(0))}" y2="{f(Y(Rf) + .9)}" stroke="{TC}" stroke-width=".3" marker-end="url(#{P}-ar)"/>')
    # spacing dimensions
    dy = Y(-1.5) + 4.0
    def dim(x0, x1, y, lab):
        r = [f'<line x1="{f(x0)}" y1="{f(y)}" x2="{f(x1)}" y2="{f(y)}" class="{P}-dim"/>']
        for xx in (x0, x1):
            r.append(f'<line x1="{f(xx)}" y1="{f(y - 1.2)}" x2="{f(xx)}" y2="{f(y + 1.2)}" class="{P}-dim"/>')
        r.append(text((x0 + x1) / 2, y + 3.5, lab, 'dl', 'middle'))
        return '\n'.join(r)
    for a0, a1, lab in [(axes[0], axes[1], '3.68 m'), (axes[1], axes[2], '4.29 m'), (axes[6], axes[7], '3.68 m'), (axes[5], axes[6], '4.29 m')]:
        o.append(dim(X(a0), X(a1), dy, lab))
        for aa in (a0, a1):
            o.append(f'<line x1="{f(X(aa))}" y1="{f(Y(-1.5) + .6)}" x2="{f(X(aa))}" y2="{f(dy + 1.2)}" class="{P}-dimx"/>')
    o.append(text(X(0), dy + 0.9, 'between column centers', 'dl', 'middle'))
    # headings
    o.append(text(0, 4.2, 'The east front, with its refinements', 'h'))
    o.append(f'<rect x="0" y="7.0" width="36.5" height="6" fill="{TC}"/>')
    o.append(text(1.8, 11.45, 'EXAGGERATED', 'ex'))
    o.append(lines(39.5, 9.4, ['Curves, tilts and swellings drawn 20 times bigger',
                               'than real, so you can see them.'], 'it', 3.3))
    def lead(x0, y0, x1, y1):
        return (f'<polyline points="{pts([(x0, y0), (x1, y1)])}" class="{P}-ld"/>'
                f'<circle cx="{f(x1)}" cy="{f(y1)}" r=".55" class="{P}-dot"/>')
    def callout(x, y, n, title_rows, body, anchor_right=False):
        r = [badge(x + 1.9, y - .9, n, r=1.9)]
        for i, tr in enumerate(title_rows):
            r.append(text(x + 4.8, y + i * 3.4, tr, 't'))
        r.append(lines(x, y + 3.9 + (len(title_rows) - 1) * 3.4, body, 'c', 3.15))
        return '\n'.join(r)
    # left callouts (x 0..29)
    o.append(callout(0, 33.0, 2, ['Beams curve'], ['The entablature rises', 'about 5 cm across the', 'front. (Penrose 1888)']))
    o.append(lead(27.6, 35.0, X(-12.5), Y(en(-12.5) + 3.30)))
    o.append(callout(0, 53.0, 3, ['Columns lean in'], ['About 7 cm over their', '10.4 m height: 1 in 150.', 'Extended, they would', 'meet about 2 km up.', '(Penrose 1888)']))
    o.append(lead(29.4, 55.0, X(axis_at(0, 6.5)), Y(6.5)))
    o.append(callout(0, 80.0, 1, ['Floor bows up'], ['The top step rises about', '7 cm in the middle of the', '31 m front and 11 cm', 'along the 69.5 m sides.', '(Penrose 1888)']))
    o.append(lead(29.8, 82.0, X(-5.5), Y(fl(-5.5)) - .1))
    # right callouts (x 162..190)
    RX = 162.0
    o.append(callout(RX, 50.0, 4, ['Columns swell'], ['A slight bulge, called', 'entasis: about 18 mm', 'on a column over 10 m', 'tall. (Goriely 2025,', 'from Penrose)']))
    bx, by, tx, ty, rb, rt = geo[6]
    tm = 0.5; ym = by + (ty - by) * tm; xm = bx + (tx - bx) * tm + rb + (rt - rb) * tm + E
    o.append(lead(RX - .8, 52.0, X(xm), Y(ym)))
    o.append(callout(RX, 73.5, 5, ['Corner columns'], ['are thicker: 1.95 m,', 'the rest 1.91 m. They', 'stand closer: 3.68 m', 'from the next column,', 'not 4.29 m. (Perseus', 'Building Catalog)']))
    bx, by, tx, ty, rb, rt = geo[7]
    xm = bx + (tx - bx) * 0.3 + rb + (rt - rb) * 0.3 + E * math.sin(math.pi * .3); ym = by + (ty - by) * 0.3
    o.append(lead(RX - .8, 75.5, X(xm), Y(ym)))
    # bottom right: triglyph reason
    o.append(lines(RX, 102.0, ['Why closer? Vitruvius:', '“at the corner columns', 'triglyphs are placed at', 'the outside edges” (4.3,', 'tr. Morgan), so the end', 'columns move inward.'], 'c', 3.15))
    tgx = X(15.95 - .43); tgy = Y(en(15.5) + 2.05)
    o.append(f'<polyline points="{pts([(tgx + .2, tgy), (RX - .5, tgy - 2.2)])}" class="{P}-ld"/>')
    o.append(f'<circle cx="{f(tgx)}" cy="{f(tgy)}" r=".55" class="{P}-dot"/>')
    o.append(text(RX, tgy - 1.4, 'corner triglyph', 'dl'))
    # scale bar
    sx, sy = 0, 113.5
    o.append(f'<rect x="{sx}" y="{sy}" width="{f(5 * s)}" height="1" fill="{INK}"/>')
    o.append(f'<rect x="{f(sx + 5 * s)}" y="{sy}" width="{f(5 * s)}" height="1" fill="none" stroke="{INK}" stroke-width=".22"/>')
    for i, lab in enumerate(['0', '5', '10 m']):
        o.append(text(sx + i * 5 * s, sy - 1.2, lab, 'sc', 'middle' if i == 1 else ('start' if i == 0 else 'middle')))
    o.append(lines(sx + 10 * s + 6, sy - 1.0, ['Building to scale;', 'refinements × 20'], 'sc', 2.9))
    # inset
    s2 = 1.0; ix, iy = 163.5, 30.0
    IX = lambda xm: ix + xm * s2; IY = lambda ym: iy - ym * s2
    o.append(text(145.0, 4.2, 'True proportions', 't'))
    o.append(lines(145.0, 8.1, ['Not exaggerated: the curves vanish.'], 'c', 3.15))
    for half, d0, d1, col in [(16.84, 1.0, 1.5, MARBLE3), (16.14, .5, 1.0, MARBLE2), (15.44, 0, .5, MARBLE)]:
        o.append(f'<rect x="{f(IX(-half))}" y="{f(IY(-d0))}" width="{f(2 * half * s2)}" height="{f((d1 - d0) * s2)}" fill="{col}" stroke="{LINE}" stroke-width=".15"/>')
    for a in axes:
        db = 1.95 if abs(a) > 14 else 1.91
        rb = db / 2; rt = rb * .79
        o.append(f'<polygon points="{pts([(IX(a - rb), IY(0)), (IX(a - rt), IY(9.5)), (IX(a + rt), IY(9.5)), (IX(a + rb), IY(0))])}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".15"/>')
        o.append(f'<rect x="{f(IX(a - rt - .45))}" y="{f(IY(10.43))}" width="{f((2 * rt + .9) * s2)}" height="{f(.93 * s2)}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".12"/>')
    o.append(f'<rect x="{f(IX(-15.95))}" y="{f(IY(13.73))}" width="{f(31.9 * s2)}" height="{f(3.3 * s2)}" fill="#E9E1D0" stroke="{LINE}" stroke-width=".15"/>')
    o.append(f'<polygon points="{pts([(IX(-16.45), IY(13.73)), (IX(0), IY(17.95)), (IX(16.45), IY(13.73))])}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".15"/>')
    dx = IX(18.2)
    o.append(f'<line x1="{f(dx)}" y1="{f(IY(0))}" x2="{f(dx)}" y2="{f(IY(17.95))}" class="{P}-dim"/>')
    for yy in (0, 17.95):
        o.append(f'<line x1="{f(dx - 1)}" y1="{f(IY(yy))}" x2="{f(dx + 1)}" y2="{f(IY(yy))}" class="{P}-dim"/>')
    o.append(text(dx + 1.3, IY(10.5), 'about', 'dl'))
    o.append(text(dx + 1.3, IY(10.5) + 3, '18 m', 'dl'))
    o.append(f'<line x1="{f(IX(-15.44))}" y1="{f(IY(-1.5) + 2.0)}" x2="{f(IX(15.44))}" y2="{f(IY(-1.5) + 2.0)}" class="{P}-dim"/>')
    for xx in (-15.44, 15.44):
        o.append(f'<line x1="{f(IX(xx))}" y1="{f(IY(-1.5) + 1.0)}" x2="{f(IX(xx))}" y2="{f(IY(-1.5) + 3.0)}" class="{P}-dim"/>')
    o.append(text(ix, IY(-1.5) + 5.4, '30.88 m (top step)', 'dl', 'middle'))
    o.append('</svg>')
    return '\n'.join(o)


# =====================================================================
# 2. PLAN, 4 x 9 (93 x 44 mm)
# =====================================================================
def plan():
    W, H = 93, 46
    s = 1.15
    x0, y0 = 5.5, 5.0      # west end, north side of the top step
    L, B = 69.50, 30.88
    o = [f'<svg class="{P}-plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" role="img" aria-labelledby="{P}-pt">',
         f'<title id="{P}-pt">Plan of the Parthenon top step divided into 4 by 9 equal squares, with the 46 outer columns</title>']
    o.append(f'<rect x="{x0}" y="{y0}" width="{f(L * s)}" height="{f(B * s)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
    u = L / 9
    for i in range(1, 9):
        o.append(f'<line x1="{f(x0 + i * u * s)}" y1="{y0}" x2="{f(x0 + i * u * s)}" y2="{f(y0 + B * s)}" class="{P}-grid"/>')
    for j in range(1, 4):
        o.append(f'<line x1="{x0}" y1="{f(y0 + j * u * s)}" x2="{f(x0 + L * s)}" y2="{f(y0 + j * u * s)}" class="{P}-grid"/>')
    # inner building (schematic)
    o.append(f'<rect x="{f(x0 + 8.5 * s)}" y="{f(y0 + 6.2 * s)}" width="{f(52.5 * s)}" height="{f(18.5 * s)}" fill="none" stroke="{SOFT}" stroke-width=".22" stroke-dasharray=".9 .7"/>')
    o.append(f'<line x1="{f(x0 + 27 * s)}" y1="{f(y0 + 6.2 * s)}" x2="{f(x0 + 27 * s)}" y2="{f(y0 + 24.7 * s)}" stroke="{SOFT}" stroke-width=".22" stroke-dasharray=".9 .7"/>')
    o.append(text(x0 + 17.75 * s, y0 + 14.6 * s, 'treasury?', 'pl', 'middle'))
    o.append(text(x0 + 44 * s, y0 + 14.6 * s, 'statue of Athena', 'pl', 'middle'))
    # columns
    flank = [1.035, 4.725] + [4.725 + 4.29 * i for i in range(1, 15)] + [68.465]
    front = [1.035, 4.715, 9.005, 13.295, 17.585, 21.875, 26.165, 29.845]
    cols = set()
    for xx in flank:
        cols.add((round(xx, 3), 1.035)); cols.add((round(xx, 3), 29.845))
    for yy in front:
        cols.add((1.035, round(yy, 3))); cols.add((68.465, round(yy, 3)))
    for xx, yy in sorted(cols):
        corner = xx in (1.035, 68.465) and yy in (1.035, 29.845)
        r = (0.975 if corner else 0.955) * s
        o.append(f'<circle cx="{f(x0 + xx * s)}" cy="{f(y0 + yy * s)}" r="{f(r)}" fill="{ACC}"/>')
    # labels: 9 units along, 4 across
    for i in range(9):
        o.append(text(x0 + (i + .5) * u * s, y0 - 1.4, str(i + 1), 'gn', 'middle'))
    for j in range(4):
        o.append(text(x0 - 2.2, y0 + (j + .5) * u * s + .9, str(j + 1), 'gn', 'middle'))
    o.append(text(x0, y0 + B * s + 4.6, 'WEST', 'pd'))
    o.append(text(x0 + L * s, y0 + B * s + 4.6, 'EAST · ENTRANCE', 'pd', 'end'))
    o.append(text(x0 + L * s / 2, y0 + B * s + 4.6, '69.50 m', 'pd', 'middle'))
    o.append(text(x0 + L * s + 2.0, y0 + B * s / 2 + 1, '30.88 m', 'pd', 'middle', f' transform="rotate(90 {f(x0 + L * s + 2.0)} {f(y0 + B * s / 2 + 1)})"'))
    o.append('</svg>')
    return '\n'.join(o)


# =====================================================================
# 3. DRUMS AND CLAMPS (77 x 50 mm)
# =====================================================================
def drums():
    W, H = 77, 44
    o = [f'<svg class="{P}-drum" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" role="img" aria-labelledby="{P}-dt">',
         f'<title id="{P}-dt">How the blocks were joined: column drums stacked on a central wooden pin, and wall blocks held by an iron clamp set in lead</title>']
    o.append(f'<defs><linearGradient id="{P}-dg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#DDD2BC"/><stop offset=".35" stop-color="#F6F1E6"/><stop offset="1" stop-color="#CBBEA4"/></linearGradient></defs>')
    cx, rx, ry = 15.5, 11.0, 3.4
    def drum(ytop, h):
        r = []
        r.append(f'<path d="M{f(cx - rx)},{f(ytop)} L{f(cx - rx)},{f(ytop + h)} A{rx},{ry} 0 0 0 {f(cx + rx)},{f(ytop + h)} L{f(cx + rx)},{f(ytop)} Z" fill="url(#{P}-dg)" stroke="{LINE}" stroke-width=".22"/>')
        for k in range(1, 12):
            ang = math.pi * k / 12
            xx = cx - rx * math.cos(ang); yy = ry * math.sin(ang)
            r.append(f'<line x1="{f(xx)}" y1="{f(ytop + yy)}" x2="{f(xx)}" y2="{f(ytop + h + yy)}" stroke="#C9BCA3" stroke-width=".14"/>')
        r.append(f'<ellipse cx="{cx}" cy="{f(ytop)}" rx="{rx}" ry="{ry}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
        return r
    # lower drum
    o += drum(30.5, 10)
    # wooden plug + pin in the lower drum's top face
    o.append(f'<polygon points="{pts([(cx - 2.6, 30.5), (cx, 29.4), (cx + 2.6, 30.5), (cx, 31.6)])}" fill="#A9774C" stroke="#6F4A2C" stroke-width=".18"/>')
    o.append(f'<rect x="{f(cx - .45)}" y="24.0" width=".9" height="6.4" fill="#8A5E37"/>')
    # upper drum, lifted
    o += drum(9.5, 9.5)
    o.append(f'<line x1="{f(cx - rx - 1.2)}" y1="21.5" x2="{f(cx - rx - 1.2)}" y2="27.5" stroke="{SOFT}" stroke-width=".25" marker-end="url(#{P}-ar2)"/>')
    o.insert(2, f'<defs><marker id="{P}-ar2" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="{SOFT}"/></marker></defs>')
    # labels for drums
    o.append(text(0, 3.4, 'Column drums', 't'))
    o.append(f'<polyline points="{pts([(cx + 3, 27.0), (31.5, 27.0)])}" class="{P}-ld"/>')
    o.append(f'<circle cx="{f(cx + .6)}" cy="27.0" r=".5" class="{P}-dot"/>')
    o.append(lines(32.3, 26.2, ['cedar-wood', 'centering pin'], 'c', 3.0))
    
    # blocks with a clamp (right)
    bx, by = 47.0, 22.0
    def block(x, y, w, h, d):
        r = []
        top = [(x, y), (x + w, y), (x + w + d, y - d * .55), (x + d, y - d * .55)]
        side = [(x + w, y), (x + w + d, y - d * .55), (x + w + d, y - d * .55 + h), (x + w, y + h)]
        r.append(f'<polygon points="{pts(top)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
        r.append(f'<rect x="{f(x)}" y="{f(y)}" width="{w}" height="{h}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
        r.append(f'<polygon points="{pts(side)}" fill="{MARBLE3}" stroke="{LINE}" stroke-width=".22"/>')
        return r
    o += block(bx, by, 12, 9, 9)
    o += block(bx + 12, by, 12, 9, 9)
    # clamp channel across the joint, lead filling, iron bar
    cyy = by - 2.5
    o.append(f'<polygon points="{pts([(bx + 6.5, cyy + .9), (bx + 18.5, cyy + .9), (bx + 20.3, cyy - .1), (bx + 8.3, cyy - .1)])}" fill="#9AA0A3" stroke="#5E6468" stroke-width=".2"/>')
    o.append(f'<line x1="{f(bx + 8.0)}" y1="{f(cyy + .4)}" x2="{f(bx + 18.8)}" y2="{f(cyy + .4)}" stroke="#3E3833" stroke-width=".7"/>')
    o.append(text(bx - 1.0, 3.4, 'Wall blocks', 't'))
    o.append(f'<polyline points="{pts([(bx + 13.5, cyy + .4), (bx + 13.5, 9.6)])}" class="{P}-ld"/>')
    o.append(f'<circle cx="{f(bx + 13.5)}" cy="{f(cyy + .4)}" r=".5" class="{P}-dot"/>')
    o.append(lines(bx - 1.0, 7.4, ['iron clamp sealed in lead'], 'c', 3.0))
    o.append(lines(bx - 1.0, 36.4, ['Joints fit so closely that', 'no mortar was needed.'], 'c', 3.0))
    o.append('</svg>')
    return '\n'.join(o)


# =====================================================================
# 4. THE THREE ORDERS (190 x 54 mm)
# =====================================================================
def orders():
    W, H = 190, 46
    G = 45.0        # ground line
    o = [f'<svg class="{P}-ord" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" role="img" aria-labelledby="{P}-ot">',
         f'<title id="{P}-ot">The three orders side by side: Doric with no base and a plain capital, Ionic with a base and scroll capital, Corinthian with a bell capital of acanthus leaves</title>']
    o.append(f'<defs><linearGradient id="{P}-og" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E0D6C0"/><stop offset=".35" stop-color="#F6F1E6"/><stop offset=".75" stop-color="#E4DAC6"/><stop offset="1" stop-color="#CDBFA5"/></linearGradient></defs>')
    def shaft(cx, y_bot, y_top, rb, rt, nfl, fillet):
        r = [f'<polygon points="{pts([(cx - rb, y_bot), (cx - rt, y_top), (cx + rt, y_top), (cx + rb, y_bot)])}" fill="url(#{P}-og)" stroke="{LINE}" stroke-width=".22"/>']
        for k in range(1, nfl):
            u = -math.cos(math.pi * k / nfl)
            r.append(f'<line x1="{f(cx + u * rb)}" y1="{f(y_bot)}" x2="{f(cx + u * rt)}" y2="{f(y_top)}" stroke="#BFB197" stroke-width="{".3" if fillet else ".16"}"/>')
            if fillet:
                r.append(f'<line x1="{f(cx + u * rb)}" y1="{f(y_bot)}" x2="{f(cx + u * rt)}" y2="{f(y_top)}" stroke="#F4EEE2" stroke-width=".12"/>')
        return r
    def ent(cx, y, w, kind):
        r = []
        ah = 3.7 if kind == 'D' else 3.3
        fh = 4.3 if kind == 'D' else 3.7
        ch = 2.0
        xl = cx - w / 2
        # architrave
        r.append(f'<rect x="{f(xl)}" y="{f(y - ah)}" width="{f(w)}" height="{ah}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
        if kind != 'D':
            for b in (1, 2):
                r.append(f'<line x1="{f(xl)}" y1="{f(y - ah * b / 3)}" x2="{f(xl + w)}" y2="{f(y - ah * b / 3)}" stroke="{LINE}" stroke-width=".18"/>')
        # frieze
        fy = y - ah - fh
        r.append(f'<rect x="{f(xl)}" y="{f(fy)}" width="{f(w)}" height="{fh}" fill="#E9E1D0" stroke="{LINE}" stroke-width=".22"/>')
        if kind == 'D':
            tw = 2.2
            for t in (xl + tw / 2, cx - 6.1, cx, cx + 6.1, xl + w - tw / 2):
                pass
            spots = [cx - w / 2 + 1.1, cx - w / 4 + .55, cx, cx + w / 4 - .55, cx + w / 2 - 1.1]
            for t in spots:
                if abs(t - cx) > w / 2: continue
                r.append(f'<rect x="{f(t - tw / 2)}" y="{f(fy)}" width="{tw}" height="{fh}" fill="#CDBFA5" stroke="{LINE}" stroke-width=".18"/>')
                for g in (-.45, .45):
                    r.append(f'<line x1="{f(t + g)}" y1="{f(fy + .5)}" x2="{f(t + g)}" y2="{f(fy + fh)}" stroke="#A89A80" stroke-width=".25"/>')
        else:
            # continuous frieze: a hint of a procession in low relief
            for i in range(9):
                px = xl + 2.2 + i * (w - 4.4) / 8
                r.append(f'<ellipse cx="{f(px)}" cy="{f(fy + 1.2)}" rx=".55" ry=".6" fill="#D2C5AC"/>')
                r.append(f'<path d="M{f(px - .9)},{f(fy + fh - .4)} L{f(px - .5)},{f(fy + 1.9)} L{f(px + .5)},{f(fy + 1.9)} L{f(px + .9)},{f(fy + fh - .4)} Z" fill="#D2C5AC"/>')
        # cornice
        cy = fy - ch
        r.append(f'<polygon points="{pts([(xl - 1.2, fy), (xl - 1.6, cy + .7), (xl - 1.6, cy), (xl + w + 1.6, cy), (xl + w + 1.6, cy + .7), (xl + w + 1.2, fy)])}" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
        return r, cy, fy, y - ah / 2
    out_labels = []
    def label(x, y, tx, ty, rows):
        r = [f'<polyline points="{pts([(tx, ty), (x - 1.0, ty if abs(ty - y) < .01 else y)])}" class="{P}-ld"/>' if False else '']
        r.append(f'<polyline points="{pts([(tx, ty), (x - 1.2, y - .9)])}" class="{P}-ld"/>')
        r.append(f'<circle cx="{f(tx)}" cy="{f(ty)}" r=".5" class="{P}-dot"/>')
        r.append(lines(x, y, rows, 'c', 3.0))
        return r

    # ---- DORIC (zone 0..62) ----
    cx = 17.5; rb = 3.4; rt = 2.7; top_ent = 12.6
    cap_top = top_ent
    o += shaft(cx, G, cap_top + 3.4, rb, rt, 10, False)
    # echinus + abacus
    o.append(f'<path d="M{f(cx - rt)},{f(cap_top + 3.4)} C{f(cx - rt - .3)},{f(cap_top + 2.2)} {f(cx - rt - 1.6)},{f(cap_top + 1.9)} {f(cx - rt - 1.7)},{f(cap_top + 1.6)} L{f(cx + rt + 1.7)},{f(cap_top + 1.6)} C{f(cx + rt + 1.6)},{f(cap_top + 1.9)} {f(cx + rt + .3)},{f(cap_top + 2.2)} {f(cx + rt)},{f(cap_top + 3.4)} Z" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
    o.append(f'<rect x="{f(cx - rt - 1.9)}" y="{f(cap_top)}" width="{f(2 * rt + 3.8)}" height="1.6" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
    e, cy, fy, ay = ent(cx, top_ent, 27, 'D')
    o += e
    o.append(f'<line x1="2" y1="{G}" x2="58" y2="{G}" stroke="{LINE}" stroke-width=".3"/>')
    LXd = 37.2
    o += label(LXd, 4.4, cx + 9.0, fy + 2.2, ['frieze of triglyphs', 'and metopes'])
    o += label(LXd, 15.8, cx + rt + 1.4, cap_top + 2.4, ['plain cushion capital'])
    o += label(LXd, 25.0, cx + 1.6, 30, ['usually 20 sharp-edged', 'flutes (Vitruvius)'])
    o += label(LXd, 39.4, cx + rb - .3, G - .4, ['no base: the shaft', 'stands on the step'])

    # ---- IONIC (zone 64..126) ----
    cx = 81.0; rb = 2.65; rt = 2.2
    top_ent = 12.6
    cap = top_ent      # abacus top
    o += shaft(cx, G - 2.6, cap + 3.3, rb, rt, 12, True)
    # base: torus-scotia-torus
    o.append(f'<rect x="{f(cx - rb - 1.3)}" y="{f(G - 1.2)}" width="{f(2 * rb + 2.6)}" height="1.2" rx=".6" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
    o.append(f'<rect x="{f(cx - rb - .5)}" y="{f(G - 2.0)}" width="{f(2 * rb + 1.0)}" height=".8" fill="{MARBLE}" stroke="{LINE}" stroke-width=".2"/>')
    o.append(f'<rect x="{f(cx - rb - .9)}" y="{f(G - 2.8)}" width="{f(2 * rb + 1.8)}" height=".9" rx=".45" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".2"/>')
    # volute capital
    o.append(f'<rect x="{f(cx - 5.4)}" y="{f(cap + .6)}" width="10.8" height="1.6" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
    o.append(f'<rect x="{f(cx - 4.2)}" y="{f(cap)}" width="8.4" height=".7" fill="{MARBLE}" stroke="{LINE}" stroke-width=".2"/>')
    for sgn in (-1, 1):
        vx = cx + sgn * 4.6; vy = cap + 3.0
        o.append(f'<circle cx="{f(vx)}" cy="{f(vy)}" r="1.75" fill="{MARBLE}" stroke="{LINE}" stroke-width=".22"/>')
        sp = []
        for i in range(60):
            th = i / 59 * 4 * math.pi
            rr = 1.55 * (1 - i / 66)
            sp.append((vx + sgn * rr * math.cos(th), vy + rr * math.sin(th)))
        o.append(f'<polyline points="{pts(sp)}" fill="none" stroke="{LINE}" stroke-width=".16"/>')
    # egg moulding hint
    for i in range(5):
        o.append(f'<ellipse cx="{f(cx - 2.4 + i * 1.2)}" cy="{f(cap + 2.85)}" rx=".42" ry=".55" fill="#D8CCB4" stroke="{LINE}" stroke-width=".1"/>')
    e, cy, fy, ay = ent(cx, top_ent, 26, 'I')
    o += e
    o.append(f'<line x1="66" y1="{G}" x2="122" y2="{G}" stroke="{LINE}" stroke-width=".3"/>')
    LXi = 100.4
    o += label(LXi, 3.6, cx + 8.5, fy + 1.9, ['continuous frieze'])
    o += label(LXi, 9.8, cx + 10.5, top_ent - 1.6, ['architrave in', 'three bands'])
    o += label(LXi, 18.6, cx + 6.2, cap + 3.0, ['scroll (volute)', 'capital'])
    o += label(LXi, 27.4, cx + 1.4, 31, ['24 flutes with flat', 'strips between', '(Vitruvius)'])
    o += label(LXi, 41.6, cx + rb + 1.2, G - .6, ['molded base'])

    # ---- CORINTHIAN (zone 128..190) ----
    cx = 145.0; rb = 2.6; rt = 2.15
    top_ent = 12.6
    cap = top_ent
    bell_b = cap + 7.0
    o += shaft(cx, G - 2.6, bell_b, rb, rt, 12, True)
    o.append(f'<rect x="{f(cx - rb - 1.3)}" y="{f(G - 1.2)}" width="{f(2 * rb + 2.6)}" height="1.2" rx=".6" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".22"/>')
    o.append(f'<rect x="{f(cx - rb - .5)}" y="{f(G - 2.0)}" width="{f(2 * rb + 1.0)}" height=".8" fill="{MARBLE}" stroke="{LINE}" stroke-width=".2"/>')
    o.append(f'<rect x="{f(cx - rb - .9)}" y="{f(G - 2.8)}" width="{f(2 * rb + 1.8)}" height=".9" rx=".45" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".2"/>')
    # bell
    o.append(f'<path d="M{f(cx - rt)},{f(bell_b)} L{f(cx - 3.9)},{f(cap + 1.1)} L{f(cx + 3.9)},{f(cap + 1.1)} L{f(cx + rt)},{f(bell_b)} Z" fill="{MARBLE2}" stroke="{LINE}" stroke-width=".2"/>')
    # acanthus leaves: a symmetric leaf with a midrib and lobed tip, two rows
    def leaf(lx, ly, h, w, tip=.9):
        p = (f'M{f(lx - w / 2)},{f(ly)} C{f(lx - w * .62)},{f(ly - h * .45)} {f(lx - w * .55)},{f(ly - h * .8)} {f(lx - w * .1)},{f(ly - h)} '
             f'C{f(lx - w * .05)},{f(ly - h * (1 - tip * .25))} {f(lx + w * .05)},{f(ly - h * (1 - tip * .25))} {f(lx + w * .1)},{f(ly - h)} '
             f'C{f(lx + w * .55)},{f(ly - h * .8)} {f(lx + w * .62)},{f(ly - h * .45)} {f(lx + w / 2)},{f(ly)} Z')
        return (f'<path d="{p}" fill="#E6DCC7" stroke="{LINE}" stroke-width=".17"/>'
                f'<line x1="{f(lx)}" y1="{f(ly - .2)}" x2="{f(lx)}" y2="{f(ly - h * .8)}" stroke="#B5A78C" stroke-width=".14"/>')
    for i in range(3):
        o.append(leaf(cx - 2.3 + i * 2.3, bell_b - 1.6, 4.6, 2.1))
    for i in range(4):
        o.append(leaf(cx - 2.85 + i * 1.9, bell_b, 3.0, 2.0))
    # corner volutes and concave abacus
    for sgn in (-1, 1):
        o.append(f'<path d="M{f(cx + sgn * 1.4)},{f(cap + 3.6)} C{f(cx + sgn * 2.6)},{f(cap + 2.4)} {f(cx + sgn * 3.6)},{f(cap + 1.6)} {f(cx + sgn * 4.3)},{f(cap + 1.9)}" fill="none" stroke="{LINE}" stroke-width=".3"/>')
        o.append(f'<circle cx="{f(cx + sgn * 4.25)}" cy="{f(cap + 2.45)}" r=".6" fill="{MARBLE}" stroke="{LINE}" stroke-width=".2"/>')
    o.append(f'<path d="M{f(cx - 5.0)},{f(cap)} L{f(cx + 5.0)},{f(cap)} L{f(cx + 4.5)},{f(cap + 1.1)} Q{f(cx)},{f(cap + .6)} {f(cx - 4.5)},{f(cap + 1.1)} Z" fill="{MARBLE}" stroke="{LINE}" stroke-width=".2"/>')
    e, cy, fy, ay = ent(cx, top_ent, 26, 'C')
    o += e
    o.append(f'<line x1="130" y1="{G}" x2="188" y2="{G}" stroke="{LINE}" stroke-width=".3"/>')
    LXc = 164.4
    o += label(LXc, 12.2, cx + 3.2, cap + 4.6, ['bell capital of', 'acanthus leaves'])
    o += label(LXc, 27.4, cx + 1.4, 33, ['otherwise much', 'like the Ionic'])
    o.append('</svg>')
    return '\n'.join(o)


# =====================================================================
# SPREAD
# =====================================================================
CSS = f"""
    /* scoped to this spread (p5-c27-s2): exaggerated elevation, plan, joints diagram, three orders */
    .{P} .xref {{ font: 700 7.2pt/1 var(--f-sans); color: var(--accent); white-space: nowrap; font-style: normal; }}
    .{P} .xref::before {{ content: "\\2192\\2009"; }}
    .{P} .standfirst {{ font-size: 12pt; line-height: 15.8pt; }}
    .{P} svg text {{ font-family: var(--f-sans); fill: {INK}; paint-order: stroke; stroke: #F5EFE2; stroke-width: .55px; stroke-linejoin: round; }}
    .{P} .{P}-elev, .{P} .{P}-plan, .{P} .{P}-drum, .{P} .{P}-ord {{ display: block; overflow: visible; }}
    .{P} .{P}-h {{ font-size: 3.6px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; fill: {ACC}; }}
    .{P} .{P}-ex {{ font-size: 3.9px; font-weight: 800; letter-spacing: .16em; fill: #FFF; stroke: none; }}
    .{P} .{P}-it {{ font-size: 2.75px; font-style: italic; fill: {SOFT}; }}
    .{P} .{P}-t {{ font-size: 2.65px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; }}
    .{P} .{P}-c {{ font-size: 2.6px; fill: #3A322C; }}
    .{P} .{P}-dl {{ font-size: 2.5px; font-weight: 600; fill: #3A322C; }}
    .{P} .{P}-sc {{ font-size: 2.5px; fill: #3A322C; }}
    .{P} .{P}-ghost {{ font-size: 2.5px; font-style: italic; fill: #8C8070; }}
    .{P} .{P}-pl {{ font-size: 2.5px; font-style: italic; fill: {SOFT}; }}
    .{P} .{P}-pd {{ font-size: 2.5px; font-weight: 700; letter-spacing: .06em; fill: {SOFT}; }}
    .{P} .{P}-gn {{ font-size: 2.6px; font-weight: 700; fill: {TC}; }}
    .{P} .{P}-bn {{ font-size: 2.6px; font-weight: 700; fill: #FFF; stroke: none; }}
    .{P} .{P}-bd {{ fill: {TC}; }}
    .{P} .{P}-hl {{ fill: none; stroke: {TC}; stroke-width: .55; stroke-linejoin: round; }}
    .{P} .{P}-ref {{ fill: none; stroke: {TC}; stroke-width: .25; stroke-dasharray: 1 .8; opacity: .8; }}
    .{P} .{P}-ref2 {{ fill: none; stroke: {INK}; stroke-width: .25; stroke-dasharray: .9 .6; }}
    .{P} .{P}-ax {{ stroke: {TC}; stroke-width: .3; stroke-dasharray: 1.4 .9; }}
    .{P} .{P}-axs {{ stroke: {TC}; stroke-width: .2; stroke-dasharray: 1 .9; opacity: .75; }}
    .{P} .{P}-dim {{ stroke: {INK}; stroke-width: .22; }}
    .{P} .{P}-dimx {{ stroke: {INK}; stroke-width: .15; stroke-dasharray: .5 .5; opacity: .6; }}
    .{P} .{P}-ld {{ fill: none; stroke: {INK}; stroke-width: .2; }}
    .{P} .{P}-dot {{ fill: {INK}; }}
    .{P} .{P}-grid {{ stroke: {TC}; stroke-width: .25; stroke-dasharray: .8 .6; }}
    /* facts strip */
    .{P} .{P}-facts .big {{ font-size: 21pt; }}
    .{P} .{P}-facts .lbl {{ font-size: 7.4pt; line-height: 9.4pt; }}
    .{P} .{P}-facts {{ padding: 2.2mm 0 2.4mm; }}
    /* why panel */
    .{P} .{P}-why {{ display: grid; grid-template-columns: 1.5fr 1fr 1fr; grid-template-rows: auto 1fr; column-gap: 5mm; row-gap: 2.6mm; border-top: .6mm solid var(--accent); padding-top: 2.6mm; }}
    .{P} .{P}-why > header {{ grid-column: 1 / -1; display: flex; align-items: baseline; gap: 5mm; }}
    .{P} .{P}-why h2 {{ font: 600 19pt/1 var(--f-display); color: var(--ink); margin: 0; white-space: nowrap; }}
    .{P} .{P}-why header p {{ font: italic 400 9pt/12pt var(--f-serif); color: var(--ink-soft); margin: 0; }}
    .{P} .{P}-why .{P}-v {{ font: 400 9pt/12.6pt var(--f-sans); color: var(--ink); border-left: .25mm solid var(--rule); padding-left: 3mm; }}
    .{P} .{P}-why .{P}-v h4 {{ font: 700 7.6pt/1 var(--f-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); margin: 0 0 1.6mm; }}
    .{P} .{P}-why .{P}-v h4 span {{ color: {TC}; margin-right: 1.2mm; }}
    .{P} .{P}-why .{P}-v p {{ margin: 0; }}
    .{P} .{P}-why .{P}-v p + p {{ margin-top: 1.4mm; }}
    .{P} .{P}-why .{P}-v .{P}-verdict {{ font-weight: 700; }}
    /* how it was built */
    .{P} .{P}-how {{ display: flex; flex-direction: column; gap: 3mm; }}
    .{P} .{P}-how .text p + p {{ text-indent: 0; margin-top: 1.6mm; }}
    .{P} .{P}-how .{P}-dhd {{ border-top: .25mm solid var(--rule); padding-top: 2.2mm; margin-top: auto; }}
    /* mythbuster */
    .{P} .box.myth .claim {{ font-size: 10.5pt; line-height: 13pt; }}
    .{P} .box.myth .truth {{ font-size: 9.4pt; line-height: 13.2pt; }}
    /* plan figure */
    .{P} .{P}-planfig {{ margin: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 1.6mm; }}
    .{P} .{P}-planfig h4, .{P} .{P}-ordhead h4 {{ font: 700 7.6pt/1 var(--f-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); margin: 0; }}
    .{P} .{P}-planfig figcaption {{ font: 400 7.4pt/9.6pt var(--f-sans); color: var(--ink-soft); }}
    .{P} .{P}-planfig figcaption b {{ color: var(--ink); }}
    /* orders */
    .{P} .{P}-orders {{ display: grid; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: auto auto 1fr; column-gap: 4mm; row-gap: 1.8mm; border-top: .6mm solid var(--accent); padding-top: 2.4mm; }}
    .{P} .{P}-ordhead {{ grid-column: 1 / -1; display: flex; align-items: baseline; gap: 5mm; }}
    .{P} .{P}-ordhead h2 {{ font: 600 19pt/1 var(--f-display); color: var(--ink); margin: 0; white-space: nowrap; }}
    .{P} .{P}-ordhead p {{ font: italic 400 9pt/12pt var(--f-serif); color: var(--ink-soft); margin: 0; }}
    .{P} .{P}-ordsvg {{ grid-column: 1 / -1; }}
    .{P} .{P}-oc {{ font: 400 7.8pt/10.2pt var(--f-sans); color: var(--ink); }}
    .{P} .{P}-oc h4 {{ font: 600 14pt/1 var(--f-display); color: var(--ink); margin: 0 0 1mm; }}
"""

def build():
    elev = elevation(); pl = plan(); dr = drums(); od = orders()
    h = f'''<section class="spread {P}" data-part="5" data-chapter="27" data-title="The Acropolis" data-from="-447" data-to="-432" data-dates="Parthenon built c. 447–432 BCE">

  <style>{CSS}  </style>

  <!-- ===================== LEFT PAGE ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c7e; grid-row: r1 / r2e">
    <div class="kicker">Chapter 27 · The Acropolis</div>
    <h1>Nothing Quite Straight</h1>
  </header>
  <p class="standfirst" style="grid-column: c8 / c12e; grid-row: r1 / r2e; align-self: start">The Parthenon looks like a box of straight lines. It is not. Its floor bows up, its columns lean in and swell, and its corner columns crowd together, each by a few centimeters. <b>Nobody wrote down why.</b></p>

  <figure class="{P}-elevfig" style="grid-column: c1 / c12e; grid-row: r3 / r8e; margin: 0">
{elev}
  </figure>

  <div class="facts {P}-facts" style="grid-column: c1 / c12e; grid-row: r8 / r9e; align-self: end">
    <div class="fact"><div class="big">c. 447–432</div><div class="lbl">BCE: built by the architects <b>Iktinos</b> and <b>Kallikrates</b></div></div>
    <div class="fact"><div class="big">69.5<small> m</small></div><div class="lbl">Long, 30.9 m wide: more than Zeus’ temple at Olympia <span class="xref" data-chapter="17">Chapter 17</span></div></div>
    <div class="fact"><div class="big">46</div><div class="lbl">Outer columns: <b>8</b> across each end, <b>17</b> down each side</div></div>
    <div class="fact"><div class="big">10.4<small> m</small></div><div class="lbl">Each column’s height; 1.9 m thick at the bottom</div></div>
    <div class="fact"><div class="big">18<small> km</small></div><div class="lbl">(11 miles) to the marble quarries on <b>Mount Pentelikon</b></div></div>
  </div>

  <section class="{P}-why" style="grid-column: c1 / c12e; grid-row: r10 / r12e">
    <header><h2>Why bend a temple?</h2><p>Penrose, who measured the building in the 1800s, found that the curves follow fixed ratios. They are deliberate. Their purpose is another matter.</p></header>
    <div class="{P}-v"><h4><span>1</span>To fool the eye</h4><p>The Roman writer Vitruvius said a level floor “will look to the eye as though it were hollowed a little”, and corner columns look thinner against the sky, so “we must counteract the ocular deception by an adjustment of proportions” (tr. M. H. Morgan, 1914). He wrote over 400 years later and never names the Parthenon.</p></div>
    <div class="{P}-v"><h4><span>2</span>To shed rain</h4><p>In 2025–26 the mathematician Alain Goriely argued that the curves are far too small to fool anyone’s eye. The sloping floor, he suggests, helped rainwater run off. Other experts disagree.</p></div>
    <div class="{P}-v"><h4><span>3</span>It looked right</h4><p>Goriely also points to builders’ rules of thumb and habit: the curves may simply be what the builders thought looked right.</p><p class="{P}-verdict">The honest answer: nobody knows for sure.</p></div>
  </section>

  <!-- ===================== RIGHT PAGE ===================== -->
  <figure class="fig" style="grid-column: c13 / c19e; grid-row: r1 / r5e">
    <img data-img="c27s2-bonfils-colonnade" style="--pos: 50% 45%" alt="Old sepia photograph of huge fluted columns standing on worn marble steps, the joints between their stacked drums visible; two men in hats stand among them for scale.">
    <figcaption><b>Stacked drums.</b> Félix Bonfils photographed the colonnade in the 1870s. The joints between the marble drums are easy to see. Albumen print, Metropolitan Museum of Art.</figcaption>
  </figure>

  <div class="{P}-how" style="grid-column: c20 / c24e; grid-row: r1 / r5e">
    <div class="text">
      <h3>Marble, carts and clamps</h3>
      <p>The marble came from Mount Pentelikon. The building accounts pay for quarrying there and for loading blocks onto wheeled carts.</p>
      <p>Each column is a stack of drums. No mortar was used: iron clamps and dowels hold the blocks, and the builders sealed the iron in lead, which kept out the rust. Restorers, who by 2008 were handling over 70,000 pieces, work to a tenth of a millimeter.</p>
    </div>
    <div class="{P}-dhd">
{dr}
    </div>
  </div>

  <aside class="box myth" style="grid-column: c13 / c18e; grid-row: r6 / r8e">
    <p class="claim">The Parthenon was designed with the golden ratio.</p>
    <p class="truth">No ancient source says so. The idea dates from the 1800s and has been disproved. The ratio that keeps turning up is 4 : 9. The top step’s width divided by its length is 0.444, nearly 4 ÷ 9, and so is a column’s thickness divided by the spacing (1.91 by 4.29 m). The golden ratio is 0.618. Even the front, about 31 m wide and 18 m high, gives 1.72, not 1.618.</p>
  </aside>

  <figure class="{P}-planfig" style="grid-column: c19 / c24e; grid-row: r6 / r8e">
    <h4>A 4 : 9 plan</h4>
{pl}
    <figcaption><b>Seen from above.</b> The top step divides into 4 × 9 equal squares of about 7.7 m. Dots: the 46 outer columns, to scale; inner rooms sketched.</figcaption>
  </figure>

  <section class="{P}-orders" style="grid-column: c13 / c24e; grid-row: r9 / r12e">
    <header class="{P}-ordhead"><h2>The three orders</h2><p>Set styles of column and beam. In Vitruvius’ story, Doric copies “the body of a man”, Ionic “the slenderness of women” (tr. Morgan).</p></header>
    <div class="{P}-ordsvg">
{od}
    </div>
    <div class="{P}-oc"><h4>Doric</h4>Outside the Parthenon and Propylaia; the Hephaisteion <span class="xref" data-chapter="12">Chapter 12</span>. Yet a continuous, Ionic-style frieze ran round the Parthenon’s inner walls.</div>
    <div class="{P}-oc"><h4>Ionic</h4>The Erechtheion, the Nike temple, the Propylaia’s central passage and probably the Parthenon’s west room.</div>
    <div class="{P}-oc"><h4>Corinthian</h4>Not used on any Acropolis building of the 400s BCE. Vitruvius says acanthus growing round a basket on a girl’s tomb inspired it.</div>
  </section>

</section>
'''
    open(OUT, 'w').write(h)
    print('wrote', OUT, len(h))

build()

#!/usr/bin/env python3
"""Cutaway of Agora House C (5th-century phase), redrawn (not traced) from the room layout of
Agora XIV Fig. 41, for spread p5-c29-s1. Outputs the inline SVG fragment to stdout.
Plan coordinates in metres: X to the right along the roadway side, Y towards the street side
(as Fig. 41 is printed). Viewer stands at the street corner (X small, Y large)."""
import math, sys

P = 'p5c29s1-'
K = 5.3
AX, AY = 0.86, 0.50
OX, OY = 29.7, 95.0

def pr(X, Y, Z=0.0):
    return (OX + (X + Y) * K * AX, OY + (Y - X) * K * AY - Z * K)

def pts(seq):
    return ' '.join(f'{x:.2f},{y:.2f}' for x, y in seq)

out = []
def add(s): out.append(s)

def poly(seq3, fill, stroke='#3A2E25', sw=0.12, extra=''):
    p = [pr(*q) for q in seq3]
    add(f'<polygon points="{pts(p)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>')

def line3(a, b, stroke='#3A2E25', sw=0.12, extra=''):
    (x1, y1), (x2, y2) = pr(*a), pr(*b)
    add(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')

def topedge(x):   # roadway (north-east in print) outer wall: from (0,0.1) to (17.75,4.25)
    return 0.1 + x * (4.15 / 17.75)
def rightedge(y):  # right outer wall: from (17.75,4.25) to (16.0,18.25)
    return 17.75 - (y - 4.25) * (1.75 / 14.0)

# ---------------- house geometry (simplified from Fig. 41) ----------------
A = (0.0, 0.1); B = (17.75, 4.25); C = (16.0, 18.25); D = (0.0, 17.25)
OUT = [A, B, C, D]
def bottomedge(x):  # street-side outer wall from D to C
    return 17.25 + x * (1.0 / 16.0)

T = 0.45          # wall thickness (socles about 0.45 m, Agora XIV p. 177 n. 35)
HB = 3.0          # back walls (reconstructed height, not labelled)
HC = 0.9         # cut height of front and inner walls
HR = 2.7          # walls carrying the roof over rooms 8 and 9

# walls: (x0,y0,x1,y1, height, style)   style: 'back', 'cut', 'roof', 'party'
W = []
def wall(a, b, h, st, gaps=()):
    """gaps: list of (t0,t1) fractions along the segment to leave open (doors)"""
    cuts = [0.0]
    for g in gaps: cuts += [g[0], g[1]]
    cuts.append(1.0)
    for i in range(0, len(cuts), 2):
        t0, t1 = cuts[i], cuts[i + 1]
        if t1 - t0 < 1e-6: continue
        p0 = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0)
        p1 = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
        W.append((p0, p1, h, st))

def gap_at(a, b, c0, c1, along='x'):
    i = 0 if along == 'x' else 1
    L = b[i] - a[i]
    return ((c0 - a[i]) / L, (c1 - a[i]) / L)

# outer walls
wall(A, B, HB, 'back')
wall(B, (rightedge(13.5), 13.5), HB, 'back')
wall((rightedge(13.5), 13.5), C, HB, 'back')
# street-side front wall (cut)
wall(D, C, HC, 'cut')
# left wall: party wall with House D (Y 0.1..12.0), passage door Y 11.6..13.3, shop door Y 14.8..16.0
left_a, left_b = (0.0, 0.1), (0.0, 17.25)
wall(left_a, left_b, HC, 'cut', gaps=[gap_at(left_a, left_b, 11.75, 13.25, 'y'), gap_at(left_a, left_b, 14.9, 16.0, 'y')])
# interior
w1a, w1b = (0.0, 6.4), (7.4, 6.4)
wall(w1a, w1b, HC, 'cut', gaps=[gap_at(w1a, w1b, 1.3, 2.2), gap_at(w1a, w1b, 4.7, 5.6)])
wall((3.4, topedge(3.4)), (3.4, 6.4), HC, 'cut')
wall((7.4, topedge(7.4)), (7.4, 5.5), HC, 'cut')
w4a, w4b = (7.4, 5.5), (13.3, 5.5)
wall(w4a, w4b, HC, 'cut', gaps=[gap_at(w4a, w4b, 8.1, 9.0), gap_at(w4a, w4b, 11.0, 11.9)])
wall((10.3, topedge(10.3)), (10.3, 5.5), HC, 'cut')
w6a, w6b = (13.3, topedge(13.3)), (13.3, 8.2)
wall(w6a, w6b, HR, 'roof', gaps=[gap_at(w6a, w6b, 6.2, 7.2, 'y')])
wall((13.3, 8.2), (rightedge(8.2), 8.2), HR, 'roof')
w9a, w9b = (7.4, 6.4), (7.4, 11.5)
wall(w9a, w9b, HC, 'cut', gaps=[gap_at(w9a, w9b, 8.4, 9.6, 'y')])
wall((7.4, 5.5), (7.4, 6.4), HC, 'cut')
wall((0.0, 11.5), (7.4, 11.5), HC, 'cut')
w10a, w10b = (12.7, 8.2), (12.7, 13.5)
wall(w10a, w10b, HR, 'roof', gaps=[gap_at(w10a, w10b, 9.9, 10.9, 'y')])
wall((12.7, 8.2), (13.3, 8.2), HR, 'roof')
w12a, w12b = (0.0, 13.5), (rightedge(13.5), 13.5)
wall(w12a, w12b, HC, 'cut', gaps=[gap_at(w12a, w12b, 8.7, 9.6), gap_at(w12a, w12b, 13.6, 14.6)])
wall((6.9, 13.5), (6.9, bottomedge(6.9)), HC, 'cut')
wall((11.8, 13.5), (11.8, bottomedge(11.8)), HC, 'cut')

# House D sliver (neighbour), walls cut very low; break line at X = -5.2
DW = []
def dwall(a, b, h=0.55, gaps=()):
    n0 = len(W); wall(a, b, h, 'dcut', gaps)
DX = -5.2
dwall((DX, topedge(0) - 0.6), (0.0, topedge(0) - 0.0))  # back wall (approx.)
dwall((DX, 12.0), (0.0, 12.0), gaps=[gap_at((DX, 12.0), (0.0, 12.0), -2.6, -1.6)])
dwall((-2.6, 0.0), (-2.6, 5.0))
dwall((DX, 5.0), (-2.6, 5.0), gaps=[gap_at((DX, 5.0), (-2.6, 5.0), -4.4, -3.6)])

# ---------------- rendering helpers ----------------
V = (-1 / math.sqrt(2), 1 / math.sqrt(2))   # towards the viewer, in plan

COL = {
    'brick_l': '#D8BB8C', 'brick_d': '#BC9A69', 'brick_top': '#EAD7B0',
    'stone_l': '#A8A196', 'stone_d': '#8C857A',
    'plaster_l': '#E6D8BC', 'plaster_d': '#D5C4A4',
    'red_l': '#B45A47', 'red_d': '#9C4A3A', 'white_l': '#F1EADB', 'white_d': '#E0D6C2',
    'floor': '#D9C49C', 'court': '#E6D7B6', 'street': '#E2D5BA', 'dfloor': '#E3D6BC',
}

def prism_faces(p0, p1, h, t, first=True, last=True):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    a = (p0[0] + nx * t / 2, p0[1] + ny * t / 2)
    b = (p1[0] + nx * t / 2, p1[1] + ny * t / 2)
    c = (p1[0] - nx * t / 2, p1[1] - ny * t / 2)
    d = (p0[0] - nx * t / 2, p0[1] - ny * t / 2)
    faces = []
    # side faces with outward normals
    for (q0, q1, n, isend) in ((a, b, (nx, ny), False), (c, d, (-nx, -ny), False), (b, c, (ux, uy), True), (d, a, (-ux, -uy), True)):
        dot = n[0] * V[0] + n[1] * V[1]
        if isend and ((n == (ux, uy) and not last) or (n == (-ux, -uy) and not first)):
            continue
        if dot > 1e-6:
            faces.append((q0, q1, n, isend))
    return faces, (a, b, c, d)

def shade(n, light, dark):
    # faces turned toward -X (left on the page) are lit
    return light if (-n[0]) >= n[1] else dark

PLASTER_RED = [(7.4, 13.3)]   # x-range on the back wall painted red over a white band

def draw_wall(p0, p1, h, st, first=True, last=True):
    t = T if st != 'dcut' else 0.4
    faces, (a, b, c, d) = prism_faces(p0, p1, h, t, first, last)
    for q0, q1, n, isend in faces:
        SW = 0.05 if isend else 0
        interior = st == 'back' and ((n[1] > 0.3 and q0[1] < 6) or (n[0] < -0.3 and q0[0] > 12))
        if interior:
            painted = n[1] > 0.3 and any(lo <= (q0[0] + q1[0]) / 2 <= hi for lo, hi in PLASTER_RED)
            if painted:
                poly([(q0[0], q0[1], 0), (q1[0], q1[1], 0), (q1[0], q1[1], .45), (q0[0], q0[1], .45)], shade(n, COL['white_l'], COL['white_d']), sw=SW, stroke=('#3A2E25' if SW else 'none'))
                poly([(q0[0], q0[1], .45), (q1[0], q1[1], .45), (q1[0], q1[1], h), (q0[0], q0[1], h)], shade(n, COL['red_l'], COL['red_d']), sw=SW, stroke=('#3A2E25' if SW else 'none'))
                line3((q0[0], q0[1], .45), (q1[0], q1[1], .45), '#C9A24A', 0.18)
            else:
                poly([(q0[0], q0[1], 0), (q1[0], q1[1], 0), (q1[0], q1[1], h), (q0[0], q0[1], h)], shade(n, COL['plaster_l'], COL['plaster_d']), sw=SW, stroke=('#3A2E25' if SW else 'none'))
            if not isend:
                line3((q0[0], q0[1], h), (q1[0], q1[1], h), '#3A2E25', 0.1); line3((q0[0], q0[1], 0), (q1[0], q1[1], 0), '#3A2E25', 0.08)
            continue
        sock = 0.45 if st != 'dcut' else 0.3
        poly([(q0[0], q0[1], 0), (q1[0], q1[1], 0), (q1[0], q1[1], sock), (q0[0], q0[1], sock)], shade(n, COL['stone_l'], COL['stone_d']), sw=SW, stroke=('#3A2E25' if SW else 'none'))
        # stone joints
        L = math.hypot(q1[0] - q0[0], q1[1] - q0[1])
        k = 0
        s = 0.35
        while s < L - 0.1:
            f = s / L
            xq, yq = q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f
            z0, z1 = (0, sock * .5) if k % 2 == 0 else (sock * .5, sock)
            line3((xq, yq, z0), (xq, yq, z1), '#6F685E', 0.06, 'opacity=".55"')
            s += 0.55 + 0.17 * ((k * 7) % 3); k += 1
        line3((q0[0], q0[1], sock * .5), (q1[0], q1[1], sock * .5), '#6F685E', 0.06, 'opacity=".45"')
        poly([(q0[0], q0[1], sock), (q1[0], q1[1], sock), (q1[0], q1[1], h), (q0[0], q0[1], h)], shade(n, COL['brick_l'], COL['brick_d']), sw=SW, stroke=('#3A2E25' if SW else 'none'))
        z = sock + 0.3
        row = 0
        while z < h - 0.05:
            line3((q0[0], q0[1], z), (q1[0], q1[1], z), '#8D6E47', 0.05, 'opacity=".45"')
            # vertical brick joints, staggered (bricks about 0.45 m square in this drawing)
            s = 0.25 + (0.22 if row % 2 else 0)
            while s < L - 0.05:
                f = s / L
                xq, yq = q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f
                line3((xq, yq, z - 0.3), (xq, yq, z), '#8D6E47', 0.04, 'opacity=".22"')
                s += 0.45
            z += 0.3; row += 1
        if not isend:
            line3((q0[0], q0[1], h), (q1[0], q1[1], h), '#3A2E25', 0.1); line3((q0[0], q0[1], 0), (q1[0], q1[1], 0), '#3A2E25', 0.08)
    # top (cut surface)
    top = COL['brick_top'] if st in ('cut', 'dcut') else '#CDB083'
    poly([(a[0], a[1], h), (b[0], b[1], h), (c[0], c[1], h), (d[0], d[1], h)], top, stroke='none', sw=0)
    line3((a[0], a[1], h), (b[0], b[1], h), '#3A2E25', 0.08); line3((c[0], c[1], h), (d[0], d[1], h), '#3A2E25', 0.08)
    if first: line3((d[0], d[1], h), (a[0], a[1], h), '#3A2E25', 0.08)
    if last: line3((b[0], b[1], h), (c[0], c[1], h), '#3A2E25', 0.08)

def ellipse3(X, Y, Z, r, fill, stroke='#3A2E25', sw=0.1, extra=''):
    cx, cy = pr(X, Y, Z)
    rx = r * K * math.hypot(AX, AY) * 1.0
    ry = rx * (AY / AX) * 1.0
    add(f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="{rx:.2f}" ry="{ry:.2f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')

# ---------------- objects ----------------
def well(X, Y, r=0.55):
    # stone curb with dark shaft
    cx, cy = pr(X, Y, 0)
    rx = r * K * 0.99; ry = rx * 0.58
    h = 0.55 * K
    add(f'<path d="M{cx-rx:.2f},{cy:.2f} L{cx-rx:.2f},{cy-h:.2f} A{rx:.2f},{ry:.2f} 0 0 0 {cx+rx:.2f},{cy-h:.2f} L{cx+rx:.2f},{cy:.2f} A{rx:.2f},{ry:.2f} 0 0 1 {cx-rx:.2f},{cy:.2f}Z" fill="#A29A8E" stroke="#3A2E25" stroke-width=".1"/>')
    add(f'<ellipse cx="{cx:.2f}" cy="{cy-h:.2f}" rx="{rx:.2f}" ry="{ry:.2f}" fill="#B9B1A4" stroke="#3A2E25" stroke-width=".1"/>')
    add(f'<ellipse cx="{cx:.2f}" cy="{cy-h:.2f}" rx="{rx*0.68:.2f}" ry="{ry*0.68:.2f}" fill="#2B231D"/>')

def cistern(X, Y):
    cx, cy = pr(X, Y, 0)
    add(f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="1.6" ry=".93" fill="#B9B1A4" stroke="#3A2E25" stroke-width=".1"/>')
    add(f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="1.0" ry=".58" fill="#2B231D"/>')

def jar(X, Y, s=1.0, col='#B8693F'):
    cx, cy = pr(X, Y, 0)
    h = 0.8 * K * s; w = 0.42 * K * s
    add(f'<path d="M{cx-w*0.35:.2f},{cy:.2f} C{cx-w*1.1:.2f},{cy-h*0.35:.2f} {cx-w*1.0:.2f},{cy-h*0.8:.2f} {cx-w*0.3:.2f},{cy-h*0.88:.2f} L{cx-w*0.25:.2f},{cy-h:.2f} L{cx+w*0.25:.2f},{cy-h:.2f} L{cx+w*0.3:.2f},{cy-h*0.88:.2f} C{cx+w*1.0:.2f},{cy-h*0.8:.2f} {cx+w*1.1:.2f},{cy-h*0.35:.2f} {cx+w*0.35:.2f},{cy:.2f}Z" fill="{col}" stroke="#3A2E25" stroke-width=".1"/>')

def brazier(X, Y):
    cx, cy = pr(X, Y, 0)
    w = 0.32 * K; h = 0.45 * K
    add(f'<path d="M{cx-w:.2f},{cy-h:.2f} L{cx-w*0.8:.2f},{cy:.2f} L{cx+w*0.8:.2f},{cy:.2f} L{cx+w:.2f},{cy-h:.2f}Z" fill="#B7764B" stroke="#3A2E25" stroke-width=".1"/>')
    add(f'<ellipse cx="{cx:.2f}" cy="{cy-h:.2f}" rx="{w:.2f}" ry="{w*0.45:.2f}" fill="#9C5E38" stroke="#3A2E25" stroke-width=".1"/>')
    add(f'<ellipse cx="{cx:.2f}" cy="{cy-h:.2f}" rx="{w*0.7:.2f}" ry="{w*0.3:.2f}" fill="#E0662F" opacity=".9"/>')
    for i, dx in enumerate((-0.45, 0, 0.45)):
        add(f'<circle cx="{cx+dx*w:.2f}" cy="{cy-h*0.45:.2f}" r=".22" fill="#3A2E25"/>')
    # pot on top
    add(f'<path d="M{cx-w*0.62:.2f},{cy-h-0.1:.2f} C{cx-w*0.75:.2f},{cy-h-2.0:.2f} {cx+w*0.75:.2f},{cy-h-2.0:.2f} {cx+w*0.62:.2f},{cy-h-0.1:.2f}Z" fill="#6E5848" stroke="#3A2E25" stroke-width=".1"/>')
    # thin smoke wisps (no chimney)
    add(f'<path d="M{cx:.2f},{cy-h-1.9:.2f} c-0.8,-1.2 0.9,-2.0 0,-3.4 c-0.8,-1.2 0.6,-2.0 0.1,-3.2" fill="none" stroke="#8C8077" stroke-width=".22" stroke-linecap="round" opacity=".55"/>')

def loom(X0, X1, Yb):
    # upright warp-weighted loom leaning on the back wall (reconstructed); loomweights found
    y0 = topedge(X0) + 0.45; y1 = topedge(X1) + 0.45
    lean = 0.35
    for X, Y in ((X0, y0), (X1, y1)):
        line3((X, Y + 0.6, 0), (X, Y + 0.6 - lean, 2.3), '#6B4A2E', 0.38)
    line3((X0, y0 + 0.6 - lean, 2.15), (X1, y1 + 0.6 - lean, 2.15), '#6B4A2E', 0.34)
    line3((X0, y0 + 0.6 - lean * 0.35, 0.8), (X1, y1 + 0.6 - lean * 0.35, 0.8), '#6B4A2E', 0.22)
    n = 16
    for i in range(1, n):
        f = i / n
        X = X0 + (X1 - X0) * f; Y = y0 + (y1 - y0) * f
        line3((X, Y + 0.6 - lean, 2.1), (X, Y + 0.6 - lean * 0.2, 0.45), '#EFE6D3', 0.07)
    # woven cloth at the top
    poly([(X0 + .05, y0 + 0.6 - lean, 2.1), (X1 - .05, y1 + 0.6 - lean, 2.1), (X1 - .05, y1 + 0.6 - lean * 0.75, 1.55), (X0 + .05, y0 + 0.6 - lean * 0.75, 1.55)], '#C9B48F', sw=0.06)
    for k in range(5):
        Z = 1.6 + k * 0.1
        line3((X0 + .05, y0 + 0.6 - lean * (0.75 + k * 0.05), Z), (X1 - .05, y1 + 0.6 - lean * (0.75 + k * 0.05), Z), '#A88F66', 0.04)
    # loomweights hanging in a row
    for i in range(1, n, 2):
        f = i / n
        X = X0 + (X1 - X0) * f; Y = y0 + (y1 - y0) * f + 0.6 - lean * 0.2
        cx, cy = pr(X, Y, 0.45)
        add(f'<path d="M{cx-0.42:.2f},{cy:.2f} L{cx+0.42:.2f},{cy:.2f} L{cx+0.3:.2f},{cy+1.7:.2f} L{cx-0.3:.2f},{cy+1.7:.2f}Z" fill="#A86A42" stroke="#3A2E25" stroke-width=".06"/>')

def drain(x0, y0, x1, y1):
    line3((x0, y0, 0.01), (x1, y1, 0.01), '#9A9184', 0.75, 'stroke-linecap="round"')
    line3((x0, y0, 0.01), (x1, y1, 0.01), '#5E564C', 0.35, 'stroke-linecap="round"')

def chest(X, Y, w=1.0, d=0.5, h=0.55):
    poly([(X, Y, h), (X + w, Y, h), (X + w, Y + d, h), (X, Y + d, h)], '#8A6340', sw=0.08)
    poly([(X, Y, 0), (X, Y + d, 0), (X, Y + d, h), (X, Y, h)], '#7A5534', sw=0.08)
    poly([(X, Y + d, 0), (X + w, Y + d, 0), (X + w, Y + d, h), (X, Y + d, h)], '#6A4A2E', sw=0.08)

def stool(X, Y):
    s = 0.45
    for dx, dy in ((0, 0), (s, 0), (0, s), (s, s)):
        line3((X + dx, Y + dy, 0), (X + dx, Y + dy, 0.45), '#5C3F27', 0.14)
    poly([(X - .05, Y - .05, .45), (X + s + .05, Y - .05, .45), (X + s + .05, Y + s + .05, .45), (X - .05, Y + s + .05, .45)], '#8A6340', sw=0.06)

def lampstand(X, Y):
    line3((X, Y, 0), (X, Y, 1.4), '#5C4A3A', 0.14)
    for dx, dy in ((-.2, 0), (.2, 0), (0, .2)):
        line3((X, Y, 0.15), (X + dx, Y + dy, 0), '#5C4A3A', 0.1)
    cx, cy = pr(X, Y, 1.4)
    add(f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx=".9" ry=".4" fill="#2F2924"/>')
    add(f'<path d="M{cx+0.7:.2f},{cy-0.1:.2f} q0.35,-0.9 0.05,-1.5 q0.55,0.7 0.15,1.5Z" fill="#F0A53A"/>')

def table(X, Y):
    poly([(X, Y, .7), (X + 1.0, Y, .7), (X + 1.0, Y + .6, .7), (X, Y + .6, .7)], '#8A6340', sw=0.06)
    for dx, dy in ((0.08, 0.08), (0.92, 0.08), (0.08, 0.52), (0.92, 0.52)):
        line3((X + dx, Y + dy, 0), (X + dx, Y + dy, .7), '#5C3F27', 0.12)

def figure(X, Y, kind='man', h=1.65, flip=False):
    """Sober standing figure. kind: man (himation over tunic), woman (long dress and mantle),
    carrier (woman with water jar on head), worker (short tunic)"""
    cx, cy = pr(X, Y, 0)
    s = h * K
    f = -1 if flip else 1
    def P(x, y): return f'{cx + f*x*s:.2f},{cy - y*s:.2f}'
    skin = '#B07A55'
    if kind == 'man':
        robe, robe2 = '#E7DCC4', '#CBBC9C'
        add(f'<path d="M{P(-.11,0)} L{P(-.09,.55)} L{P(-.14,.80)} L{P(-.10,.86)} L{P(.10,.86)} L{P(.14,.62)} L{P(.10,.0)}Z" fill="{robe}" stroke="#3A2E25" stroke-width=".08"/>')
        add(f'<path d="M{P(-.14,.80)} L{P(.12,.42)} L{P(.10,.30)} L{P(-.10,.55)}Z" fill="{robe2}" stroke="#3A2E25" stroke-width=".06"/>')
        add(f'<path d="M{P(.1,.84)} L{P(.16,.6)} L{P(.13,.58)} L{P(.08,.8)}Z" fill="{skin}"/>')
        add(f'<path d="M{P(-.06,0)} L{P(-.06,.05)} M{P(.05,0)} L{P(.05,.05)}" stroke="{skin}" stroke-width=".35"/>')
        hair = '#3A2A20'
    elif kind == 'worker':
        robe = '#9FA6A0'
        add(f'<path d="M{P(-.06,0)} L{P(-.06,.42)} M{P(.06,0)} L{P(.06,.42)}" stroke="{skin}" stroke-width=".55"/>')
        add(f'<path d="M{P(-.13,.40)} L{P(-.10,.84)} L{P(.10,.86)} L{P(.13,.40)}Z" fill="{robe}" stroke="#3A2E25" stroke-width=".08"/>')
        add(f'<path d="M{P(.1,.82)} L{P(.2,.6)} L{P(.17,.58)} L{P(.08,.78)}Z" fill="{skin}"/>')
        add(f'<path d="M{P(-.1,.82)} L{P(-.17,.6)} L{P(-.14,.58)} L{P(-.08,.78)}Z" fill="{skin}"/>')
        hair = '#2E241C'
    else:
        robe, robe2 = ('#B9C7CC', '#8FA4AC') if kind == 'woman' else ('#D9C3A0', '#B79A72')
        add(f'<path d="M{P(-.13,0)} L{P(-.09,.58)} L{P(-.12,.82)} L{P(-.08,.87)} L{P(.09,.87)} L{P(.12,.64)} L{P(.12,0)}Z" fill="{robe}" stroke="#3A2E25" stroke-width=".08"/>')
        add(f'<path d="M{P(-.12,.82)} L{P(.12,.64)} L{P(.11,.42)} L{P(-.10,.50)}Z" fill="{robe2}" stroke="#3A2E25" stroke-width=".06"/>')
        hair = '#2E241C'
        if kind == 'carrier':
            add(f'<path d="M{P(.06,.86)} L{P(.10,1.0)} L{P(.07,1.02)} L{P(.03,.88)}Z" fill="{skin}"/>')
    # neck + head
    add(f'<path d="M{P(-.025,.86)} L{P(-.025,.9)} L{P(.025,.9)} L{P(.025,.86)}Z" fill="{skin}"/>')
    hx, hy = cx, cy - 0.94 * s
    add(f'<circle cx="{hx:.2f}" cy="{hy:.2f}" r="{0.062*s:.2f}" fill="{skin}" stroke="#3A2E25" stroke-width=".06"/>')
    add(f'<path d="M{hx-0.064*s:.2f},{hy:.2f} a{0.064*s:.2f},{0.064*s:.2f} 0 0 1 {0.128*s:.2f},0 q{-0.03*s*f:.2f},{-0.02*s:.2f} {-0.064*s*f:.2f},{-0.01*s:.2f}Z" fill="{hair}"/>')
    if kind == 'carrier':
        jx, jy = hx, hy - 0.07 * s
        add(f'<path d="M{jx-0.06*s:.2f},{jy:.2f} C{jx-0.13*s:.2f},{jy-0.08*s:.2f} {jx-0.10*s:.2f},{jy-0.17*s:.2f} {jx-0.03*s:.2f},{jy-0.18*s:.2f} L{jx-0.03*s:.2f},{jy-0.22*s:.2f} L{jx+0.03*s:.2f},{jy-0.22*s:.2f} L{jx+0.03*s:.2f},{jy-0.18*s:.2f} C{jx+0.10*s:.2f},{jy-0.17*s:.2f} {jx+0.13*s:.2f},{jy-0.08*s:.2f} {jx+0.06*s:.2f},{jy:.2f}Z" fill="#2F2924" stroke="#3A2E25" stroke-width=".06"/>')
        add(f'<path d="M{jx-0.085*s:.2f},{jy-0.08*s:.2f} L{jx+0.085*s:.2f},{jy-0.08*s:.2f}" stroke="#B9502B" stroke-width=".35"/>')

# ---------------- draw ----------------
add('<g class="p5c29s1-ground">')
# street and surroundings (street runs along the left and the front)
poly([(-6.0, 12.4, 0), (0, 12.4, 0), (0, 17.25, 0), (16.0, 18.25, 0), (16.2, 20.4, 0), (-6.0, 20.4, 0)], COL['street'], stroke='none', sw=0)
# a few paving-less street marks
for X, Y in ((-3.5, 15.0), (-1.2, 19.0), (4.0, 19.8), (9.5, 20.2), (-4.6, 18.4), (13.4, 20.6)):
    ellipse3(X, Y, 0, 0.12, '#CDBE9F', stroke='none')
# House D floor (sliver)
poly([(DX, 0.0, 0), (0.0, 0.1, 0), (0.0, 12.0, 0), (DX, 12.0, 0)], COL['dfloor'], stroke='none', sw=0)
poly([(-2.6, 5.0, 0), (0.0, 5.0, 0), (0.0, 12.0, 0), (-2.6, 12.0, 0)], '#DDCDAE', stroke='none', sw=0)
# House C floors
poly([(A[0], A[1], 0), (B[0], B[1], 0), (C[0], C[1], 0), (D[0], D[1], 0)], COL['floor'], sw=0.1)
# courtyard
poly([(7.4, 5.5, 0), (13.3, 5.5, 0), (13.3, 8.2, 0), (12.7, 8.2, 0), (12.7, 13.5, 0), (7.4, 13.5, 0), (7.4, 11.5, 0)], COL['court'], stroke='none', sw=0)
# rolled-clay floor texture
for i in range(28):
    X = (i * 5.3) % 17; Y = 0.8 + (i * 3.7) % 16.5
    ellipse3(X, Y, 0, 0.18, '#CBB48A', stroke='none', extra='opacity=".6"')
add('</g>')

# break line on House D
bx = [pr(DX, y, 0) for y in (0.0, 3, 6, 9, 12.0)]
add(f'<path d="M{bx[0][0]:.2f},{bx[0][1]:.2f} L{bx[1][0]-0.6:.2f},{bx[1][1]:.2f} L{bx[2][0]+0.6:.2f},{bx[2][1]:.2f} L{bx[3][0]-0.6:.2f},{bx[3][1]:.2f} L{bx[4][0]:.2f},{bx[4][1]:.2f}" fill="none" stroke="#7D7064" stroke-width=".25" stroke-dasharray="1 .6"/>')

# drain in the bathroom (room 4)
drain(0.6, 3.3, 2.6, 3.3)

# objects and walls sorted by depth
items = []
for (p0, p1, h, st) in W:
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    n = max(1, int(math.ceil(L / 0.9)))
    for i in range(n):
        a = (p0[0] + (p1[0] - p0[0]) * i / n, p0[1] + (p1[1] - p0[1]) * i / n)
        b = (p0[0] + (p1[0] - p0[0]) * (i + 1) / n, p0[1] + (p1[1] - p0[1]) * (i + 1) / n)
        cxm, cym = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        # back walls first at equal depth
        key = (cym - cxm) - (0.5 if st == 'back' else 0)
        items.append((key, 'wall', (a, b, h, st, i == 0, i == n - 1)))

def obj(key, fn, *args): items.append((key, 'obj', (fn, args)))
# House D: hearth and shed column (earlier phase)
obj(4.0 - (-1.3) - 0.2, lambda: (ellipse3(-1.4, 8.2, 0, 0.75, '#8E857A'), ellipse3(-1.4, 8.2, 0, 0.5, '#4A3B30'), ellipse3(-1.4, 8.2, 0, 0.28, '#D86A35', stroke='none')))
obj(8.0 - (-2.2), lambda: (line3((-2.25, 9.6, 0), (-2.25, 9.6, 2.3), '#6B4A2E', 0.3),
                           ellipse3(-2.25, 9.6, 0, 0.22, '#A39C90')))
obj(9.4 + 4.2, lambda: figure(-4.2, 9.6, 'worker', flip=True))
# loom and weaver in room 5
obj(1.3 - 4.6, loom, 4.0, 6.9, 1.0)
obj(3.4 - 5.2, figure, 5.3, 3.4, 'woman', 1.6, True)
# room 3: furniture (sparse)
obj(7.2 - 1.0, chest, 0.8, 7.0)
obj(9.6 - 4.2, stool, 4.0, 9.4)
obj(8.0 - 6.4, lampstand, 6.5, 8.0)
obj(9.0 - 2.4, table, 2.2, 8.6)
# court: well, brazier, stair (phantom drawn later), figures
obj(7.75 - 9.9, well, 9.9, 7.75)
obj(10.6 - 8.9, brazier, 8.9, 10.6)
obj(9.0 - 11.2, figure, 11.2, 9.0, 'man')
obj(12.4 - 10.9, figure, 10.9, 12.4, 'woman', 1.58, True)
# passage: woman coming in with a water jar
obj(12.5 - 3.2, figure, 3.2, 12.5, 'carrier', 1.6)
# shop: well, cistern, jars, a man at work
obj(15.2 - 1.3, well, 1.3, 15.3, 0.5)
obj(16.4 - 5.5, cistern, 5.5, 16.4)
obj(14.3 - 6.1, jar, 6.1, 14.3, 1.0)
obj(14.4 - 5.4, jar, 5.4, 14.4, 0.85, '#A9603A')
obj(15.6 - 3.5, figure, 3.4, 15.7, 'worker', 1.62, True)
# street: man arriving
obj(19.0 + 2.0, figure, -2.0, 19.0, 'man', 1.68, True)

items.sort(key=lambda t: t[0])
for key, kind, data in items:
    if kind == 'wall':
        draw_wall(*data)
    else:
        fn, args = data
        fn(*args)

# ---------------- roof over rooms 8 and 9 (reconstructed: tiled, sloping in to the court) -------
def roofZ(X):
    xr = 17.4
    return HR + 0.05 + (HB + 0.15 - HR) * max(0.0, min(1.0, (X - 12.2) / (xr - 12.2)))
roof_pts = [(12.2, 8.2 - 0.0), (13.3 - 0.5, 8.2), (13.3 - 0.5, topedge(13.3)), (rightedge(4.6), topedge(17.5)),
            (rightedge(13.5), 13.5), (12.2, 13.5)]
# simplified: build as polygon over plan polygon with Z from roofZ
rp = [(12.2, 13.5), (12.2, 8.2), (12.8, 8.2), (12.8, topedge(12.8) + 0.1), (17.6, topedge(17.6) + 0.1), (rightedge(13.5) - 0.1, 13.5)]
poly([(x, y, roofZ(x)) for x, y in rp], '#B8663F', sw=0.12, extra='opacity=".97"')
# tile rows (cover tiles run down the slope, toward the court)
for i in range(1, 30):
    y = topedge(12.8) + 0.3 + i * 0.36
    if y > 13.4: break
    x1 = min(rightedge(y) - 0.1, 17.6, (y - 0.25) * 17.75 / 4.15)
    x0 = 12.2 if y > 8.2 else 12.8
    if x1 <= x0 + 0.2: continue
    line3((x0, y, roofZ(x0)), (x1, y, roofZ(x1)), '#7E3F22', 0.11)
for xx in (13.5, 14.8, 16.1):
    yt = topedge(xx) + 0.1
    line3((xx, yt, roofZ(xx)), (xx, 13.5, roofZ(xx)), '#7E3F22', 0.07, 'opacity=".6"')
# eave edge
line3((12.2, 8.2, roofZ(12.2)), (12.2, 13.5, roofZ(12.2)), '#5A2C16', 0.28)
# cut edge toward the front (roof cut away over the other rooms)
line3((12.2, 13.5, roofZ(12.2)), (rightedge(13.5) - 0.1, 13.5, roofZ(rightedge(13.5))), '#5A2C16', 0.22)

# ---------------- phantom upper storey over rooms 6-7, and a wooden stair -------------------
ph = 'stroke="#2C5C7E" stroke-width=".22" stroke-dasharray="1.0 .6" fill="none"'
phf = 'fill="#F5EFE2" fill-opacity=".38" stroke="#2C5C7E" stroke-width=".22" stroke-dasharray="1.0 .6"'
Z0, Z1 = HB, 5.6
x0, x1 = 7.4, 13.3
yb0, yb1 = topedge(7.4), topedge(13.3)
yf = 5.5
# floor slab
poly([(x0, yb0, Z0), (x1, yb1, Z0), (x1, yf, Z0), (x0, yf, Z0)], '#F5EFE2', stroke='#2C5C7E', sw=0.22, extra='fill-opacity=".30" stroke-dasharray="1.0 .6"')
# front face and left face
poly([(x0, yf, Z0), (x1, yf, Z0), (x1, yf, Z1), (x0, yf, Z1)], '#F5EFE2', stroke='#2C5C7E', sw=0.22, extra='fill-opacity=".40" stroke-dasharray="1.0 .6"')
poly([(x0, yb0, Z0), (x0, yf, Z0), (x0, yf, Z1), (x0, yb0, Z1)], '#F5EFE2', stroke='#2C5C7E', sw=0.22, extra='fill-opacity=".40" stroke-dasharray="1.0 .6"')
# window openings (small, shuttered)
for xw in (8.6, 11.4):
    poly([(xw, yf, 4.0), (xw + 0.7, yf, 4.0), (xw + 0.7, yf, 4.8), (xw, yf, 4.8)], '#2C5C7E', stroke='#2C5C7E', sw=0.1, extra='fill-opacity=".18"')
# phantom roof
poly([(x0 - 0.2, yb0 - 0.1, Z1 + 0.7), (x1 + 0.2, yb1 - 0.1, Z1 + 0.7), (x1 + 0.2, yf + 0.6, Z1 - 0.05), (x0 - 0.2, yf + 0.6, Z1 - 0.05)], '#B8663F', stroke='#2C5C7E', sw=0.22, extra='fill-opacity=".22" stroke-dasharray="1.0 .6"')
# wooden stair (phantom) rising along the court side of rooms 6-7
sx0, sx1, sy = 8.0, 11.6, 5.75
st_n = 10
for i in range(st_n):
    xa = sx1 - (sx1 - sx0) * i / st_n
    za = Z0 * i / st_n
    za2 = Z0 * (i + 1) / st_n
    xb = sx1 - (sx1 - sx0) * (i + 1) / st_n
    poly([(xa, sy, za2), (xb, sy, za2), (xb, sy + 0.8, za2), (xa, sy + 0.8, za2)], '#C9A27A', stroke='#2C5C7E', sw=0.16, extra='fill-opacity=".35" stroke-dasharray=".8 .5"')
line3((sx1, sy + 0.8, 0), (sx0, sy + 0.8, Z0), '#2C5C7E', 0.3, 'stroke-dasharray="1.0 .6"')
line3((sx1, sy, 0), (sx0, sy, Z0), '#2C5C7E', 0.3, 'stroke-dasharray="1.0 .6"')

print('\n'.join(out))

# export a few projected anchor points for the callouts
if len(sys.argv) > 1:
    import json
    anchors = {
        'door': pr(0.0, 12.5, 0.6), 'court': pr(9.0, 9.0, 0), 'main': pr(2.0, 9.6, 0.1), 'shop': pr(3.6, 14.8, 0.1),
        'bath': pr(1.8, 3.3, 0.02), 'loom': pr(5.4, 2.2, 1.6), 'walls': pr(0.0, 2.0, 0.7), 'socle': pr(0.0, 3.0, 0.2),
        'roof': pr(15.0, 10.0, roofZ(15.0)), 'upper': pr(10.3, 5.5, 4.4), 'stair': pr(9.5, 6.15, 1.7), 'plaster': pr(9.0, topedge(9.0) + 0.25, 1.8),
        'well': pr(9.9, 7.75, 0.55), 'brazier': pr(8.9, 10.6, 0.5), 'nextdoor': pr(-1.4, 8.2, 0.05), 'furn': pr(1.3, 7.25, 0.55),
        'B': pr(*B), 'C': pr(*C), 'D': pr(*D), 'Atop': pr(A[0], A[1], HB), 'Btop': pr(B[0], B[1], HB),
    }
    json.dump(anchors, open(sys.argv[1], 'w'), indent=1)

#!/usr/bin/env python3
"""Generate the 'Where to look' key diagram for p5-c27-s3 (inline SVG, mm units)."""
P = "p5c27s3-"
W, H = 196, 102
TC = "#B9502B"   # metopes
BL = "#1D5C85"   # frieze
GO = "#B8892B"   # pediments
INK = "#1E1A17"
MARBLE = "#F3ECDD"
LINE = "#6B5F52"
SHADE = "#D9CDB4"

o = []
def a(s): o.append(s)
def f(v): return f"{v:.2f}".rstrip("0").rstrip(".")

def badge(x, y, n, col):
    a(f'<circle cx="{f(x)}" cy="{f(y)}" r="2.1" fill="{col}"/>'
      f'<text class="{P}bn" x="{f(x)}" y="{f(y+1.0)}" text-anchor="middle">{n}</text>')

def text(x, y, s, cls="l", anchor="start"):
    a(f'<text class="{P}{cls}" x="{f(x)}" y="{f(y)}" text-anchor="{anchor}">{s}</text>')

a(f'<svg class="{P}dia" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" role="img" '
  f'aria-label="Diagram of the Parthenon: the east front with its pediment and metopes, a section through the side colonnade showing the frieze on the inner wall, and a plan.">')

# ---------------- ELEVATION (east front) ----------------
S = 2.8                      # mm per metre
X0 = 46.0                    # left edge of stylobate
GY = 98.0                    # ground line
STEP = 1.4
TOP = GY - 3 * STEP          # stylobate top
WID = 30.88
def X(m): return X0 + m * S
def Y(m): return TOP - m * S   # metres above top step

colH = 10.43; arch = 1.35; friezeH = 1.20; corn = 0.75; apex = 17.95
yColTop = Y(colH)
yArchTop = Y(colH + arch)
yFrTop = Y(colH + arch + friezeH)
yCornTop = Y(colH + arch + friezeH + corn)
yApex = Y(apex)

# porch shadow behind the columns + inner frieze band seen between columns
a(f'<rect x="{f(X(0.6))}" y="{f(yColTop)}" width="{f((WID-1.2)*S)}" height="{f(TOP-yColTop)}" fill="{SHADE}"/>')
a(f'<rect x="{f(X(0.6))}" y="{f(yColTop+0.4)}" width="{f((WID-1.2)*S)}" height="{f(1.02*S)}" fill="{BL}"/>')
# inner porch columns (6), faint, behind
for i in range(6):
    m = 3.2 + i * (WID - 6.4) / 5
    a(f'<rect x="{f(X(m)-2.0)}" y="{f(yColTop+0.4+1.02*S)}" width="4" height="{f(TOP-(yColTop+0.4+1.02*S))}" fill="#C8BB9F"/>')
# steps
for k in range(3):
    ext = (3 - k) * 0.55
    y = GY - (k + 1) * STEP
    a(f'<rect x="{f(X(-ext))}" y="{f(y)}" width="{f((WID+2*ext)*S)}" height="{STEP}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# columns
axes = [1.035, 4.715] + [4.715 + 4.29 * i for i in range(1, 6)] + [29.845]
for i, ax in enumerate(axes):
    d0 = 1.95 if i in (0, 7) else 1.91
    d1 = d0 * 0.78
    xb0, xb1 = X(ax) - d0 * S / 2, X(ax) + d0 * S / 2
    xt0, xt1 = X(ax) - d1 * S / 2, X(ax) + d1 * S / 2
    ech = 1.25
    a(f'<path d="M{f(xb0)} {f(TOP)} L{f(xt0)} {f(yColTop+ech+0.8)} L{f(xt1)} {f(yColTop+ech+0.8)} L{f(xb1)} {f(TOP)} Z" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
    for fl in (-0.25, 0, 0.25):   # a hint of fluting
        a(f'<line x1="{f(X(ax)+fl*d0*S)}" y1="{f(TOP-0.3)}" x2="{f(X(ax)+fl*d1*S)}" y2="{f(yColTop+ech+1.1)}" stroke="#CDBFA4" stroke-width=".2"/>')
    ab = 2.15 * S / 2
    a(f'<path d="M{f(xt0)} {f(yColTop+ech+0.8)} C{f(xt0-0.6)} {f(yColTop+ech*0.9+0.8)} {f(X(ax)-ab)} {f(yColTop+1.2)} {f(X(ax)-ab)} {f(yColTop+0.8)} L{f(X(ax)+ab)} {f(yColTop+0.8)} C{f(X(ax)+ab)} {f(yColTop+1.2)} {f(xt1+0.6)} {f(yColTop+ech*0.9+0.8)} {f(xt1)} {f(yColTop+ech+0.8)} Z" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
    a(f'<rect x="{f(X(ax)-ab)}" y="{f(yColTop)}" width="{f(2*ab)}" height=".8" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# architrave
a(f'<rect x="{f(X(0))}" y="{f(yArchTop)}" width="{f(WID*S)}" height="{f(yColTop-yArchTop)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# triglyphs and metopes: 15 triglyphs, 14 metopes
t = (WID - 14 * 1.25) / 15
m = 0.0
for k in range(29):
    w = t if k % 2 == 0 else 1.25
    if k % 2 == 0:
        a(f'<rect x="{f(X(m))}" y="{f(yFrTop)}" width="{f(w*S)}" height="{f(yArchTop-yFrTop)}" fill="#E2D7C1" stroke="{LINE}" stroke-width=".25"/>')
        for g in (1/3, 2/3):
            a(f'<line x1="{f(X(m+w*g))}" y1="{f(yFrTop+0.3)}" x2="{f(X(m+w*g))}" y2="{f(yArchTop-0.2)}" stroke="{LINE}" stroke-width=".22"/>')
    else:
        a(f'<rect x="{f(X(m))}" y="{f(yFrTop)}" width="{f(w*S)}" height="{f(yArchTop-yFrTop)}" fill="{TC}" fill-opacity=".85" stroke="{LINE}" stroke-width=".25"/>')
    m += w
# cornice
a(f'<rect x="{f(X(-0.45))}" y="{f(yCornTop)}" width="{f((WID+0.9)*S)}" height="{f(yFrTop-yCornTop)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# pediment
L, R = X(-0.45), X(WID + 0.45)
cx = X(WID / 2)
a(f'<path d="M{f(L)} {f(yCornTop)} L{f(cx)} {f(yApex)} L{f(R)} {f(yCornTop)} Z" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
inset = 1.7
# tympanum (inner triangle)
slope = (yCornTop - yApex) / (cx - L)
ti_y = yApex + inset / ((1 / (1 + slope**2)) ** 0.5)
a(f'<path d="M{f(L+inset/slope+1.6)} {f(yCornTop-0.01)} L{f(cx)} {f(ti_y)} L{f(R-inset/slope-1.6)} {f(yCornTop-0.01)} Z" fill="{GO}" fill-opacity=".85"/>')
# simple statue silhouettes in the gable (schematic)
figs = [(-0.80, 0.9, 'rec'), (-0.62, 1.7, 'sit'), (-0.43, 2.6, 'st'), (-0.25, 3.4, 'st'), (-0.08, 4.0, 'st'),
        (0.08, 4.0, 'st'), (0.25, 3.4, 'st'), (0.43, 2.6, 'st'), (0.62, 1.7, 'sit'), (0.80, 0.9, 'rec')]
half = (R - L) / 2 - inset / slope - 1.6
for fx, hgt, kind in figs:
    x = cx + fx * half
    yb = yCornTop - 0.15
    if kind == 'st':
        hh = min(hgt * S * 0.9, (yb - ti_y) - (abs(x - cx)) * slope - 0.6)
        a(f'<path d="M{f(x-1.1)} {f(yb)} L{f(x-0.8)} {f(yb-hh*0.62)} L{f(x-0.95)} {f(yb-hh*0.82)} L{f(x+0.95)} {f(yb-hh*0.82)} L{f(x+0.8)} {f(yb-hh*0.62)} L{f(x+1.1)} {f(yb)} Z" fill="#8C6A22" fill-opacity=".55"/>')
        a(f'<circle cx="{f(x)}" cy="{f(yb-hh*0.91)}" r=".75" fill="#8C6A22" fill-opacity=".55"/>')
    elif kind == 'sit':
        a(f'<path d="M{f(x-2)} {f(yb)} L{f(x-1.6)} {f(yb-2.2)} L{f(x+0.4)} {f(yb-2.6)} L{f(x+0.6)} {f(yb-1.1)} L{f(x+2.2)} {f(yb-0.9)} L{f(x+2.3)} {f(yb)} Z" fill="#8C6A22" fill-opacity=".55"/>')
        a(f'<circle cx="{f(x-0.6)}" cy="{f(yb-3.3)}" r=".7" fill="#8C6A22" fill-opacity=".55"/>')
    else:
        sgn = -1 if fx < 0 else 1
        a(f'<path d="M{f(x-2.6*sgn)} {f(yb)} L{f(x-2.4*sgn)} {f(yb-0.9)} L{f(x+2.4*sgn)} {f(yb-1.1)} L{f(x+2.8*sgn)} {f(yb)} Z" fill="#8C6A22" fill-opacity=".55"/>')
        a(f'<circle cx="{f(x-2.9*sgn)}" cy="{f(yb-1.2)}" r=".65" fill="#8C6A22" fill-opacity=".55"/>')
# akroteria-ish dots omitted (not attested)
# ground line
a(f'<line x1="{f(X(-3))}" y1="{GY}" x2="{f(X(WID+3))}" y2="{GY}" stroke="{LINE}" stroke-width=".3"/>')
# scale bar 10 m
sb0 = X(0); sb1 = X(10)
a(f'<path d="M{f(sb0)} {GY+2.2} V{GY+3.4} H{f(sb1)} V{GY+2.2}" fill="none" stroke="{INK}" stroke-width=".3"/>')
text(sb1 + 1.2, GY + 3.6, "10 m", "s")
text(X(WID), GY + 3.6, "East front to scale; sculpture simplified", "s", "end")

# ---------------- LABELS, left ----------------
text(2, 5.4, "WHERE TO LOOK", "h")
text(2, 10.4, "Three kinds of sculpture", "sub")
text(2, 14.6, "on one temple", "sub")

def label(y, n, col, title, lines):
    badge(4.1, y - 1.0, n, col)
    text(7.4, y, title, "lt")
    for i, s in enumerate(lines):
        text(7.4, y + 3.6 * (i + 1), s, "l")

# pediment label
label(30, 3, GO, "Pediments", ["A gable at each end,", "filled with statues"])
a(f'<polyline points="31,36.6 33,36.6 {f(cx-14)},{f(yCornTop-3.5)}" fill="none" stroke="{INK}" stroke-width=".25"/>'
  f'<circle cx="{f(cx-14)}" cy="{f(yCornTop-3.5)}" r=".5" fill="{INK}"/>')
# metopes label
label(48, 1, TC, "Metopes", ["92 carved panels outside,", "above the columns: 14 on", "each end, 32 on each side"])
mx = X(t + 1.25 * 0.5)
a(f'<polyline points="40.5,58.4 42.5,58.4 {f(mx)},{f((yFrTop+yArchTop)/2)}" fill="none" stroke="{INK}" stroke-width=".25"/>'
  f'<circle cx="{f(mx)}" cy="{f((yFrTop+yArchTop)/2)}" r=".5" fill="{INK}"/>')
# frieze label
label(71, 2, BL, "Frieze", ["160 m long, 1.02 m high,", "on the inner building,", "inside the colonnade"])
fx_ = X(2.85)
fy_ = yColTop + 0.4 + 1.02 * S / 2
a(f'<polyline points="40,74.6 42,74.6 {f(fx_)},{f(fy_)}" fill="none" stroke="{INK}" stroke-width=".25"/>'
  f'<circle cx="{f(fx_)}" cy="{f(fy_)}" r=".5" fill="{INK}"/>')
text(7.4, 88.2, "Seen here in the gaps", "s")
text(7.4, 91.4, "between the columns", "s")

# ---------------- PLAN (top right) ----------------
PS = 0.9
PX, PY = 50.0, 9.0
def PXm(m): return PX + m * PS
def PYm(m): return PY + m * PS
text(PX - 0.4, 5.4, "PLAN", "h2")
a(f'<rect x="{f(PXm(0))}" y="{f(PYm(0))}" width="{f(69.5*PS)}" height="{f(30.88*PS)}" fill="{MARBLE}" stroke="{TC}" stroke-width=".6" stroke-dasharray="1.2 .7"/>')
# cella block with porches
c0, c1, w0, w1 = 6.6, 62.9, 5.0, 25.88
a(f'<rect x="{f(PXm(c0))}" y="{f(PYm(w0))}" width="{f((c1-c0)*PS)}" height="{f((w1-w0)*PS)}" fill="none" stroke="{BL}" stroke-width=".7"/>')
# walls
for (xa, xb) in ((10.2, 59.3),):
    a(f'<rect x="{f(PXm(xa))}" y="{f(PYm(w0))}" width="{f((xb-xa)*PS)}" height="{f((w1-w0)*PS)}" fill="{SHADE}" stroke="{LINE}" stroke-width=".25"/>')
a(f'<line x1="{f(PXm(29.5))}" y1="{f(PYm(w0))}" x2="{f(PXm(29.5))}" y2="{f(PYm(w1))}" stroke="{LINE}" stroke-width=".45"/>')
# statue base in east room, near its west end
a(f'<rect x="{f(PXm(34.0))}" y="{f(PYm(15.44-2.0))}" width="{f(3.0*PS)}" height="{f(4.0*PS)}" fill="{GO}"/>')
# porch columns (6 each end)
for xm in (c0 + 0.9, c1 - 0.9):
    for i in range(6):
        ym = w0 + 0.9 + i * ((w1 - w0) - 1.8) / 5
        a(f'<circle cx="{f(PXm(xm))}" cy="{f(PYm(ym))}" r=".45" fill="{LINE}"/>')
# outer columns 8 x 17
long_axes = [1.03, 1.03 + 3.69] + [1.03 + 3.69 + 4.29 * i for i in range(1, 15)] + [69.5 - 1.03]
short_axes = axes
for xm in long_axes:
    for ym in (short_axes[0], short_axes[-1]):
        a(f'<circle cx="{f(PXm(xm))}" cy="{f(PYm(ym))}" r=".62" fill="{INK}"/>')
for ym in short_axes[1:-1]:
    for xm in (long_axes[0], long_axes[-1]):
        a(f'<circle cx="{f(PXm(xm))}" cy="{f(PYm(ym))}" r=".62" fill="{INK}"/>')
# plan labels
text(PXm(69.5), PYm(30.88) + 3.6, "east end, the entrance ▸", "s", "end")
text(PXm(0), PYm(30.88) + 3.6, "◂ west", "s")
# statue pointer
sx, sy = PXm(35.5), PYm(15.44)
a(f'<polyline points="{f(sx)},{f(sy)} {f(sx)},{f(PY-2.4)} {f(sx+2)},{f(PY-2.4)}" fill="none" stroke="{INK}" stroke-width=".25"/>'
  f'<circle cx="{f(sx)}" cy="{f(sy)}" r=".45" fill="{INK}"/>')
text(sx + 2.6, PY - 1.5, "Athena Parthenos", "s")
# plan key
kx = PXm(69.5) + 3.2
a(f'<line x1="{f(kx)}" y1="{f(PY+5.1)}" x2="{f(kx+5)}" y2="{f(PY+5.1)}" stroke="{TC}" stroke-width=".6" stroke-dasharray="1.2 .7"/>')
text(kx, PY + 9.4, "metopes,", "s"); text(kx, PY + 12.6, "all round", "s")
a(f'<line x1="{f(kx)}" y1="{f(PY+17.1)}" x2="{f(kx+5)}" y2="{f(PY+17.1)}" stroke="{BL}" stroke-width=".7"/>')
text(kx, PY + 21.4, "frieze,", "s"); text(kx, PY + 24.6, "all round", "s")

# ---------------- SECTION through the side colonnade ----------------
SX = 147.5      # outer column axis
text(140, 5.4, "SECTION THROUGH", "h2"); text(140, 9.4, "THE SIDE COLONNADE", "h2")
text(140, 15.4, "The frieze faced the", "s"); text(140, 18.6, "passage between the", "s"); text(140, 21.8, "columns and the wall", "s")
yS = TOP
d0, d1 = 1.91 * S, 1.91 * S * 0.78
# steps (section)
for k in range(3):
    y = GY - (k + 1) * STEP
    xl = SX - d0 / 2 - (3 - k) * 0.55 * S
    a(f'<rect x="{f(xl)}" y="{f(y)}" width="{f(194 - xl)}" height="{STEP}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# column
a(f'<path d="M{f(SX-d0/2)} {f(TOP)} L{f(SX-d1/2)} {f(yColTop+2.05)} L{f(SX+d1/2)} {f(yColTop+2.05)} L{f(SX+d0/2)} {f(TOP)} Z" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
ab = 2.15 * S / 2
a(f'<path d="M{f(SX-d1/2)} {f(yColTop+2.05)} C{f(SX-d1/2-.6)} {f(yColTop+1.9)} {f(SX-ab)} {f(yColTop+1.2)} {f(SX-ab)} {f(yColTop+.8)} L{f(SX+ab)} {f(yColTop+.8)} C{f(SX+ab)} {f(yColTop+1.2)} {f(SX+d1/2+.6)} {f(yColTop+1.9)} {f(SX+d1/2)} {f(yColTop+2.05)} Z" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
a(f'<rect x="{f(SX-ab)}" y="{f(yColTop)}" width="{f(2*ab)}" height=".8" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# entablature block over column
eL, eR = SX - ab, SX + ab
a(f'<rect x="{f(eL)}" y="{f(yArchTop)}" width="{f(eR-eL)}" height="{f(yColTop-yArchTop)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
a(f'<rect x="{f(eL)}" y="{f(yFrTop)}" width="{f(eR-eL)}" height="{f(yArchTop-yFrTop)}" fill="#E2D7C1" stroke="{LINE}" stroke-width=".25"/>')
a(f'<rect x="{f(eL)}" y="{f(yFrTop)}" width="1.1" height="{f(yArchTop-yFrTop)}" fill="{TC}"/>')
a(f'<rect x="{f(eL-1.3)}" y="{f(yCornTop)}" width="{f(eR-eL+1.3)}" height="{f(yFrTop-yCornTop)}" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# cella wall
wl = SX + d0 / 2 + 4.1 * S
wr = wl + 1.2 * S
yCeil = yFrTop
a(f'<rect x="{f(wl)}" y="{f(yCeil)}" width="{f(wr-wl)}" height="{f(TOP-yCeil)}" fill="{SHADE}" stroke="{LINE}" stroke-width=".25"/>')
a(f'<rect x="{f(wl-0.9)}" y="{f(yCeil+0.25)}" width=".9" height="{f(1.02*S)}" fill="{BL}"/>')
# ceiling over the passage
a(f'<rect x="{f(eR)}" y="{f(yCeil-0.9)}" width="{f(wr-eR)}" height=".9" fill="{MARBLE}" stroke="{LINE}" stroke-width=".25"/>')
# roof line (to ridge), cut at the right edge
rx0, ry0 = eL - 1.3, yCornTop
ridge_x = SX - 0.955 * S + 15.44 * S   # centre line of the temple
k = (yApex - ry0) / (ridge_x - rx0)
xr = 193.5
a(f'<path d="M{f(rx0)} {f(ry0)} L{f(xr)} {f(ry0 + k*(xr-rx0))} L{f(xr)} {f(ry0 + k*(xr-rx0)+1.4)} L{f(rx0+1.4)} {f(ry0+0.6)} Z" fill="#BDAE92" stroke="{LINE}" stroke-width=".25"/>')
# fill between roof and ceiling (roof space) light
# east-room hint: inner space to the right
a(f'<path d="M{f(wr)} {f(TOP)} V{f(yCeil)}" stroke="{LINE}" stroke-width=".25"/>')
# break line on the right
a(f'<path d="M193.5 {f(ry0 + k*(xr-rx0)+1.4)} L193.5 {f(TOP)}" stroke="{LINE}" stroke-width=".25" stroke-dasharray=".8 .6"/>')
# person 1.7 m in the passage, looking up
px = wl - 6.4
ph = 1.7 * S
a(f'<g fill="{INK}"><circle cx="{f(px)}" cy="{f(TOP-ph+0.55)}" r=".55"/>'
  f'<path d="M{f(px-0.55)} {f(TOP-ph+1.25)} h1.1 l.25 {f(ph*0.48)} h-.35 l-.1 {f(ph*0.47)} h-.35 l-.1 -{f(ph*0.47)} h-.1 l-.1 {f(ph*0.47)} h-.35 l-.1 -{f(ph*0.47)} h-.35 Z"/></g>')
a(f'<line x1="{f(px+0.4)}" y1="{f(TOP-ph+0.4)}" x2="{f(wl-1.2)}" y2="{f(yCeil+1.6)}" stroke="{BL}" stroke-width=".3" stroke-dasharray=".9 .6"/>')
badge(eL - 4.0, (yFrTop + yArchTop) / 2, 1, TC)
badge(wl + 0.6 * S + 5.5, yCeil + 1.6, 2, BL)
a(f'<line x1="{f(wl+0.6*S+3.4)}" y1="{f(yCeil+1.6)}" x2="{f(wl+0.6*S)}" y2="{f(yCeil+1.6)}" stroke="{INK}" stroke-width=".25"/>')
text(wr + 2.0, 72.0, "outer column", "s")
text(wr + 2.0, 75.2, "on the left;", "s")
text(wr + 2.0, 78.4, "wall of the", "s")
text(wr + 2.0, 81.6, "inner building", "s")
text(wr + 2.0, 84.8, "on the right", "s")
text(px - 1.4, TOP - 1.4, "1.7 m", "s", "end")

a('</svg>')
print("".join(o))

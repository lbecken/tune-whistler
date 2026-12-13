#!/usr/bin/env python3
"""Generator for spreads/p6-c34-s4-aristotle.html (Chapter 34, spread 4).
Draws the five specimen-card illustrations and the teacher-pupil chain as inline SVG."""
import math

P = 'p6c34s4'
OUT = '/home/user/tune-whistler/greek-book/spreads/p6-c34-s4-aristotle.html'

def f(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')

def poly(pts):
    return ' '.join(f'{f(x)},{f(y)}' for x, y in pts)

def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return (u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0],
            u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1])

def tapered(center, w0, w1, n=None):
    """Polygon around a centerline (list of points) tapering from w0 to w1."""
    n = len(center)
    left, right = [], []
    for i, (x, y) in enumerate(center):
        a = center[max(i-1, 0)]; b = center[min(i+1, n-1)]
        dx, dy = b[0]-a[0], b[1]-a[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy/L, dx/L
        t = i/(n-1)
        w = (w0 + (w1-w0)*t) / 2
        left.append((x+nx*w, y+ny*w)); right.append((x-nx*w, y-ny*w))
    return left + right[::-1]

# ---------------------------------------------------------------- illustrations
# common: viewBox 0 0 60 40; class names prefixed
def svg_wrap(body, label, vb='0 0 60 40'):
    return (f'<svg class="{P}-ill" viewBox="{vb}" role="img" aria-label="{label}">'
            f'{body}</svg>')

def ill_chick():
    pts = []
    for i in range(121):
        t = 2*math.pi*i/120
        pts.append((30 + 22*math.cos(t), 20 + 14.6*math.sin(t)*(1 + 0.13*math.cos(t))))
    inner = [(30 + (x-30)*0.93, 20 + (y-20)*0.93) for x, y in pts]
    b = f'<polygon class="{P}-shell" points="{poly(pts)}"/>'
    b += f'<polygon class="{P}-white" points="{poly(inner)}"/>'
    # shading arcs on the shell (lower right)
    for k, r in enumerate((0.965, 0.985)):
        arc = [(30 + 22*r*math.cos(t), 20 + 14.6*r*math.sin(t)*(1 + 0.13*math.cos(t)))
               for t in [math.radians(a) for a in range(20, 120, 4)]]
        b += f'<polyline class="{P}-hair" points="{poly(arc)}"/>'
    b += f'<circle class="{P}-yolk" cx="33" cy="21.5" r="8.6"/>'
    b += f'<ellipse class="{P}-disc" cx="31" cy="13.6" rx="2.6" ry="1"/>'
    b += f'<circle class="{P}-pulse" cx="30.6" cy="11.2" r="2.1"/>'
    b += f'<circle class="{P}-speck" cx="30.6" cy="11.2" r="0.95"/>'
    # stipple on the yolk
    import random
    rnd = random.Random(4)
    for _ in range(26):
        a = rnd.uniform(0, 2*math.pi); r = 8.6*math.sqrt(rnd.uniform(0.15, 0.9))
        x, y = 33 + r*math.cos(a), 21.5 + r*math.sin(a)
        if y > 16:
            b += f'<circle class="{P}-dot" cx="{f(x)}" cy="{f(y)}" r=".22"/>'
    return svg_wrap(b, 'Drawing of an egg opened to show the yolk and, in the white, a tiny red speck: the beating heart of the embryo.', '6.5 4.5 47 31')

SHARK = ('M3,19 C6,16.5 11,15.2 16,15 L21,14.5 L25,8.6 Q26.4,7.9 26.9,9.1 L28,14.2 '
         'C33,14.3 37,14.8 39,15.2 L42,11.2 Q43,10.6 43.3,11.5 L44.5,15.8 '
         'C47,16.5 49,17 50,17.2 L57.4,14.4 Q58.6,14.3 58.1,15.5 L55.6,19.6 L53.6,21.6 L50.5,20.6 '
         'C48,21 46,21.3 44.5,21.6 L43.5,24.2 Q43,24.6 42.6,24.1 L41.2,22.2 '
         'C38,22.8 36,23.2 34,23.4 L32.5,25.9 Q32,26.3 31.6,25.8 L30.8,23.6 '
         'C26,23.8 22,23.6 19,23.2 L17,29.2 Q16.6,29.8 16.2,29.2 L15.6,23 '
         'C11,22.5 6,21.5 3,19 Z')

def ill_shark():
    b = f'<path class="{P}-body" d="{SHARK}"/>'
    b += f'<path class="{P}-hair" d="M11,18.3 C22,18 38,18.3 52,18.6"/>'
    b += f'<ellipse class="{P}-eye" cx="9" cy="17.5" rx=".75" ry=".5"/>'
    b += f'<path class="{P}-line" d="M6.2,20.8 Q8,21.7 9.8,21.4"/>'
    for i in range(5):
        x = 13.2 + i*0.75
        b += f'<line class="{P}-line" x1="{f(x)}" y1="18.9" x2="{f(x+0.25)}" y2="21.4"/>'
    # womb wall with embryo on its cord
    b += f'<path class="{P}-wall" d="M24,39.4 Q41,35.6 58,39.4 L58,40 L24,40 Z"/>'
    b += f'<path class="{P}-hair" d="M24,39.4 Q41,35.6 58,39.4"/>'
    s, ox, oy = 0.34, 30.5, 25.6
    b += f'<path class="{P}-body" transform="translate({ox} {oy}) scale({s})" d="{SHARK}" style="stroke-width:1.5"/>'
    b += f'<path class="{P}-cord" d="M{f(ox+25*s)},{f(oy+23.7*s)} C{f(ox+25*s)},35 43,34 44.5,37.0"/>'
    b += f'<ellipse class="{P}-plac" cx="44.8" cy="37.15" rx="2" ry=".75"/>'
    return svg_wrap(b, 'Drawing of a slender smooth shark with two dorsal fins and, below it, a small embryo attached by a cord to the wall of the womb.', '2 7 57 33.4')

def ill_octopus():
    import random
    rnd = random.Random(7)
    b = ''
    stones = [(12, 33.5, 9, 5.2), (27, 36, 8, 4.0), (44, 34, 10, 5.5), (54.5, 37.5, 5, 3)]
    for (cx, cy, rx, ry) in stones:
        pts = []
        for i in range(36):
            t = 2*math.pi*i/36
            r = 1 + 0.06*math.sin(3*t + cx) + 0.04*math.cos(5*t)
            pts.append((cx + rx*r*math.cos(t), cy + ry*r*math.sin(t)))
        b += f'<polygon class="{P}-stone" points="{poly(pts)}"/>'
        for _ in range(int(rx*1.4)):
            a = rnd.uniform(0, 2*math.pi); rr = math.sqrt(rnd.uniform(0, .7))
            b += f'<circle class="{P}-mot" cx="{f(cx+rx*rr*math.cos(a))}" cy="{f(cy+ry*rr*math.sin(a))}" r="{f(rnd.uniform(.35,.8))}"/>'
    arms = [((26.4, 19.2), (18, 18.6), (10, 22), (5.5, 16.5)),
            ((27.2, 20.2), (21, 24), (14, 30.5), (7.5, 29)),
            ((28.4, 20.8), (25.5, 27), (21, 34), (15.5, 35.5)),
            ((29.4, 21.2), (28.6, 28), (28, 33), (24.5, 37.2))]
    allarms = arms + [tuple((60-x, y) for x, y in a) for a in arms]
    for a in allarms:
        c = [bez(*a, i/30) for i in range(31)]
        # small curl at the tip
        ex, ey = c[-1]; px, py = c[-2]
        ang = math.atan2(ey-py, ex-px)
        side = 1 if ex < 30 else -1
        for k in range(1, 7):
            ang2 = ang + side*k*0.5
            ex, ey = ex + 0.35*math.cos(ang2), ey + 0.35*math.sin(ang2)
            c.append((ex, ey))
        b += f'<polygon class="{P}-arm" points="{poly(tapered(c, 2.5, 0.25))}"/>'
        for i in range(6, 30, 4):
            x, y = c[i]
            b += f'<circle class="{P}-suck" cx="{f(x)}" cy="{f(y+0.2)}" r=".3"/>'
    b += f'<path class="{P}-mantle" d="M24.2,17.4 C20.6,12 21.6,2.2 30,2 C38.4,2.2 39.4,12 35.8,17.4 Z"/>'
    b += f'<ellipse class="{P}-mantle" cx="30" cy="18.2" rx="6.4" ry="3.4"/>'
    for (x, y, r) in [(27, 7, .8), (32.5, 5.5, .6), (30, 11, 1), (34.5, 10, .7), (25.5, 12.5, .6), (31.5, 14.5, .55), (28, 3.8, .5)]:
        b += f'<circle class="{P}-mot" cx="{x}" cy="{y}" r="{r}"/>'
    for x in (26.8, 33.2):
        b += f'<circle class="{P}-eyeb" cx="{x}" cy="17.2" r="1.25"/><ellipse class="{P}-eye" cx="{x}" cy="17.2" rx=".75" ry=".3"/>'
    return svg_wrap(b, 'Drawing of an octopus spread over stones, its skin mottled with the same blotches as the stones around it.', '2.5 1.2 56 39')

def ill_eel():
    b = f'<rect class="{P}-mud" x="0" y="31" width="60" height="9"/>'
    b += f'<path class="{P}-hair" d="M0,31 C10,30.4 20,31.6 30,31 S50,30.6 60,31.2"/>'
    for i, (x, y, w) in enumerate([(4, 34, 7), (15, 36.5, 9), (30, 34.2, 6), (41, 37, 8), (51, 34.6, 6), (8, 38.6, 6), (24, 38.8, 7), (46, 39.2, 5)]):
        b += f'<line class="{P}-hair" x1="{x}" y1="{y}" x2="{x+w}" y2="{y}"/>'
    c = []
    for i in range(81):
        t = i/80
        x = 5 + 49*t
        y = 14 + 5.2*math.sin(t*2.3*math.pi + 0.3) + 15*t**3
        c.append((x, y))
    body = tapered(c, 3.4, 0.35)
    # fin fringe: offset outline on both sides from 45% (top) / 55% (bottom) to tail
    def offs(side, start, d):
        out = []
        n = len(c)
        for i in range(int(start*(n-1)), n):
            a = c[max(i-1, 0)]; bb = c[min(i+1, n-1)]
            dx, dy = bb[0]-a[0], bb[1]-a[1]; L = math.hypot(dx, dy)
            nx, ny = -dy/L, dx/L
            t = i/(n-1); w = (3.4 + (0.35-3.4)*t)/2 + d*(1 - 0.5*t)
            out.append((c[i][0]+side*nx*w, c[i][1]+side*ny*w))
        return out
    b += f'<polyline class="{P}-fin" points="{poly(offs(-1, .32, 1.0))}"/>'
    b += f'<polyline class="{P}-fin" points="{poly(offs(1, .5, 0.9))}"/>'
    b += f'<polygon class="{P}-body" points="{poly(body)}"/>'
    hx, hy = c[0]
    b += f'<ellipse class="{P}-body" cx="{f(hx+0.6)}" cy="{f(hy)}" rx="2.3" ry="1.65"/>'
    b += f'<circle class="{P}-eye" cx="{f(hx-0.1)}" cy="{f(hy-0.55)}" r=".42"/>'
    b += f'<path class="{P}-line" d="M{f(hx-1.6)},{f(hy+0.4)} L{f(hx+0.6)},{f(hy+0.5)}"/>'
    px, py = c[6]
    b += f'<path class="{P}-finf" d="M{f(px)},{f(py+0.6)} q1.6,1.6 3.0,.6 q-1,-1.3 -3.0,-.6 Z"/>'
    # mud covers the tail tip
    b += f'<path class="{P}-mud" d="M44,31.6 C50,31.2 55,31.6 60,31.4 L60,40 L44,40 Z" style="opacity:.92"/>'
    b += f'<path class="{P}-hair" d="M44,31.6 C50,31.2 55,31.6 60,31.4"/>'
    return svg_wrap(b, 'Drawing of an eel, its long fin running round the tail, sliding down into mud.', '1.5 7 58.5 33')

def ill_teeth():
    # lower dental arch seen from above; incisors at the bottom
    cx, cy, rx, ry = 30, 1, 17, 34
    sizes = [2.5, 2.7, 3.1, 3.3, 3.3, 4.6, 4.3, 3.9]
    depth = [2.0, 2.1, 2.7, 3.2, 3.3, 4.2, 4.0, 3.7]
    kind = ['i', 'i', 'c', 'p', 'p', 'm', 'm', 'm']
    def pt(th):
        return (cx + rx*math.sin(th), cy + ry*math.cos(th))
    ths = [i*0.0005 for i in range(0, 3200)]
    arcl = [0]
    for i in range(1, len(ths)):
        a, b2 = pt(ths[i-1]), pt(ths[i]); arcl.append(arcl[-1] + math.hypot(b2[0]-a[0], b2[1]-a[1]))
    gap = 0.25
    b = ''
    # jaw outline
    jaw_o = [(cx + (rx+4.2)*math.sin(t), cy + (ry+3.4)*math.cos(t)) for t in [math.radians(a) for a in range(-66, 67, 3)]]
    jaw_i = [(cx + (rx-4.6)*math.sin(t), cy + (ry-5.4)*math.cos(t)) for t in [math.radians(a) for a in range(66, -67, -3)]]
    b += f'<polygon class="{P}-jaw" points="{poly(jaw_o + jaw_i)}"/>'
    for side in (1, -1):
        s0 = gap/2
        for k in range(8):
            mid = s0 + sizes[k]/2
            j = min(range(len(arcl)), key=lambda q: abs(arcl[q]-mid))
            th = ths[j]*side
            x, y = pt(th)
            ang = math.degrees(math.atan2(-ry*math.sin(th)*side*side, rx*math.cos(th)))  # tangent
            tx, ty = rx*math.cos(th), -ry*math.sin(th)
            ang = math.degrees(math.atan2(ty, tx))
            w, h = sizes[k] - gap, depth[k]
            rr = 0.9 if kind[k] != 'i' else 0.6
            b += (f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})">'
                  f'<rect class="{P}-tooth" x="{f(-w/2)}" y="{f(-h/2)}" width="{f(w)}" height="{f(h)}" rx="{rr}"/>')
            if kind[k] == 'm':
                b += (f'<path class="{P}-hair" d="M{f(-w/2+0.7)},0 L{f(w/2-0.7)},0 M0,{f(-h/2+0.6)} L0,{f(h/2-0.6)}"/>')
            elif kind[k] == 'p':
                b += f'<path class="{P}-hair" d="M{f(-w/2+0.8)},0 L{f(w/2-0.8)},0"/>'
            elif kind[k] == 'c':
                b += f'<circle class="{P}-hair" cx="0" cy="0" r=".45"/>'
            b += '</g>'
            s0 += sizes[k]
    return svg_wrap(b, 'Drawing of a human lower jaw seen from above, with its curved row of teeth.', '8 9 44 31')

# ---------------------------------------------------------------- the chain
def X(y):  # year BCE -> x
    return 3 + (470 - y)*1.2

def chain_svg():
    W, H = 190, 82
    o = [f'<svg class="{P}-chain" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{P}-ct {P}-cd">',
         f'<title id="{P}-ct">The chain of teachers and pupils</title>',
         f'<desc id="{P}-cd">Life bars on a time scale from 470 to 320 BCE. Socrates, 469 to 399, taught Plato, '
         f'born about 428 (or 424/3) and died 348/7. Plato founded the Academy around 387. Aristotle, 384 to 322, was born '
         f'15 years after Socrates died; he studied at the Academy from 367 to 347, aged 17 to 37. From 343/2 he taught '
         f'Alexander, 356 to 323, then aged 13, at Mieza; how long is not known. He taught at the Lyceum from 335 and died at Chalcis in 322.</desc>',
         '<defs>',
         f'<linearGradient id="{P}-fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6E3B3B" stop-opacity="0"/><stop offset="1" stop-color="#6E3B3B" stop-opacity="1"/></linearGradient>',
         f'<marker id="{P}-ar" viewBox="0 0 6 6" refX="5.4" refY="3" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0,0.6 L6,3 L0,5.4 Z" fill="#1E1A17"/></marker>',
         f'<marker id="{P}-dm" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0,3 L6,0 L6,6 Z" fill="#5A5048"/></marker>',
         '</defs>']
    AX = 77
    # grid and axis
    for yr in range(450, 319, -25):
        x = X(yr)
        o.append(f'<line class="{P}-grid" x1="{f(x)}" y1="4" x2="{f(x)}" y2="{AX}"/>')
        lab = f'{yr} BCE' if yr == 325 else str(yr)
        o.append(f'<text class="{P}-tk" x="{f(x)}" y="{AX+3.6}">{lab}</text>')
    for yr in range(470, 319, 5):
        x = X(yr)
        o.append(f'<line class="{P}-ax" x1="{f(x)}" y1="{AX}" x2="{f(x)}" y2="{AX + (1.2 if yr % 25 == 0 else .6)}"/>')
    o.append(f'<line class="{P}-ax" x1="{f(X(470))}" y1="{AX}" x2="{f(X(320))}" y2="{AX}"/>')

    BH = 5.6
    rows = {'S': 9, 'P': 27, 'A': 45, 'X': 65}
    # 15-year gap: drop from Socrates' death to Aristotle's row, dimension line
    yA = rows['A'] + BH/2
    o.append(f'<rect class="{P}-gapband" x="{f(X(399))}" y="{rows["A"]-1}" width="{f(X(384)-X(399))}" height="{BH+2}"/>')
    o.append(f'<line class="{P}-drop" x1="{f(X(399))}" y1="{rows["S"]+BH}" x2="{f(X(399))}" y2="{f(rows["A"]+BH)}"/>')
    o.append(f'<line class="{P}-dim" x1="{f(X(399)+.4)}" y1="{f(yA)}" x2="{f(X(384)-.4)}" y2="{f(yA)}" marker-start="url(#{P}-dm)" marker-end="url(#{P}-dm)"/>')
    o.append(f'<text class="{P}-gapn" x="{f((X(399)+X(384))/2)}" y="{f(yA-1.6)}">15 years</text>')
    o.append(f'<text class="{P}-gaps" x="{f((X(399)+X(384))/2)}" y="{f(yA+4.2)}">no overlap</text>')

    # bars
    def bar(row, y0, y1, cls='p'):
        return f'<rect class="{P}-bar{cls}" x="{f(X(y0))}" y="{rows[row]}" width="{f(X(y1)-X(y0))}" height="{BH}"/>'
    o.append(bar('S', 469, 399))
    # Plato: fuzzy start 428-424
    o.append(f'<rect x="{f(X(428))}" y="{rows["P"]}" width="{f(X(424)-X(428))}" height="{BH}" fill="url(#{P}-fade)"/>')
    o.append(bar('P', 424, 347.5))
    o.append(f'<line class="{P}-endtick" x1="{f(X(348))}" y1="{rows["P"]-.8}" x2="{f(X(348))}" y2="{rows["P"]+BH+.8}"/>')
    o.append(f'<line class="{P}-endtick" x1="{f(X(347))}" y1="{rows["P"]-.8}" x2="{f(X(347))}" y2="{rows["P"]+BH+.8}"/>')
    o.append(bar('A', 384, 322))
    o.append(bar('X', 356, 323, 'x'))
    # Academy years on Aristotle's bar
    o.append(f'<rect class="{P}-acad" x="{f(X(367))}" y="{rows["A"]+.9}" width="{f(X(347)-X(367))}" height="{BH-1.8}"/>')

    ty = lambda r: rows[r] + BH/2 + 1.0
    o.append(f'<text class="{P}-nm" x="{f(X(469)+1.6)}" y="{f(ty("S"))}">SOCRATES<tspan class="{P}-nd" dx="2">469–399</tspan></text>')
    o.append(f'<text class="{P}-nm" x="{f(X(424)+1.4)}" y="{f(ty("P"))}">PLATO</text>')
    o.append(f'<text class="{P}-nm" x="{f(X(384)+1.4)}" y="{f(ty("A"))}">ARISTOTLE</text>')
    o.append(f'<text class="{P}-dt" x="{f(X(384))}" y="{rows["A"]+BH+3.4}">born 384</text>')
    o.append(f'<text class="{P}-nm" x="{f(X(356)+1.4)}" y="{f(ty("X"))}">ALEXANDER<tspan class="{P}-nd" dx="1.6">356–323</tspan></text>')
    # dates under Plato and Aristotle starts
    o.append(f'<text class="{P}-dt" x="{f(X(428))}" y="{rows["P"]+BH+3.4}">born c. 428 (or 424/3)</text>')

    # events
    def dot(x, y):
        return f'<circle class="{P}-ev" cx="{f(x)}" cy="{f(y)}" r=".95"/>'
    o.append(f'<text class="{P}-evt" x="{f(X(399)-1.2)}" y="{rows["S"]-1.6}" text-anchor="end"><tspan class="{P}-yr">399</tspan> Socrates dies</text>')
    o.append(f'<text class="{P}-evt" x="{f(X(387)+1.6)}" y="{rows["P"]-1.6}"><tspan class="{P}-yr">around 387</tspan> Academy</text>')
    o.append(f'<path class="{P}-mk" d="M{f(X(387))},{rows["P"]-.9} l1.1,1.1 l-1.1,1.1 l-1.1,-1.1 Z"/>')
    o.append(f'<text class="{P}-evt" x="{f(X(347)+1.8)}" y="{f(ty("P"))}"><tspan class="{P}-yr">348/7</tspan> Plato dies</text>')
    # Lyceum
    o.append(f'<path class="{P}-mk" d="M{f(X(335))},{rows["A"]+BH-.4} l1.1,1.1 l-1.1,1.1 l-1.1,-1.1 Z"/>')
    o.append(f'<text class="{P}-evt" x="{f(X(335)+1.6)}" y="{rows["A"]+BH+3.4}"><tspan class="{P}-yr">335</tspan> Lyceum</text>')
    o.append(f'<text class="{P}-nm" x="{f(X(322)-1.4)}" y="{f(ty("A"))}" text-anchor="end"><tspan class="{P}-nd">dies at Chalcis</tspan> 322</text>')
    o.append(f'<text class="{P}-evt" x="{f(X(323))}" y="{rows["X"]+BH+3.4}" text-anchor="end"><tspan class="{P}-yr">323</tspan> dies</text>')

    # teaching links
    def link(x, y0, y1):
        return f'<line class="{P}-link" x1="{f(x)}" y1="{f(y0)}" x2="{f(x)}" y2="{f(y1)}" marker-end="url(#{P}-ar)"/>'
    xl = X(404)
    o.append(link(xl, rows['S']+BH+.3, rows['P']-.4))
    o.append(f'<text class="{P}-lk" x="{f(xl-1.4)}" y="{rows["S"]+BH+4.6}" text-anchor="end">taught</text>')
    o.append(f'<text class="{P}-ln" x="{f(xl-1.4)}" y="{rows["S"]+BH+7.8}" text-anchor="end">Plato was at his trial</text>')
    xa = X(357)
    o.append(link(xa, rows['P']+BH+.3, rows['A']-2.2))
    o.append(f'<line class="{P}-brk" x1="{f(X(367))}" y1="{rows["A"]-1.6}" x2="{f(X(347))}" y2="{rows["A"]-1.6}"/>')
    o.append(f'<line class="{P}-brk" x1="{f(X(367))}" y1="{rows["A"]-1.6}" x2="{f(X(367))}" y2="{rows["A"]}"/>')
    o.append(f'<line class="{P}-brk" x1="{f(X(347))}" y1="{rows["A"]-1.6}" x2="{f(X(347))}" y2="{rows["A"]}"/>')
    o.append(f'<text class="{P}-lk" x="{f(xa+1.4)}" y="{rows["P"]+BH+4.6}">taught</text>')
    o.append(f'<text class="{P}-ln" x="{f(xa+1.4)}" y="{rows["P"]+BH+7.8}">at the Academy 367–347, aged 17 to 37</text>')
    xm = X(342.5)
    o.append(link(xm, rows['A']+BH+.3, rows['X']-.4))
    o.append(f'<text class="{P}-lk" x="{f(xm-1.4)}" y="{rows["A"]+BH+4.6}" text-anchor="end">taught, from 343/2</text>')
    o.append(f'<text class="{P}-ln" x="{f(xm-1.4)}" y="{rows["A"]+BH+7.8}" text-anchor="end">Alexander aged 13, at Mieza;</text>')
    o.append(f'<text class="{P}-ln" x="{f(xm-1.4)}" y="{rows["A"]+BH+11.0}" text-anchor="end">how long is not known</text>')
    o.append('</svg>')
    return '\n'.join(o)

# ---------------------------------------------------------------- page
cards = [
    ('Chick', ill_chick(),
     '“after three days and three nights… the heart appears, like a speck of blood, in the white of the egg. This point beats and moves as though endowed with life”',
     'HA 6.3', 'right', 'Right', ''),
    ('Smooth shark', ill_shark(),
     '“the young develop with the navel-string attached to the womb”',
     'HA 6.10', 'again', 'Studied again', 'Johannes Müller, 1840s: such sharks do nourish young through a placenta-like cord.'),
    ('Octopus', ill_octopus(),
     '“It seeks its prey by so changing its colour as to render it like the colour of the stones”',
     'HA 9.37', 'right', 'Right', ''),
    ('Eels', ill_eel(),
     '“Eels are derived from the so-called ‘earth’s guts’ that grow spontaneously in mud”',
     'HA 6.16', 'wrong', 'Wrong', ''),
    ('Teeth', ill_teeth(),
     '“Males have more teeth than females in the case of men, sheep, goats, and swine”',
     'HA 2.3', 'wrong', 'Wrong', ''),
]

def card_html(i, c):
    name, svg, q, loc, vcls, vlab, vnote = c
    note = f'<p class="{P}-vnote">{vnote}</p>' if vnote else ''
    return f'''      <article class="{P}-card">
        <header><span class="{P}-no">{i}</span><h4>{name}</h4></header>
        <div class="{P}-plate">{svg}</div>
        <p class="{P}-cq">{q}</p>
        <div class="{P}-verdict"><span class="{P}-stamp {P}-{vcls}">{vlab}</span>{note}</div>
      </article>'''

CSS = f'''
    /* scoped to this spread: Chapter 34, spread 4 (p6-c34-s4) */
    .{P} .xref {{ font: 700 7.4pt/1 var(--f-sans); color: var(--accent); white-space: nowrap; font-style: normal; }}
    .{P} .xref::before {{ content: "\\2192\\2009"; }}
    .{P} .chapter-head h1 {{ line-height: .96; }}
    .{P} .{P}-lbl {{ font: 700 7.2pt/1 var(--f-sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); margin: 0; }}
    .{P} .{P}-sec {{ border-top: .6mm solid var(--accent); padding-top: 2.2mm; display: flex; flex-direction: column; gap: 1.8mm; min-height: 0; }}
    .{P} .{P}-sec h3 {{ font: 600 15pt/1.05 var(--f-display); color: var(--ink); margin: 0; }}
    .{P} .{P}-sec p {{ font: 400 8.6pt/12pt var(--f-serif); margin: 0; }}
    .{P} .{P}-src {{ font: 400 7.2pt/9.4pt var(--f-sans) !important; color: var(--ink-soft); }}
    .{P} .text.cols-2 {{ column-fill: balance; widows: 2; orphans: 2; }}
    .{P} .text h3 {{ break-after: avoid; }}

    /* animal notebook */
    .{P} .{P}-nb {{ background: var(--paper-deep); padding: 3mm 3.4mm 3.4mm; display: flex; flex-direction: column; gap: 2.6mm; min-height: 0; border-top: .6mm solid var(--accent); }}
    .{P} .{P}-nbhd {{ display: flex; align-items: baseline; gap: 5mm; }}
    .{P} .{P}-nbhd h3 {{ font: 600 17pt/1 var(--f-display); margin: 0; color: var(--ink); white-space: nowrap; }}
    .{P} .{P}-nbhd p {{ font: 400 8pt/10.6pt var(--f-sans); margin: 0; color: var(--ink); }}
    .{P} .{P}-cards {{ display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.8mm; flex: 1 1 auto; min-height: 0; }}
    .{P} .{P}-card {{ background: var(--paper); border: .25mm solid #CDBEA2; padding: 2.2mm 2.4mm 2.4mm; display: flex; flex-direction: column; gap: 1.6mm; min-height: 0; }}
    .{P} .{P}-card header {{ display: flex; align-items: baseline; gap: 1.6mm; border-bottom: .25mm solid #CDBEA2; padding-bottom: 1.2mm; }}
    .{P} .{P}-no {{ font: 600 13pt/1 var(--f-display); color: var(--accent); }}
    .{P} .{P}-card h4 {{ font: 700 8.2pt/1.1 var(--f-sans); margin: 0; color: var(--ink); flex: 1 1 auto; }}
    .{P} .{P}-loc {{ font: 400 7pt/1 var(--f-sans); color: var(--ink-soft); white-space: nowrap; }}
    .{P} .{P}-plate {{ flex: 1 1 auto; min-height: 18mm; display: flex; align-items: center; justify-content: center; background: #F1E9D9; border: .2mm solid #DDD0B8; border-radius: .6mm; padding: 1.4mm 1.2mm; }}
    .{P} .{P}-plate svg {{ width: 100%; height: auto; max-height: 100%; display: block; }}
    .{P} .{P}-cq {{ font: italic 400 8pt/10.4pt var(--f-serif); margin: 0; color: var(--ink); }}
    .{P} .{P}-verdict {{ border-top: .25mm dotted #A89C86; padding-top: 1.6mm; display: flex; flex-direction: column; gap: 1mm; align-items: flex-start; }}
    .{P} .{P}-stamp {{ font: 700 7.4pt/1 var(--f-sans); letter-spacing: .12em; text-transform: uppercase; padding: .9mm 1.6mm .8mm; border: .35mm solid currentColor; border-radius: .8mm; }}
    .{P} .{P}-right {{ color: #1D5C85; }}
    .{P} .{P}-wrong {{ color: #B9502B; }}
    .{P} .{P}-again {{ color: #8A6A1E; }}
    .{P} .{P}-vnote {{ font: 400 7.2pt/9.2pt var(--f-sans); margin: 0; color: var(--ink-soft); }}
    .{P} svg.{P}-ill {{ overflow: visible; }}
    .{P} svg.{P}-ill .{P}-shell {{ fill: #F3EBDA; stroke: #3B302A; stroke-width: .55; }}
    .{P} svg.{P}-ill .{P}-white {{ fill: #FBF8F0; stroke: #8C8077; stroke-width: .2; }}
    .{P} svg.{P}-ill .{P}-hair {{ fill: none; stroke: #5A5048; stroke-width: .22; }}
    .{P} svg.{P}-ill .{P}-line {{ fill: none; stroke: #3B302A; stroke-width: .3; stroke-linecap: round; }}
    .{P} svg.{P}-ill .{P}-yolk {{ fill: #EBD08C; stroke: #3B302A; stroke-width: .4; }}
    .{P} svg.{P}-ill .{P}-disc {{ fill: #F6E7B8; stroke: #8C8077; stroke-width: .2; }}
    .{P} svg.{P}-ill .{P}-dot {{ fill: #A9822F; }}
    .{P} svg.{P}-ill .{P}-speck {{ fill: #B3261E; }}
    .{P} svg.{P}-ill .{P}-pulse {{ fill: none; stroke: #B3261E; stroke-width: .22; opacity: .55; }}
    .{P} svg.{P}-ill .{P}-body {{ fill: #DCD3C2; stroke: #3B302A; stroke-width: .45; stroke-linejoin: round; }}
    .{P} svg.{P}-ill .{P}-eye {{ fill: #1E1A17; }}
    .{P} svg.{P}-ill .{P}-eyeb {{ fill: #F3EBDA; stroke: #3B302A; stroke-width: .3; }}
    .{P} svg.{P}-ill .{P}-wall {{ fill: #E6C9B8; }}
    .{P} svg.{P}-ill .{P}-cord {{ fill: none; stroke: #9C4A3A; stroke-width: .4; }}
    .{P} svg.{P}-ill .{P}-plac {{ fill: #C98A78; stroke: #9C4A3A; stroke-width: .25; }}
    .{P} svg.{P}-ill .{P}-stone {{ fill: #D9CDB8; stroke: #5A5048; stroke-width: .35; }}
    .{P} svg.{P}-ill .{P}-mot {{ fill: #A8987F; opacity: .8; }}
    .{P} svg.{P}-ill .{P}-arm {{ fill: #D2C3AA; stroke: #3B302A; stroke-width: .32; stroke-linejoin: round; }}
    .{P} svg.{P}-ill .{P}-suck {{ fill: none; stroke: #5A5048; stroke-width: .15; }}
    .{P} svg.{P}-ill .{P}-mantle {{ fill: #D2C3AA; stroke: #3B302A; stroke-width: .45; }}
    .{P} svg.{P}-ill .{P}-mud {{ fill: #C9B79A; }}
    .{P} svg.{P}-ill .{P}-fin {{ fill: none; stroke: #3B302A; stroke-width: .3; }}
    .{P} svg.{P}-ill .{P}-finf {{ fill: #CFC4AF; stroke: #3B302A; stroke-width: .3; }}
    .{P} svg.{P}-ill .{P}-jaw {{ fill: #EFE4CE; stroke: #8C8077; stroke-width: .3; }}
    .{P} svg.{P}-ill .{P}-tooth {{ fill: #FBF8F0; stroke: #3B302A; stroke-width: .35; }}

    /* thinking in letters */
    .{P} .{P}-logic {{ display: grid; grid-template-columns: 36mm 1fr; gap: 4mm; align-items: center; }}
    .{P} svg.{P}-euler {{ width: 36mm; height: auto; display: block; }}
    .{P} svg.{P}-euler circle {{ fill: none; stroke: #6E3B3B; stroke-width: .5; }}
    .{P} svg.{P}-euler .{P}-c1 {{ fill: #EAE0CB; }}
    .{P} svg.{P}-euler .{P}-c2 {{ fill: #DCCBB0; }}
    .{P} svg.{P}-euler .{P}-c3 {{ fill: #C8AD90; }}
    .{P} svg.{P}-euler text {{ font: 600 4.4px 'Cormorant Garamond', Georgia, serif; fill: #6E3B3B; text-anchor: middle; }}
    .{P} svg.{P}-euler .{P}-eu {{ font: italic 400 2.6px 'Source Sans 3', Arial, sans-serif; fill: #5A5048; }}

    /* views we reject */
    .{P} .{P}-reject {{ background: #EFE3DC; padding: 2.4mm 3mm 2.6mm; border-left: 1mm solid #B9502B; display: flex; flex-direction: column; gap: 1.6mm; }}
    .{P} .{P}-reject h3 {{ color: #B9502B; margin: 0 0 1mm; }}
    .{P} .{P}-reject p {{ font: 400 8.6pt/12pt var(--f-serif); margin: 0; }}

    .{P} .box.myth .claim {{ font-size: 15pt; line-height: 18.6pt; }}
    .{P} .box.myth .truth {{ font-size: 11.4pt; line-height: 16pt; }}

    /* the chain */
    .{P} .{P}-ch {{ border-top: .6mm solid var(--accent); padding-top: 2.2mm; display: flex; flex-direction: column; gap: 1.6mm; min-height: 0; }}
    .{P} .{P}-chhd {{ display: flex; justify-content: space-between; align-items: baseline; gap: 5mm; }}
    .{P} .{P}-chhd h3 {{ font: 600 18pt/1 var(--f-display); margin: 0; color: var(--ink); }}
    .{P} .{P}-chhd p, .{P} .{P}-chft {{ font: 400 8pt/10.6pt var(--f-sans); margin: 0; color: var(--ink-soft); }}
    .{P} .{P}-chft b {{ color: var(--ink); }}
    .{P} svg.{P}-chain {{ width: 190mm; height: auto; display: block; flex: none; }}
    .{P} svg.{P}-chain text {{ font-family: 'Source Sans 3', 'Helvetica Neue', Arial, sans-serif; fill: #1E1A17; font-size: 2.62px; }}
    .{P} svg.{P}-chain .{P}-evt, .{P} svg.{P}-chain .{P}-ln, .{P} svg.{P}-chain .{P}-lk, .{P} svg.{P}-chain .{P}-dt, .{P} svg.{P}-chain .{P}-tk {{ stroke: #F5EFE2; stroke-width: .7; stroke-linejoin: round; paint-order: stroke; }}
    .{P} svg.{P}-chain .{P}-grid {{ stroke: #8C8077; stroke-width: .15; stroke-dasharray: .6 .9; opacity: .7; }}
    .{P} svg.{P}-chain .{P}-ax {{ stroke: #5A5048; stroke-width: .25; }}
    .{P} svg.{P}-chain .{P}-tk {{ fill: #5A5048; text-anchor: middle; font-size: 2.55px; }}
    .{P} svg.{P}-chain .{P}-barp {{ fill: #6E3B3B; }}
    .{P} svg.{P}-chain .{P}-barx {{ fill: #6A4C8C; }}
    .{P} svg.{P}-chain .{P}-acad {{ fill: #E3C7A6; }}
    .{P} svg.{P}-chain .{P}-endtick {{ stroke: #6E3B3B; stroke-width: .3; }}
    .{P} svg.{P}-chain .{P}-nm {{ fill: #F5EFE2; font-weight: 700; letter-spacing: .1em; font-size: 2.7px; }}
    .{P} svg.{P}-chain .{P}-nd {{ font-weight: 400; letter-spacing: .02em; }}
    .{P} svg.{P}-chain .{P}-dt {{ fill: #5A5048; font-style: italic; font-size: 2.6px; }}
    .{P} svg.{P}-chain .{P}-evt {{ font-size: 2.62px; }}
    .{P} svg.{P}-chain .{P}-yr {{ font-weight: 700; fill: #6E3B3B; }}
    .{P} svg.{P}-chain .{P}-mk {{ fill: #F5EFE2; stroke: #1E1A17; stroke-width: .3; }}
    .{P} svg.{P}-chain .{P}-link {{ stroke: #1E1A17; stroke-width: .4; }}
    .{P} svg.{P}-chain .{P}-brk {{ stroke: #1E1A17; stroke-width: .3; }}
    .{P} svg.{P}-chain .{P}-lk {{ font-weight: 700; font-size: 2.7px; letter-spacing: .04em; }}
    .{P} svg.{P}-chain .{P}-ln {{ fill: #5A5048; font-size: 2.6px; }}
    .{P} svg.{P}-chain .{P}-gapband {{ fill: #B9502B; opacity: .08; }}
    .{P} svg.{P}-chain .{P}-drop {{ stroke: #B9502B; stroke-width: .3; stroke-dasharray: .9 .6; }}
    .{P} svg.{P}-chain .{P}-dim {{ stroke: #5A5048; stroke-width: .3; }}
    .{P} svg.{P}-chain .{P}-gapn {{ font-weight: 700; fill: #B9502B; text-anchor: middle; font-size: 2.9px; }}
    .{P} svg.{P}-chain .{P}-gaps {{ fill: #B9502B; text-anchor: middle; font-style: italic; font-size: 2.55px; }}
'''

EULER = f'''<svg class="{P}-euler" viewBox="0 0 27 27" role="img" aria-label="Three nested circles: C inside B inside A.">
          <circle class="{P}-c1" cx="13.5" cy="13.5" r="13"/><circle class="{P}-c2" cx="13.5" cy="16" r="9"/><circle class="{P}-c3" cx="13.5" cy="18.6" r="5"/>
          <text x="13.5" y="5.6">A</text><text x="13.5" y="11.4">B</text><text x="13.5" y="20.2">C</text></svg>'''

html = f'''<section class="spread {P}" data-part="6" data-chapter="34" data-title="Socrates, Plato, Aristotle" data-from="-384" data-to="-322" data-dates="Aristotle, 384–322 BCE">

  <style>{CSS}  </style>

  <!-- ===================== LEFT PAGE ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c8e; grid-row: r1 / r2e; align-self: start">
    <div class="kicker">Chapter 34 · Socrates, Plato, Aristotle</div>
    <h1>Student of Everything</h1>
  </header>
  <p class="standfirst" style="grid-column: c1 / c8e; grid-row: r3 / r3e; align-self: start">Plato’s pupil studied everything, <b>from the rules of argument to a chick’s heartbeat,</b> and taught a prince.</p>

  <div class="text cols-2" style="grid-column: c1 / c8e; grid-row: r4 / r7e">
    <h3>A doctor’s son from the north</h3>
    <p>Aristotle was born at Stagira. His father, Nicomachus, was doctor to King Amyntas of Macedon, Philip’s father. He came to Plato’s Academy at 17 and stayed 20 years, until Plato died. At Assos and on Lesbos, he studied sea creatures; D’Arcy Thompson thought the lagoon at Pyrrha was a favorite spot.</p>
    <h3>Tutor to a prince</h3>
    <p>In 343/2 BCE Philip <span class="xref" data-chapter="36">Chapter 36</span> hired him to teach Alexander, then 13. Plutarch says visitors to Mieza were still shown “the stone seats and shady walks of Aristotle” (tr. B. Perrin, 1919).</p>
    <h3>The Lyceum</h3>
    <p>In 335 he returned to Athens to teach at the Lyceum. His followers were called Peripatetics, probably from a covered walk (<i>peripatos</i>). Remains of its wrestling school were found in central Athens in 1996 and opened to visitors in 2014. After Alexander died, Aristotle was charged with impiety and left for Chalcis, where he died in 322.</p>
  </div>

  <figure class="fig" style="grid-column: c9 / c12e; grid-row: r1 / r7e">
    <img data-img="c34s4-aristotle-altemps" style="--pos: 50% 30%" alt="Marble bust of a bearded man with short wavy hair and a lined forehead, wearing a mantle of banded orange-brown stone.">
    <figcaption><b>Aristotle.</b> Roman copy of a Greek portrait; the mantle is modern. Palazzo Altemps, Rome. He lisped and wore rings, ancient writers said.</figcaption>
  </figure>

  <div class="{P}-nb" style="grid-column: c1 / c12e; grid-row: r8 / r12e">
    <div class="{P}-nbhd">
      <h3>Aristotle’s animal notebook</h3>
      <p>He questioned fishermen, beekeepers and sponge divers and dissected many animals. <i>History of Animals</i>, tr. D’Arcy W. Thompson, 1910:</p>
    </div>
    <div class="{P}-cards">
{chr(10).join(card_html(i+1, c) for i, c in enumerate(cards))}
    </div>
  </div>

  <!-- ===================== RIGHT PAGE ===================== -->
  <figure class="fig" style="grid-column: c13 / c17e; grid-row: r1 / r4e">
    <img data-img="c34s4-raphael-plato-aristotle" style="--pos: 50% 40%" alt="Painted scene: an old bald-headed man with a long white beard in a red robe points upward; beside him a younger bearded man in blue holds his hand out, palm down. Both carry books.">
    <figcaption><b>Teacher and pupil.</b> Raphael’s Plato (holding his <i>Timaeus</i>) and Aristotle (<i>Ethics</i>), <i>School of Athens</i>, about 1510. Vatican.</figcaption>
  </figure>

  <div class="stack" style="grid-column: c18 / c24e; grid-row: r1 / r4e">
    <div class="{P}-sec">
      <p class="{P}-lbl">Thinking in letters</p>
      <div class="{P}-logic">
        {EULER}
        <p>He argued in letters, not examples: if A belongs to every B, and B to every C, then A belongs to every C (<i>Prior Analytics</i> 1.4).</p>
      </div>
    </div>
    <div class="{P}-sec">
      <p class="{P}-lbl">The middle path</p>
      <p>Virtue is a middle path between too much and too little; the right amount depends on the person: “too little for Milo, too much for the beginner” (<i>Nicomachean Ethics</i> 2.6, tr. F. H. Peters, 1881). <span class="xref" data-chapter="17">Chapter 17</span></p>
    </div>
  </div>


  <aside class="box myth" style="grid-column: c13 / c17e; grid-row: r5 / r7e">
    <p class="claim">“All men are mortal; Socrates is a man; so Socrates is mortal” is Aristotle’s example.</p>
    <p class="truth">Not in his works. A version with “animal” for “mortal” appears about 500 years later in Sextus Empiricus.</p>
  </aside>

  <div class="stack" style="grid-column: c18 / c24e; grid-row: r5 / r7e">
    <div class="{P}-reject">
      <p class="{P}-lbl" style="color:#B9502B">Views we reject</p>
      <p>He wrote that “some men are by nature free, and others slaves, and… for these latter slavery is both expedient and right”, and that a woman’s reasoning “is without authority” (<i>Politics</i> 1.5, 1.13, tr. B. Jowett, 1885). Both ideas are wrong.</p>
    </div>
    <div class="{P}-sec">
      <p class="{P}-lbl">The books that nearly rotted</p>
      <p>Strabo says his books were hidden “underground in a kind of trench” and “damaged by moisture and moths” (13.1.54, tr. H. L. Jones, 1929). <i>Politics</i> <span class="xref" data-chapter="13">Chapter 13</span> · <i>Poetics</i> <span class="xref" data-chapter="28">Chapter 28</span></p>
    </div>
  </div>

  <div class="{P}-ch" style="grid-column: c13 / c24e; grid-row: r8 / r12e">
    <div class="{P}-chhd">
      <h3>The chain: Socrates to Alexander</h3>
      <p>Philip <span class="xref" data-chapter="36">Chapter 36</span> · Alexander <span class="xref" data-chapter="37">Chapter 37</span></p>
    </div>
{chain_svg()}
  </div>

</section>
'''

with open(OUT, 'w') as fh:
    fh.write(html)
print('wrote', OUT)

#!/usr/bin/env python3
"""Generate the two inline SVGs for spreads/p6-c35-s2-leuctra.html:
   (1) Leuctra 371 BCE in three panels (reconstruction, after the Ch35 Verification log, section 5b)
   (2) "Who's on top?" hegemony strip, 404-356 BCE (log section 7, points 33-54)
Units: 1 SVG unit = 1 mm at print size. All text >= 2.5 units (7.1 pt).
Writes plan.svg and strip.svg next to this script; build_spread.py splices them into the spread."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
P = 'p6c35s2-'
RED, GOLD, GOLDD, ATH, PER, GREY = '#A3232E', '#B8892B', '#8A6418', '#1D5C85', '#7A5A70', '#8C8279'
INK, SOFT, PAPER, FIELD = '#1E1A17', '#5A5048', '#F5EFE2', '#EFE6D3'

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def txt(x, y, s, cls='lb', anchor=None, extra=''):
    a = f' text-anchor="{anchor}"' if anchor else ''
    return f'<text class="{P}{cls}" x="{x:.2f}" y="{y:.2f}"{a}{extra}>{s}</text>'

def label(x, y, lines, anchor=None, lh=3.0):
    """lines: list of (text, cls). Returns svg text elements stacked."""
    out = []
    for i, (s, c) in enumerate(lines):
        out.append(txt(x, y + i * lh, s, c, anchor))
    return '\n'.join(out)

XEN = ('Xenophon', 'tx')
LAT = ('later writers', 'tl')

# ---------------------------------------------------------------- plan ----
PW, GAP, PH = 60.0, 5.0, 97.0
FY0, FY1 = 9.0, 97.0        # field top / bottom
LINE_Y = 31.0               # Spartan line front

def arrow(x1, y1, x2, y2, color, dashed=False, w=0.7, head=1.9, curve=None):
    import math
    dash = ' stroke-dasharray="1.6 1.1"' if dashed else ''
    ang = math.atan2(y2 - y1, x2 - x1)
    if curve:
        cx, cy = curve
        ang = math.atan2(y2 - cy, x2 - cx)
    bx, by = x2 - head * 0.8 * math.cos(ang), y2 - head * 0.8 * math.sin(ang)
    if curve:
        path = f'M{x1:.2f},{y1:.2f} Q{curve[0]:.2f},{curve[1]:.2f} {bx:.2f},{by:.2f}'
    else:
        path = f'M{x1:.2f},{y1:.2f} L{bx:.2f},{by:.2f}'
    hx1 = x2 - head * math.cos(ang) + head * 0.55 * math.sin(ang)
    hy1 = y2 - head * math.sin(ang) - head * 0.55 * math.cos(ang)
    hx2 = x2 - head * math.cos(ang) - head * 0.55 * math.sin(ang)
    hy2 = y2 - head * math.sin(ang) + head * 0.55 * math.cos(ang)
    return (f'<path d="{path}" fill="none" stroke="{color}" stroke-width="{w}"{dash} stroke-linecap="round"/>'
            f'<path d="M{x2:.2f},{y2:.2f} L{hx1:.2f},{hy1:.2f} L{hx2:.2f},{hy2:.2f} Z" fill="{color}"/>')

def king(x, y):
    # small crowned marker: red disc with a white crown-like zigzag
    return (f'<circle cx="{x}" cy="{y}" r="1.7" fill="{RED}" stroke="{PAPER}" stroke-width=".4"/>'
            f'<path d="M{x-0.95},{y+0.55} L{x-0.95},{y-0.55} L{x-0.45},{y-0.05} L{x},{y-0.75} L{x+0.45},{y-0.05} L{x+0.95},{y-0.55} L{x+0.95},{y+0.55} Z" fill="{PAPER}"/>')

def horse(x, y, color):
    return f'<path d="M{x},{y-1.3} L{x+1.3},{y} L{x},{y+1.3} L{x-1.3},{y} Z" fill="{color}" stroke="{PAPER}" stroke-width=".3"/>'

def trophy(x, y):
    # stake with crossbar and a round shield: a schematic trophy
    return (f'<g stroke="{GOLDD}" stroke-width=".55" fill="none" stroke-linecap="round">'
            f'<line x1="{x}" y1="{y+3}" x2="{x}" y2="{y-2.6}"/><line x1="{x-2}" y1="{y-1.4}" x2="{x+2}" y2="{y-1.4}"/></g>'
            f'<circle cx="{x}" cy="{y+0.4}" r="1.15" fill="{GOLD}" stroke="{GOLDD}" stroke-width=".35"/>')

def field(ox, i):
    g = [f'<g transform="translate({ox:.2f},0)">']
    g.append(f'<rect x="0" y="{FY0}" width="{PW}" height="{FY1-FY0}" rx="1.2" fill="{FIELD}"/>')
    # camps (attested: Spartan camp on a slope with a trench in front; Thebans on the hill opposite)
    g.append(f'<rect x="0" y="{FY0}" width="{PW}" height="8" fill="url(#{P}hR)"/>')
    g.append(f'<rect x="0" y="{FY1-9}" width="{PW}" height="9" fill="url(#{P}hG)"/>')
    g.append(f'<line x1="2.5" y1="18.6" x2="{PW-2.5}" y2="18.6" stroke="#7A5A3A" stroke-width=".55" stroke-dasharray="1.3 .8"/>')
    return g

def panel_head(ox, n, title):
    return (f'<circle cx="{ox+2.6:.2f}" cy="3.6" r="2.6" fill="{INK}"/>'
            f'<text class="{P}pn" x="{ox+2.6:.2f}" y="4.55" text-anchor="middle">{n}</text>'
            f'<text class="{P}pt" x="{ox+6.6:.2f}" y="4.75">{title}</text>')

def plan_svg():
    W = PW * 3 + GAP * 2
    s = [f'<svg class="{P}plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {PH:.0f}" role="img" '
         f'aria-label="Reconstruction of the battle of Leuctra, 371 BCE, in three schematic panels. Solid shapes follow Xenophon; dashed arrows follow later writers, Plutarch and Diodorus. '
         f'1: Spartans and allies (red) in a line said to be no more than twelve deep, King Cleombrotus on their right; the Thebans (gold) massed fifty shields deep opposite the king; the cavalry fight first, in front. '
         f'2: the Spartan horse is thrown back on its own hoplites; later writers say the Theban deep wing advanced at a slant while the rest held back, and the Sacred Band charged at the run. '
         f'3: the column breaks the Spartan right; Cleombrotus is carried off still living; Deinon, Sphodrias and Cleonymus are killed; the Spartans retreat behind their trench and the Thebans set up a trophy.">']
    s.append('<defs>'
             f'<pattern id="{P}hR" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="2.2" fill="#E9DACB"/><line x1="0" y1="0" x2="0" y2="2.2" stroke="#D7BBA8" stroke-width=".7"/></pattern>'
             f'<pattern id="{P}hG" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="2.2" height="2.2" fill="#EBE0C4"/><line x1="0" y1="0" x2="0" y2="2.2" stroke="#D9C69A" stroke-width=".7"/></pattern>'
             '</defs>')
    titles = ['Drawn up', 'Horsemen, then the advance', 'The break']
    for i in range(3):
        ox = i * (PW + GAP)
        s.append(panel_head(ox, i + 1, titles[i]))
        g = field(ox, i)
        if i == 0:
            g.append(label(2.5, 12.6, [('Spartan camp on a slope,', 'li'), ('trench in front · <tspan class="' + P + 'txi">Xenophon</tspan>', 'li')], lh=2.9))
            # Spartan line
            g.append(f'<rect x="4" y="{LINE_Y}" width="52" height="2.4" fill="{RED}"/>')
            g.append(king(5.6, 27.6))
            g.append(label(8.4, 25.0, [('King Cleombrotus and staff,', 'lb'), ('on the Spartan right · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], lh=2.9))
            g.append(label(57.5, 37.6, [('No more than 12 deep,', 'lb'), ('“it was said” · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], anchor='end', lh=2.9))
            # cavalry fight in front
            for k, x in enumerate((7.5, 11.5, 15.5)):
                g.append(horse(x, 44.6, RED))
                g.append(horse(x, 51.0, GOLD))
            g.append(f'<path d="M5.5,47.8 l1.6,-.9 l1.6,.9 l1.6,-.9 l1.6,.9 l1.6,-.9 l1.6,.9 l1.6,-.9 l1.6,.9" fill="none" stroke="{INK}" stroke-width=".45"/>')
            g.append(label(20.5, 46.6, [('Cavalry fight first,', 'lb'), ('in front of the lines', 'lb'), XEN], lh=2.9))
            # Theban deep column and the rest of the line
            g.append(f'<rect x="8" y="60" width="10" height="12" fill="{GOLD}"/>')
            for yy in range(1, 12):
                g.append(f'<line x1="8" y1="{60+yy}" x2="18" y2="{60+yy}" stroke="#A47A22" stroke-width=".18"/>')
            g.append(f'<rect x="20" y="60" width="36" height="2.4" fill="none" stroke="{GOLD}" stroke-width=".5" stroke-dasharray="1 .7"/>')
            g.append(label(57.5, 66.0, [('Rest of the Boeotian line', 'li'), ('(exact placing unknown)', 'li')], anchor='end', lh=2.9))
            g.append(label(2.5, 76.0, [('Thebans massed “not less', 'lb'), ('than fifty shields deep”,', 'lb'), ('aimed at the king · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], lh=2.9))
            g.append(label(2.5, 93.4, [('Theban camp on the hill opposite · <tspan class="' + P + 'txi">Xenophon</tspan>', 'li')]))
        elif i == 1:
            g.append(f'<rect x="4" y="{LINE_Y}" width="52" height="2.4" fill="{RED}"/>')
            g.append(king(5.6, 27.6))
            # Spartan horse thrown back on its own hoplites
            for x in (8.5, 12.5, 16.5):
                g.append(horse(x, 36.4, RED))
            g.append(arrow(12.5, 46.5, 12.5, 38.6, RED, w=.75))
            g.append(label(20.5, 38.6, [('Spartan horse thrown back', 'lb'), ('on its own hoplites', 'lb'), XEN], lh=2.9))
            # ghost of the starting column
            g.append(f'<rect x="8" y="60" width="10" height="12" fill="none" stroke="{GOLD}" stroke-width=".45" stroke-dasharray="1 .7"/>')
            # column advanced (shape attested; the slanting path is the later writers')
            g.append(f'<rect x="5" y="44" width="10" height="12" fill="{GOLD}"/>')
            for yy in range(1, 12):
                g.append(f'<line x1="5" y1="{44+yy}" x2="15" y2="{44+yy}" stroke="#A47A22" stroke-width=".18"/>')
            g.append(arrow(14.5, 59.4, 11.6, 57.0, GOLDD, dashed=True, w=.6, head=1.6))
            # rest of the line held back at a slant
            g.append(f'<line x1="15.6" y1="56" x2="56" y2="67" stroke="{GOLD}" stroke-width="1.9" stroke-dasharray="2 1.1"/>')
            g.append(label(57.5, 72.4, [('Deep wing leads at a slant,', 'lb'), ('the rest held back', 'lb'), ('<tspan class="' + P + 'tli">later writers</tspan>', 'lb')], anchor='end', lh=2.9))
            # Sacred Band at the run (start point unknown)
            g.append(f'<circle cx="24" cy="65.5" r="1.6" fill="{PAPER}" stroke="{GOLDD}" stroke-width=".4" stroke-dasharray=".6 .45"/>')
            g.append(f'<text class="{P}q" x="24" y="66.45" text-anchor="middle">?</text>')
            g.append(arrow(23.2, 63.6, 17.4, 45.8, GOLDD, dashed=True, w=.6, head=1.6, curve=(22.5, 52)))
            g.append(label(2.5, 77.6, [('Sacred Band charges', 'lb'), ('at the run (start unknown)', 'lb'), ('<tspan class="' + P + 'tli">later writers</tspan>', 'lb')], lh=2.9))
        else:
            # Spartan right bent back by the column
            g.append(f'<path d="M3.2,22.6 L23,{LINE_Y} L23,{LINE_Y+2.4} L3.2,25.0 Z" fill="{RED}"/>')
            g.append(f'<rect x="23" y="{LINE_Y}" width="15" height="2.4" fill="{RED}"/>')
            for x in (40, 45, 50.5):
                g.append(f'<rect x="{x}" y="{LINE_Y+0.4}" width="3.6" height="2.0" fill="{RED}" opacity=".75"/>')
            g.append(f'<rect x="5" y="27.5" width="10" height="12" fill="{GOLD}"/>')
            for yy in range(1, 12):
                g.append(f'<line x1="5" y1="{27.5+yy}" x2="15" y2="{27.5+yy}" stroke="#A47A22" stroke-width=".18"/>')
            # king carried off
            g.append(king(4.2, 13.2))
            g.append(arrow(5.2, 21.4, 4.6, 15.6, RED, dashed=False, w=.55, head=1.5))
            g.append(label(7.6, 12.4, [('Cleombrotus carried off', 'lb'), ('“still living” · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], lh=2.9))
            # retreat behind the trench
            for x in (25.5, 31.5):
                g.append(arrow(x, LINE_Y - 1.0, x, 20.4, RED, w=.6, head=1.5))
            g.append(label(57.5, 23.6, [('Retreat behind', 'lb'), ('the trench · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], anchor='end', lh=2.9))
            g.append(label(17.5, 38.8, [('Deinon the polemarch, Sphodrias', 'lb'), ('and Cleonymus killed · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], lh=2.9))
            g.append(label(57.5, 47.6, [('Right wing pushed back,', 'lb'), ('the left gives way', 'lb'), XEN], anchor='end', lh=2.9))
            # trophy
            g.append(trophy(9.5, 50.5))
            g.append(label(13.6, 50.0, [('Theban trophy', 'lb'), XEN], lh=2.9))
            # the end of the day
            g.append(label(2.5, 66.0, [('About 1,000 Lacedaemonians', 'lb'), ('fall · <tspan class="' + P + 'txi">Xenophon</tspan>', 'lb')], lh=2.9))
            g.append(label(2.5, 74.6, [('Theban dead: 47, says', 'lb'), ('Pausanias (later writer)', 'lb')], lh=2.9))
        g.append('</g>')
        s.append('\n'.join(g))
    s.append('</svg>')
    return '\n'.join(s)

# --------------------------------------------------------------- strip ----
SW, SH = 408.0, 52.0
X0, YR0, MMY = 0.0, 404, 8.5      # 404 BCE at x=0, 8.5 mm per year
def X(yr):
    return X0 + (YR0 - yr) * MMY
GUT0, GUT1 = 192.0, 216.0           # gutter in strip coordinates (spine at 204)

BAND_Y, BAND_H = 20.0, 7.0
L1Y, L2Y, LH_ = 28.6, 32.4, 3.0
AXY = 37.6

def strip_svg():
    s = [f'<svg class="{P}strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SW:.0f} {SH:.0f}" role="img" '
         'aria-label="Who was on top in Greece, 404 to 362 BCE: Sparta from 404 to 371, Thebes from 371 to 362, then nobody, with the main events marked.">']
    s.append('<defs>'
             f'<linearGradient id="{P}fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="{GREY}"/><stop offset="1" stop-color="{GREY}" stop-opacity="0"/></linearGradient>'
             '</defs>')
    # hegemony band
    s.append(f'<rect x="{X(404):.2f}" y="{BAND_Y}" width="{X(371)-X(404):.2f}" height="{BAND_H}" fill="{RED}"/>')
    s.append(f'<rect x="{X(371):.2f}" y="{BAND_Y}" width="{X(362)-X(371):.2f}" height="{BAND_H}" fill="{GOLD}"/>')
    s.append(f'<rect x="{X(362):.2f}" y="{BAND_Y}" width="{SW-X(362):.2f}" height="{BAND_H}" fill="url(#{P}fade)"/>')
    by = BAND_Y + 4.75
    s.append(txt(X(403) , by, 'SPARTA ON TOP · 404–371 BCE', 'bt'))
    s.append(txt(X(370.4), by, 'THEBES · 371–362', 'bt'))
    s.append(txt(X(361.4), by, 'NOBODY', 'bt'))
    # range bars
    s.append(f'<rect x="{X(395):.2f}" y="{L1Y}" width="{X(387)-X(395):.2f}" height="2.9" fill="#D9CDB6"/>')
    s.append(txt(X(395) + 1.2, L1Y + 2.2, '<tspan font-weight="700">Corinthian War</tspan>, about 395–387: Persia pays Sparta’s foes', 'rt'))
    s.append(f'<rect x="{X(396):.2f}" y="{L2Y}" width="{X(394)-X(396):.2f}" height="2.9" fill="{RED}" opacity=".55"/>')
    s.append(txt(X(394) + 1.2, L2Y + 2.2, '<tspan font-weight="700">396–394</tspan> Agesilaus fights the Persians in Asia', 'rt'))
    # axis
    s.append(f'<line x1="0" y1="{AXY}" x2="{X(362):.2f}" y2="{AXY}" stroke="{SOFT}" stroke-width=".25"/>')
    for yr in range(404, 361, -1):
        x = X(yr)
        big = yr % 5 == 0
        s.append(f'<line x1="{x:.2f}" y1="{AXY}" x2="{x:.2f}" y2="{AXY + (1.3 if big else .6):.2f}" stroke="{SOFT}" stroke-width="{.3 if big else .18}"/>')
        if big and not (GUT0 - 4 < x < GUT1 + 4) and yr not in (370, 400):
            s.append(txt(x, AXY + 4.0, f'{yr}', 'ax', 'middle'))
    # events: (year_for_x, tier, anchor, date, text-lines, colour)
    UP_A, UP_B, LO = 2.9, 11.3, 45.6
    ev = [
        (404,   UP_A, 'start', '404', ['Lysander puts a Spartan governor', 'and ten local rulers in each city'], RED),
        (400,   LO,   'start', 'c. 400', ['Agesilaus becomes', 'king of Sparta'], RED),
        (394,   UP_B, 'start', '394', ['Knidos: the Persian fleet, under the', 'Athenian Conon, beats Sparta’s'], PER),
        (393,   LO,   'start', '393', ['Conon brings Persian money to', 'speed up Athens’ new Piraeus walls'], ATH),
        (386.5, UP_A, 'start', '387/6', ['The King’s Peace: Persia takes', 'the Greek cities of Asia'], PER),
        (382,   UP_B, 'end',   '382', ['Spartans seize the Cadmea,', 'the citadel of Thebes'], RED),
        (378.5, UP_A, 'start', '379/8', ['Theban exiles free', 'the Cadmea'], GOLD),
        (377,   LO,   'start', '377', ['Athens founds a new league', 'to keep Sparta in check'], ATH),
        (375,   UP_B, 'start', '375', ['Tegyra: Pelopidas’s 300 beat', 'two Spartan divisions'], GOLD),
        (371,   UP_A, 'start', '371 · LEUCTRA', ['Thebes wins'], GOLD),
        (369.5, LO,   'start', '370/69', ['Thebans and allies', 'invade Laconia'], GOLD),
        (369,   UP_B, 'start', '369', ['Messenia freed;', 'Messene founded'], GOLD),
        (362,   UP_A, 'start', '362 · MANTINEA', ['Epaminondas wins', 'and is killed'], GOLD),
    ]
    for yr, ty, anc, date, lines, col in ev:
        x = X(yr)
        # leader from label to band
        if ty < BAND_Y:
            y_top = ty - 2.3
            s.append(f'<line x1="{x:.2f}" y1="{y_top:.2f}" x2="{x:.2f}" y2="{BAND_Y:.2f}" stroke="{INK}" stroke-width=".22"/>')
            s.append(f'<circle cx="{x:.2f}" cy="{BAND_Y:.2f}" r="1.05" fill="{col}" stroke="{PAPER}" stroke-width=".4"/>')
        else:
            y_bot = ty + 2 * LH_ + .8
            s.append(f'<line x1="{x:.2f}" y1="{AXY:.2f}" x2="{x:.2f}" y2="{y_bot:.2f}" stroke="{INK}" stroke-width=".22"/>')
            s.append(f'<circle cx="{x:.2f}" cy="{AXY:.2f}" r="1.05" fill="{col}" stroke="{PAPER}" stroke-width=".4"/>')
        tx = x + 1.1 if anc == 'start' else x - 1.1
        a = None if anc == 'start' else 'end'
        dcls = 'dk' if 'LEUCTRA' in date or 'MANTINEA' in date else 'dt'
        s.append(txt(tx, ty, date, dcls, a))
        for k, ln in enumerate(lines):
            s.append(txt(tx, ty + (k + 1) * LH_, ln, 'et', a))
    # Xenophon's last word, in the "nobody" stretch
    qx = X(362) + 1.2
    q = [('“there was even more confusion', 'qt'), ('and disorder in Greece after the', 'qt'), ('battle than before”', 'qt'),
         ('Xenophon’s last words in his history,', 'qs'), ('<tspan font-style="italic">Hellenica</tspan> 7.5.27, tr. Brownson, 1921', 'qs')]
    for k, (ln, c) in enumerate(q):
        s.append(txt(qx, 31.6 + k * 2.95 + (0.5 if k >= 3 else 0), ln, c))
    s.append('</svg>')
    return '\n'.join(s)

if __name__ == '__main__':
    open(os.path.join(HERE, 'plan.svg'), 'w').write(plan_svg())
    open(os.path.join(HERE, 'strip.svg'), 'w').write(strip_svg())
    print('ok')

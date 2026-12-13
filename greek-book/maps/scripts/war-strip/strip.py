#!/usr/bin/env python3
"""Generate the war-timeline strip SVG for p6-c33-s4 and inject it into the spread.
Units: mm. Width 408 (c1..c24e), height 101.8 (rows r5..r9).
Left page x 0..190 (431-413, compressed); right page x 218..408 (413-403, larger).
No text between x 192 and 216 (spine +/- 12 mm at x 204)."""
import re, sys, html

P = 'p6c33s4'
W, H = 408.0, 80.6
BT, BB = 38.5, 49.0            # band top / bottom

def xl(y, f):                  # left scale: spring 431 -> 4
    return 4 + ((431 - y) + f - 0.25) * 9.92
def xr(y, f):                  # right scale: spring 413 -> 224
    return 224 + ((413 - y) + f - 0.25) * 16.8

out = []
def a(s): out.append(s)
def esc(s): return html.escape(s, quote=False)

def label(x, side, anchor, base, lines, year, cls='ev', big=False):
    """Flag label: a leader from the band edge to the text block, text beside the leader.
    base = baseline of the first line; lines = list of strings (first line follows the year)."""
    lh = 3.45 if cls == 'ev' else 3.65
    n = len(lines)
    top = base - 2.4
    bot = base + (n - 1) * lh + 0.9
    if side == 'up':
        y1, y2 = BT, top
    else:
        y1, y2 = BB, top + 0.2
    a(f'<line class="{P}-ld{" " + P + "-ldk" if big else ""}" x1="{x:.2f}" y1="{y1:.2f}" x2="{x:.2f}" y2="{y2:.2f}"/>')
    if big:
        a(f'<circle class="{P}-dotk" cx="{x:.2f}" cy="{(BT-1.4 if side=="up" else BB+1.4):.2f}" r="1.55"/>')
    else:
        a(f'<circle class="{P}-dot" cx="{x:.2f}" cy="{(BT if side=="up" else BB):.2f}" r="0.95"/>')
    tx = x + 1.1 if anchor == 'start' else x - 1.1
    for i, t in enumerate(lines):
        yy = base + i * lh
        if i == 0:
            a(f'<text class="{P}-{cls}{" " + P + "-evk" if big else ""}" x="{tx:.2f}" y="{yy:.2f}" text-anchor="{anchor}">'
              f'<tspan class="{P}-yr">{esc(year)}</tspan> {esc(t)}</text>')
        else:
            a(f'<text class="{P}-{cls}{" " + P + "-evk" if big else ""}" x="{tx:.2f}" y="{yy:.2f}" text-anchor="{anchor}">{esc(t)}</text>')

def mask(cx, cy, title, res, year):
    # gold badge with a comic mask
    a(f'<g class="{P}-mask" transform="translate({cx:.2f} {cy:.2f})">')
    # a comic mask in gold: wide brow, puffed cheeks, beard point, open trumpet mouth
    a(f'<path class="{P}-mk-b" d="M-4.3 -2.6 C-4.6 -5.2 4.6 -5.2 4.3 -2.6 C4.9 -0.6 4.4 1.6 3.2 2.8 C2.5 4.6 1.2 5.4 0 5.6 C-1.2 5.4 -2.5 4.6 -3.2 2.8 C-4.4 1.6 -4.9 -0.6 -4.3 -2.6 Z"/>')
    a(f'<path class="{P}-mk-s" d="M-3.3 -2.0 Q-2.0 -3.6 -0.6 -2.3 M3.3 -2.0 Q2.0 -3.6 0.6 -2.3"/>')
    a(f'<ellipse class="{P}-mk-h" cx="-1.75" cy="-1.0" rx="0.85" ry="0.6"/><ellipse class="{P}-mk-h" cx="1.75" cy="-1.0" rx="0.85" ry="0.6"/>')
    a(f'<path class="{P}-mk-s" d="M0 -1.6 Q-0.5 0.4 0 0.9"/>')
    a(f'<path class="{P}-mk-m" d="M-2.5 1.5 Q0 0.7 2.5 1.5 Q1.9 4.1 0 4.2 Q-1.9 4.1 -2.5 1.5 Z"/>')
    a('</g>')
    a(f'<text class="{P}-play" x="{cx+5.4:.2f}" y="{cy-0.4:.2f}">{esc(title)}</text>')
    a(f'<text class="{P}-res" x="{cx+5.4:.2f}" y="{cy+3.3:.2f}"><tspan class="{P}-yr">{esc(year)}</tspan> {esc(res)}</text>')
    # thin dotted drop line to a gold marker inside the band top
    a(f'<path class="{P}-mkt" d="M{cx-1.3:.2f} {BT:.2f} L{cx+1.3:.2f} {BT:.2f} L{cx:.2f} {BT+1.7:.2f} Z"/>')

a(f'<svg class="{P}-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{P}-st {P}-sd">')
a(f'<title id="{P}-st">The Peloponnesian War on one strip, 431 to 403 BCE</title>')
a(f'<desc id="{P}-sd">A timeline in two scales. The left page runs from 431 to 413 BCE in three phases that historians name the Archidamian War and the Peace of Nicias and Sicily; '
  f'the right page shows the last ten years, the Decelean or Ionian War of 413 to 404 and its aftermath to 403, drawn larger. '
  f'Events are flagged above and below the band; masks mark four comedies by Aristophanes: Acharnians, 425, first prize; Peace, 421, second; Lysistrata, 411, result not recorded; Frogs, 405, first prize.</desc>')

# ---------- headers ----------
a(f'<text class="{P}-hd" x="0" y="3.1">THE WHOLE WAR, 431–404 BCE</text>')
a(f'<text class="{P}-note" x="49.5" y="3.1">Phase names are names historians use: Thucydides treats it as one war of 27 years.</text>')
a(f'<text class="{P}-hd" x="218" y="3.1">THE LAST TEN YEARS, DRAWN LARGER</text>')
a(f'<line class="{P}-hr" x1="0" y1="5.2" x2="190" y2="5.2"/>')
a(f'<line class="{P}-hr" x1="218" y1="5.2" x2="408" y2="5.2"/>')
a(f'<text class="{P}-lane" x="0" y="11.0">ON STAGE</text>')
a(f'<text class="{P}-lanes" x="0" y="14.6">Aristophanes’ war comedies</text>')

# ---------- band ----------
phases = [
    (xl(431, .25), xl(421, .25), 'ph1', 'ARCHIDAMIAN WAR · 431–421'),
    (xl(421, .25), 190.0, 'ph2', 'PEACE OF NICIAS AND SICILY · 421–413'),
    (218.0, xr(404, .3), 'ph3', 'DECELEAN (IONIAN) WAR · 413–404'),
    (xr(404, .3), xr(403, 1.0), 'ph4', 'AFTERMATH'),
]
for x1, x2, c, t in phases:
    a(f'<rect class="{P}-{c}" x="{x1:.2f}" y="{BT}" width="{x2-x1:.2f}" height="{BB-BT}"/>')
    tx = x1 + 2.0
    a(f'<text class="{P}-phn" x="{tx:.2f}" y="{BT+3.6:.2f}">{t}</text>')
# torn ends at the spine break
a(f'<path class="{P}-brk" d="M190 {BT} l1.4 2.75 l-1.4 2.75 l1.4 2.75 l-1.4 2.75"/>')
a(f'<path class="{P}-brk" d="M218 {BT} l-1.4 2.75 l1.4 2.75 l-1.4 2.75 l1.4 2.75"/>')
# year slots
for y in range(431, 412, -1):
    x0 = xl(y, 0)
    if y != 431:
        a(f'<line class="{P}-tk" x1="{x0:.2f}" y1="{BB-1.6:.2f}" x2="{x0:.2f}" y2="{BB:.2f}"/>')
    xc = xl(y, .5) if y != 431 else xl(431, .62)
    if y == 413: xc = min(xc, 186.5)
    a(f'<text class="{P}-yt" x="{xc:.2f}" y="{BB-1.9:.2f}" text-anchor="middle">{y}</text>')
for y in range(413, 402, -1):
    x0 = xr(y, 0)
    if y != 413:
        a(f'<line class="{P}-tk" x1="{x0:.2f}" y1="{BB-1.6:.2f}" x2="{x0:.2f}" y2="{BB:.2f}"/>')
    xc = xr(y, .5) if y != 413 else xr(413, .62)
    a(f'<text class="{P}-yt" x="{xc:.2f}" y="{BB-1.9:.2f}" text-anchor="middle">{y}</text>')

# ---------- plays ----------
mask(xl(425, .1), 12.0, 'Acharnians', 'first prize', '425')
mask(xl(421, .12), 12.0, 'Peace', 'placed second', '421')
mask(xr(411, .2), 12.0, 'Lysistrata', 'no prize recorded', '411')
mask(xr(405, .1), 12.0, 'Frogs', 'first prize', '405')

# ---------- left page events (terse) ----------
label(xl(431, .25), 'up', 'start', 21.8, ['Thebans attack Plataea', 'by night; war begins'], '431')
label(xl(431, .9), 'up', 'start', 29.4, ['Funeral Oration'], '431/0')
label(xl(429, .75), 'up', 'start', 33.1, ['Pericles dies (autumn)'], '429')
label(xl(427, .9), 'up', 'start', 36.8, ['Plague returns'], '427/6')
label(xl(424, .9), 'up', 'start', 21.8, ['Brasidas takes Amphipolis;', 'Thucydides exiled'], '424/3')
label(xl(422, .5), 'up', 'start', 29.4, ['Brasidas and Cleon', 'killed at Amphipolis'], '422')
label(xl(421, .35), 'up', 'start', 36.8, ['Peace of Nicias'], '421')
label(xl(413, .65), 'up', 'end', 21.8, ['Eclipse, 27 August;', 'army destroyed in Sicily'], '413')

label(xl(431, .5), 'down', 'start', 74.6, ['First Spartan invasion of', 'Attica, under King Archidamus'], '431')
label(xl(430, .4), 'down', 'start', 69.0, ['Plague breaks out'], '430')
label(xl(427, .5), 'down', 'start', 60.6, ['Mytilene: death vote reversed', 'next day; civil war at Corcyra'], '427')
label(xl(425, .5), 'down', 'start', 53.4, ['Pylos and Sphacteria'], '425')
label(xl(416, .5), 'down', 'end', 53.4, ['Melos'], '416')
label(xl(415, .45), 'down', 'end', 60.6, ['Herms mutilated;', 'fleet sails for Sicily'], '415')
label(xl(414, .5), 'down', 'end', 69.0, ['Siege of Syracuse;', 'Gylippus arrives'], '414')

# key, lower middle of the left page
kx, ky = 100.0, 71.6
a(f'<circle class="{P}-dot" cx="{kx:.2f}" cy="{ky-0.9:.2f}" r="0.95"/><text class="{P}-key" x="{kx+2:.2f}" y="{ky:.2f}">event</text>')
a(f'<circle class="{P}-dotk" cx="{kx+14:.2f}" cy="{ky-0.9:.2f}" r="1.4"/><text class="{P}-key" x="{kx+16.4:.2f}" y="{ky:.2f}">the fleet lost</text>')
a(f'<path class="{P}-mkt" d="M{kx-1.3:.2f} {ky+3.0:.2f} L{kx+1.3:.2f} {ky+3.0:.2f} L{kx:.2f} {ky+4.7:.2f} Z"/><text class="{P}-key" x="{kx+2:.2f}" y="{ky+4.6:.2f}">a comedy staged (masks, top)</text>')

# ---------- right page events (fuller) ----------
label(xr(413, .25), 'up', 'start', 21.8, ['Sparta fortifies Decelea,', 'about 21 km from Athens'], '413', cls='evr')
label(xr(410, .3), 'up', 'start', 21.8, ['Athenian victory', 'at Cyzicus'], '410', cls='evr')
label(xr(403, .6), 'up', 'end', 21.8, ['Democracy restored,', 'with an amnesty'], '403', cls='evr')
label(xr(404, .85), 'up', 'end', 29.2, ['The Thirty rule;', 'Thrasybulus seizes Phyle'], '404/3', cls='evr')
label(xr(404, .3), 'up', 'end', 36.9, ['Athens surrenders; Long Walls pulled down'], 'Spring 404', cls='evr')

label(xr(411, .45), 'down', 'start', 53.6, ['The Four Hundred briefly', 'end the democracy'], '411', cls='evr')
label(xr(407, .45), 'down', 'start', 79.4, ['Alcibiades returns to Athens'], '407', cls='evr')
label(xr(406, .25), 'down', 'start', 70.6, ['Notion: 15 Athenian ships', 'lost (some date it 407)'], '406', cls='evr')
label(xr(406, .65), 'down', 'start', 62.1, ['Arginusae: victory;', 'six generals executed'], '406', cls='evr')
label(xr(405, .7), 'down', 'start', 53.6, ['Aegospotami: only nine', 'of 180 ships escape'], '405', cls='evr', big=True)

# the 27 years callout, lower left of the right page
a(f'<text class="{P}-big" x="224" y="76.0">27</text>')
a(f'<text class="{P}-bigl" x="242.5" y="68.6">years of war, spring 431</text>')
a(f'<text class="{P}-bigl" x="242.5" y="72.4">to spring 404, as</text>')
a(f'<text class="{P}-bigl" x="242.5" y="76.2">Thucydides counts it</text>')

a('</svg>')
svg = '\n'.join(out)

css = f"""
    .{P} svg.{P}-strip {{ display: block; width: 408mm; height: 80.6mm; overflow: visible; }}
    .{P} .{P}-strip text {{ font-family: 'Source Sans 3', 'Helvetica Neue', Arial, sans-serif; fill: #1E1A17; }}
    .{P} svg .{P}-hd {{ font-size: 2.6px; font-weight: 700; letter-spacing: .16em; fill: #6E3B3B; }}
    .{P} svg .{P}-note {{ font-size: 2.6px; font-style: italic; fill: #5A5048; }}
    .{P} svg .{P}-hr {{ stroke: #6E3B3B; stroke-width: .35; }}
    .{P} svg .{P}-lane {{ font-size: 2.55px; font-weight: 700; letter-spacing: .16em; fill: #8A6A1E; }}
    .{P} svg .{P}-lanes {{ font-size: 2.6px; font-style: italic; fill: #5A5048; }}
    .{P} svg .{P}-ph1 {{ fill: #A07A6A; }}
    .{P} svg .{P}-ph2 {{ fill: #8A5A50; }}
    .{P} svg .{P}-ph3 {{ fill: #6E3B3B; }}
    .{P} svg .{P}-ph4 {{ fill: #8D8478; }}
    .{P} svg .{P}-phn {{ font-size: 2.5px; font-weight: 700; letter-spacing: .12em; fill: #F5EFE2; }}
    .{P} svg .{P}-yt {{ font-size: 2.5px; font-weight: 600; fill: #F5EFE2; fill-opacity: .9; font-variant-numeric: lining-nums; }}
    .{P} svg .{P}-tk {{ stroke: #F5EFE2; stroke-opacity: .7; stroke-width: .22; }}
    .{P} svg .{P}-brk {{ fill: none; stroke: #F5EFE2; stroke-width: .9; }}
    .{P} svg .{P}-ld {{ stroke: #5A5048; stroke-width: .22; }}
    .{P} svg .{P}-ldk {{ stroke: #B9502B; stroke-width: .4; }}
    .{P} svg .{P}-dot {{ fill: #1E1A17; }}
    .{P} svg .{P}-dotk {{ fill: #B9502B; stroke: #F5EFE2; stroke-width: .35; }}
    .{P} svg .{P}-ev {{ font-size: 2.62px; }}
    .{P} svg .{P}-evr {{ font-size: 2.85px; }}
    .{P} svg .{P}-evk {{ font-weight: 700; fill: #B9502B; }}
    .{P} svg .{P}-yr {{ font-weight: 700; fill: #6E3B3B; font-variant-numeric: lining-nums; }}
    .{P} svg .{P}-evk .{P}-yr {{ fill: #B9502B; }}
    .{P} svg .{P}-mk-b {{ fill: #B8892B; }}
    
    .{P} svg .{P}-mk-h {{ fill: #4A2E1E; }}
    .{P} svg .{P}-mk-m {{ fill: #4A2E1E; }}
    .{P} svg .{P}-mk-s {{ fill: none; stroke: #4A2E1E; stroke-width: .35; stroke-linecap: round; }}
    .{P} svg .{P}-mkl {{ stroke: #B8892B; stroke-width: .3; stroke-dasharray: .5 .6; }}
    .{P} svg .{P}-mkt {{ fill: #B8892B; }}
    .{P} svg .{P}-play {{ font-family: 'Source Serif 4', Georgia, serif; font-style: italic; font-size: 3.3px; font-weight: 600; }}
    .{P} svg .{P}-res {{ font-size: 2.55px; fill: #5A5048; }}
    .{P} svg .{P}-res .{P}-yr {{ fill: #8A6A1E; }}
    .{P} svg .{P}-key {{ font-size: 2.5px; fill: #5A5048; }}
    .{P} svg .{P}-big {{ font-family: 'Source Serif 4', Georgia, serif; font-size: 13px; font-weight: 600; fill: #6E3B3B; font-variant-numeric: lining-nums; }}
    .{P} svg .{P}-bigl {{ font-size: 2.85px; fill: #5A5048; }}
"""

if __name__ == '__main__':
    f = sys.argv[1]
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'(<!-- STRIP-SVG -->).*?(<!-- /STRIP-SVG -->)', lambda m: m.group(1) + '\n' + svg + '\n' + m.group(2), s, flags=re.S)
    s = re.sub(r'(/\* STRIP-CSS \*/).*?(/\* /STRIP-CSS \*/)', lambda m: m.group(1) + css + '    ' + m.group(2), s, flags=re.S)
    open(f, 'w', encoding='utf-8').write(s)
    print('ok', len(svg))

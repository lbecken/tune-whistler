#!/usr/bin/env python3
"""Generator for spreads/p7-c99-timeline.html (Part VII closing timeline, scope .p7c99).

Two scales, as in the Part VI timeline (two pages, two scales):
  left page : Alexander's reign, 336-323 BCE, 10 mm a year (1 cm = 1 year).
              Each year is a 10 mm cell: Jan 336 BCE at x=46, end of 323 BCE at x=186.
              XL(year, f) = 46 + (336 - year + f) * 10, f = fraction of the year gone (0.5 if only the year is known).
  right page: 323-30 BCE, 0.5 mm a year (1 cm = 20 years).
              XR(year, f) = 233 + (323 - year + f) * 0.5.
All bars, dots, ticks and card poles are computed from the tables below.
Uncertain dates ("about", "probably", "or", split years) are drawn as hollow rings / faded bar ends.
"""
import html, os, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/tune-whistler/greek-book/spreads/p7-c99-timeline.html'

def XL(y, f=0.5): return round(46 + (336 - y + f) * 10, 2)
def XR(y, f=0.5): return round(233 + (323 - y + f) * 0.5, 2)

# ---------------------------------------------------------------- colors
C = dict(mac='#5B3A7A', ptol='#1F7A6E', sel='#A8701A', bac='#8A4F36', neu='#6F655C',
         sci='#2D5C86', art='#A2482B', rome='#4A423C')

# geometry (mm)
AX_T, AX_H = 157.0, 5.0            # axis bar
UP_DOT_L, UP_DOT_R = 151.6, 138.4   # dot row of the upper (kings) lane, left / right page
ROWS = [139.1, 143.5, 147.9, 152.3] # band rows above the axis (4 mm each)
LIFE = [162.7, 167.2, 171.7]        # lifetime rows below the axis
LO_DOT = 177.0                      # dot row of the lower lanes
ART_PAD = 31.0                      # art cards: text starts at LO_DOT + ART_PAD
ROME_Y = 237.0                      # Rome's shadow: its own hairline at the same scale

# ---------------------------------------------------------------- data
# each item: (time label, html text, x, color key, certain?)
# cards: dict(x=pole x, w=width, top=..., side='l'|'r', lane='up'|'sci'|'art'|'rome', items=[...], extra dots)
def it(t, txt, x, c, ok=True): return dict(t=t, txt=txt, x=x, c=c, ok=ok)

XREF = lambda n: f' <span class="xref" data-chapter="{n}">Chapter {n}</span>'

cards = []
# ---- left page, kings and wars (Alexander, purple)
cards += [
 dict(lane='up', page='L', x=XL(336), w=24, top=60, items=[
   it('336 BCE', '<b>Philip is murdered;</b> Alexander, 20, is king.' + XREF(37), XL(336), 'mac'),
   it('335 BCE', '<b>Thebes</b> revolts and is destroyed.', XL(335), 'mac')]),
 dict(lane='up', page='L', x=XL(334, .3), w=28, top=112, items=[
   it('Spring 334 BCE', '<b>He crosses to Asia</b> and wins at the Granicus.', XL(334, .3), 'mac'),
   it('November 333 BCE', '<b>Issus:</b> Darius flees.', XL(333, 11/12 - .04), 'mac')]),
 dict(lane='up', page='L', x=XL(331, .75), w=30, top=60, items=[
   it('1 October 331 BCE', '<b>Gaugamela:</b> Darius is beaten again.', XL(331, .75), 'mac'),
   it('330 BCE', '<b>Persepolis:</b> palace buildings burn. Darius is killed by his officers.', XL(330), 'mac')]),
 dict(lane='up', page='L', x=XL(329, 0), w=28, top=110, items=[
   it('329–327 BCE', '<b>War in Bactria and Sogdiana;</b> in 327 he marries Roxane.', XL(329, 0), 'mac')],
   dots=[(XL(327), 'mac', True)], rng=[(XL(329, 0), XL(327, 1), 'mac')]),
 dict(lane='up', page='L', x=XL(326, .3), w=29.5, top=60, items=[
   it('Spring 326 BCE', '<b>Hydaspes:</b> he beats King Porus. At the Hyphasis his army refuses to go on.', XL(326, .3), 'mac'),
   it('325 BCE', '<b>Back through the Gedrosian desert.</b>', XL(325), 'mac')],
   dots=[(XL(326, .6), 'mac', True)]),
 dict(lane='up', page='L', x=XL(324, .8), w=23, top=110, side='r', items=[
   it('324 BCE', '<b>Weddings at Susa.</b>', XL(324, .5), 'mac'),
   it('Autumn 324 BCE', '<b>Hephaestion dies.</b>', XL(324, .8), 'mac')]),
 dict(lane='up', page='L', x=XL(323, .44), w=23.4, top=60, items=[
   it('10 or 11 June 323 BCE', '<b>Alexander dies</b> at Babylon, aged 32.' + XREF(37), XL(323, .44), 'mac', ok=False)]),
]
# ---- right page, kings and wars
cards += [
 dict(lane='up', page='R', x=XR(323, .44), w=35, top=62, items=[
   it('323 BCE', '<b>No adult heir:</b> two kings and a regent.' + XREF(38), XR(323, .44), 'neu'),
   it('About 310 BCE', '<b>Roxane and her son</b> are murdered.', XR(310), 'neu', ok=False),
   it('306 BCE', '<b>Antigonus and Demetrius</b> are hailed kings; three rivals follow.', XR(306), 'mac'),
   it('301 BCE', '<b>Ipsus:</b> Antigonus, over 80, is killed.', XR(301), 'mac'),
   it('281 BCE', '<b>Corupedium:</b> Seleucus kills Lysimachus, then is murdered.', XR(281), 'sel')]),
 dict(lane='up', page='R', x=XR(250), w=25, top=72, items=[
   it('Mid-200s BCE', '<b>Bactria’s governor</b> makes himself king.' + XREF(38), XR(250), 'bac', ok=False)]),
 dict(lane='up', page='R', x=XR(196), w=21, top=72, items=[
   it('196 BCE', '<b>A priests’ decree</b> for Ptolemy V: the Rosetta Stone.', XR(196), 'ptol')]),
 dict(lane='up', page='R', x=XR(150), w=30, top=72, items=[
   it('Mid-100s BCE', '<b>King Menander</b> rules in India; a Buddhist book calls him Milinda.', XR(150), 'bac', ok=False)]),
 dict(lane='up', page='R', x=XR(64, 0), w=40, top=13, items=[
   it('64/63 BCE', '<b>The Seleucid kingdom ends.</b>', XR(64, 0), 'sel', ok=False),
   it('30 BCE', '<b>The Ptolemies’ Egypt,</b> the last of the kingdoms, ends.' + XREF(42), XR(30, .6), 'ptol')]),
]
# ---- lower lanes: Alexandria and science (blue), art and ideas (terracotta)
cards += [
 dict(lane='sci', page='L', x=XL(331, .15), w=34, items=[
   it('Early 331 BCE', '<b>He founds Alexandria.</b>' + XREF(39), XL(331, .15), 'sci'),
   it('20 September 331 BCE', '<b>A Babylonian astronomer</b> records an eclipse of the moon.', XL(331, .72), 'sci')]),
 dict(lane='sci', page='L', x=XL(323, .44), w=28, side='r', items=[
   it('June 323 BCE', '<b>The same astronomers’ diary</b> records the king’s death.', XL(323, .44), 'sci')]),
 dict(lane='art', page='L', x=XL(336), w=34, items=[
   it('336 BCE?', '<b>If it happened, at Corinth:</b> Diogenes tells Alexander to stand out of his sun.' + XREF(41), XL(336), 'art', ok=False)]),
dict(lane='sci', page='R', x=XR(300), w=54, items=[
   it('About 300 BCE', '<b>Euclid</b> works in Alexandria. The first Ptolemies found the Museum and Library.', XR(300), 'sci', ok=False),
   it('About 240 BCE', '<b>Eratosthenes,</b> who measured the Earth, heads the Library.' + XREF(40), XR(240), 'sci', ok=False)]),
 dict(lane='sci', page='R', x=XR(146), w=44, items=[
   it('146 BCE', '<b>Hipparchus of Nicaea</b> observes at Alexandria.', XR(146), 'sci'),
   it('About 60 BCE', '<b>A ship sinks</b> off Antikythera, with a geared bronze machine aboard.', XR(60), 'sci', ok=False)]),
 dict(lane='art', page='R', x=XR(306), w=56, items=[
   it('About 306 BCE', '<b>Epicurus</b> opens his Garden school in Athens; around 300, Zeno teaches in the Painted Stoa.' + XREF(41), XR(306), 'art', ok=False),
   it('About 226 BCE', '<b>An earthquake</b> topples the Colossus of Rhodes.', XR(226), 'art', ok=False)],
   ),
 dict(lane='art', page='R', x=XR(187.5, 0), w=38, items=[
   it('About 200–175 BCE', '<b>The Nike of Samothrace,</b> by the Louvre’s date.', XR(187.5, 0), 'art', ok=False),
   it('197–159 BCE', '<b>The Great Altar of Pergamon,</b> under Eumenes II.', XR(178, 0), 'art')],
   rng=[(XR(200, 0), XR(175, 0), 'art'), (XR(197, 0), XR(159, 1), 'art')]),
 dict(lane='art', page='R', x=XR(35, 0), w=36, side='r', items=[
   it('Around 100 BCE', '<b>Antipater of Sidon</b> lists seven wonders in a poem.', XR(100), 'art', ok=False),
   it('Around 40–30 BCE', '<b>The Laocoön,</b> as the Vatican dates it.', XR(35, 0), 'art', ok=False)],
   rng=[(XR(40, 0), XR(30, 1), 'art')]),
]
# ---- Rome's shadow (own hairline at the right-page scale)
cards += [
 dict(lane='rome', page='R', x=XR(212), w=33, side='r', items=[
   it('212 BCE', '<b>Rome takes Syracuse;</b> Archimedes is killed.' + XREF(40), XR(212), 'rome')]),
 dict(lane='rome', page='R', x=XR(168), w=48, items=[
   it('168 BCE', '<b>Pydna:</b> Rome ends the Antigonid kingdom.', XR(168), 'rome'),
   it('133 BCE', '<b>Pergamon’s last king</b> leaves the Romans his heirs.', XR(133), 'rome')]),
 dict(lane='rome', page='R', x=XR(48), w=34, items=[
   it('48 BCE', '<b>Caesar’s war</b> in Alexandria: books burned near the docks.' + XREF(39), XR(48), 'rome')]),
]

# ---------------------------------------------------------------- bands (above axis) and lifetimes (below)
# (row y, x0, x1, color, label, fade_in_mm, fade_out_mm, label_align)
bands = [
 # left page: Alexander is king (from his accession, the year 336, to June 323)
 (ROWS[3], XL(336), XL(323, .44), C['mac'], 'Alexander is king, 336–323 BCE; in Asia from spring 334', 0, 0, 'l'),
 # right page
 (ROWS[0], XR(323, .44), XR(281), C['neu'], 'Successors', 0, 0, 'l'),
 (ROWS[0], XR(250), XR(1, 1) + 6, C['bac'], 'Greek kings in Bactria, then India ▸', 8, 10, 'l'),
 (ROWS[1], XR(306), XR(168), C['mac'], 'Antigonids, in Macedonia', XR(275) - XR(306), 0, 'l'),
 (ROWS[2], XR(306), XR(63.5, 0), C['sel'], 'Seleucids, Syria to Iran', XR(275) - XR(306), 0, 'l'),
 (ROWS[3], XR(306), XR(30, .6), C['ptol'], 'Ptolemies, in Egypt', XR(275) - XR(306), 0, 'l'),
]
lifes = [
 (LIFE[0], 46, XL(323, 1), '#2C4F72', '◂ Diogenes, about 404–323 BCE', 0, 12),
 (LIFE[0], XR(310), XR(230), '#2C4F72', 'Aristarchus, about 310–230', 3.5, 3.5),
 (LIFE[1], XR(287), XR(212), '#3B6E9A', 'Archimedes, about 287–212', 3.5, 0),
 (LIFE[2], XR(276), XR(195), '#5583AC', 'Eratosthenes, about 276–195', 3.5, 3.5),
]

# ---------------------------------------------------------------- SVG
SV_X0, SV_Y0, SV_W, SV_H = 12, 140, 408, 112
svg = []
defs = []
gid = [0]
def grad(color, x0, x1, fin, fout):
    gid[0] += 1
    i = f'p7c99-g{gid[0]}'
    w = x1 - x0
    a = fin / w if fin else 0
    b = 1 - (fout / w if fout else 0)
    defs.append(f'<linearGradient id="{i}" x1="0" x2="1" y1="0" y2="0">'
                f'<stop offset="0" stop-color="{color}" stop-opacity="{0 if fin else 1}"/>'
                f'<stop offset="{a:.4f}" stop-color="{color}"/>'
                f'<stop offset="{b:.4f}" stop-color="{color}"/>'
                f'<stop offset="1" stop-color="{color}" stop-opacity="{0 if fout else 1}"/></linearGradient>')
    return f'url(#{i})'

def bar(y, x0, x1, color, label, fin, fout, h=4.0, txt_col='#F5EFE2'):
    fill = grad(color, x0, x1, fin, fout) if (fin or fout) else color
    svg.append(f'<rect x="{x0:.2f}" y="{y:.2f}" width="{x1-x0:.2f}" height="{h}" fill="{fill}"/>')
    tx = x0 + max(1.6, fin)
    svg.append(f'<text class="p7c99-bt" x="{tx:.2f}" y="{y+2.95:.2f}" fill="{txt_col}">{html.escape(label)}</text>')

# axis: left page
svg.append(f'<rect x="46" y="{AX_T}" width="{XL(323,1)-46:.2f}" height="{AX_H}" fill="#1B1714"/>')
for yr in range(336, 322, -1):
    x0 = XL(yr, 0)
    if yr != 336:
        svg.append(f'<line x1="{x0:.2f}" x2="{x0:.2f}" y1="{AX_T+3.9}" y2="{AX_T+AX_H}" stroke="#F5EFE2" stroke-width=".25"/>')
    lab = '336 BCE' if yr == 336 else str(yr)
    svg.append(f'<text class="p7c99-tk" x="{XL(yr):.2f}" y="{AX_T+3.4}" text-anchor="middle">{lab}</text>')
# dashed link across the spine
svg.append(f'<line x1="{XL(323,1):.2f}" x2="233" y1="{AX_T+2.33}" y2="{AX_T+2.33}" stroke="#5A5048" stroke-width=".35" stroke-dasharray="1.2 .9"/>')
# axis: right page
x30 = XR(30, 1)
svg.append(f'<rect x="233" y="{AX_T}" width="{x30-233:.2f}" height="{AX_H}" fill="#1B1714"/>')
svg.append(f'<rect x="{x30:.2f}" y="{AX_T}" width="{414-x30:.2f}" height="{AX_H}" fill="var(--accent)"/>')
svg.append(f'<path d="M414 {AX_T-1.5} L420 {AX_T+2.5} L414 {AX_T+6.5} Z" fill="var(--accent)"/>')
for yr in range(320, 29, -10):
    x = XR(yr, 0)
    hh = 1.4 if yr % 50 else 2.2
    svg.append(f'<line x1="{x:.2f}" x2="{x:.2f}" y1="{AX_T+AX_H-hh}" y2="{AX_T+AX_H}" stroke="#F5EFE2" stroke-width=".25"/>')
svg.append(f'<text class="p7c99-tk" x="234.4" y="{AX_T+3.4}">323 BCE</text>')
for yr in (250, 200, 150, 100, 50):
    svg.append(f'<text class="p7c99-tk" x="{XR(yr,0):.2f}" y="{AX_T+3.4}" text-anchor="middle">{yr}</text>')
svg.append(f'<text class="p7c99-tk" x="{x30-1.1:.2f}" y="{AX_T+3.4}" text-anchor="end">30</text>')
svg.append(f'<text class="p7c99-tk" x="{x30+2:.2f}" y="{AX_T+3.4}">To Part VIII</text>')

for b in bands:
    y, x0, x1, col, lab, fin, fout, al = b
    bar(y, x0, x1, col, lab, fin, fout)
for l in lifes:
    y, x0, x1, col, lab, fin, fout = l
    bar(y, x0, x1, col, lab, fin, fout)

# Rome hairline (right page only, same scale as the right axis)
svg.append(f'<line x1="233" x2="{x30:.2f}" y1="{ROME_Y}" y2="{ROME_Y}" stroke="{C["rome"]}" stroke-width=".3"/>')
svg.append(f'<line x1="{x30:.2f}" x2="{XR(-14,0):.2f}" y1="{ROME_Y}" y2="{ROME_Y}" stroke="{C["rome"]}" stroke-width=".3" stroke-dasharray="1 .8"/>')

def dot(x, y, col, ok):
    if ok:
        svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.4" fill="#F5EFE2"/><circle cx="{x:.2f}" cy="{y:.2f}" r=".95" fill="{col}"/>')
    else:
        svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.4" fill="#F5EFE2"/><circle cx="{x:.2f}" cy="{y:.2f}" r=".72" fill="#F5EFE2" stroke="{col}" stroke-width=".46"/>')

def rng(x0, x1, y, col):
    svg.append(f'<rect x="{x0:.2f}" y="{y-.55:.2f}" width="{x1-x0:.2f}" height="1.1" rx=".55" fill="{col}" fill-opacity=".38"/>')

def dot_y(card):
    if card['lane'] == 'up': return UP_DOT_L if card['page'] == 'L' else UP_DOT_R
    if card['lane'] == 'rome': return ROME_Y
    return LO_DOT

for cd in cards:
    y = dot_y(cd)
    for r in cd.get('rng', []):
        rng(r[0], r[1], y, C[r[2]])
for cd in cards:
    y = dot_y(cd)
    for i in cd['items']:
        dot(i['x'], y, C[i['c']], i['ok'])
    for d in cd.get('dots', []):
        dot(d[0], y, C[d[1]], d[2])

# ---------------------------------------------------------------- HTML cards
def card_html(cd):
    y = dot_y(cd)
    side = cd.get('side', 'l')
    col = cd['items'][0]['c']
    cls = ['ev', cd['lane'], col]
    if side == 'r': cls.append('r')
    if len(cd['items']) > 1: cls.append('grp')
    left = cd['x'] if side == 'l' else cd['x'] - cd['w']
    st = f'left: {left:.2f}mm; width: {cd["w"]}mm; '
    if cd['lane'] == 'up':
        st += f'top: {cd["top"]}mm; height: {y - cd["top"]:.2f}mm'
    elif cd['lane'] == 'art':
        st += f'top: {y}mm; padding-top: {ART_PAD}mm'
    else:
        st += f'top: {y}mm; padding-top: 1.6mm'
    inner = []
    for i in cd['items']:
        body = f'<time>{i["t"]}</time><p>{i["txt"]}</p>'
        if len(cd['items']) > 1:
            inner.append(f'    <div class="it {i["c"]}">{body}</div>')
        else:
            inner.append(f'    {body}')
    return f'  <div class="{" ".join(cls)}" style="{st}">\n' + '\n'.join(inner) + '\n  </div>'

cards_html = '\n'.join(card_html(c) for c in cards)

svg_el = (f'<svg class="p7c99-ax" style="left: {SV_X0}mm; top: {SV_Y0}mm; width: {SV_W}mm; height: {SV_H}mm" '
          f'viewBox="{SV_X0} {SV_Y0} {SV_W} {SV_H}" role="img" aria-labelledby="p7c99-t p7c99-d">'
          f'<title id="p7c99-t">Time axis of Part VII at two scales</title>'
          f'<desc id="p7c99-d">Left page: Alexander\'s reign, 336 to 323 BCE, one centimeter to a year. Right page: 323 to 30 BCE, one centimeter to twenty years. '
          f'Bands above the axis show who rules: Alexander as king from 336 to June 323; the Successors at war until 281; '
          f'the Antigonids in Macedonia until 168, the Seleucids from Syria to Iran until 64/63 and the Ptolemies in Egypt until 30 BCE, each fading in from 306, when the generals took the title of king, to about 275; '
          f'Greek kings in Bactria and then India from the mid-200s BCE to around the turn of the era. Bars below the axis show lifetimes: Diogenes, about 404 to 323; Aristarchus, about 310 to 230; '
          f'Archimedes, about 287 to 212; Eratosthenes, about 276 to 195. Solid dots mark known dates, hollow dots uncertain ones; pale bars mark date ranges. '
          f'A thin line lower down carries Rome\'s shadow at the right-page scale.</desc>'
          f'<style>.p7c99 svg.p7c99-ax text {{ font-family: \'Source Sans 3\', \'Helvetica Neue\', Arial, sans-serif; font-weight: 700; font-size: 2.55px; letter-spacing: .05px; }} '
          f'.p7c99 svg.p7c99-ax .p7c99-tk {{ fill: #F5EFE2; }}</style>'
          f'<defs>{"".join(defs)}</defs>' + ''.join(svg) + '</svg>')

TPL = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tpl.html')).read()
out = TPL.replace('<!--SVG-->', svg_el).replace('<!--CARDS-->', cards_html)
open(OUT, 'w').write(out)
print('wrote', OUT)
# sanity print of positions
for cd in cards:
    for i in cd['items']:
        print(f"{cd['lane']:5} {i['t']:24} x={i['x']}")

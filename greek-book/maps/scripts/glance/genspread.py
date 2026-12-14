#!/usr/bin/env python3
"""Generator for spreads/p0-c02-s1-greek-world-at-a-glance.html (front matter, scope .p0c02s1).

Everything is placed absolutely, in mm from the spread's top-left trim corner, inside one overlay
(grid area bleed-l / bleed-r, bleed-t / r12e) laid over the master map (bleed-l / bleed-r, bleed-t / r8e).
Gutter: no text between x = 204 and 228 mm.

Timeline: eight equal blocks, one per part, NOT to scale (said in the key); a thin bar above shows the
true lengths (part boundaries as in the book's running ribbon: 1100, 700, 499, 479, 431, 336, 146 BCE).
Every event is copied from a printed spread (source in the SRC comment of each item).
"""
import html

OUT = '/home/user/tune-whistler/greek-book/spreads/p0-c02-s1-greek-world-at-a-glance.html'
X = lambda n: f'<span class="xref" data-chapter="{n}">Chapter {n}</span>'

# part number, title (as the openers print them), range (as printed), chapters, events
# event: (date, text, source spread)
PARTS = [
    ('I', 'The Age of Heroes', 'c. 3200 – 1100 BCE', '1–5', [
        ('c. 1900 BCE', 'First palaces on Crete, at Knossos, Phaistos and Malia.', 'p1-c99'),
        ('c. 1600 BCE (debated)', 'Thera erupts and buries Akrotiri.', 'p1-c99'),
        ('c. 1600–1500 BCE', 'Shaft graves at Mycenae, with gold face masks.', 'p1-c99'),
        ('c. 1180 BCE', 'Troy VIIa destroyed by fire; Pylos burns.', 'p1-c99'),
    ]),
    ('II', 'Songs and Gods', 'c. 1100 – 700 BCE', '6–12', [
        ('c. 1070 BCE', 'The Mycenaean age ends.', 'p2-c99'),
        ('c. 800 BCE (some say much earlier)', 'Greeks adapt the Phoenician alphabet.', 'p2-c99'),
        ('776 BCE, by tradition', 'The first Olympic Games.', 'p2-c99'),
        ('8th or 7th century BCE', 'The <i>Iliad</i> and the <i>Odyssey</i> are composed.', 'p2-c99'),
    ]),
    ('III', 'The Rise of the Polis', 'c. 800 – 500 BCE', '13–19', [
        ('c. 733 BCE, trad.', 'Corinthians found Syracuse.', 'p3-c99'),
        ('c. 600 BCE', 'Phocaeans found Massalia; Sappho makes her songs on Lesbos.', 'p3-c99'),
        ('585 BCE', 'A solar eclipse; Herodotus says Thales foretold the year.', 'p3-c99'),
        ('508/7 BCE', 'Cleisthenes creates ten tribes and a Council of 500.', 'p3-c99'),
    ]),
    ('IV', 'The Persian Wars', '499 – 479 BCE', '20–24', [
        ('Late summer 490 BCE', 'Marathon: Athenians and Plataeans beat the Persians.', 'p4-c99'),
        ('Late summer 480 BCE', 'Thermopylae: about 7,000 Greeks hold the pass.', 'p4-c99'),
        ('Late September 480 BCE', 'Salamis: the Greek fleet wins.', 'p4-c99'),
        ('Summer 479 BCE', 'Plataea: a Greek army led by Sparta wins.', 'p4-c99'),
    ]),
    ('V', 'The Golden Age', '479 – 431 BCE', '25–32', [
        ('478/7 BCE', 'The Delian League is founded.', 'p5-c99'),
        ('458 BCE', 'Aeschylus’ <i>Oresteia</i> wins first prize.', 'p5-c99'),
        ('454/3 BCE', 'The League treasury moves to Athens.', 'p5-c99'),
        ('c. 447–432 BCE', 'The Parthenon is built.', 'p5-c99'),
    ]),
    ('VI', 'Greeks Against Greeks', '431 – 336 BCE', '33–36', [
        ('431 BCE', 'War with Sparta breaks out.', 'p6-c99'),
        ('Spring 404 BCE', 'Athens surrenders.', 'p6-c99'),
        ('399 BCE', 'Socrates is tried and put to death.', 'p6-c99'),
        ('August 338 BCE', 'Chaeronea: Philip beats Athens and Thebes.', 'p6-c99'),
    ]),
    ('VII', 'Alexander’s World', '336 – 30 BCE', '37–41', [
        ('336 BCE', 'Philip is murdered; Alexander, 20, is king.', 'p7-c99'),
        ('10 or 11 June 323 BCE', 'Alexander dies at Babylon, aged 32.', 'p7-c99'),
        ('About 240 BCE', 'Eratosthenes, who measured the Earth, heads the Library.', 'p7-c99'),
        ('30 BCE', 'The Ptolemies’ Egypt, the last of the kingdoms, ends.', 'p7-c99'),
    ]),
    ('VIII', 'The Long Echo', '146 BCE – today', '42–45', [
        ('Early 400s CE', 'The last ancient Olympic Games, probably.', 'p3-c17-s3'),
        ('1870', 'Schliemann starts digging at Hisarlik (Troy).', 'p1-c04-s1'),
        ('1952', 'Michael Ventris shows that Linear B is Greek.', 'p1-c03-s3'),
        ('2022–24', '<i>EPIC</i>’s nine sagas.', 'p0-c01-s1'),
    ]),
]
COLORS = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p4)', 'var(--p5)', 'var(--p6)', 'var(--p7)', 'var(--p8)']

# geometry (mm)
COLX = [12, 59.5, 107, 154.5, 230, 277.5, 325, 372.5]
COLW = 44.5
TL_HEAD = 182.6      # header line
BAND_T, BAND_H = 190.6, 13.2
EV_T = BAND_T + BAND_H + 3.0

# true-length bar (ribbon boundaries), on the right of the header line
BOUNDS = [-3200, -1100, -700, -499, -479, -431, -336, -146, 2026]
BAR_X0, BAR_X1 = 300.0, 420.0


def bar():
    tot = BOUNDS[-1] - BOUNDS[0]
    segs = []
    for i in range(8):
        a = BAR_X0 + (BOUNDS[i] - BOUNDS[0]) / tot * (BAR_X1 - BAR_X0)
        b = BAR_X0 + (BOUNDS[i + 1] - BOUNDS[0]) / tot * (BAR_X1 - BAR_X0)
        segs.append(f'<i style="left:{a - BAR_X0:.2f}mm;width:{max(b - a, .35) + .12:.2f}mm;background:{COLORS[i]}"></i>')
    for yr, lab, anc in [(-3200, 'c. 3200 BCE', 'l'), (-1100, '1100 BCE', 'c'), (-146, '146 BCE', 'c'), (2026, 'today', 'r')]:
        p = (yr - BOUNDS[0]) / tot * (BAR_X1 - BAR_X0)
        tr = {'l': 'none', 'c': 'translateX(-50%)', 'r': 'translateX(-100%)'}[anc]
        segs.append(f'<span style="left:{p:.2f}mm;transform:{tr}">{lab}</span>')
    return ''.join(segs)


def tl():
    out = []
    for i, (num, title, rng, chs, evs) in enumerate(PARTS):
        x, c = COLX[i], COLORS[i]
        out.append(
            f'<div class="p0c02s1-blk" style="left:{x}mm;top:{BAND_T}mm;width:{COLW}mm;height:{BAND_H}mm;--c:{c}">'
            f'<b><span class="p0c02s1-pn">{num}</span>{title}</b><span>{rng}</span><span>Chapters {chs}</span></div>')
        items = ''.join(f'<li><time>{d}</time>{t}</li>' for d, t, src in evs)
        out.append(f'<ol class="p0c02s1-evs" style="left:{x}mm;top:{EV_T}mm;width:{COLW}mm;--c:{c}">{items}</ol>')
    return '\n    '.join(out)


HTML = f'''<section class="spread p0c02s1" data-part="0" data-runfoot="The Greek World at a Glance" data-from="-3000" data-to="2026" data-dates="c. 3200 BCE – today">

  <style>
    .p0c02s1 .p0c02s1-ov {{ position: relative; pointer-events: none; }}
    .p0c02s1 .p0c02s1-ov > * {{ position: absolute; pointer-events: auto; }}
    .p0c02s1 .p0c02s1-panel {{ left: 0; top: 0; width: 76.7mm; height: 141mm; background: var(--paper); box-shadow: .6mm 0 2.4mm rgba(46,38,32,.22); }}
    .p0c02s1 .p0c02s1-head {{ left: 12mm; top: 13mm; width: 60.7mm; height: 122mm; display: flex; flex-direction: column; gap: 3.6mm; }}
    .p0c02s1 .p0c02s1-head .kicker {{ font: 700 7.4pt/1 var(--f-sans); letter-spacing: .2em; text-transform: uppercase; color: var(--terracotta); }}
    .p0c02s1 .p0c02s1-head h1 {{ font: 600 31pt/.9 var(--f-display); margin: 0; color: var(--ink); letter-spacing: -.005em; }}
    .p0c02s1 .p0c02s1-head .standfirst {{ font-size: 10.2pt; line-height: 13.4pt; margin: 0; }}
    .p0c02s1 .p0c02s1-key {{ border-top: .25mm solid var(--rule); padding-top: 2.6mm; font: 400 7.5pt/9.8pt var(--f-sans); color: var(--ink); display: flex; flex-direction: column; gap: 1.8mm; }}
    .p0c02s1 .p0c02s1-key h4, .p0c02s1 .p0c02s1-note h4 {{ font: 700 7.4pt/1.1 var(--f-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--terracotta); margin: 0; }}
    .p0c02s1 .p0c02s1-key p {{ margin: 0; display: flex; gap: 2mm; align-items: flex-start; }}
    .p0c02s1 .p0c02s1-key .p0c02s1-sw {{ flex: none; width: 9mm; display: flex; gap: .7mm; padding-top: .3mm; }}
    .p0c02s1 .p0c02s1-bd {{ display: inline-grid; place-items: center; width: 3.4mm; height: 3.4mm; border-radius: 50%; font: 700 7pt/1 var(--f-sans); color: #fff; }}
    .p0c02s1 .p0c02s1-key .p0c02s1-dl {{ position: relative; width: 9mm; height: 3.4mm; }}
    .p0c02s1 .p0c02s1-key .p0c02s1-dl::before {{ content: ""; position: absolute; left: .4mm; top: 1.55mm; width: 1mm; height: 1mm; border-radius: 50%; background: var(--ink); }}
    .p0c02s1 .p0c02s1-key .p0c02s1-dl::after {{ content: ""; position: absolute; left: 1.2mm; top: 1.95mm; width: 4.2mm; border-top: .18mm solid var(--ink-soft); }}
    .p0c02s1 .p0c02s1-key .p0c02s1-dl .p0c02s1-bd {{ position: absolute; right: 0; top: 0; }}
    .p0c02s1 .p0c02s1-key .p0c02s1-fine {{ font: italic 400 7.2pt/9.2pt var(--f-serif); color: var(--ink-soft); display: block; }}
    .p0c02s1 .p0c02s1-note {{ background: color-mix(in srgb, var(--paper) 94%, transparent); padding: 2.4mm 2.8mm 2.6mm; border-top: .7mm solid var(--terracotta); box-shadow: 0 .3mm 1.6mm rgba(46,38,32,.18); }}
    .p0c02s1 .p0c02s1-note p {{ margin: 1.2mm 0 0; font: 400 7.8pt/10.3pt var(--f-sans); color: var(--ink); }}
    .p0c02s1 .p0c02s1-head .p0c02s1-note {{ position: static; margin-top: auto; box-shadow: none; padding: 2.4mm 0 0; background: none; }}
    .p0c02s1 .p0c02s1-reachcap {{ left: 79.8mm; top: 121.2mm; width: 122.4mm; padding: 1.4mm 2.4mm 1.5mm; background: var(--ink); color: var(--paper); font: 400 7.4pt/9.4pt var(--f-sans); }}
    .p0c02s1 .p0c02s1-reachcap b {{ font-weight: 700; letter-spacing: .12em; text-transform: uppercase; font-size: 7.2pt; color: #F2C9A8; margin-right: 1.2mm; }}
    .p0c02s1 .p0c02s1-tlhead {{ left: 12mm; top: {TL_HEAD}mm; width: 190mm; font: 400 7.6pt/1 var(--f-sans); color: var(--ink-soft); display: flex; align-items: baseline; gap: 2.4mm; }}
    .p0c02s1 .p0c02s1-tlhead b {{ font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--terracotta); font-size: 7.6pt; }}
    .p0c02s1 .p0c02s1-scale {{ left: 230mm; top: {TL_HEAD}mm; width: 190mm; height: 6mm; font: 400 7.2pt/1 var(--f-sans); color: var(--ink-soft); }}
    .p0c02s1 .p0c02s1-scale .p0c02s1-lbl {{ position: absolute; right: {420 - BAR_X0 + 2.4}mm; top: 0; white-space: nowrap; }}
    .p0c02s1 .p0c02s1-bar {{ position: absolute; left: {BAR_X0 - 230}mm; top: .4mm; width: {BAR_X1 - BAR_X0}mm; height: 2.2mm; }}
    .p0c02s1 .p0c02s1-bar i {{ position: absolute; top: 0; height: 100%; }}
    .p0c02s1 .p0c02s1-bar span {{ position: absolute; top: 3.2mm; font: 400 7pt/1 var(--f-sans); white-space: nowrap; }}
    .p0c02s1 .p0c02s1-blk {{ background: var(--c); color: #fff; padding: 1.6mm 4.4mm 1.2mm 2.4mm; clip-path: polygon(0 0, calc(100% - 3mm) 0, 100% 50%, calc(100% - 3mm) 100%, 0 100%); display: flex; flex-direction: column; gap: .5mm; font: 400 7.2pt/1.05 var(--f-sans); }}
    .p0c02s1 .p0c02s1-blk b {{ font: 600 10.6pt/1 var(--f-display); letter-spacing: .005em; white-space: nowrap; }}
    .p0c02s1 .p0c02s1-pn {{ font: 700 7.4pt/1 var(--f-sans); letter-spacing: .08em; margin-right: 1.4mm; opacity: .85; }}
    .p0c02s1 .p0c02s1-blk span + span {{ opacity: .9; }}
    .p0c02s1 .p0c02s1-evs {{ list-style: none; margin: 0; padding: 0 0 0 3.2mm; border-left: .3mm solid var(--c); display: flex; flex-direction: column; gap: 3.3mm; }}
    .p0c02s1 .p0c02s1-evs li {{ position: relative; font: 400 8.2pt/10.4pt var(--f-serif); color: var(--ink); }}
    .p0c02s1 .p0c02s1-evs li::before {{ content: ""; position: absolute; left: -4.35mm; top: .9mm; width: 2mm; height: 2mm; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 .5mm var(--paper); }}
    .p0c02s1 .p0c02s1-evs time {{ display: block; font: 700 7.2pt/1.25 var(--f-sans); color: var(--c); letter-spacing: .02em; }}
  </style>

  <figure class="map z-back" data-svg="assets/maps/glance-master.svg" style="grid-column: bleed-l / bleed-r; grid-row: bleed-t / r8e"></figure>

  <div class="p0c02s1-ov" style="grid-column: bleed-l / bleed-r; grid-row: bleed-t / r12e">

    <div class="p0c02s1-panel"></div>

    <div class="p0c02s1-head">
      <div class="kicker">Before Part I</div>
      <h1>The Greek<br>World<br>at a Glance</h1>
      <p class="standfirst">The map shows <b>where</b> this book’s stories happen; the band below shows <b>when</b>. Each of the eight parts then takes a closer look, with maps of its own and a timeline at its end.</p>
      <div class="p0c02s1-key">
        <h4>Key</h4>
        <p><span class="p0c02s1-sw"><span class="p0c02s1-bd" style="background: var(--p1)">3</span></span><span>The disc names the chapter that tells a place’s story; its color is the part, as on the band below.</span></p>
        <p><span class="p0c02s1-dl"><span class="p0c02s1-bd" style="background: var(--p4)">23</span></span><span>Where places crowd, a hairline leads to the exact spot.</span></p>
        <p><span class="p0c02s1-fine">Modern coastline; no borders. Places as located on this book’s earlier maps, from the Pleiades gazetteer.</span></p>
      </div>
      <div class="p0c02s1-note">
        <h4>A wine-dark sea</h4>
        <p>This book’s title is Homer’s phrase for the sea. Nobody knows what color he meant {X(8)}.</p>
      </div>
    </div>

    <div class="p0c02s1-note" style="left: 141mm; top: 84mm; width: 59mm">
      <h4>Never one country</h4>
      <p>Ancient Greece held about 1,000 or more separate states at any one time, each a town with its farmland: a <i>polis</i> {X(13)}.</p>
    </div>

    <div class="p0c02s1-note" style="left: 231mm; top: 137mm; width: 58mm">
      <h4>The sea was the road</h4>
      <p>Mountains split Greece into pockets; the sea, historians add, tied them together. From about 800 to 500 BCE, Greeks founded about 140 cities overseas {X(14)}.</p>
    </div>

    <div class="p0c02s1-note" style="left: 373mm; top: 147mm; width: 47mm">
      <h4>Persia next door</h4>
      <p>The Greek cities of Ionia fell to Persia around 546 BCE. Their revolt in 499 led to the Persian Wars {X(21)}.</p>
    </div>

    <div class="p0c02s1-reachcap"><b>The full reach</b>In eleven years Alexander marched from Macedon to India. Ai Khanoum, on the Oxus, was a Greek city from about 290 to 145 BCE.</div>

    <div class="p0c02s1-tlhead"><b>The story in eight parts</b><span>Each part has the same room here, whether it lasted twenty years or more than 2,000.</span></div>
    <div class="p0c02s1-scale"><span class="p0c02s1-lbl">The same eight parts drawn to scale:</span>
      <div class="p0c02s1-bar">{bar()}</div></div>

    {tl()}
  </div>
</section>
'''

open(OUT, 'w').write(HTML)
print('wrote', OUT)

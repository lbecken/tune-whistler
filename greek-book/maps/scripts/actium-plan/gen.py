#!/usr/bin/env python3
"""Generator for spreads/p8-c42-s2-captive-greece.html (Chapter 42, spread 2).
Rerun: python3 /tmp/claude-0/s/569447175945/scratchpad/w42s2/gen.py
Writes the spread file, including the inline SVGs (Actium plan, Cleopatra family tree)."""
import pathlib

OUT = pathlib.Path('/home/user/tune-whistler/greek-book/spreads/p8-c42-s2-captive-greece.html')
P = 'p8c42s2'
TEAL = '#1F7A6E'      # Ptolemaic teal (p7-c99 --ptol)
ROME = '#8F3A1F'      # Rome / Octavian: matches spread 1 (p8-c42-s1) Rome color
SEA = '#D3E2E6'
LAND = '#EAE0CB'
INK = '#1E1A17'
SOFT = '#5A5048'


def xr(n):
    return f'<span class="xref" data-chapter="{n}">Chapter {n}</span>'


# ---------------------------------------------------------------- Actium plan
def plan_svg():
    W, H = 93, 129
    s = []
    a = s.append
    a(f'<svg class="{P}-plan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" '
      'aria-label="Schematic plan of the battle of Actium, 31 BCE, not to scale. Open sea to the west; to the east a narrow mouth, '
      'slightly more than four stadia wide according to Strabo, leads into the Ambracian Gulf, with Cape Actium on its south side. '
      'Antony and Cleopatra\'s fleet stands in a line outside the mouth: Publicola on the right wing, Marcus Octavius and Marcus Insteius '
      'in the center, Coelius on the left, with Cleopatra\'s 60 ships behind the line. Octavian\'s fleet faces it: Agrippa on the left, '
      'Octavian on the right. Arrows show Cleopatra\'s ships breaking out toward the Peloponnese, with Antony following. On the north '
      'shore, Octavian\'s camp, later the site of his monument with the captured rams and of Nicopolis. Commanders from Plutarch, Antony 65 and 66; '
      'ship positions, line lengths and the coastline are reconstructed.">')
    a(f'<defs><marker id="{P}-ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.4" markerHeight="3.4" orient="auto">'
      f'<path d="M0,0 L6,3 L0,6 z" fill="{TEAL}"/></marker>'
      f'<pattern id="{P}-hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
      f'<rect width="1.6" height="1.6" fill="{TEAL}" fill-opacity=".12"/><line x1="0" y1="0" x2="0" y2="1.6" stroke="{TEAL}" stroke-width=".5" stroke-opacity=".6"/></pattern></defs>')
    a(f'<rect x="0" y="0" width="{W}" height="{H}" fill="{SEA}"/>')
    north = f'M56,0 C57,14 59,30 62,44 C63.5,52 64.5,57 66,60.5 C67.5,62 70,61.5 73,59.5 C79,56 86,54.5 {W},54.5'
    south = f'M{W},84 C86,82 79,80 74,77 C71,75.5 69.4,72.5 68.6,70.6 C67,69.6 65.6,71 65,73.5 C63,82 60,94 57.5,106 C56.5,113 56,119 55.8,{H}'
    a(f'<path class="{P}-land" d="{north} L{W},0 Z"/>')
    a(f'<path class="{P}-land" d="{south} L{W},{H} Z"/>')
    a(f'<path class="{P}-coast" d="{north}"/><path class="{P}-coast" d="{south}"/>')
    # gulf
    a(f'<text x="81" y="66.4" class="{P}-water" text-anchor="middle">Ambracian</text>')
    a(f'<text x="81" y="69.8" class="{P}-water" text-anchor="middle">Gulf</text>')
    # mouth dimension + note on the north shore
    a(f'<line x1="67.3" y1="61.9" x2="68.1" y2="69.9" class="{P}-dim"/>')
    a(f'<line x1="66.2" y1="62.1" x2="68.4" y2="61.7" class="{P}-dim"/><line x1="67" y1="70.1" x2="69.2" y2="69.7" class="{P}-dim"/>')
    a(f'<line x1="67.2" y1="53.6" x2="67.3" y2="61.4" class="{P}-lead"/>')
    a(f'<text x="66.4" y="44.6" class="{P}-sm">Gulf mouth: a little</text>')
    a(f'<text x="66.4" y="47.6" class="{P}-sm">over four stadia</text>')
    a(f'<text x="66.4" y="50.6" class="{P}-sm">wide · <tspan class="{P}-src">Strabo</tspan></text>')
    # Cape Actium
    a(f'<circle cx="67.2" cy="71.9" r=".85" fill="{INK}"/>')
    a(f'<text x="64.6" y="88.4" class="{P}-pl">Cape Actium</text>')
    a(f'<line x1="67.4" y1="72.9" x2="68.4" y2="85.4" class="{P}-lead"/>')
    # Octavian's camp on the north shore
    a(f'<rect x="62.6" y="15.6" width="2.4" height="2.4" fill="{ROME}"/>')
    a(f'<text x="66.8" y="17.8" class="{P}-pr">Octavian’s camp</text>')
    a(f'<text x="66.8" y="21" class="{P}-sm">later his monument</text>')
    a(f'<text x="66.8" y="24" class="{P}-sm">with the captured</text>')
    a(f'<text x="66.8" y="27" class="{P}-sm">rams, and Nicopolis</text>')
    # north arrow
    a(f'<g transform="translate(88,6.4)"><path d="M0,-3.4 L1.7,2.2 L0,1.2 L-1.7,2.2 Z" fill="{INK}"/>'
      f'<text x="0" y="6.2" class="{P}-pl" text-anchor="middle">N</text></g>')

    # ---- fleets: lines and squadron dashed (positions reconstructed)
    ox, oy0, oy1 = 12, 17, 106
    ax, ay0, ay1 = 38, 24, 100
    a(f'<rect x="{ox-1.6}" y="{oy0}" width="3.2" height="{oy1-oy0}" class="{P}-fl-r"/>')
    a(f'<rect x="{ax-1.6}" y="{ay0}" width="3.2" height="{ay1-ay0}" class="{P}-fl-t"/>')
    a(f'<rect x="42" y="55" width="6" height="8.5" rx=".8" class="{P}-fl-c"/>')
    # titles and numbers
    a(f'<text x="{ox}" y="8.6" class="{P}-hr" text-anchor="middle">OCTAVIAN</text>')
    a(f'<text x="{ox}" y="11.8" class="{P}-sm" text-anchor="middle">250 ships</text>')
    a(f'<text x="{ax}" y="5.4" class="{P}-ht" text-anchor="middle">ANTONY AND</text>')
    a(f'<text x="{ax}" y="8.6" class="{P}-ht" text-anchor="middle">CLEOPATRA</text>')
    a(f'<text x="{ax}" y="12.2" class="{P}-sm" text-anchor="middle">at least five</text>')
    a(f'<text x="{ax}" y="15.2" class="{P}-sm" text-anchor="middle">hundred fighting ships</text>')

    def lab(x, y, lines):
        return ''.join(f'<text x="{x}" y="{y + i*3.1:.1f}" class="{P}-{c}">{t}</text>' for i, (t, c) in enumerate(lines))
    a(lab(ax+3.4, 28.4, [('Publicola', 'lt'), ('right wing', 'sm')]))
    a(lab(ax+3.4, 41.4, [('M. Octavius,', 'lt'), ('M. Insteius', 'lt'), ('center', 'sm')]))
    a(lab(ax+3.4, 94, [('Coelius', 'lt'), ('left wing', 'sm')]))
    a(lab(ox+3.4, 21.4, [('Agrippa', 'lr'), ('left wing', 'sm')]))
    a(lab(ox+3.4, 100.6, [('Octavian', 'lr'), ('right wing', 'sm')]))
    a(lab(44, 67.4, [('Cleopatra’s', 'lt'), ('60 ships, behind', 'sm'), ('the line', 'sm')]))
    a(f'<text x="18" y="62" class="{P}-water">OPEN SEA</text>')
    # breakout and pursuit
    a(f'<path d="M42,63.6 C39,70 35.5,88 32.8,100 C31.8,105 31.2,110 30.8,114.4" class="{P}-out" marker-end="url(#{P}-ah)"/>')
    a(f'<path d="M36.6,86 C33.4,94 29.8,103 26.6,114" class="{P}-out2" marker-end="url(#{P}-ah)"/>')
    a(f'<text x="4" y="120.4" class="{P}-lt">toward the Peloponnese</text>')
    a(f'<text x="4" y="123.5" class="{P}-sm">Cleopatra breaks out;</text>')
    a(f'<text x="4" y="126.5" class="{P}-sm">Antony follows</text>')
    # key on the south shore
    kx, ky = 60.6, 103.6
    a(f'<rect x="{kx}" y="{ky}" width="31" height="23" fill="#F5EFE2" stroke="{SOFT}" stroke-width=".2"/>')
    a(f'<rect x="{kx+2}" y="{ky+2}" width="5" height="2.2" class="{P}-fl-t"/><text x="{kx+8.4}" y="{ky+4}" class="{P}-sm">Antony and</text>')
    a(f'<text x="{kx+8.4}" y="{ky+7}" class="{P}-sm">Cleopatra</text>')
    a(f'<rect x="{kx+2}" y="{ky+8.8}" width="5" height="2.2" class="{P}-fl-r"/><text x="{kx+8.4}" y="{ky+10.8}" class="{P}-sm">Octavian</text>')
    a(f'<text x="{kx+2}" y="{ky+14.6}" class="{P}-sm">Dashed: positions</text>')
    a(f'<text x="{kx+2}" y="{ky+17.6}" class="{P}-sm">reconstructed</text>')
    a(f'<text x="{kx+2}" y="{ky+20.8}" class="{P}-src">Names, ships: Plutarch</text>')
    a('</svg>')
    return ''.join(s)


# ---------------------------------------------------------------- family tree
def tree_svg():
    W, H = 93, 50
    s = []
    a = s.append
    a(f'<svg class="{P}-tree" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" '
      'aria-label="Family tree of Cleopatra VII. Her father was Ptolemy XII; her mother is not known. With Julius Caesar: Caesarion, said to be Caesar\'s son, who was killed. '
      'With Mark Antony: the twins Alexander Helios and Cleopatra Selene, and Ptolemy Philadelphus. Selene married King Juba.">')
    # parents
    a(f'<text x="30" y="4" class="{P}-tn" text-anchor="middle">Ptolemy XII</text>')
    a(f'<text x="63" y="4" class="{P}-tq" text-anchor="middle">mother not known</text>')
    a(f'<line x1="41" y1="3" x2="49.6" y2="3" class="{P}-tl"/><line x1="49.6" y1="3" x2="49.6" y2="3" class="{P}-tl"/>')
    a(f'<line x1="45.5" y1="3" x2="45.5" y2="10.2" class="{P}-tl"/>')
    # Cleopatra
    a(f'<rect x="28" y="10.4" width="35" height="10.4" rx="1" fill="{TEAL}"/>')
    a(f'<text x="45.5" y="15" class="{P}-tc" text-anchor="middle">Cleopatra VII</text>')
    a(f'<text x="45.5" y="18.6" class="{P}-tcs" text-anchor="middle">died 30 BCE, aged 39</text>')
    # partners
    a(f'<text x="11" y="15.6" class="{P}-tn" text-anchor="middle">Julius Caesar</text>')
    a(f'<text x="81" y="15.6" class="{P}-tn" text-anchor="middle">Mark Antony</text>')
    a(f'<line x1="21.6" y1="14.6" x2="28" y2="14.6" class="{P}-tl"/><line x1="63" y1="14.6" x2="71.4" y2="14.6" class="{P}-tl"/>')
    # drop lines to children
    a(f'<line x1="24.8" y1="14.6" x2="24.8" y2="25" class="{P}-tl"/>')
    a(f'<line x1="11" y1="25" x2="24.8" y2="25" class="{P}-tl"/><line x1="11" y1="25" x2="11" y2="28" class="{P}-tl"/>')
    a(f'<line x1="67.2" y1="14.6" x2="67.2" y2="25" class="{P}-tl"/>')
    a(f'<line x1="38" y1="25" x2="82" y2="25" class="{P}-tl"/>')
    for x in (38, 60, 82):
        a(f'<line x1="{x}" y1="25" x2="{x}" y2="28" class="{P}-tl"/>')
    # children
    def kid(x, lines):
        return ''.join(f'<text x="{x}" y="{31.6 + i*3.3:.1f}" class="{P}-{c}" text-anchor="middle">{t}</text>' for i, (t, c) in enumerate(lines))
    a(kid(11, [('Caesarion', 'tn'), ('“said to be”', 'tq'), ('Caesar’s son;', 'tq'), ('killed', 'tq')]))
    a(kid(38, [('Alexander', 'tn'), ('Helios', 'tn')]))
    a(kid(60, [('Cleopatra', 'tn'), ('Selene', 'tn')]))
    a(kid(82, [('Ptolemy', 'tn'), ('Philadelphus', 'tn')]))
    # twins bracket
    a(f'<path d="M38,39.8 L38,41.2 L60,41.2 L60,39.8" class="{P}-tl"/>')
    a(f'<text x="49" y="44.4" class="{P}-tq" text-anchor="middle">twins</text>')
    a(f'<text x="60" y="47.8" class="{P}-tq" text-anchor="middle">Selene married King Juba</text>')
    a('</svg>')
    return ''.join(s)


STYLE = f'''
  <style>
    /* scoped to this spread: Chapter 42, spread 2 (p8-c42-s2): captive Greece; Cleopatra and Actium */
    .{P} {{ --ptol: {TEAL}; --rome: {ROME}; }}
    .{P} .xref {{ font: 700 7.2pt/1 var(--f-sans); color: var(--accent); white-space: nowrap; font-style: normal; }}
    .{P} .xref::before {{ content: "\\2192\\2009"; }}
    .{P} .chapter-head h1 {{ font-size: 64pt; line-height: .9; }}
    .{P} .standfirst {{ font-size: 13.4pt; line-height: 17.6pt; margin: 0; }}
    .{P} .text {{ font-size: 9.2pt; line-height: 12.9pt; }}
    .{P} .{P}-body {{ font-size: 9.7pt; line-height: 13.8pt; }}
    .{P} .text h3 {{ margin-top: 2.2mm; }}
    .{P} .text h3:first-child {{ margin-top: 0; }}
    .{P} .{P}-lcol {{ display: flex; flex-direction: column; gap: 6mm; min-height: 0; }}
    .{P} .{P}-lcol .{P}-gods {{ margin-top: auto; }}
    .{P} .{P}-pull {{ margin: 0; }}
    .{P} .{P}-pull blockquote {{ font: italic 500 23pt/27pt var(--f-display); color: var(--ink); }}
    .{P} .{P}-pull cite {{ font: 600 7.6pt/1 var(--f-sans); letter-spacing: .04em; color: var(--ink-soft); font-style: normal; }}
    .{P} .{P}-cap {{ font: 400 7.5pt/9.8pt var(--f-sans); color: var(--ink-soft); margin: 0; }}
    .{P} .{P}-cap b {{ color: var(--ink); }}

    /* the twelve gods band */
    .{P} .{P}-gods {{ border-top: .6mm solid var(--accent); padding-top: 2mm; display: flex; flex-direction: column; gap: 2.2mm; min-height: 0; }}
    .{P} .{P}-gods h2 {{ font: 600 16pt/1 var(--f-display); color: var(--ink); margin: 0; display: flex; justify-content: space-between; align-items: baseline; }}
    .{P} .{P}-gods h2 span {{ font: italic 400 8pt/1 var(--f-sans); color: var(--ink-soft); }}
    .{P} .{P}-gods p {{ margin: 0; font: 400 8.6pt/11.8pt var(--f-sans); color: var(--ink); }}
    .{P} .{P}-couches {{ display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; margin: 0; padding: 0; list-style: none; }}
    .{P} .{P}-couches li {{ background: var(--paper-deep); border-radius: 1.2mm; padding: 2.6mm 1mm 2.2mm; text-align: center; font: 600 10.6pt/13pt var(--f-serif); color: var(--ink); }}
    .{P} .{P}-couches li svg.{P}-kl {{ display: block; width: 80%; height: auto; margin: 2.6mm auto 0; color: color-mix(in srgb, var(--rome) 75%, transparent); }}
    .{P} .{P}-couches li span {{ display: block; font: 400 7pt/1 var(--f-sans); letter-spacing: .1em; text-transform: uppercase; color: var(--ink-soft); margin: .6mm 0; }}

    /* right page */
    .{P} .{P}-blk {{ border-top: .6mm solid var(--ptol); padding-top: 2mm; display: flex; flex-direction: column; min-height: 0; }}
    .{P} .{P}-blk h2 {{ font: 600 21pt/1 var(--f-display); color: var(--ink); margin: 0 0 1.8mm; }}
    .{P} .{P}-blk .text p + p {{ text-indent: 0; margin-top: 1.5mm; }}
    .{P} .{P}-fig {{ margin: 0; display: flex; flex-direction: column; gap: 1.6mm; min-height: 0; border-top: .6mm solid var(--ptol); padding-top: 2mm; }}
    .{P} .{P}-head {{ display: flex; align-items: baseline; justify-content: space-between; gap: 3mm; }}
    .{P} .{P}-head h2 {{ font: 600 16pt/1 var(--f-display); color: var(--ink); margin: 0; }}
    .{P} .{P}-tag {{ font: 700 7pt/1 var(--f-sans); letter-spacing: .12em; text-transform: uppercase; color: var(--paper); background: var(--ptol); padding: 1.1mm 1.6mm .9mm; white-space: nowrap; }}
    .{P} svg.{P}-plan {{ display: block; width: 93mm; height: auto; }}
    .{P} svg.{P}-tree {{ display: block; width: 93mm; height: auto; }}
    .{P} svg text {{ font-family: 'Source Sans 3', 'Helvetica Neue', Arial, sans-serif; fill: {INK}; }}
    .{P} svg .{P}-land {{ fill: {LAND}; }}
    .{P} svg .{P}-coast {{ fill: none; stroke: #9C8E78; stroke-width: .35; }}
    .{P} svg .{P}-water {{ font-size: 2.8px; font-style: italic; letter-spacing: .1em; fill: #4D6E78; }}
    .{P} svg .{P}-pl {{ font-size: 2.9px; font-weight: 700; }}
    .{P} svg .{P}-sm {{ font-size: 2.6px; fill: #3A322C; }}
    .{P} svg .{P}-src {{ font-size: 2.6px; font-style: italic; font-weight: 600; fill: {SOFT}; }}
    .{P} svg .{P}-pr {{ font-size: 2.9px; font-weight: 700; fill: {ROME}; }}
    .{P} svg .{P}-lt {{ font-size: 2.85px; font-weight: 700; fill: {TEAL}; }}
    .{P} svg .{P}-lr {{ font-size: 2.85px; font-weight: 700; fill: {ROME}; }}
    .{P} svg .{P}-ht {{ font-size: 2.7px; font-weight: 700; letter-spacing: .1em; fill: {TEAL}; }}
    .{P} svg .{P}-hr {{ font-size: 2.7px; font-weight: 700; letter-spacing: .1em; fill: {ROME}; }}
    .{P} svg .{P}-dim {{ stroke: {INK}; stroke-width: .3; }}
    .{P} svg .{P}-lead {{ stroke: {SOFT}; stroke-width: .25; fill: none; }}
    .{P} svg .{P}-fl-t {{ fill: #BCD8D1; stroke: {TEAL}; stroke-width: .45; stroke-dasharray: 1.2 .7; }}
    .{P} svg .{P}-fl-r {{ fill: #E6CCC0; stroke: {ROME}; stroke-width: .45; stroke-dasharray: 1.2 .7; }}
    .{P} svg .{P}-fl-c {{ fill: url(#{P}-hatch); stroke: {TEAL}; stroke-width: .45; stroke-dasharray: 1.2 .7; }}
    .{P} svg .{P}-out {{ fill: none; stroke: {TEAL}; stroke-width: .6; stroke-dasharray: 1.6 .9; }}
    .{P} svg .{P}-out2 {{ fill: none; stroke: {TEAL}; stroke-width: .4; stroke-dasharray: 1 .8; }}
    .{P} svg .{P}-tn {{ font-size: 2.85px; font-weight: 700; }}
    .{P} svg .{P}-tq {{ font-size: 2.6px; font-style: italic; fill: {SOFT}; }}
    .{P} svg .{P}-tc {{ font-size: 3.1px; font-weight: 700; fill: #F5EFE2; }}
    .{P} svg .{P}-tcs {{ font-size: 2.6px; fill: #F5EFE2; }}
    .{P} svg .{P}-tl {{ stroke: {SOFT}; stroke-width: .3; fill: none; }}

    .{P} .box.myth {{ gap: 3.4mm; }}
    .{P} .box.myth .claim {{ margin-top: auto; }}
    .{P} .box.myth .truth {{ margin-bottom: auto; }}
    .{P} .box.myth .claim {{ font-size: 14pt; line-height: 17.4pt; }}
    .{P} .box.myth .truth {{ font-size: 10.6pt; line-height: 15.2pt; }}
    .{P} .{P}-how {{ background: #E3ECE9; border-left: 1.2mm solid var(--ptol); padding: 3mm 3.6mm 3.2mm; display: flex; flex-direction: column; gap: 1.8mm; min-height: 0; }}
    .{P} .{P}-how h3 {{ font: 700 7pt/1 var(--f-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--ptol); margin: 0; }}
    .{P} .{P}-how p {{ margin: 0; font: 400 10pt/14.4pt var(--f-serif); color: var(--ink); }}
    .{P} .{P}-next {{ font: 600 15pt/18pt var(--f-display); color: var(--ink); border-top: .25mm solid var(--rule); padding-top: 1.8mm; margin: auto 0 0; }}
  </style>
'''

LEFT = f'''
  <!-- ===================== LEFT PAGE: GREECE CONQUERS ROME ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c8e; grid-row: r1 / r3; align-self: start">
    <div class="kicker">Chapter 42 · Rome Conquers Greece, Greece Conquers Rome</div>
    <h1>Captive<br>Greece</h1>
  </header>
  <div class="{P}-lcol" style="grid-column: c1 / c8e; grid-row: r3 / r12e; padding-top: 7mm">
    <p class="standfirst">Rome conquered Greece; then Greek art, teachers and gods conquered Rome. In Horace’s words:</p>
    <figure class="pull plain {P}-pull">
      <blockquote>Greece, the captive, made her savage victor captive, and brought the arts into rustic Latium.</blockquote>
      <cite>Horace, <i>Epistles</i> 2.1.156, tr. Fairclough, 1926</cite>
    </figure>

    <div class="text cols-2 {P}-body">
      <h3>Statues and teachers</h3>
      <p>Before 211 BCE, when Marcellus brought the statues of Syracuse home, Rome “neither had nor knew about” such works, says Plutarch (tr. Perrin, 1917). Many teachers at Rome were enslaved or freed Greeks. Cato feared that “Rome would lose her empire when she had become infected with Greek letters” (tr. Perrin, 1914).</p>
      <h3>Romans in Athens</h3>
      <p>Plato’s Academy ended with Sulla’s siege in 86 {xr(34)}; Athens still drew Romans. Young Cicero studied philosophy there and oratory on Rhodes, about 79–77. Hearing him speak Greek, his Rhodian teacher said: “Greece I pity for her sad fortune” (tr. Perrin, 1919).</p>
      <h3>Homer’s heir</h3>
      <p>Virgil’s <i>Aeneid</i> (29–19 BCE) {xr(11)} made Rome the heir of Troy, with an <i>Odyssey</i>-like voyage and an <i>Iliad</i>-like war. Julius Caesar claimed descent from Aeneas’ son {xr(4)}.</p>
    </div>

    <div class="{P}-gods">
      <h2>Twelve gods on six couches, 217 BCE <span>Livy 22.10</span></h2>
      <ul class="{P}-couches">
        <li>Jupiter<span>&amp;</span>Juno<svg class="{P}-kl" viewBox="0 0 30 8" aria-hidden="true"><path d="M2,1.2 C2,0.4 3.4,0.2 4,1.4 L5,4 L27,4 L27,6 L5,6 Z" fill="currentColor"/><rect x="5" y="6" width="1.2" height="2" fill="currentColor"/><rect x="25.6" y="6" width="1.2" height="2" fill="currentColor"/></svg></li>
        <li>Neptune<span>&amp;</span>Minerva<svg class="{P}-kl" viewBox="0 0 30 8" aria-hidden="true"><path d="M2,1.2 C2,0.4 3.4,0.2 4,1.4 L5,4 L27,4 L27,6 L5,6 Z" fill="currentColor"/><rect x="5" y="6" width="1.2" height="2" fill="currentColor"/><rect x="25.6" y="6" width="1.2" height="2" fill="currentColor"/></svg></li>
        <li>Mars<span>&amp;</span>Venus<svg class="{P}-kl" viewBox="0 0 30 8" aria-hidden="true"><path d="M2,1.2 C2,0.4 3.4,0.2 4,1.4 L5,4 L27,4 L27,6 L5,6 Z" fill="currentColor"/><rect x="5" y="6" width="1.2" height="2" fill="currentColor"/><rect x="25.6" y="6" width="1.2" height="2" fill="currentColor"/></svg></li>
        <li>Apollo<span>&amp;</span>Diana<svg class="{P}-kl" viewBox="0 0 30 8" aria-hidden="true"><path d="M2,1.2 C2,0.4 3.4,0.2 4,1.4 L5,4 L27,4 L27,6 L5,6 Z" fill="currentColor"/><rect x="5" y="6" width="1.2" height="2" fill="currentColor"/><rect x="25.6" y="6" width="1.2" height="2" fill="currentColor"/></svg></li>
        <li>Vulcan<span>&amp;</span>Vesta<svg class="{P}-kl" viewBox="0 0 30 8" aria-hidden="true"><path d="M2,1.2 C2,0.4 3.4,0.2 4,1.4 L5,4 L27,4 L27,6 L5,6 Z" fill="currentColor"/><rect x="5" y="6" width="1.2" height="2" fill="currentColor"/><rect x="25.6" y="6" width="1.2" height="2" fill="currentColor"/></svg></li>
        <li>Mercury<span>&amp;</span>Ceres<svg class="{P}-kl" viewBox="0 0 30 8" aria-hidden="true"><path d="M2,1.2 C2,0.4 3.4,0.2 4,1.4 L5,4 L27,4 L27,6 L5,6 Z" fill="currentColor"/><rect x="5" y="6" width="1.2" height="2" fill="currentColor"/><rect x="25.6" y="6" width="1.2" height="2" fill="currentColor"/></svg></li>
      </ul>
      <p>Many match the Greek Twelve: Jupiter is Zeus, Juno Hera, Minerva Athena. All pairs: {xr(9)} and “Who’s Who: The Gods” at the back.</p>
    </div>
  </div>

  <figure class="fig" style="grid-column: c9 / c12e; grid-row: r1 / r6e">
    <img data-img="c42s2-polyphemus-galatea" style="--pos: 50% 60%" alt="Roman wall painting in greens and blues: a rocky island in a misty landscape, where the Cyclops Polyphemus sits among goats, while the sea nymph Galatea rides a sea creature to the left">
    <figcaption><b>Greek myth, Roman wall.</b> Polyphemus and Galatea, from a villa near Pompeii, last decade of the 1st century BCE. The Met.</figcaption>
  </figure>
  <figure class="fig" style="grid-column: c9 / c12e; grid-row: r7 / r12e">
    <img data-img="c42s2-wounded-amazon" style="--pos: 50% 40%" alt="Marble statue of a wounded Amazon, standing with one arm raised over her head and the other resting on a pillar">
    <figcaption><b>Roman copy.</b> Many “Greek statues” are Roman copies of lost Greek bronzes, like this wounded Amazon, 1st–2nd century CE. The Met. More copies: {xr(31)}</figcaption>
  </figure>
'''

RIGHT = f'''
  <!-- ===================== RIGHT PAGE: THE LAST HELLENISTIC KINGDOM ===================== -->
  <div class="{P}-blk" style="grid-column: c13 / c18e; grid-row: r1 / r5e; align-self: start">
    <h2>The last kingdom</h2>
    <div class="text {P}-body">
      <p>Cleopatra VII was the last Ptolemaic ruler, daughter of Ptolemy XII; her mother is uncertain. In 48 BCE she reached Julius Caesar in Alexandria hidden in “a bed-sack” (tr. Perrin, 1919), not a carpet. Then came Mark Antony. In 32 Rome voted “to wage war against Cleopatra” (tr. Perrin, 1920).</p>
      <p>Dio dates Actium to 2 September 31 BCE, where this book ends the Hellenistic age {xr(41)}. Plutarch says it was “like a land battle; or, to speak more truly, like the storming of a walled town” (<i>Antony</i> 66.2, tr. Perrin, 1920).</p>
      <p>In Alexandria in 30, after a false report of her death, Antony died by his own sword. Plutarch reports a snake, among other stories, then admits: “But the truth of the matter no one knows” (<i>Antony</i> 86.2, tr. Perrin, 1920). After about 275 years, the Ptolemies’ Egypt became a Roman province {xr(38)}.</p>
    </div>
  </div>

  <figure class="fig" style="grid-column: c19 / c24e; grid-row: r1 / r3e">
    <img data-img="c42s2-cleopatra-tetradrachm" style="--pos: 50% 50%" alt="Both sides of a silver coin on grey: Cleopatra in profile facing right, with a diadem and pearls, and a Greek legend around her; on the other side, Mark Antony in profile">
    <figcaption><b>Made in her lifetime.</b> Silver, 37–33 BCE, issued by Mark Antony: “Queen Cleopatra” in Greek, Antony on the back. Art Institute of Chicago.</figcaption>
  </figure>

  <figure class="{P}-fig" style="grid-column: c19 / c24e; grid-row: r4 / r6e">
    <div class="{P}-head"><h2>Cleopatra’s family</h2></div>
{tree_svg()}
  </figure>

  <figure class="{P}-fig" style="grid-column: c13 / c18e; grid-row: r5 / r12e; margin-top: 13mm">
    <div class="{P}-head"><h2>Actium, 31 BCE</h2><span class="{P}-tag">Schematic plan</span></div>
{plan_svg()}
    <figcaption class="{P}-cap"><b>Schematic only; no published plan was opened.</b> Ram sockets: {xr(44)}</figcaption>
  </figure>

  <aside class="box myth" style="grid-column: c19 / c24e; grid-row: r7 / r9e">
    <p class="claim">Cleopatra won Caesar and Antony by beauty alone.</p>
    <p class="truth">Plutarch says “her beauty, as we are told, was in itself not altogether incomparable, nor such as to strike those who saw her; but converse with her had an irresistible charm” (<i>Antony</i> 27.2, tr. Perrin, 1920). Her many languages helped too.</p>
  </aside>

  <div class="stack" style="grid-column: c19 / c24e; grid-row: r10 / r12e">
    <aside class="{P}-how">
      <h3>Sources</h3>
      <p>Plutarch, a Greek, wrote about 140 years later; his great-grandfather was forced to carry grain to Antony’s fleet. Dio, a Roman senator, about 250. Nothing from her side survives.</p>
    </aside>
    <p class="{P}-next">Next: Greeks under Rome {xr(43)}</p>
  </div>
'''

html = (f'<section class="spread {P}" data-part="8" data-chapter="42" data-title="Rome Conquers Greece, Greece Conquers Rome" '
        f'data-from="-86" data-to="-19" data-dates="From Sulla’s Athens to the Aeneid, 86–19 BCE">\n'
        + STYLE + LEFT + RIGHT + '\n</section>\n')
OUT.write_text(html)
print('wrote', OUT)

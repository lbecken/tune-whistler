#!/usr/bin/env python3
"""Generator for spreads/p8-c45-s1-words-and-ideas.html (Chapter 45, spread 1).
Run:  python3 /tmp/claude-0/s/569447175945/scratchpad/w45s1/gen.py
Every fact below is from research/45-greece-is-everywhere.md, Verification log
(Safe-to-print summary 1-30, 1B/1C/1D verified rows, Spot-the-order table).
Greek spellings: LSJ headwords via Logeion (lsj.py in this folder), the source the verifier used.
"""
import pathlib

OUT = pathlib.Path('/home/user/tune-whistler/greek-book/spreads/p8-c45-s1-words-and-ideas.html')

def x(n):
    return f'<span class="xref" data-chapter="{n}">Chapter {n}</span>'

# field, [(english, greek, translit, gloss_html, chapter or None)]
FIELDS = [
  ("School", [
    ("school", "σχολή", "scholē", "“leisure”", None),
    ("academy", "Ἀκαδήμεια", "Akadēmeia", "the gymnasium where Plato taught", 34),
    ("history", "ἱστορία", "historia", "“inquiry”", 24),
  ]),
  ("Theater", [
    ("theater", "θέατρον", "theatron", "“a place for viewing”", 28),
    ("scene", "σκηνή", "skēnē", "“a tent”", 28),
    ("hypocrite", "ὑποκριτής", "hypokritēs", "“an actor on the stage”", None),
  ]),
  ("Music and song", [
    ("music", "μουσική", "mousikē", "“any art presided over by the Muses”", None),
    ("museum", "Μουσεῖον", "Mouseion", "“shrine of the Muses”", 39),
    ("ode", "ᾠδή", "ōidē", "“song”", 6),
  ]),
  ("Politics", [
    ("democracy", "δημοκρατία", "dēmokratia", "“people” + “power”", 26),
    ("tyrant", "τύραννος", "tyrannos", "a man who ruled alone", 15),
    ("idiot", "ἰδιώτης", "idiōtēs", "“a private person”", None),
  ]),
  ("Sport", [
    ("athlete", "ἀθλητής", "athlētēs", "from <i>athlon</i>, “prize, contest”", 17),
    ("gymnasium", "γυμνάσιον", "gymnasion", "from <i>gymnos</i>, “naked”", 17),
    ("stadium", "στάδιον", "stadion", "a footrace at Olympia", 17),
  ]),
  ("Science", [
    ("geometry", "γεωμετρία", "geōmetria", "“measuring the earth”", 40),
    ("atom", "ἄτομος", "atomos", "“uncuttable”", 32),
    ("planet", "πλάνης", "planēs", "“wanderer”", None),
  ]),
  ("Medicine", [
    ("pharmacy", "φάρμακον", "pharmakon", "“magic charm, poison, drug”", None),
    ("clinic", "κλίνη", "klinē", "“bed”", None),
    ("surgery", "χειρουργία", "cheirourgia", "“hand” + “work”", None),
  ]),
  ("Nature and skill", [
    ("physics", "φύσις", "physis", "“nature”", None),
    ("technology", "τέχνη", "technē", "“skill”", None),
    ("hippopotamus", "ἵππος ποτάμιος", "hippos potamios", "“riverine horse”", None),
  ]),
]

COINAGES = [
  ("nostalgia", "νόστος + ἄλγος", "nostos + algos", "homecoming + pain",
   "Coined by the doctor Johannes Hofer, Basel, 1688.", 8),
  ("dinosaur", "δεινός + σαῦρος", "deinos + sauros", "“fearfully great lizard”",
   "Richard Owen, 1842.", None),
  ("telephone", "τῆλε + φωνή", "tēle + phōnē", "far off + voice",
   "Recorded from 1864, before Bell’s telephone.", None),
  ("astronaut", "ἄστρον + ναύτης", "astron + nautēs", "star + sailor",
   "French <i>astronautique</i>: the novelist J.-H. Rosny aîné, 1927; English, 1928.", None),
  ("cybernetics", "κυβερνήτης", "kybernētēs", "steersman",
   "From Norbert Wiener’s 1948 book <i>Cybernetics</i>.", None),
]

PHRASES = [
  ("Achilles’ heel", "Not in Homer: a Roman-era story.", 7),
  ("Trojan horse", "The <i>Iliad</i> never mentions it.", 4),
  ("Pandora’s box", "Hesiod says a jar.", 9),
  ("chaos", "For Hesiod, a gap.", 9),
  ("odyssey", "Odysseus’ long wandering.", 8),
  ("mentor", "Athena in disguise; the word via Fénelon’s novel of 1699.", 8),
  ("labyrinth", "The Minotaur’s home at Knossos.", 2),
  ("tantalize", "A sinner in Homer’s Underworld.", 11),
  ("draconian", "Draco wrote down Athens’ laws.", 15),
  ("laconic", "<i>Lakōnikos</i>, “Spartan”: using few words.", 16),
  ("marathon", "A battlefield, then a race in 1896.", 21),
  ("eureka", "Archimedes’ bath, told only by Vitruvius.", 40),
]

def word_html(e, g, t, gl, ch):
    xr = x(ch) if ch else ''
    return (f'<li><b class="p8c45s1-en">{e}</b>'
            f'<span class="p8c45s1-g"><span class="gr">{g}</span> <i>{t}</i></span>'
            f'<span class="p8c45s1-gl">{gl}{" " + xr if xr else ""}</span></li>')

wall = []
for name, ws in FIELDS:
    items = ''.join(word_html(*w) for w in ws)
    wall.append(f'<div class="p8c45s1-field"><h4>{name}</h4><ul>{items}</ul></div>')
WALL = '\n      '.join(wall)

coin = []
for e, g, t, m, note, ch in COINAGES:
    xr = ' ' + x(ch) if ch else ''
    coin.append(f'<li><b class="p8c45s1-en">{e}</b><span class="p8c45s1-g"><span class="gr">{g}</span></span>'
                f'<span class="p8c45s1-gl"><i>{t}</i>, {m}</span><span class="p8c45s1-note">{note}{xr}</span></li>')
COIN = '\n        '.join(coin)

phr = []
for p, n, ch in PHRASES:
    phr.append(f'<li><b>{p}</b> {n} {x(ch)}</li>')
PHR = '\n        '.join(phr)

CSS = r"""
    /* scoped to this spread: Chapter 45, spread 1 (p8-c45-s1): words and ideas you already use */
    .p8c45s1 .chapter-head h1 { font-size: 44pt; line-height: 42pt; }
    .p8c45s1 .standfirst { font-size: 12.2pt; line-height: 16.4pt; margin: 0; }
    .p8c45s1 .gr { font-family: var(--f-greek); font-style: normal; }
    .p8c45s1 .xref { font: 700 7.6pt/1 var(--f-sans); color: var(--accent); white-space: nowrap; font-style: normal; }
    .p8c45s1 .xref::before { content: "\2192\2009"; }
    .p8c45s1 .p8c45s1-body .xref { font: inherit; color: inherit; white-space: normal; }
    .p8c45s1 .p8c45s1-body .xref::before { content: none; }
    .p8c45s1 .p8c45s1-plain .xref { font: inherit; color: inherit; white-space: normal; }
    .p8c45s1 .p8c45s1-plain .xref::before { content: none; }
    .p8c45s1 .p8c45s1-body p { margin: 0; }
    .p8c45s1 .p8c45s1-intro { column-count: 4; column-gap: 4mm; align-self: center; }
    .p8c45s1 .p8c45s1-body p + p { text-indent: 0; margin-top: 1.6mm; }

    /* the wall of words */
    .p8c45s1 .p8c45s1-wall { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 1fr 1fr; column-gap: 4mm; row-gap: 4mm; }
    .p8c45s1 .p8c45s1-field { background: var(--paper-deep); border-top: .9mm solid var(--accent); padding: 2.2mm 3mm 2.4mm; display: flex; flex-direction: column; min-height: 0; }
    .p8c45s1 .p8c45s1-field h4 { margin: 0 0 1.2mm; font: 700 7.8pt/1 var(--f-sans); letter-spacing: .12em; text-transform: uppercase; color: var(--accent); }
    .p8c45s1 .p8c45s1-field ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; justify-content: space-between; flex: 1; }
    .p8c45s1 .p8c45s1-field li { margin: 0; display: flex; flex-direction: column; padding-top: 1.4mm; border-top: .25mm solid var(--rule); }
    .p8c45s1 .p8c45s1-field li:first-child { border-top: 0; padding-top: 0; }
    .p8c45s1 .p8c45s1-en { font: 600 17pt/1 var(--f-display); color: var(--ink); }
    .p8c45s1 .p8c45s1-g { font: 400 8.6pt/11pt var(--f-serif); color: var(--ink); margin-top: .7mm; }
    .p8c45s1 .p8c45s1-g .gr { font-size: 11pt; color: var(--accent); }
    .p8c45s1 .p8c45s1-g i { color: var(--ink-soft); }
    .p8c45s1 .p8c45s1-gl { font: 400 8pt/10pt var(--f-sans); color: var(--ink); }
    .p8c45s1 .p8c45s1-gl i { font-family: var(--f-serif); }
    .p8c45s1 .p8c45s1-key { font: 400 7.6pt/9.6pt var(--f-sans); color: var(--ink-soft); margin: 0; align-self: end; }

    /* modern coinages */
    .p8c45s1 .p8c45s1-coin { border-top: .6mm solid var(--ink); padding-top: 1.6mm; display: flex; flex-direction: column; min-height: 0; }
    .p8c45s1 .p8c45s1-coin h3, .p8c45s1 .p8c45s1-phr h3, .p8c45s1 .p8c45s1-road h3, .p8c45s1 .p8c45s1-spot h3, .p8c45s1 .p8c45s1-dem h3 { font: 600 15pt/1 var(--f-display); margin: 0; color: var(--ink); }
    .p8c45s1 h3 small { font: italic 400 8.4pt/1 var(--f-serif); color: var(--ink-soft); margin-left: 2mm; }
    .p8c45s1 .p8c45s1-coin ul { list-style: none; margin: 1.6mm 0 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); column-gap: 4mm; flex: 1; }
    .p8c45s1 .p8c45s1-coin li { margin: 0; display: flex; flex-direction: column; border-left: .25mm solid var(--rule); padding-left: 2.2mm; }
    .p8c45s1 .p8c45s1-coin li:first-child { border-left: 0; padding-left: 0; }
    .p8c45s1 .p8c45s1-coin .p8c45s1-en { font-size: 14pt; }
    .p8c45s1 .p8c45s1-coin .p8c45s1-g .gr { font-size: 10pt; }
    .p8c45s1 .p8c45s1-coin .p8c45s1-note { font: 400 7.8pt/9.8pt var(--f-sans); color: var(--ink-soft); margin-top: .6mm; }

    /* alphabet road */
    .p8c45s1 .p8c45s1-road { display: flex; flex-direction: column; min-height: 0; border-top: .6mm solid var(--ink); padding-top: 1.6mm; }
    .p8c45s1 .p8c45s1-road svg { display: block; width: 100%; height: auto; margin-top: 1.4mm; }
    .p8c45s1 .p8c45s1-road p { margin: auto 0 0; font: 400 8pt/10.4pt var(--f-sans); color: var(--ink); }
    .p8c45s1 .p8c45s1-road p .gr { font-size: 10pt; color: var(--accent); }
    .p8c45s1 svg .p8c45s1-nd { fill: var(--paper-deep); }
    .p8c45s1 svg .p8c45s1-nd-k { fill: var(--accent); }
    .p8c45s1 svg .p8c45s1-nm { font: 600 12.5pt var(--f-display); fill: var(--ink); }
    .p8c45s1 svg .p8c45s1-nm-k { font: 600 12.5pt var(--f-display); fill: var(--paper); }
    .p8c45s1 svg .p8c45s1-sm { font: 400 7.6pt var(--f-sans); fill: var(--ink-soft); }
    .p8c45s1 svg .p8c45s1-sm-k { font: 400 7.6pt var(--f-sans); fill: var(--paper); }
    .p8c45s1 svg .p8c45s1-gk { font: 400 12pt var(--f-greek); fill: var(--paper); }
    .p8c45s1 svg .p8c45s1-ar { stroke: var(--ink-soft); stroke-width: .9; fill: none; }
    .p8c45s1 svg .p8c45s1-ah { fill: var(--ink-soft); }
    .p8c45s1 svg .p8c45s1-br { stroke: var(--rule); stroke-width: .6; fill: none; }
    .p8c45s1 svg .p8c45s1-xr { font: 700 7.6pt var(--f-sans); fill: var(--accent); }

    /* pi */
    .p8c45s1 .p8c45s1-pi { margin: 0; display: flex; flex-direction: column; min-height: 0; }
    .p8c45s1 .p8c45s1-pi .p8c45s1-pimg { position: relative; flex: 1; min-height: 0; border: .25mm solid var(--rule); background: #fff; }
    .p8c45s1 .p8c45s1-pi img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
    .p8c45s1 .p8c45s1-ring { position: absolute; border: .6mm solid var(--terracotta); border-radius: 50%; }
    .p8c45s1 .p8c45s1-pi figcaption { font: 400 7.8pt/9.8pt var(--f-sans); color: var(--ink); margin-top: 1.4mm; }

    /* phrases */
    .p8c45s1 .p8c45s1-phr { border-top: .6mm solid var(--ink); padding-top: 1.6mm; display: flex; flex-direction: column; min-height: 0; }
    .p8c45s1 .p8c45s1-phr ul { list-style: none; margin: 1.4mm 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: auto; align-content: space-evenly; column-gap: 4mm; row-gap: 1.2mm; flex: 1; }
    .p8c45s1 .p8c45s1-phr li { margin: 0; font: 400 8pt/10pt var(--f-sans); color: var(--ink); border-top: .25mm solid var(--rule); padding-top: 1.1mm; }
    .p8c45s1 .p8c45s1-phr li b { display: block; font: 600 12.5pt/1.05 var(--f-display); color: var(--ink); margin-bottom: .4mm; }
    .p8c45s1 .p8c45s1-phr li i { font-family: var(--f-serif); }

    /* spot the order */
    .p8c45s1 .p8c45s1-spot { border-top: .6mm solid var(--ink); padding-top: 1.6mm; display: flex; flex-direction: column; min-height: 0; }
    .p8c45s1 .p8c45s1-spot > p { margin: 1.2mm 0 0; font: 400 8.2pt/10.6pt var(--f-sans); }
    .p8c45s1 .p8c45s1-bld { display: grid; grid-template-rows: repeat(3, 1fr); row-gap: 3mm; flex: 1; min-height: 0; margin-top: 2.4mm; }
    .p8c45s1 .p8c45s1-b { display: grid; grid-template-columns: 38mm 1fr; column-gap: 3.6mm; min-height: 0; }
    .p8c45s1 .p8c45s1-b img { width: 100%; height: 100%; object-fit: cover; min-height: 0; }
    .p8c45s1 .p8c45s1-b div { font: 400 8pt/10.2pt var(--f-sans); color: var(--ink); align-self: center; }
    .p8c45s1 .p8c45s1-b .p8c45s1-ord { display: block; font: 700 8pt/1 var(--f-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); margin-bottom: .8mm; }
    .p8c45s1 .p8c45s1-b .p8c45s1-ord span { font: italic 400 8.4pt/1 var(--f-serif); letter-spacing: 0; text-transform: none; color: var(--ink-soft); margin-left: 1.2mm; }
    .p8c45s1 .p8c45s1-b b.p8c45s1-bn { display: block; font: 600 11.5pt/1.1 var(--f-display); margin-bottom: .6mm; }
    .p8c45s1 .p8c45s1-b .p8c45s1-cr { display: block; font-size: 7.6pt; color: var(--ink-soft); margin-top: .6mm; }

    /* democracy */
    .p8c45s1 .p8c45s1-dem { border-top: .6mm solid var(--ink); padding-top: 1.6mm; display: flex; flex-direction: column; gap: 2.6mm; min-height: 0; }
    .p8c45s1 .p8c45s1-dem > p { margin: 0; font: 400 8.6pt/11.4pt var(--f-serif); }
    .p8c45s1 .p8c45s1-dem .box.myth { flex: 1; font-size: 8.5pt; line-height: 11.2pt; justify-content: space-evenly; }
    .p8c45s1 .p8c45s1-dem .box.myth .claim { font-size: 10.5pt; line-height: 13pt; }
    .p8c45s1 .p8c45s1-dem .box.myth p { margin: 0; }
    .p8c45s1 .p8c45s1-q { display: block; font: italic 400 8.8pt/11.4pt var(--f-serif); color: var(--ink); margin: .8mm 0; padding-left: 2.4mm; border-left: .5mm solid var(--terracotta); }
"""

ROAD_SVG = r"""<svg viewBox="0 0 400 196" role="img" aria-labelledby="p8c45s1-road-t">
        <title id="p8c45s1-road-t">The alphabet's road: Phoenician to Greek to Etruscan to Latin to English, with a branch from Greek capitals to Cyrillic</title>
        <defs><marker id="p8c45s1-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path class="p8c45s1-ah" d="M0,0 L8,4 L0,8 z"/></marker></defs>
        <rect class="p8c45s1-nd" x="0" y="6" width="74" height="46" rx="3"/>
        <text class="p8c45s1-nm" x="37" y="34" text-anchor="middle">Phoenician</text>
        <rect class="p8c45s1-nd-k" x="82" y="6" width="74" height="46" rx="3"/>
        <text class="p8c45s1-nm-k" x="119" y="28" text-anchor="middle">Greek</text>
        <text class="p8c45s1-sm-k" x="119" y="42" text-anchor="middle">→ Chapter 6</text>
        <rect class="p8c45s1-nd" x="164" y="6" width="74" height="46" rx="3"/>
        <text class="p8c45s1-nm" x="201" y="34" text-anchor="middle">Etruscan</text>
        <rect class="p8c45s1-nd" x="246" y="6" width="74" height="46" rx="3"/>
        <text class="p8c45s1-nm" x="283" y="28" text-anchor="middle">Latin</text>
        <text class="p8c45s1-sm" x="283" y="42" text-anchor="middle">Rome</text>
        <rect class="p8c45s1-nd" x="328" y="6" width="72" height="46" rx="3"/>
        <text class="p8c45s1-nm" x="364" y="28" text-anchor="middle">English</text>
        <text class="p8c45s1-sm" x="364" y="42" text-anchor="middle">and so to us</text>
        <path class="p8c45s1-ar" d="M74,29 H81" marker-end="url(#p8c45s1-arr)"/>
        <path class="p8c45s1-ar" d="M156,29 H163" marker-end="url(#p8c45s1-arr)"/>
        <path class="p8c45s1-ar" d="M238,29 H245" marker-end="url(#p8c45s1-arr)"/>
        <path class="p8c45s1-ar" d="M320,29 H327" marker-end="url(#p8c45s1-arr)"/>
        <path class="p8c45s1-br" d="M168,60 H316"/>
        <text class="p8c45s1-sm" x="242" y="74" text-anchor="middle">Greek letters reached Rome</text>
        <text class="p8c45s1-sm" x="242" y="85" text-anchor="middle">largely through the Etruscans</text>
        <path class="p8c45s1-ar" d="M119,52 V150 H163" marker-end="url(#p8c45s1-arr)"/>
        <text class="p8c45s1-sm" x="125" y="112">Greek</text>
        <text class="p8c45s1-sm" x="125" y="123">capital</text>
        <text class="p8c45s1-sm" x="125" y="134">letters</text>
        <rect class="p8c45s1-nd" x="164" y="127" width="74" height="46" rx="3"/>
        <text class="p8c45s1-nm" x="201" y="155" text-anchor="middle">Cyrillic</text>
        <text class="p8c45s1-sm" x="248" y="121">Late 800s CE, in Bulgaria:</text>
        <text class="p8c45s1-sm" x="248" y="132">students of the missionaries</text>
        <text class="p8c45s1-sm" x="248" y="143">Cyril and Methodius build it</text>
        <text class="p8c45s1-sm" x="248" y="154">for Slavic languages, adding</text>
        <text class="p8c45s1-sm" x="248" y="165">signs for sounds Greek lacked.</text>
        <text class="p8c45s1-sm" x="248" y="176">It is named after Cyril.</text>
      </svg>"""

HTML = f"""<section class="spread p8c45s1" data-part="8" data-chapter="45" data-title="Greece Is Everywhere" data-from="1688" data-to="2026" data-dates="Words built from Greek, 1688 – today">

  <style>{CSS}  </style>

  <!-- ===================== LEFT PAGE ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c7e; grid-row: r1 / r2e">
    <div class="kicker">Chapter 45 · Greece Is Everywhere</div>
    <h1>Words and Ideas You Already Use</h1>
  </header>
  <p class="standfirst" style="grid-column: c8 / c12e; grid-row: r1 / r2e; align-self: end">You already speak some Greek: in your school day, your science homework, even your insults. Most of it <b>came the long way round</b>, and some is modern invention in Greek clothes.</p>

  <div class="text p8c45s1-body p8c45s1-intro" style="grid-column: c1 / c12e; grid-row: r3 / r3e">
    <p>Few of these words came straight from Greece: most traveled through Latin, many through French too. Thousands more, especially in science and medicine, are built from Greek parts, many coined in the last 400 years. Arrows point to where this book met a word; the Glossary at the back has more.</p>
  </div>

  <div class="p8c45s1-wall" style="grid-column: c1 / c12e; grid-row: r4 / r10e">
      {WALL}
  </div>

  <div class="p8c45s1-coin" style="grid-column: c1 / c12e; grid-row: r11 / r12e">
    <h3>Modern, but built from Greek parts</h3>
    <ul>
        {COIN}
    </ul>
  </div>

  <!-- ===================== RIGHT PAGE ===================== -->
  <div class="p8c45s1-road" style="grid-column: c13 / c19e; grid-row: r1 / r4e">
    <h3>Where they went next <small>the alphabet’s road</small></h3>
    {ROAD_SVG}
    <p><b>“Alphabet”</b> is <span class="gr">ἄλφα</span> + <span class="gr">βῆτα</span>, the first two letters; it came through Late Latin and has been English since the 1400s. The letters: <span class="xref" data-chapter="6">Chapter 6</span>, and “The Greek Alphabet” at the back of the book.</p>
  </div>

  <figure class="p8c45s1-pi" style="grid-column: c20 / c24e; grid-row: r1 / r4e">
    <div class="p8c45s1-pimg"><img data-img="c45s1-jones-pi-1706" alt="A printed page of 1706 with equations and the words ½ Periphery (π), and a long decimal value of the circle ratio"><span class="p8c45s1-ring" style="left: 58%; top: 40%; width: 40%; height: 9%"></span></div>
    <figcaption><b>The earliest known π.</b> William Jones, London, 1706, page 243: “½ Periphery (π)”, beside John Machin’s value “True to above a 100 Places”. Euler took up the symbol in 1737. The letter name “pi” is itself Semitic in origin, like “delta”.</figcaption>
  </figure>

  <div class="p8c45s1-phr" style="grid-column: c13 / c24e; grid-row: r5 / r7e">
    <h3>Phrases with a story</h3>
    <ul>
        {PHR}
    </ul>
  </div>

  <div class="p8c45s1-spot" style="grid-column: c13 / c18e; grid-row: r8 / r12e">
    <h3>Spot the order</h3>
    <p class="p8c45s1-plain"><span class="xref" data-chapter="27">Chapter 27</span> drew the three orders. Builders borrowed temple fronts, most likely to make banks, courts and parliaments look old, steady and serious.</p>
    <div class="p8c45s1-bld">
      <div class="p8c45s1-b"><img data-img="c45s1-lincoln-memorial" style="--pos: 50% 55%" alt="The Lincoln Memorial from the air: a long marble building ringed by plain columns">
        <div><span class="p8c45s1-ord">Doric <span>no base, plain capital</span></span><b class="p8c45s1-bn">Lincoln Memorial, Washington</b>36 Doric columns, one for each state at Lincoln’s death. Inspired by the Parthenon; completed 1922.</div></div>
      <div class="p8c45s1-b"><img data-img="c45s1-british-museum" style="--pos: 40% 30%" alt="Columns with scroll capitals on the front of the British Museum">
        <div><span class="p8c45s1-ord">Ionic <span>base and scroll capital</span></span><b class="p8c45s1-bn">British Museum, London</b>Robert Smirke’s front, 1823–46, with capitals after the temple of Athena Polias at Priene.</div></div>
      <div class="p8c45s1-b"><img data-img="c45s1-supreme-court" style="--pos: 50% 40%" alt="The US Supreme Court: a marble temple front with tall columns and leafy capitals">
        <div><span class="p8c45s1-ord">Corinthian <span>bell capital of acanthus leaves</span></span><b class="p8c45s1-bn">US Supreme Court, Washington</b>16 Corinthian columns on a “classical Roman temple form”; completed 1935.</div></div>
    </div>
  </div>

  <div class="p8c45s1-dem" style="grid-column: c19 / c24e; grid-row: r8 / r12e">
    <h3>Democracy, then and now</h3>
    <p class="p8c45s1-plain"><span class="xref" data-chapter="26">Chapter 26</span> set Athenian democracy beside ours, row by row. For most of the 2,000 years after Athens, “democracy” was a word of warning, not praise; “democrat” first appears in English in 1788.</p>
    <aside class="box myth">
      <p class="claim">Modern democracy comes straight from Athens.</p>
      <p class="truth">The word did; the system mostly did not. Athens chose most officials by lot; to the Greeks, says the historian Paul Cartledge, our elected systems would look like oligarchy: rule by the few. America’s founders feared “democracy”. In <i>The Federalist</i> No. 10 (1787), James Madison wrote:
        <span class="p8c45s1-q">“such democracies … have in general been as short in their lives as they have been violent in their deaths.”</span>
        On Athens, No. 63 (1788) said:
        <span class="p8c45s1-q">“Popular liberty might then have escaped the indelible reproach of decreeing to the same citizens, the hemlock on one day, and statues on the next.”</span>
        Modern democracy grew in 17th-century England and 18th-century America and France, Cartledge says.</p>
    </aside>
  </div>

</section>
"""

OUT.write_text(HTML)
print('wrote', OUT)

import re, sys, unicodedata
sys.path.insert(0, '/tmp/claude-0/s/569447175945/scratchpad/glossary')
from data import E

OUT = '/home/user/tune-whistler/greek-book/spreads/p9-c03-s1-glossary.html'
SPLIT = sys.argv[1] if len(sys.argv) > 1 else 'L'   # first letter of the right page

def part(ch):
    for p, hi in ((1, 5), (2, 12), (3, 19), (4, 24), (5, 32), (6, 36), (7, 41)):
        if ch <= hi: return p

def key(t):
    t = re.sub(r'<[^>]+>', '', t).lower()
    return unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode()

def resp(r):
    if not r: return ''
    out = []
    for tok in re.split(r'([- ])', r):
        if tok in ('-', ' '): out.append(tok if tok == ' ' else '-')
        elif tok.isupper() and tok.isalpha(): out.append(f'<b>{tok.lower()}</b>')
        else: out.append(tok)
    return f' <span class="p9c03s1-pr">{"".join(out)}</span>'

def entry(t, r, m, ch, src):
    return (f'<p class="p9c03s1-e"><span class="p9c03s1-t">{t}</span>{resp(r)}'
            f'<span class="p9c03s1-m">{m} <span class="xref p9c03s1-x{part(ch)}" data-chapter="{ch}">Chapter {ch}</span></span></p>')

E2 = sorted(E, key=lambda e: key(e[0]))
groups = {}
for e in E2:
    groups.setdefault(key(e[0])[0].upper(), []).append(e)

EXTRA = {}  # letter -> html inserted after the group's entries
EXTRA_AFTER = {
 'hoplite': '''<figure class="p9c03s1-thumb"><img data-img="c15s1-chigi-phalanx" alt="Hoplites with round shields and spears marching in ranks behind a piper, painted on a Corinthian jug"><figcaption><b>Marching to music.</b> Hoplites in ranks on the Chigi vase, painted at Corinth about 650–640 BCE. Villa Giulia, Rome <span class="xref p9c03s1-x3" data-chapter="15">Chapter 15</span></figcaption></figure>''',
 'ostracism': '''<figure class="p9c03s1-thumb"><img data-img="c26s2-aristides" alt="Potsherd scratched with the name Aristides son of Lysimachus"><figcaption><b>A real vote.</b> “Aristides son of Lysimachus”, scratched on a sherd. Agora Museum, Athens <span class="xref p9c03s1-x5" data-chapter="26">Chapter 26</span></figcaption></figure>''',
}

def flow(letters):
    h = []
    for L in letters:
        es = groups[L]
        first = entry(*es[0])
        h.append(f'<div class="p9c03s1-g"><div class="p9c03s1-head"><h2>{L}</h2>{first}</div>')
        for e in es[1:]:
            h.append(entry(*e))
            t = key(e[0])
            if t in EXTRA_AFTER: h.append(EXTRA_AFTER[t])
        h.append('</div>')
    return '\n'.join(h)

letters = sorted(groups)
left = [L for L in letters if L < SPLIT]
right = [L for L in letters if L >= SPLIT]

BOX = '''<aside class="box p9c03s1-say" data-label="How to say Greek words">
<p>English has its own old way of saying Greek words and names. The respellings give it, as dictionaries do.</p>
<p><b>ch</b> is k: <i>chorus</i>, Achilles.</p>
<p><b>c</b> before e, i or y is s: Circe, Cyclops.</p>
<p>A final <b>e</b> is sounded: <i>skene</i>, Persephone.</p>
<p>Greek words with no English form are respelled nearer the ancient sound; everyday English words have none.</p>
<p>How Athenians spoke: turn the page for <b>The Greek Alphabet</b>.</p>
</aside>'''

CSS = open('/tmp/claude-0/s/569447175945/scratchpad/glossary/style.css').read()

html = f'''<section class="spread p9c03s1" data-part="0" data-furniture="folio" data-title="Glossary" data-runfoot="Reference · Glossary">

  <style>
{CSS}
  </style>

  <!-- ===================== LEFT PAGE ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c7e; grid-row: r1 / r2e">
    <div class="kicker">Reference</div>
    <h1>Glossary</h1>
  </header>
  <p class="standfirst" style="grid-column: c8 / c12e; grid-row: r1 / r2e; align-self: end">Words from this book you may want to look up again: <b>how to say each one</b>, what it means and where the book explains it.</p>

  <div class="p9c03s1-flow" style="grid-column: c1 / c12e; grid-row: r3 / r12e">
{flow(left)}
  </div>

  <p class="p9c03s1-foot" style="grid-column: c1 / c12e; grid-row: r12 / r12e">Pointer colors: <span class="p9c03s1-x1">I</span> Age of Heroes · <span class="p9c03s1-x2">II</span> Songs and Gods · <span class="p9c03s1-x3">III</span> Rise of the Polis · <span class="p9c03s1-x4">IV</span> Persian Wars · <span class="p9c03s1-x5">V</span> Golden Age · <span class="p9c03s1-x6">VI</span> Greeks Against Greeks · <span class="p9c03s1-x7">VII</span> Alexander’s World</p>

  <!-- ===================== RIGHT PAGE ===================== -->
  <div class="p9c03s1-flow" style="grid-column: c13 / c24e; grid-row: r1 / r12e">
{flow(right)}
{BOX}
  </div>

  <p class="p9c03s1-foot" style="grid-column: c13 / c24e; grid-row: r12 / r12e"><b>Key:</b> <span class="p9c03s1-pr"><b>caps</b></span> stressed · a cat · ah father · air hair · ay day · e, eh get · ee see · i, ih sit · eye, ite, y, ye my · o hot · oh go · aw saw · oo moon · oy boy · uh about · ur her</p>

</section>
'''
open(OUT, 'w').write(html)
print('left', left, sum(len(groups[L]) for L in left), 'right', right, sum(len(groups[L]) for L in right))

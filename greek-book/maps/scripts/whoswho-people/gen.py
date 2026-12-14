#!/usr/bin/env python3
"""Generate spreads/p9-c02-s1-whos-who-people.html from data.py.
Usage: python3 gen.py [N]   N = number of groups on the left page (default below)."""
import sys, re
sys.path.insert(0, '/tmp/claude-0/s/569447175945/scratchpad/whoswho')
from data import G

OUT = '/home/user/tune-whistler/greek-book/spreads/p9-c02-s1-whos-who-people.html'
NLEFT = int(sys.argv[1]) if len(sys.argv) > 1 else 4
S = 'p9c02s1'

def part(ch):
    for p, hi in ((1, 5), (2, 12), (3, 19), (4, 24), (5, 32), (6, 36), (7, 41), (8, 45)):
        if ch <= hi: return p

def xref(ch):
    return f'<span class="xref {S}-x{part(ch)}" data-chapter="{ch}">Chapter {ch}</span>'

def entry(name, dates, desc, ch, src, img):
    d = f' <span class="{S}-d">{dates}</span>' if dates else ''
    body = f'<span class="{S}-n">{name}</span>{d}<span class="{S}-m">{desc} {xref(ch)}</span>'
    if img:
        iid, pos, cap, ich = img
        where = f'<span class="{S}-pro">Prologue</span>' if ich == 0 else ('' if ich == ch else xref(ich))
        cap_html = f'<span class="{S}-pc">{cap}{(" " + where) if where else ""}</span>'
        alt = f'Portrait of {name}'
        return (f'<div class="{S}-e {S}-p{part(ch)} {S}-ie"><img data-img="{iid}" style="--pos: {pos}" alt="{alt}">'
                f'{body}{cap_html}</div>')
    return f'<div class="{S}-e {S}-p{part(ch)}{"" if dates else " " + S + "-nd"}">{body}</div>'

def group(title, es):
    h = [f'<div class="{S}-g"><div class="{S}-head"><h2>{title}</h2>{entry(*es[0])}</div>']
    h += [entry(*e) for e in es[1:]]
    h.append('</div>')
    return '\n'.join(h)

def flow(gs):
    return '\n'.join(group(t, es) for t, es in gs)

BOX = f'''<aside class="{S}-box">
<h3>Why so few women, and so few ordinary people?</h3>
<p>Half of every citizen family was female, with almost no voice in the books men wrote; enslaved workers and metics had no vote at all. {xref(26)} {xref(30)}</p>
<p class="{S}-w"><b>Women you can meet here:</b> Sappho, Gorgo, Aspasia, Cynisca, Artemisia, Olympias, Cleopatra VII, Hypatia. <b>And in the chapters:</b> Lysimache, priestess for 64 years {xref(12)} · Kallipateira, who saw her son win at Olympia {xref(17)} · Smikythe, a washerwoman {xref(30)} · Arsinoe II {xref(38)} · Hipparchia, “the female philosopher” {xref(41)}</p>
</aside>'''

CSS = open('/tmp/claude-0/s/569447175945/scratchpad/whoswho/style.css').read()

left, right = G[:NLEFT], G[NLEFT:]

html = f'''<section class="spread {S}" data-part="0" data-furniture="folio" data-title="Who’s Who: The People" data-runfoot="Reference · Who’s Who: The People">

  <style>
{CSS}
  </style>

  <!-- ===================== LEFT PAGE ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c7e; grid-row: r1 / r2e">
    <div class="kicker">Reference</div>
    <h1>Who’s Who: The People</h1>
  </header>
  <p class="standfirst" style="grid-column: c8 / c12e; grid-row: r1 / r2e; align-self: end">The real people of this book, and a few who may be legend: <b>who they were</b>, when they lived, as far as the book can say, and where their story is told.</p>

  <div class="{S}-flow" style="grid-column: c1 / c12e; grid-row: r3 / r12e">
{flow(left)}
  </div>


  <p class="{S}-foot" style="grid-column: c1 / c12e; grid-row: r12 / r12e"><b>Part colors:</b> <span class="{S}-x1">I</span> Age of Heroes · <span class="{S}-x2">II</span> Songs and Gods · <span class="{S}-x3">III</span> Rise of the Polis · <span class="{S}-x4">IV</span> Persian Wars · <span class="{S}-x5">V</span> Golden Age · <span class="{S}-x6">VI</span> Greeks Against Greeks · <span class="{S}-x7">VII</span> Alexander’s World · <span class="{S}-x8">VIII</span> The Long Echo</p>

  <!-- ===================== RIGHT PAGE ===================== -->
  <div class="{S}-flow" style="grid-column: c13 / c24e; grid-row: r1 / r12e">
{flow(right)}
{BOX}
  </div>

  <p class="{S}-foot" style="grid-column: c13 / c24e; grid-row: r12 / r12e"><b>Heroes and gods</b> (Odysseus, Achilles, Helen, Heracles…): see <b>Who’s Who: The Gods</b> and the chapters.</p>

</section>
'''
open(OUT, 'w').write(html)
n = sum(len(es) for _, es in G)
print('entries', n, '| left', [t for t, _ in left], sum(len(es) for _, es in left), '| right', sum(len(es) for _, es in right))

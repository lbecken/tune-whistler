// Generates spreads/p9-c05-s1-what-to-read-next.html from data.mjs.
// Run: node /tmp/claude-0/s/569447175945/scratchpad/readnext/gen.mjs
import { writeFileSync } from 'node:fs';
import * as D from './data.mjs';

const OUT = '/home/user/tune-whistler/greek-book/spreads/p9-c05-s1-what-to-read-next.html';
const S = 'p9c05s1';

const item = (it) => `<div class="${S}-it"><div class="${S}-yr">${it.yr}</div><div class="${S}-bd"><p class="${S}-t">${it.t}</p><p class="${S}-by">${it.by}</p><p class="${S}-why">${it.why}</p></div></div>`;
const head = (n, title) => `<h2 class="${S}-h"><span class="${S}-n">${n}</span>${title}</h2>`;

const css = `
    /* scoped to this spread: back matter, reference spread 5 (p9-c05-s1): what to read, watch and listen to next */
    .${S} .chapter-head h1 { font-size: 40pt; line-height: 38pt; }
    .${S} .standfirst { font-size: 12.4pt; line-height: 16.6pt; margin: 0; }
    .${S} .xref, .${S} .${S}-pro { font: 700 7.4pt/1 var(--f-sans); white-space: nowrap; font-style: normal; color: var(--accent); }
    .${S} .xref::before, .${S} .${S}-pro::before { content: "\\2192\\2009"; }
    .${S} .${S}-pro { color: var(--ink); }
    .${S} .${S}-x1 { color: var(--p1); } .${S} .${S}-x2 { color: var(--p2); } .${S} .${S}-x3 { color: var(--p3); }
    .${S} .${S}-x4 { color: var(--p4); } .${S} .${S}-x5 { color: var(--p5); } .${S} .${S}-x6 { color: var(--p6); }
    .${S} .${S}-x7 { color: var(--p7); } .${S} .${S}-x8 { color: var(--p8); }

    /* columns and sections */
    .${S} .${S}-col { display: flex; flex-direction: column; gap: 4.4mm; min-height: 0; }
    .${S} .${S}-sec { display: flex; flex-direction: column; gap: 2.2mm; }
    .${S} .${S}-h { display: flex; align-items: center; gap: 2.4mm; margin: 0 0 .6mm; padding-top: 1.8mm; border-top: .6mm solid var(--accent);
      font: 600 19pt/1 var(--f-display); color: var(--ink); }
    .${S} .${S}-n { flex: none; display: inline-grid; place-items: center; width: 6.2mm; height: 6.2mm; border-radius: .8mm; background: var(--accent);
      color: var(--paper); font: 700 9pt/1 var(--f-sans); }
    .${S} .${S}-intro { margin: 0; font: italic 400 8.8pt/11.6pt var(--f-serif); color: var(--ink-soft); }

    /* one item: a small spine with the year, then title, author, reason */
    .${S} .${S}-it { display: grid; grid-template-columns: 9.5mm 1fr; column-gap: 2.6mm; align-items: stretch; }
    .${S} .${S}-yr { background: var(--paper-deep); border-left: .9mm solid var(--accent); border-radius: 0 .6mm .6mm 0;
      font: 700 7.4pt/1 var(--f-sans); letter-spacing: .02em; color: var(--ink); padding: 1.6mm 0 0 1.1mm; font-variant-numeric: lining-nums; }
    .${S} .${S}-bd p { margin: 0; }
    .${S} .${S}-yr small { font-size: 1em; }
    .${S} .${S}-t { font: 600 11pt/12pt var(--f-display); color: var(--ink); }
    .${S} .${S}-t i { font-family: var(--f-display); }
    .${S} .${S}-by { font: 400 7.6pt/9.8pt var(--f-sans); color: var(--ink-soft); margin-top: .2mm !important; }
    .${S} .${S}-why { font: 400 8.2pt/10.7pt var(--f-sans); color: var(--ink); margin-top: .5mm !important; }
    .${S} .${S}-why i, .${S} .${S}-by i { font-family: var(--f-serif); }
    .${S} .${S}-also { margin: 0; font: 400 8pt/10.6pt var(--f-sans); color: var(--ink); padding-top: 1.6mm; border-top: .25mm solid var(--rule); }

    /* the older-readers panel */
    .${S} .${S}-older { background: var(--paper-deep); padding: 2.6mm 3mm 3mm; display: flex; flex-direction: column; gap: 1.6mm; }
    .${S} .${S}-older h3 { margin: 0; font: 700 7.4pt/1 var(--f-sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
    .${S} .${S}-older p.${S}-onote { margin: 0; font: italic 400 8pt/10.4pt var(--f-serif); color: var(--ink-soft); }
    .${S} .${S}-older ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1.1mm; }
    .${S} .${S}-older li { display: grid; grid-template-columns: 8mm 1fr; column-gap: 2mm; font: 400 8pt/10.4pt var(--f-sans); }
    .${S} .${S}-older li .${S}-oy { font: 700 7.4pt/10.4pt var(--f-sans); color: var(--ink-soft); }
    .${S} .${S}-older li i { font: italic 600 10pt/10.4pt var(--f-display); }

    /* thumbnails */
    .${S} .${S}-thumb { margin: 0; }
    .${S} .${S}-thumb img { display: block; width: 100%; height: var(--th, 24mm); object-fit: cover; object-position: var(--pos, 50% 50%); }
    .${S} .${S}-thumb figcaption { margin-top: 1.2mm; font: 400 7.6pt/9.6pt var(--f-sans); color: var(--ink-soft); }
    .${S} .${S}-thumb figcaption b { color: var(--ink); }

    /* EPIC panel */
    .${S} .${S}-epic { display: flex; flex-direction: column; gap: 0; padding-bottom: 1mm; }
    .${S} .${S}-epic .${S}-sagas { margin-top: 2.2mm; }
    .${S} .${S}-three { display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 5mm; }
    .${S} .${S}-epic .${S}-t { font-size: 15pt; line-height: 16pt; }
    .${S} .${S}-sagas { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.4mm; counter-reset: saga; }
    .${S} .${S}-sagas li { counter-increment: saga; background: var(--paper-deep); border-top: .6mm solid var(--accent); padding: 1.3mm 1.6mm 1.5mm; }
    .${S} .${S}-sagas li b { display: block; font: italic 600 10.4pt/1.1 var(--f-display); color: var(--ink); }
    .${S} .${S}-sagas li b::before { content: counter(saga) "\\2002"; font: 700 7.4pt/1 var(--f-sans); font-style: normal; color: var(--accent); }
    .${S} .${S}-sagas li span { display: block; margin-top: .4mm; font: 400 7.4pt/1.2 var(--f-sans); color: var(--ink-soft); }
    .${S} .${S}-sagas li span.${S}-door { font-weight: 700; color: var(--p2); margin-top: .3mm; }
    .${S} .${S}-sagas li span.${S}-door::before { content: "\\2192\\2009"; }
    .${S} .${S}-sagacap { margin: 1.4mm 0 0; font: 400 7.4pt/9.4pt var(--f-sans); color: var(--ink-soft); }
    .${S} .${S}-note { margin: 0; font: italic 400 8.4pt/11pt var(--f-serif); color: var(--ink-soft); padding-top: 1.6mm; border-top: .25mm solid var(--rule); }

    /* free on the web: name, then a line */
    .${S} .${S}-web { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2mm; }
    .${S} .${S}-web li { font: 400 8.4pt/11pt var(--f-sans); padding-left: 2.6mm; border-left: .9mm solid var(--accent); }
    .${S} .${S}-web li b { display: block; font: 700 8.4pt/11pt var(--f-sans); color: var(--ink); }

    /* foot: go and look, and the last line */
    .${S} .${S}-foot { display: grid; grid-template-columns: 46mm 1fr 1.25fr; column-gap: 4mm; align-items: start; }
    .${S} .${S}-footx { display: flex; flex-direction: column; gap: 1.6mm; }
    .${S} .${S}-cap { margin: 0; font: 400 7.6pt/9.6pt var(--f-sans); color: var(--ink-soft); }
    .${S} .${S}-cap b { color: var(--ink); }
    .${S} .${S}-epi { margin: 0; display: flex; flex-direction: column; min-height: 0; }
    .${S} .${S}-epi img { flex: 1 1 auto; min-height: 0; }
    .${S} .${S}-lookcol { min-height: 0; }
    .${S} .${S}-end { margin-top: auto; display: flex; flex-direction: column; gap: 3.4mm; }
    .${S} .${S}-endrule { width: 24mm; border-top: .8mm solid var(--accent); }
    .${S} .${S}-note i { font-style: normal; }

    .${S} .${S}-three .${S}-it { grid-template-columns: 12mm 1fr; }
    .${S} .${S}-look { margin: 0; font: 400 10pt/14pt var(--f-serif); }
    .${S} .${S}-close { margin: 0; font: italic 400 17pt/21pt var(--f-display); color: var(--ink); }
`;

const left = `
  <!-- ===================== LEFT PAGE ===================== -->
  <header class="chapter-head" style="grid-column: c1 / c8e; grid-row: r1 / r2e">
    <div class="kicker">Reference</div>
    <h1>What to Read, Watch and Listen to Next</h1>
  </header>
  <p class="standfirst" style="grid-column: c9 / c12e; grid-row: r1 / r2e; align-self: end">${D.standfirst}</p>

  <div class="${S}-col" style="grid-column: c1 / c6e; grid-row: r3 / r9e">
    <section class="${S}-sec">
      ${head(1, 'Start with Homer')}
      ${D.homer.map(item).join('\n      ')}
    </section>
    <figure class="${S}-thumb" style="--th: 21mm; --pos: 50% 50%"><img data-img="c07-glory-venetus-a"><figcaption>${D.venetus}</figcaption></figure>
  </div>

  <div class="${S}-col" style="grid-column: c7 / c12e; grid-row: r3 / r9e">
    <section class="${S}-sec">
      ${head(2, 'Myths retold')}
      ${D.myths.map(item).join('\n      ')}
      <div class="${S}-older">
        <h3>For older readers</h3>
        <ul>${D.older.map(o => `<li><span class="${S}-oy">${o.yr}</span><span>${o.t} ${o.by}. ${o.why}</span></li>`).join('')}</ul>
      </div>
    </section>
  </div>

  <section class="${S}-sec ${S}-band" style="grid-column: c1 / c12e; grid-row: r9 / r12e; align-self: end">
    ${head(3, 'The Greeks in their own words')}
    <p class="${S}-intro">${D.words.intro}</p>
    <div class="${S}-three">${D.words.items.map(item).join('\n      ')}</div>
    <p class="${S}-also">${D.words.also}</p>
  </section>
`;

const right = `
  <!-- ===================== RIGHT PAGE ===================== -->
  <div class="${S}-col ${S}-rc" style="grid-column: c13 / c18e; grid-row: r1 / r8e">
    <section class="${S}-sec">
      ${head(4, 'Watch and listen')}
      <div class="${S}-epic">
        <p class="${S}-t">${D.epic.head}</p>
        <p class="${S}-by">${D.epic.by}</p>
        <p class="${S}-why">${D.epic.text}</p>
        <ol class="${S}-sagas">${D.epic.sagas.map(([s, b, ch]) => `<li><b>${s}</b><span><i>Odyssey</i> ${b}</span><span class="${S}-door">${ch.length > 1 ? 'Chapters' : 'Chapter'} ${ch.join(', ')}</span></li>`).join('')}</ol>
      </div>
      ${D.watch.map(item).join('\n      ')}
      <p class="${S}-note">${D.watchNote}</p>
    </section>
  </div>

  <div class="${S}-col ${S}-rc" style="grid-column: c19 / c24e; grid-row: r1 / r8e">
    <section class="${S}-sec">
      ${head(5, 'History, told well')}
      ${D.history.map(item).join('\n      ')}
    </section>
    <section class="${S}-sec">
      ${head(6, 'Free on the web')}
      <ul class="${S}-web">${D.web.map(w => `<li><b>${w.t}</b>${w.why}</li>`).join('')}</ul>
    </section>
  </div>

  <figure class="${S}-thumb ${S}-epi" style="grid-column: c13 / c16e; grid-row: r9 / r12e; --pos: 50% 62%"><img data-img="c28s3-epidauros-bowl"><figcaption>${D.epidauros}</figcaption></figure>
  <section class="${S}-sec ${S}-lookcol" style="grid-column: c17 / c24e; grid-row: r9 / r12e">
    ${head(7, 'Go and look')}
    <p class="${S}-look">${D.look}</p>
    <div class="${S}-end"><div class="${S}-endrule"></div><p class="${S}-close">${D.closing}</p></div>
  </section>
`;

const html = `<section class="spread ${S}" data-part="0" data-furniture="folio" data-title="What to Read, Watch and Listen to Next" data-runfoot="Reference · What to Read, Watch and Listen to Next">

  <style>${css}  </style>
${left}${right}
</section>
`;
writeFileSync(OUT, html);
console.log('wrote', OUT);

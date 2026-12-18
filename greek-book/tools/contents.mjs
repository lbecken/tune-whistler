#!/usr/bin/env node
// Wine-Dark Sea — contents generator.
//
//   node tools/contents.mjs            (re)writes spreads/p0-c00-s2-contents.html from the spreads present
//   node tools/contents.mjs --dry      print the table only, write nothing
//
// Reads every spread in the order tools/build.mjs builds them and numbers the pages with the same rule
// (single pages take one page; a spread always starts on an even, left-hand page; the contents spread
// itself counts even before it exists). Chapter numbers and titles, part titles and dates, timeline and
// reference pages all come from the spreads' own markup, so rerunning it after any change is safe.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARTS } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPREADS = path.join(ROOT, 'spreads');
const SELF = 'p0-c00-s2-contents.html';
const OUT = path.join(SPREADS, SELF);
const DRY = process.argv.includes('--dry');

// ------------------------------------------------------------ discovery: same order as build.mjs listSpreads()
function listSpreads() {
  const all = [];
  (function walk(dir, rel) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (e.name.endsWith('.html')) all.push(r);
    }
  })(SPREADS, '');
  if (!all.includes(SELF)) all.push(SELF);           // the contents spread occupies its pages even on the first run
  all.sort((x, y) => x.localeCompare(y));
  return all.filter(r => !r.split('/').some(s => s.startsWith('_')));
}

// ------------------------------------------------------------ markup helpers (same attribute reader as build.mjs)
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')); return m ? (m[2] ?? m[3]) : undefined; };
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, '’');
const plain = html => decode(String(html || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// keep hyphenated words ("Fourth-Century") on one line
const escT = s => esc(s).replace(/(\S*-\S*)/g, '<span class="p0c00s2-nw">$1</span>');
const firstMatch = (src, re) => { const m = src.match(re); return m ? m[1] : undefined; };

function readSpread(rel) {
  const file = path.join(SPREADS, rel);
  const exists = fs.existsSync(file);
  const src = exists ? fs.readFileSync(file, 'utf8') : '<section class="spread" data-part="0">';
  const tag = (src.match(/<section\b[^>]*class\s*=\s*"[^"]*\bspread\b[^"]*"[^>]*>/i) || [''])[0];
  const cls = attr(tag, 'class') || '';
  const num = v => (v === undefined || v === '' ? undefined : Number(v));
  const body = src.replace(/<style[\s\S]*?<\/style>/gi, '');
  const kicker = plain(firstMatch(body, /<div[^>]*class="[^"]*\bkicker\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i));
  return {
    rel, name: path.basename(rel, '.html'), exists, cls,
    single: /\bsingle\b/.test(cls), opener: /\bopener\b/.test(cls),
    part: num(attr(tag, 'data-part')) ?? 0,
    chapter: num(attr(tag, 'data-chapter')),
    title: attr(tag, 'data-title') && decode(attr(tag, 'data-title')),
    runfoot: attr(tag, 'data-runfoot') && decode(attr(tag, 'data-runfoot')),
    from: num(attr(tag, 'data-from')), to: num(attr(tag, 'data-to')),
    kicker,
    h1: plain(firstMatch(body, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i)),
    partDates: plain(firstMatch(body, /class="[^"]*\bpart-dates\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i)),
    firstImg: firstMatch(body, /<img\b[^>]*\sdata-img\s*=\s*"([^"]+)"/i),
  };
}

// ------------------------------------------------------------ pagination: build.mjs assemble()
function paginate(spreads) {
  let page = 1;
  for (const sp of spreads) {
    if (sp.single) { sp.pages = [page]; page += 1; }
    else { if (page % 2 === 1) page += 1; sp.pages = [page, page + 1]; page += 2; }
  }
  return page - 1;
}

// ------------------------------------------------------------ model
const fmtYear = y => (y < 0 ? `${-y} BCE` : `${y} CE`);
const fmtRange = (a, b) => a === undefined ? '' : (b === undefined || a === b) ? fmtYear(a)
  : a < 0 && b < 0 ? `${-a}–${-b} BCE` : a > 0 && b > 0 ? `${a}–${b} CE` : `${-a} BCE – ${b} CE`;
const lastSeg = s => (s || '').split(' · ').pop().trim();
const firstSeg = s => { const p = (s || '').split(' · '); return p.length > 1 ? p[0].trim() : ''; };
const entryTitle = sp => sp.title || lastSeg(sp.runfoot) || sp.h1 || sp.name;
const chapterGroup = sp => (sp.name.match(/^(p\d+-c\d+)/) || [, sp.name])[1];

export function buildModel() {
  const files = listSpreads();
  const spreads = files.map(readSpread);
  const lastPage = paginate(spreads);
  const firstPartIdx = spreads.findIndex(s => s.part > 0);
  const lastPartIdx = spreads.map(s => s.part > 0).lastIndexOf(true);

  const front = [], back = [], parts = new Map();
  spreads.forEach((sp, i) => {
    if (sp.part === 0 && (firstPartIdx < 0 || i < firstPartIdx)) {
      if (sp.single || /^p0-c00-/.test(sp.name)) return;         // cover, title page, this contents spread
      const label = firstSeg(sp.runfoot) || (/^prologue$/i.test(sp.kicker) ? sp.kicker : '');
      front.push({ sp, label, title: sp.runfoot ? lastSeg(sp.runfoot) : entryTitle(sp), page: sp.pages[0] });
      return;
    }
    if (sp.part === 0) {                                          // back matter: one entry per pN-cNN group
      const g = chapterGroup(sp);
      if (back.length && back[back.length - 1].group === g) return;
      back.push({ sp, group: g, title: entryTitle(sp), page: sp.pages[0] });
      return;
    }
    const P = PARTS[sp.part] || { roman: String(sp.part), name: '' };
    if (!parts.has(sp.part)) parts.set(sp.part, { n: sp.part, roman: P.roman, title: P.name, dates: fmtRange(P.from, P.to), page: sp.pages[0], thumb: undefined, chapters: [], extras: [] });
    const part = parts.get(sp.part);
    if (sp.opener) {
      part.title = sp.title || sp.h1 || part.title;
      part.dates = sp.partDates || fmtRange(sp.from, sp.to) || part.dates;
      part.page = sp.pages[0];
      part.thumb = sp.firstImg;
      return;
    }
    if (sp.chapter !== undefined && !Number.isNaN(sp.chapter)) {
      let ch = part.chapters.find(c => c.n === sp.chapter);
      if (!ch) { ch = { n: sp.chapter, titles: [], page: sp.pages[0], spreads: [] }; part.chapters.push(ch); }
      ch.spreads.push(sp);
      if (sp.title) ch.titles.push(sp.title);
      const k = sp.kicker.match(/^Chapter\s+\d+\s*·\s*(.+)$/);
      if (k && !/^object in focus$/i.test(k[1])) ch.titles.push(k[1]);
      return;
    }
    // part pages that are not chapters: the part timeline ("… at a Glance") and anything else
    const t = entryTitle(sp);
    part.extras.push({ sp, title: t, timeline: /timeline|at a glance/i.test(sp.name + ' ' + t), page: sp.pages[0] });
  });
  for (const p of parts.values()) for (const c of p.chapters) {
    // the fullest title any of the chapter's spreads gives (e.g. "Troy: The War Behind the Song")
    c.title = c.titles.reduce((a, b) => (b.length > a.length ? b : a), '') || `Chapter ${c.n}`;
  }
  return { spreads, lastPage, front, back, parts: [...parts.values()].sort((a, b) => a.n - b.n) };
}

// ------------------------------------------------------------ the spread
// per-part crop for the opener thumbnails (object-position); defaults to the centre
const THUMB_POS = { 1: '50% 45%', 2: '50% 30%', 3: '50% 50%', 4: '50% 40%', 5: '50% 55%', 6: '50% 30%', 7: '50% 22%', 8: '60% 45%' };

function ribbonSample() {
  // a small copy of the foot-of-page ribbon (same segment widths as build.mjs), drawn for a Chapter 8 spread:
  // Part II taller, and the pointer at c. 725–675 BCE, the dates the Odyssey spreads carry
  const list = Object.entries(PARTS).filter(([k]) => k !== '0').map(([k, p]) => ({ n: +k, ...p }));
  const W = 34, tot = list.reduce((s, p) => s + p.w, 0);
  { let acc = 0; for (const p of list) { p.x0 = acc / tot * W; acc += p.w; p.x1 = acc / tot * W; } }
  const X = y => { for (const p of list) if (y <= p.to) return p.x0 + (Math.max(y, p.from) - p.from) / (p.to - p.from) * (p.x1 - p.x0); return W; };
  const cur = 2;
  let s = '';
  for (const p of list) {
    const isCur = p.n === cur;
    s += `<rect x="${(p.x0 + .12).toFixed(2)}" y="${isCur ? 4.6 : 5.1}" width="${(p.x1 - p.x0 - .24).toFixed(2)}" height="${isCur ? 2 : 1}" style="fill: var(--p${p.n})" opacity="${isCur ? 1 : .62}"/>`;
  }
  const a = X(-725), b = X(-675), m = (a + b) / 2;
  s += `<path d="M${(m - .8).toFixed(2)} 3.4 L${(m + .8).toFixed(2)} 3.4 L${m.toFixed(2)} 4.5 Z" style="fill: var(--ink)"/>`;
  s += `<text x="${Math.max(m, 9).toFixed(2)}" y="2.6" text-anchor="middle" class="p0c00s2-rbl">c. 725–675 BCE</text>`;
  return `<svg class="p0c00s2-rib" viewBox="0 0 ${W} 7" aria-hidden="true">${s}</svg>`;
}

function render(model) {
  const { front, back, parts } = model;
  const left = parts.filter(p => p.n <= 4), right = parts.filter(p => p.n > 4);
  const chapterCount = parts.reduce((n, p) => n + p.chapters.length, 0);
  const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  const partBlock = (p, col) => {
    const chapters = p.chapters.map(c =>
      `<li data-goto="${c.spreads[0].pages[0]}"><span class="p0c00s2-n">${c.n}</span><span class="p0c00s2-t">${esc(c.title)}</span><span class="p0c00s2-pg">${c.spreads[0].pages[0]}</span></li>`).join('\n          ');
    const extras = p.extras.map(e =>
      `<li class="p0c00s2-tl" data-goto="${e.page}"><span class="p0c00s2-n"></span><span class="p0c00s2-t">${e.timeline ? '<b>Timeline</b> ' : ''}${esc(e.timeline ? e.title.replace(/^.*?(at a Glance)$/i, (m, g) => cap(g)) : e.title)}</span><span class="p0c00s2-pg">${e.page}</span></li>`).join('\n          ');
    const thumb = p.thumb ? `<img data-img="${esc(p.thumb)}" alt="" style="--pos: ${THUMB_POS[p.n] || '50% 50%'}">` : '';
    return `
    <div class="p0c00s2-part" data-p="${p.n}" style="grid-column: ${col}; --pc: var(--p${p.n})">
      <div class="p0c00s2-head" data-goto="${p.page}">
        ${thumb ? `<div class="p0c00s2-thumb">${thumb}</div>` : ''}
        <div class="p0c00s2-band">
          <div class="p0c00s2-pl"><span>Part ${esc(p.roman)}</span><span class="p0c00s2-pg">${p.page}</span></div>
          <div class="p0c00s2-pt">${esc(p.title)}</div>
          <div class="p0c00s2-pd">${esc(p.dates)}</div>
        </div>
      </div>
      <ol class="p0c00s2-ch">
          ${chapters}${extras ? '\n          ' + extras : ''}
      </ol>
    </div>`;
  };
  const cols = ['c1 / c3e', 'c4 / c6e', 'c7 / c9e', 'c10 / c12e', 'c13 / c15e', 'c16 / c18e', 'c19 / c21e', 'c22 / c24e'];
  const leftBlocks = left.map((p, i) => partBlock(p, cols[i])).join('');
  const rightBlocks = right.map((p, i) => partBlock(p, cols[4 + i])).join('');

  let lastLabel = null;
  const frontList = front.map(f => {
    const lab = f.label && f.label !== lastLabel ? `<span class="p0c00s2-lab">${esc(f.label)}</span>` : '';
    lastLabel = f.label;
    return `<li data-goto="${f.page}"${f.label && !lab ? ' class="p0c00s2-cont"' : ''}>${lab}<span class="p0c00s2-t">${esc(f.title)}</span><span class="p0c00s2-pg">${f.page}</span></li>`;
  }).join('\n        ');
  const backList = back.map(b => `<li data-goto="${b.page}"><span class="p0c00s2-t">${esc(b.title)}</span><span class="p0c00s2-pg">${b.page}</span></li>`).join('\n        ');

  const nParts = parts.length;
  const intro = `${cap(words[nParts] || String(nParts))} parts and ${chapterCount} chapters, in the order things happened, from the Bronze Age to today. Each part has its own color.`;

  return `<section class="spread p0c00s2" data-part="0" data-title="Contents" data-runfoot="Contents" data-furniture="folio" data-from="-3000" data-to="2026">
<!-- GENERATED by tools/contents.mjs from the spreads present: do not edit by hand; rerun "node tools/contents.mjs". -->

  <style>
    /* scoped to the contents spread (p0-c00-s2); written by tools/contents.mjs */
    .p0c00s2 .p0c00s2-nw { white-space: nowrap; }
    .p0c00s2 .p0c00s2-pg { font: 700 8pt/1 var(--f-sans); color: var(--ink); font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }

    /* header and front matter */
    .p0c00s2 .p0c00s2-top { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8mm; align-items: start; }
    .p0c00s2 .p0c00s2-kick { display: flex; align-items: center; gap: 3mm; margin: 1mm 0 5mm; font: 700 7.5pt/1 var(--f-sans); letter-spacing: .2em; text-transform: uppercase; color: var(--terracotta); }
    .p0c00s2 .p0c00s2-kick::after { content: ""; width: 34mm; height: 2.6mm; background: var(--terracotta); -webkit-mask: var(--meander) repeat-x left center / auto 100%; mask: var(--meander) repeat-x left center / auto 100%; }
    .p0c00s2 .p0c00s2-top h1 { margin: 0; font: 600 74pt/.9 var(--f-display); letter-spacing: -.01em; color: var(--ink); }
    .p0c00s2 .p0c00s2-intro { margin: 5mm 0 0; font: italic 400 12pt/16pt var(--f-serif); color: var(--ink); text-wrap: pretty; }
    .p0c00s2 .p0c00s2-top { height: 100%; }
    .p0c00s2 .p0c00s2-fm { align-self: end; margin-bottom: 5mm; }
    .p0c00s2 .p0c00s2-fm h4, .p0c00s2 .p0c00s2-bm h4 { margin: 0 0 1.6mm; font: 700 7.4pt/1.2 var(--f-sans); letter-spacing: .18em; text-transform: uppercase; color: var(--terracotta); }
    .p0c00s2 .p0c00s2-list { list-style: none; margin: 0; padding: 0; border-top: .5mm solid var(--terracotta); }
    .p0c00s2 .p0c00s2-list li { display: grid; grid-template-columns: 1fr auto; column-gap: 3mm; align-items: baseline; padding: 1.7mm 0 1.6mm; border-bottom: .2mm solid var(--rule); }
    .p0c00s2 .p0c00s2-list .p0c00s2-t { font: 500 11pt/13pt var(--f-display); font-weight: 600; color: var(--ink); }
    .p0c00s2 .p0c00s2-list .p0c00s2-lab { grid-column: 1 / -1; font: 700 7pt/1.2 var(--f-sans); letter-spacing: .16em; text-transform: uppercase; color: var(--ink-soft); margin-bottom: .6mm; }

    /* part columns */
    .p0c00s2 .p0c00s2-part { grid-row: r5 / r12e; display: flex; flex-direction: column; min-height: 0; }
    .p0c00s2 .p0c00s2-thumb { height: 17mm; overflow: hidden; background: var(--paper-deep); }
    .p0c00s2 .p0c00s2-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: var(--pos, 50% 50%); }
    .p0c00s2 .p0c00s2-band { background: var(--pc); color: var(--paper); padding: 2.2mm 2.6mm 2.4mm; height: 25mm; box-sizing: border-box; display: flex; flex-direction: column; }
    .p0c00s2 .p0c00s2-band .p0c00s2-pd { margin-top: auto; }
    .p0c00s2 .p0c00s2-pl { display: flex; justify-content: space-between; align-items: baseline; font: 700 7.4pt/1 var(--f-sans); letter-spacing: .2em; text-transform: uppercase; }
    .p0c00s2 .p0c00s2-band .p0c00s2-pg { color: var(--paper); letter-spacing: 0; }
    .p0c00s2 .p0c00s2-pt { margin-top: 1.6mm; font: 600 15pt/15.5pt var(--f-display); text-wrap: balance; }
    .p0c00s2 .p0c00s2-pd { margin-top: 1.1mm; font: 600 7.2pt/1.2 var(--f-sans); letter-spacing: .12em; text-transform: uppercase; opacity: .9; }
    .p0c00s2 .p0c00s2-ch { list-style: none; margin: 0; padding: 0; }
    .p0c00s2 .p0c00s2-ch li { display: grid; grid-template-columns: 6.4mm 1fr auto; column-gap: 1.6mm; align-items: baseline; padding: 2.5mm 0 2.4mm; border-bottom: .2mm solid var(--rule); }
    .p0c00s2 .p0c00s2-ch .p0c00s2-n { font: 600 italic 12pt/1 var(--f-display); color: var(--pc); }
    .p0c00s2 .p0c00s2-ch .p0c00s2-t { font: 400 9.2pt/11.4pt var(--f-serif); color: var(--ink); text-wrap: pretty; }
    .p0c00s2 .p0c00s2-ch li.p0c00s2-tl { border-bottom: 0; border-top: .5mm solid var(--pc); margin-top: -.2mm; }
    .p0c00s2 .p0c00s2-ch li.p0c00s2-tl .p0c00s2-t { font: italic 400 8.4pt/11pt var(--f-serif); color: var(--ink-soft); }
    .p0c00s2 .p0c00s2-ch li.p0c00s2-tl b { font: 700 7pt/1 var(--f-sans); font-style: normal; letter-spacing: .14em; text-transform: uppercase; color: var(--pc); margin-right: .8mm; }

    /* back matter */
    .p0c00s2 .p0c00s2-bm .p0c00s2-list.p0c00s2-two { columns: 2; column-gap: 6mm; }
    .p0c00s2 .p0c00s2-bm .p0c00s2-list li { break-inside: avoid; }

    /* how to use this book */
    .p0c00s2 .p0c00s2-how { background: var(--paper-deep); padding: 4.2mm 5mm 4.4mm; display: flex; flex-direction: column; gap: 2.6mm; }
    .p0c00s2 .p0c00s2-how h2 { margin: 0; font: 600 20pt/1 var(--f-display); color: var(--ink); }
    .p0c00s2 .p0c00s2-keys { display: grid; grid-template-columns: 1fr 1fr; column-gap: 6mm; row-gap: 2.2mm; flex: 1; align-content: space-between; }
    .p0c00s2 .p0c00s2-key { display: grid; grid-template-columns: 34mm 1fr; column-gap: 3.4mm; align-items: start; }
    .p0c00s2 .p0c00s2-key p { margin: 0; font: 400 7.8pt/10.2pt var(--f-sans); color: var(--ink); text-wrap: pretty; }
    .p0c00s2 .p0c00s2-key p b { font-weight: 700; }
    .p0c00s2 .p0c00s2-smp { min-height: 7mm; display: flex; align-items: center; }
    .p0c00s2 .p0c00s2-rib { width: 34mm; height: 7mm; display: block; overflow: visible; }
    .p0c00s2 .p0c00s2-rbl { font: 700 2.6px var(--f-sans); fill: var(--ink); letter-spacing: .02em; }
    .p0c00s2 .p0c00s2-sw { display: flex; gap: .45mm; width: 34mm; }
    .p0c00s2 .p0c00s2-sw span { flex: 1 1 auto; height: 5.4mm; padding: 0 .5mm; display: grid; place-items: center; font: 700 7.2pt/1 var(--f-display); color: var(--paper); }
    .p0c00s2 .p0c00s2-x { font: 700 8pt/1 var(--f-sans); color: var(--p2); white-space: nowrap; }
    .p0c00s2 .p0c00s2-myth { border: .4mm solid var(--terracotta); background: var(--paper); padding: 1.2mm 1.8mm; width: 34mm; box-sizing: border-box; font: 400 7pt/9pt var(--f-sans); color: var(--ink-soft); }
    .p0c00s2 .p0c00s2-myth b { font-weight: 800; letter-spacing: .1em; color: var(--ink-soft); }
    .p0c00s2 .p0c00s2-myth b.p0c00s2-tr { color: var(--terracotta); }
    .p0c00s2 .p0c00s2-any { font: italic 600 12pt/1 var(--f-display); color: var(--terracotta); }
    .p0c00s2 .p0c00s2-hm { font: italic 400 9pt/1.2 var(--f-serif); color: var(--ink); }
    .p0c00s2 .p0c00s2-src { font: 400 7.4pt/9.4pt var(--f-sans); color: var(--ink-soft); }
    .p0c00s2 .p0c00s2-src i { font-family: var(--f-serif); }
    .p0c00s2 .p0c00s2-ref { font: 600 10pt/11pt var(--f-serif); color: var(--ink); }
    .p0c00s2 .p0c00s2-pr { font: 400 7.8pt/1 var(--f-sans); color: var(--ink-soft); margin-left: 1mm; }
    .p0c00s2 .p0c00s2-pr b { font-weight: 700; color: var(--ink); font-variant-caps: all-small-caps; letter-spacing: .04em; font-size: 1.12em; }
  </style>

  <!-- left page: title, intro, front matter -->
  <div class="p0c00s2-top" style="grid-column: c1 / c12e; grid-row: r1 / r4e">
    <div>
      <div class="p0c00s2-kick">Wine-Dark Sea</div>
      <h1>Contents</h1>
      <p class="p0c00s2-intro">${esc(intro)}</p>
    </div>
    <div class="p0c00s2-fm">
      <h4>Before Part I</h4>
      <ol class="p0c00s2-list">
        ${frontList}
        <li data-goto="${model.self.pages[1]}"><span class="p0c00s2-t">How to Use This Book</span><span class="p0c00s2-pg">${model.self.pages[1]}</span></li>
      </ol>
    </div>
  </div>

  <!-- the parts, four to a page -->${leftBlocks}

  <!-- right page: how to use this book -->
  <div class="p0c00s2-how" style="grid-column: c13 / c24e; grid-row: r1 / r4e">
    <h2>How to Use This Book</h2>
    <div class="p0c00s2-keys">
      <div class="p0c00s2-key"><div class="p0c00s2-smp">${ribbonSample()}</div>
        <p><b>The timeline ribbon</b> at the foot of the pages runs from 3000 BCE to today. A bracket or pointer marks the years the spread is about.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><span class="p0c00s2-hm">we are told · about</span></div>
        <p><b>Honesty markers.</b> Ancient numbers and stories are not always facts: “we are told”, “about” and “probably” show where the evidence is thin.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><div class="p0c00s2-sw">${parts.map(p => `<span style="background: var(--p${p.n})">${esc(p.roman)}</span>`).join('')}</div></div>
        <p><b>Part colors.</b> Each of the ${words[nParts] || nParts} parts has its own color, on the tab at the top of the page and in headings.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><span class="p0c00s2-src">Homer, <i>Odyssey</i> 8.521–22<br><span class="p0c00s2-nw">(tr. Butcher and Lang, 1879)</span></span></div>
        <p><b>Source credits.</b> Every quotation names its author, the place in the work, its translator and the year of the translation.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><span class="p0c00s2-x">→ Chapter 8</span></div>
        <p><b>Arrows</b> send you to the chapter where a person, place or idea is told in full. On a screen, tap one to jump there.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><span class="p0c00s2-ref"><i>xenia</i> <span class="p0c00s2-pr">kseh-<b>nee</b>-ah</span></span></div>
        <p><b>At the back:</b> Who’s Who, a Glossary that tells you how to say each word, the Greek alphabet and What to Read Next.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><div class="p0c00s2-myth"><b>MYTH</b> the popular story<br><b class="p0c00s2-tr">TRUTH</b> the evidence</div></div>
        <p><b>Mythbuster boxes</b> set a story everybody knows against what the evidence actually shows.</p></div>
      <div class="p0c00s2-key"><div class="p0c00s2-smp"><span class="p0c00s2-any">Start anywhere</span></div>
        <p><b>You can start anywhere.</b> Every spread stands on its own: open the book at any page and follow the arrows.</p></div>
    </div>
  </div>
${rightBlocks}

  <!-- back matter -->
  <div class="p0c00s2-bm" style="grid-column: c16 / c24e; grid-row: r10 / r12e; align-self: end">
    <h4>At the back of the book</h4>
    <ol class="p0c00s2-list${back.length > 4 ? ' p0c00s2-two' : ''}">
        ${backList}
    </ol>
  </div>

</section>
`;
}

// ------------------------------------------------------------ main
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const model = buildModel();
model.self = model.spreads.find(s => s.rel === SELF);
const rows = [];
const row = (sp, pages, entry) => rows.push([sp, pages, entry]);
for (const sp of model.spreads.filter(s => s.single || /^p0-c00-/.test(s.name))) row(sp.rel, sp.pages.join('-'), sp.rel === SELF ? 'Contents / How to Use This Book' : (sp.title || sp.h1));
for (const f of model.front) row(f.sp.rel, f.sp.pages.join('-'), `${f.label ? f.label + ': ' : ''}${f.title}`);
for (const p of model.parts) {
  const op = model.spreads.find(s => s.opener && s.part === p.n);
  row(op ? op.rel : '(no opener)', op ? op.pages.join('-') : '', `Part ${p.roman} · ${p.title} (${p.dates})`);
  for (const c of p.chapters) row(c.spreads[0].rel, c.spreads[0].pages.join('-'), `  Chapter ${c.n} · ${c.title}  [${c.spreads.length} spread${c.spreads.length > 1 ? 's' : ''}]`);
  for (const e of p.extras) row(e.sp.rel, e.sp.pages.join('-'), `  ${e.timeline ? 'Timeline · ' : ''}${e.title}`);
}
for (const b of model.back) row(b.sp.rel, b.sp.pages.join('-'), `Back · ${b.title}`);
const w = Math.max(...rows.map(r => r[0].length));
console.log(`${'file'.padEnd(w)}  ${'pages'.padEnd(7)}  entry`);
for (const [f, p, e] of rows) console.log(`${f.padEnd(w)}  ${String(p).padEnd(7)}  ${e}`);
console.log(`contents: ${model.spreads.length} files, ${model.lastPage} pages, ${model.parts.length} parts, ${model.parts.reduce((n, p) => n + p.chapters.length, 0)} chapters, ${model.back.length} back-matter entries`);
if (!DRY) {
  fs.writeFileSync(OUT, render(model));
  console.log(`contents: wrote ${path.relative(ROOT, OUT)}`);
}
}

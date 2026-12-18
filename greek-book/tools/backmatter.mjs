#!/usr/bin/env node
// Wine-Dark Sea — back-matter generator: picture credits and index.
//
//   node tools/backmatter.mjs                 rewrite spreads/p9-c07-sN-image-credits.html and
//                                             spreads/p9-c08-sN-index.html from the current spreads
//   node tools/backmatter.mjs --dump DIR      also write the text the index searched, one file per spread
//
// Everything is derived from the files present: the spreads (in build order), assets/images.json,
// the SVG maps and diagrams the spreads inline, tools/index-terms.json, and dist/credits.json when it
// covers the whole book. Rerun at any time; stale pages are deleted. Prints a summary.
//
// Pagination follows tools/build.mjs exactly: pages are counted from 1 in file-name order; a `single`
// section takes one page; a two-page spread always starts on an even page (if the count is odd, a
// blank page is assumed and skipped).
//
// The columns are packed here, not by CSS: every entry is measured once in Chromium at its printed
// width with the book's fonts, then entries are dealt into five columns per page (headings kept with
// the entry that follows them) and the last spread is balanced.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadPlaywright } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPREADS = path.join(ROOT, 'spreads');
const DIST = path.join(ROOT, 'dist');
const args = process.argv.slice(2);
const dumpDir = args.includes('--dump') ? path.resolve(args[args.indexOf('--dump') + 1]) : null;

const CREDITS_PREFIX = 'p9-c07-s', CREDITS_SLUG = 'image-credits';
const INDEX_PREFIX = 'p9-c08-s', INDEX_SLUG = 'index';
const isMine = r => /^p9-c0[78]-s\d+-/.test(path.basename(r));

// ---------------------------------------------------------------- geometry (mm), from AUTHORING.md §4
const ROW = 17.17, GAP = 4;
const LIVE_H = 12 * ROW + 11 * GAP;                 // r1 .. r12e = 250.04
const HEAD_H = 2 * (ROW + GAP);                     // r1 .. r3 (header rows plus a gap) = 42.34
const PAGE_W = 12 * 12.17 + 11 * 4;                 // c1 .. c12e = 190.04
const NCOL = 5, CGAP = 3.6;
const COL_W = (PAGE_W - (NCOL - 1) * CGAP) / NCOL;
const SAFE = 1.2;
const THROUGHOUT = 30;                             // index: a term on more spreads than this prints only its main pages + "and throughout"                                   // mm left free at the foot of every column

// ---------------------------------------------------------------- helpers
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')); return m ? (m[2] ?? m[3]) : undefined; };
const curly = s => String(s).replace(/(^|[\s(\[—–-])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[])'/g, '$1‘').replace(/'/g, '’');
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '', thinsp: ' ', ensp: ' ', emsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', middot: '·', times: '×', rarr: '→', larr: '←', eacute: 'é', egrave: 'è', ouml: 'ö', uuml: 'ü', auml: 'ä', iuml: 'ï' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m));
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const range = (a, b) => a === b ? String(a) : `${a}–${b}`;

// ---------------------------------------------------------------- spreads, in build order
function listSpreads() {
  const all = [];
  (function walk(dir, rel) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (e.name.endsWith('.html')) all.push(r);
    }
  })(SPREADS, '');
  all.sort((x, y) => x.localeCompare(y));
  return all.filter(r => !r.split('/').some(s => s.startsWith('_')));
}

function readSpread(rel) {
  const src = fs.readFileSync(path.join(SPREADS, rel), 'utf8');
  const open = src.match(/<section\b[^>]*class\s*=\s*"[^"]*\bspread\b[^"]*"[^>]*>/i);
  if (!open) return { rel, ok: false };
  const tag = open[0], cls = attr(tag, 'class') || '';
  let body = src.slice(src.indexOf(tag) + tag.length);
  const close = body.lastIndexOf('</section>');
  body = close < 0 ? '' : body.slice(0, close); // build.mjs still gives such a spread its pages
  return {
    rel, ok: true, name: path.basename(rel, '.html'), body, cls,
    single: /\bsingle\b/.test(cls),
    chapter: attr(tag, 'data-chapter'), title: decode(attr(tag, 'data-title') || ''),
  };
}

// exactly as tools/build.mjs assemble(): left pages even; a spread never starts on an odd page
function paginate(spreads) {
  let page = 1;
  for (const sp of spreads) {
    if (!sp.ok) continue;
    if (sp.single) { sp.pages = [page]; page += 1; }
    else { if (page % 2 === 1) page += 1; sp.pages = [page, page + 1]; page += 2; }
  }
  return page - 1;
}

// image ids as the browser sees them: <img data-img> outside comments (computeCredits reads the DOM)
function imagesOf(sp) {
  const body = sp.body.replace(/<!--[\s\S]*?-->/g, '');
  const ids = [];
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) { const id = attr(m[0], 'data-img'); if (id !== undefined && !ids.includes(id)) ids.push(id); }
  // SVGs inlined at build time: an <img data-img> could only appear in HTML, but check them too
  for (const f of svgRefs(sp)) for (const m of readSvg(f).matchAll(/<img\b[^>]*>/gi)) { const id = attr(m[0], 'data-img'); if (id !== undefined && !ids.includes(id)) ids.push(id); }
  return ids;
}
function svgRefs(sp) {
  const body = sp.body.replace(/<!--[\s\S]*?-->/g, '');
  return [...body.matchAll(/<(\w+)\b[^>]*\sdata-svg\s*=\s*"([^"]+)"[^>]*>/gi)].map(m => m[2]);
}
const svgCache = new Map();
function readSvg(rel) {
  if (!svgCache.has(rel)) { const p = path.join(ROOT, rel); svgCache.set(rel, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''); }
  return svgCache.get(rel);
}

// ---------------------------------------------------------------- visible text (for the index)
const INLINE = new Set(['b', 'i', 'em', 'strong', 'small', 'sup', 'sub', 'a', 'abbr', 'cite', 'q', 'u', 's', 'mark', 'wbr']);
function visibleText(html) {
  let s = html.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(style|script|title|desc|metadata|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?([a-zA-Z][\w:-]*)\b[^>]*>/g, (m, t) => INLINE.has(t.toLowerCase()) ? '' : ' ');
  return decode(s).normalize('NFC').replace(/[­​]/g, '').replace(/\s+/g, ' ').trim();
}
function spreadText(sp) {
  const html = visibleText(sp.body.replace(/<svg\b[\s\S]*?<\/svg>/gi, ' '));
  const svg = [...sp.body.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)].map(m => visibleText(m[0]));
  for (const f of svgRefs(sp)) svg.push(visibleText(readSvg(f)));
  return { html, svg: svg.join(' | ') };
}

// ---------------------------------------------------------------- picture credits
const MUSEUM_HOSTS = {
  'www.metmuseum.org': 'Metropolitan Museum of Art', 'metmuseum.org': 'Metropolitan Museum of Art',
  'clevelandart.org': 'Cleveland Museum of Art', 'www.clevelandart.org': 'Cleveland Museum of Art',
  'www.artic.edu': 'Art Institute of Chicago', 'collections.artsmia.org': 'Minneapolis Institute of Art',
  'id.rijksmuseum.nl': 'Rijksmuseum', 'www.rijksmuseum.nl': 'Rijksmuseum',
  'smb.museum-digital.de': 'Staatliche Museen zu Berlin',
};
const OTHER_HOSTS = {
  'commons.wikimedia.org': 'Wikimedia Commons', 'upload.wikimedia.org': 'Wikimedia Commons',
  'www.livius.org': 'Livius.org', 'openn.library.upenn.edu': 'OPenn, University of Pennsylvania Libraries',
  'www.gutenberg.org': 'Project Gutenberg', 'archive.org': 'Internet Archive',
};
function shortSource(m) {
  let u; try { u = new URL(m.source); } catch { return { label: String(m.source || '').slice(0, 40), museum: false }; }
  const h = u.host;
  if (MUSEUM_HOSTS[h]) {
    let acc = '';
    const c = (m.credit || '').match(/\(([^()]*\d[^()]*)\)\s*$/);
    if (c && c[1].length < 22) acc = c[1];
    else if (/clevelandart/.test(h)) acc = (u.pathname.match(/\/art\/([\w.]+)/) || [])[1] || '';
    return { label: MUSEUM_HOSTS[h] + (acc ? ` ${acc}` : ''), museum: true };
  }
  if (OTHER_HOSTS[h]) return { label: OTHER_HOSTS[h], museum: false };
  if (h === 'doi.org') return { label: `doi:${decodeURIComponent(u.pathname.slice(1))}`, museum: false };
  return { label: h.replace(/^www\./, ''), museum: false };
}
function cleanAuthor(a, museum) {
  let s = String(a || '').replace(/\s+/g, ' ').trim();
  s = s.replace(/https?:\/\/\S+/g, '').replace(/\(?www\.\S+\)?/g, '').replace(/\[\d+\]\s*/g, '');
  s = s.replace(/\bUser:/g, '').replace(/^\((uploaded by [^)]+)\)$/i, '$1').replace(/^\s*\(([^)]*)\)\s*$/, '$1');
  const w = s.split(' '); if (w.length % 2 === 0 && w.length) { const h = w.length / 2; if (w.slice(0, h).join(' ') === w.slice(h).join(' ')) s = w.slice(0, h).join(' '); }
  s = s.replace(/[.,;:\s]+$/, '').replace(/,\s*,/g, ',').replace(/\(\s*\)/g, '').trim();
  if (/^(unknown|anonymous)( (author|artist|photographer))?$/i.test(s)) s = 'Unknown';
  if (museum) {
    // museum records give the maker of the object (often a culture, "Greek, Attic"); keep named
    // painters and workshops, which are attributions of the object itself
    if (!/painter|attributed|workshop|group|class of|manner|potter|sculptor|after |photo/i.test(s)) return '';
  }
  if (s.length > 62) {
    let t = s.replace(/\s*\([^)]*\)/g, '').trim();
    if (t.length > 62 && t.split(',').length >= 3) t = t.split(',')[0].trim() + ' et al.';
    if (t.length > 62) t = t.slice(0, 60).replace(/\s+\S*$/, '') + '…';
    s = t;
  }
  return curly(s);
}
function shortTitle(t) {
  let s = String(t || '').replace(/\s+/g, ' ').trim();
  s = s.split(/;\s/)[0];
  // house style: "c." for circa, American spelling
  s = s.replace(/\b[Cc]a\. (?=\d)/g, 'c. ').replace(/\b(label|travel|model|marshal)led\b/g, '$1ed').replace(/\bcolour/g, 'color').replace(/\bcentre\b/g, 'center').replace(/\btheatre/g, 'theater').replace(/\bTheatre/g, 'Theater');
  s = s.replace(/\s*\((?:background removed|cropped|detail)\)/gi, '');
  if (s.length > 52) {
    const segs = s.split(/,\s(?![^()]*\))/);
    let out = segs[0];
    for (const g of segs.slice(1)) { if ((out + ', ' + g).length > 52) break; out += ', ' + g; }
    s = out;
  }
  if (s.length > 64) s = s.replace(/\s*\([^)]*\)/g, '');
  if (s.length > 64) s = s.slice(0, 62).replace(/\s+\S*$/, '') + '…';
  return curly(s.replace(/[.,;:\s]+$/, ''));
}
function shortLicense(l) {
  const s = String(l || '').trim();
  if (/public domain mark|^public domain$/i.test(s) || /\(.*public domain mark.*\)/i.test(s)) return 'Public domain';
  if (/^public domain \(cc0\)$/i.test(s) || /^cc0\b/i.test(s)) return 'CC0';
  const m = s.match(/^CC BY(-SA|-ND|-NC|-NC-SA|-NC-ND)? (\d\.\d)/i);
  if (m) return `CC BY${(m[1] || '').toUpperCase()} ${m[2]}`;
  return s || '?';
}
const CC_NAME = { '2.0': 'Generic', '2.5': 'Generic', '3.0': 'Unported', '4.0': 'International' };
function licenseKey(l) {
  if (l === 'CC0') return { k: 'CC0', name: 'Creative Commons CC0 1.0 Universal (public domain dedication)', url: 'creativecommons.org/publicdomain/zero/1.0' };
  if (l === 'Public domain') return { k: 'Public domain', name: 'out of copyright, or marked public domain by its holder', url: '' };
  const m = l.match(/^CC BY(-SA)? (\d\.\d)$/);
  if (m) return { k: l, name: `Creative Commons Attribution${m[1] ? '-ShareAlike' : ''} ${m[2]} ${CC_NAME[m[2]] || ''}`.trim(), url: `creativecommons.org/licenses/by${m[1] ? '-sa' : ''}/${m[2]}` };
  return { k: l, name: l, url: '' };
}

// ---------------------------------------------------------------- measuring and packing
let browser = null;
async function measure(css, scope, items) {
  if (!browser) { const { chromium } = await loadPlaywright(); browser = await chromium.launch(); }
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${pathToFileURL(path.join(ROOT, 'styles/book.css')).href}"><style>${css}</style></head>
<body><section class="spread ${scope.split(' ').join(' ')}" data-part="0" style="display:block;height:auto;width:auto"><div class="${scope.split(' ').pop()}-col" style="width:${COL_W}mm" id="m">${items.map(i => i.html).join('\n')}</div></section></body></html>`;
  const tmp = path.join(DIST, `.backmatter-measure-${process.pid}.html`);
  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const hs = await page.evaluate(() => {
    const MM = 96 / 25.4;
    return [...document.getElementById('m').children].map(el => {
      const cs = getComputedStyle(el);
      return (el.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom)) / MM;
    });
  });
  await page.close();
  fs.unlinkSync(tmp);
  items.forEach((it, i) => { it.h = hs[i]; });
}

// deal items into columns of the given heights; items with keep=true stay with the next item
function pack(items, heights, start = 0) {
  const cols = heights.map(() => []);
  let i = start, c = 0;
  while (i < items.length && c < cols.length) {
    let used = 0;
    while (i < items.length) {
      let j = i, h = items[i].h;
      while (items[j].keep && j + 1 < items.length) { j += 1; h += items[j].h; }
      if (used + h <= heights[c] - SAFE) {
        for (let k = i; k <= j; k++) cols[c].push(items[k]);
        used += h; i = j + 1;
      } else break;
    }
    if (!cols[c].length && i < items.length && heights[c] >= LIVE_H - HEAD_H) throw new Error(`an entry is taller than a column (${items[i].h.toFixed(1)} mm)`);
    c += 1;
  }
  return { cols, next: i };
}

// pages: [{ heights: [...5] }] per page; returns array of spreads, each [leftCols, rightCols]
function layout(items, firstLeftH) {
  const pageHeights = n => Array(NCOL).fill(n === 0 ? firstLeftH : LIVE_H);
  const pages = [];
  let i = 0, n = 0;
  while (i < items.length) {
    const r = pack(items, pageHeights(n), i);
    if (r.next === i) throw new Error('packing made no progress');
    pages.push(r); i = r.next; n += 1;
  }
  if (pages.length % 2) pages.push({ cols: Array.from({ length: NCOL }, () => []), next: items.length });
  // balance the last spread: the smallest common column cap that still takes everything left
  const s0 = pages.length - 2, startIdx = s0 === 0 ? 0 : pages[s0 - 1].next;
  const hs = [...pageHeights(s0), ...pageHeights(s0 + 1)];
  let lo = 10, hi = Math.max(...hs), best = null;
  for (let it = 0; it < 30; it++) {
    const mid = (lo + hi) / 2;
    const r = pack(items, hs.map(h => Math.min(h, mid + SAFE)), startIdx);
    if (r.next >= items.length) { best = r; hi = mid; } else lo = mid;
  }
  if (best) { pages[s0] = { cols: best.cols.slice(0, NCOL) }; pages[s0 + 1] = { cols: best.cols.slice(NCOL) }; }
  const spreads = [];
  for (let k = 0; k < pages.length; k += 2) spreads.push([pages[k].cols, pages[k + 1].cols]);
  return spreads;
}

function writeSpreads(prefix, slug, htmls) {
  const re = new RegExp(`^${prefix.replace(/-/g, '\\-')}\\d+-.*\\.html$`);
  const keep = new Set();
  htmls.forEach((h, k) => { const f = `${prefix}${k + 1}-${slug}.html`; keep.add(f); const p = path.join(SPREADS, f); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== h) fs.writeFileSync(p, h); });
  const removed = [];
  for (const f of fs.readdirSync(SPREADS)) if (re.test(f) && !keep.has(f)) { fs.unlinkSync(path.join(SPREADS, f)); removed.push(f); }
  return { written: [...keep], removed };
}

// ---------------------------------------------------------------- shared page CSS
function baseCSS(S) {
  return `
    .${S} .chapter-head h1 { font-size: 48pt; line-height: 44pt; }
    .${S} .standfirst { font-size: 12.4pt; line-height: 16.6pt; margin: 0; }
    .${S} .${S}-cols { display: grid; grid-template-columns: repeat(${NCOL}, minmax(0, 1fr)); column-gap: ${CGAP}mm; align-items: start; min-height: 0; }
    .${S} .${S}-col { display: flex; flex-direction: column; min-width: 0; }
    .${S} .${S}-col + .${S}-col { }
    .${S} .${S}-col > * { flex: 0 0 auto; }`;
}

// ================================================================= main
async function main() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/images.json'), 'utf8'));
  const files = listSpreads();
  const others = files.filter(r => !isMine(r));
  const spreads = files.map(readSpread);
  const bad = spreads.filter(s => !s.ok).map(s => s.rel);
  const book = spreads.filter(s => s.ok && !isMine(s.rel));
  const totalPages = paginate(spreads);

  // ---------------------------------------------------------- 1. credits
  const usedIds = new Map(); // id -> [{sp}]
  const missing = new Map();
  for (const sp of book) for (const id of imagesOf(sp)) {
    if (!manifest[id]) { (missing.get(id) || missing.set(id, []).get(id)).push(sp.name); continue; }
    (usedIds.get(id) || usedIds.set(id, []).get(id)).push(sp);
  }
  // refine to single pages from dist/credits.json, only if it describes this whole book
  let refine = null, refineNote = 'dist/credits.json absent';
  const cjPath = path.join(DIST, 'credits.json');
  if (fs.existsSync(cjPath)) {
    try {
      const cj = JSON.parse(fs.readFileSync(cjPath, 'utf8'));
      const byFile = new Map(book.map(s => [s.rel, s]));
      const seen = new Map(); let ok = true;
      for (const [pg, list] of Object.entries(cj)) for (const e of list) {
        const sp = byFile.get(e.spread);
        if (!sp || !sp.pages.includes(+pg)) { ok = false; break; }
        const k = `${e.spread}|${e.id}`; (seen.get(k) || seen.set(k, []).get(k)).push(+pg);
      }
      const need = book.filter(s => imagesOf(s).some(id => manifest[id]));
      const covered = new Set([...seen.keys()].map(k => k.split('|')[0]));
      if (ok && need.every(s => covered.has(s.rel)) && covered.size >= need.length) { refine = seen; refineNote = 'dist/credits.json matches this book: single pages used'; }
      else refineNote = 'dist/credits.json is from a partial or older build: credited by spread';
    } catch { refineNote = 'dist/credits.json unreadable: credited by spread'; }
  }
  const credits = []; // {pages:[..], id, m}
  for (const sp of book) for (const id of imagesOf(sp)) {
    if (!manifest[id]) continue;
    let pages = sp.pages;
    if (refine && refine.has(`${sp.rel}|${id}`)) pages = [...new Set(refine.get(`${sp.rel}|${id}`))].sort((a, b) => a - b);
    credits.push({ pages, id, m: manifest[id], sp });
  }
  credits.sort((a, b) => a.pages[0] - b.pages[0] || a.pages.length - b.pages.length);
  const unused = Object.keys(manifest).filter(id => !usedIds.has(id));
  const fieldGaps = [...usedIds.keys()].filter(id => ['author', 'license', 'source'].some(f => !String(manifest[id][f] || '').trim()));

  // credit each picture once, under its first page; later appearances become "Also pp. …"
  const once = [], byId = new Map();
  for (const c of credits) {
    const f = byId.get(c.id);
    if (!f) { byId.set(c.id, c); c.also = new Set(); once.push(c); continue; }
    for (const pg of c.pages) if (!f.pages.includes(pg)) f.also.add(pg);
  }
  const pageList = set => {
    const ps = [...set].sort((a, b) => a - b), out = [];
    for (const p of ps) { const l = out[out.length - 1]; if (l && p === l[1] + 1) l[1] = p; else out.push([p, p]); }
    return out.map(([a, b]) => range(a, b));
  };
  const groups = [];
  for (const c of once) {
    const label = c.pages.length === 1 ? `p. ${c.pages[0]}` : `pp. ${range(c.pages[0], c.pages[c.pages.length - 1])}`;
    let g = groups[groups.length - 1];
    if (!g || g.label !== label) groups.push(g = { label, list: [] });
    g.list.push(c);
  }
  const licSeen = new Map();
  const centry = (c, S) => {
    const al = pageList(c.also);
    const also = al.length ? ` <span class="${S}-a">Also ${al.length === 1 && !al[0].includes('–') ? 'p.' : 'pp.'} ${al.map(x => `<span class="${S}-n">${x}</span>`).join(', ')}.</span>` : '';
    const src = shortSource(c.m);
    const lic = shortLicense(c.m.license);
    licSeen.set(lic, (licSeen.get(lic) || 0) + 1);
    let who = cleanAuthor(c.m.author, src.museum);
    const title = shortTitle(c.m.title || c.id);
    if (who && fold(title).includes(fold(who))) who = '';
    const parts = [`<b>${esc(title)}</b>`];
    if (who) parts.push(esc(who));
    parts.push(esc(curly(src.label)).replace(/\S{24,}/g, w => w.replace(/([\/.])(?=\w)/g, '$1<wbr>')));
    return `<p class="${S}-e">${parts.map(x => /[.…]$|[.…]<\/b>$/.test(x) ? x + ' ' : x + '. ').join('')}<span class="${S}-l">${esc(lic)}</span>${also}</p>`;
  };

  // the maps, diagrams and type
  const usedSvgs = [...new Set(book.flatMap(svgRefs))].filter(f => readSvg(f));
  const mapSvgs = usedSvgs.filter(f => f.startsWith('assets/maps/'));
  const mapTool = fs.existsSync(path.join(ROOT, 'tools/map.mjs')) ? fs.readFileSync(path.join(ROOT, 'tools/map.mjs'), 'utf8') : '';
  const fromMapTool = mapSvgs.filter(f => /natural earth/i.test(readSvg(f)) || fs.existsSync(path.join(ROOT, 'maps', path.basename(f, '.svg') + '.json')));
  const usesNE = /natural earth/i.test(mapTool) && fromMapTool.length > 0;
  const svgRaster = usedSvgs.some(f => /<image\b[^>]*href="data:image/.test(readSvg(f))) || book.some(s => /<image\b[^>]*href="data:image/.test(s.body));
  const usesTerrain = svgRaster && (/elevation-tiles-prod/.test(mapTool) || fs.readdirSync(path.join(ROOT, 'maps/scripts')).some(d => { const dd = path.join(ROOT, 'maps/scripts', d); return fs.statSync(dd).isDirectory() && fs.readdirSync(dd).some(f => /\.(py|mjs|js|sh)$/.test(f) && /elevation-tiles-prod/.test(fs.readFileSync(path.join(dd, f), 'utf8'))); }));
  const css = fs.readFileSync(path.join(ROOT, 'styles/book.css'), 'utf8');
  const allSrc = book.map(s => s.body).join('\n') + css;
  const FONTS = [
    ['Cormorant Garamond', 'cormorant-garamond', 'Christian Thalmann, Catharsis Fonts'],
    ['Source Serif 4', 'source-serif-4', 'Frank Grießhammer, Adobe'],
    ['Source Sans 3', 'source-sans-3', 'Paul D. Hunt, Adobe'],
    ['Gentium Book Plus', 'gentium-book-plus', 'SIL International'],
    ['Noto Sans Linear B', 'noto-sans-linear-b', 'The Noto Project Authors'],
    ['Noto Sans Phoenician', 'noto-sans-phoenician', 'The Noto Project Authors'],
  ].filter(([n, pkg]) => allSrc.includes(n) && fs.existsSync(path.join(ROOT, 'node_modules/@fontsource', pkg, 'LICENSE')))
   .map(([n, pkg, by]) => ({ n, by, ofl: /Open Font License/i.test(fs.readFileSync(path.join(ROOT, 'node_modules/@fontsource', pkg, 'LICENSE'), 'utf8')) }));

  const cItems = S => {
    const items = [];
    // about block
    const lics = [...new Set(credits.map(c => shortLicense(c.m.license)))].sort((a, b) => (a === 'CC0' ? -2 : a === 'Public domain' ? -1 : 0) - (b === 'CC0' ? -2 : b === 'Public domain' ? -1 : 0) || a.localeCompare(b));
    items.push({ html: `<div class="${S}-box"><h3>How to read a credit</h3><p><b>What the picture shows.</b> Photographer or artist. Where it comes from, with the museum’s number. <span class="${S}-l">License</span></p><p>Credits run in page order. Each picture is credited once, where it first appears; “Also pp.” lists the other pages it is on. Full source links: see the book’s credits file.</p></div>` });
    const keyLines = [];
    if (lics.includes('CC0')) keyLines.push(`<p><span class="${S}-l">CC0</span> Creative Commons CC0 1.0 Universal Public Domain Dedication, creativecommons.org/<wbr>publicdomain/<wbr>zero/<wbr>1.0</p>`);
    if (lics.includes('Public domain')) keyLines.push(`<p><span class="${S}-l">Public domain</span> Out of copyright, or marked public domain by its holder.</p>`);
    for (const [sa, nm, seg] of [['', 'Attribution', 'by'], ['-SA', 'Attribution-ShareAlike', 'by-sa']]) {
      const vs = lics.map(l => l.match(new RegExp(`^CC BY${sa} (\\d\\.\\d)$`))).filter(Boolean).map(m => m[1]).sort();
      if (vs.length) keyLines.push(`<p><span class="${S}-l">CC BY${sa} ${vs.join(', ')}</span> Creative Commons ${nm} ${vs.map(v => `${v} ${CC_NAME[v] || ''}`.trim()).join(', ')}. Text at creativecommons.org/<wbr>licenses/<wbr>${seg}/<wbr>${vs[vs.length - 1]} and the other version numbers.</p>`);
    }
    const otherL = lics.filter(l => !/^(CC0|Public domain|CC BY(-SA)? \d\.\d)$/.test(l));
    for (const l of otherL) keyLines.push(`<p><span class="${S}-l">${esc(l)}</span> ${esc(licenseKey(l).name)}</p>`);
    items.push({ html: `<div class="${S}-box ${S}-key"><h3>Licenses</h3>${keyLines.join('')}<p>Pictures under a CC BY or CC BY-SA license may be reused under the same license, with the credit given here.</p></div>` });
    const mapBits = [];
    mapBits.push('Maps, plans, diagrams and timelines were drawn for this book.');
    if (usesNE) mapBits.push('Coastlines, islands, rivers and lakes: Natural Earth (public domain), naturalearthdata.com.');
    if (usesTerrain) mapBits.push('Shaded relief: Terrain Tiles (AWS Open Data / Mapzen), incorporating SRTM and GMTED2010 elevation data courtesy of the U.S. Geological Survey, ETOPO1 courtesy of NOAA, and EU-DEM produced using Copernicus data and information funded by the European Union.');
    items.push({ html: `<div class="${S}-box"><h3>Maps and diagrams</h3><p>${mapBits.join(' ')}</p></div>` });
    if (FONTS.length) items.push({ html: `<div class="${S}-box"><h3>Typefaces</h3><p>${FONTS.map(f => `${esc(f.n)} (${esc(f.by)})`).join(', ').replace(/, ([^,]*)$/, ' and $1')}${FONTS.every(f => f.ofl) ? ', all under the SIL Open Font License 1.1' : ''}.</p></div>` });
    for (const g of groups) {
      g.list.forEach((c, k) => {
        if (k === 0) items.push({ html: `<h4 class="${S}-pg">${esc(g.label)}</h4>`, keep: true });
        items.push({ html: centry(c, S) });
      });
    }
    return items;
  };
  const creditCSS = S => baseCSS(S) + `
    .${S} .${S}-pg { margin: 1.5mm 0 .5mm; padding-top: .8mm; border-top: .3mm solid var(--accent); font: 700 7pt/8.4pt var(--f-sans); letter-spacing: .06em; color: var(--accent); font-variant-numeric: lining-nums; }
    .${S} .${S}-col > .${S}-pg:first-child { margin-top: 0; }
    .${S} .${S}-e { margin: 0 0 .9mm; font: 400 7pt/8.1pt var(--f-sans); color: var(--ink); hyphens: none; overflow-wrap: anywhere; }
    .${S} .${S}-e b { font-weight: 600; color: var(--ink); }
    .${S} .${S}-l { font-weight: 700; color: var(--ink-soft); white-space: nowrap; }
    .${S} .${S}-n { white-space: nowrap; }
    .${S} .${S}-a { color: var(--ink-soft); }
    .${S} .${S}-box { margin: 0 0 2.6mm; padding: 2mm 2.4mm 2.2mm; background: var(--paper-deep); border-top: .8mm solid var(--accent); font: 400 7pt/8.6pt var(--f-sans); color: var(--ink); }
    .${S} .${S}-box h3 { margin: 0 0 1mm; font: 600 10.5pt/11.5pt var(--f-display); color: var(--ink); }
    .${S} .${S}-box p { margin: 0 0 1mm; overflow-wrap: anywhere; }
    .${S} .${S}-box p:last-child { margin: 0; }
    .${S} .${S}-box b { font-weight: 600; }`;

  async function render({ prefix, slug, title, standfirst, cssFn, itemsFn, extraHead = '' }) {
    // measure with the first file's scope (the CSS is identical for every file of the set)
    const scope1 = prefix.replace(/-/g, '').replace(/s$/, '') ; // p9c07 / p9c08
    const S = scope1 + 's1';
    const items = itemsFn(S);
    await measure(cssFn(S), `${scope1} ${S}`, items);
    const sp = layout(items, LIVE_H - HEAD_H);
    const htmls = sp.map(([L, R], k) => {
      const Sk = `${scope1}s${k + 1}`;
      const fix = h => h.replaceAll(`${S}-`, `${Sk}-`);
      const col = c => `    <div class="${Sk}-col">\n${c.map(it => '      ' + fix(it.html)).join('\n')}\n    </div>`;
      const head = k === 0 ? `
  <header class="chapter-head" style="grid-column: c1 / c7e; grid-row: r1 / r2e">
    <div class="kicker">Reference</div>
    <h1>${esc(title)}</h1>
  </header>
  <p class="standfirst" style="grid-column: c8 / c12e; grid-row: r1 / r2e; align-self: end">${standfirst}</p>
` : '';
      return `<section class="spread ${scope1} ${Sk}" data-part="0" data-furniture="folio" data-title="${esc(title)}" data-runfoot="Reference · ${esc(title)}">
  <!-- generated by tools/backmatter.mjs from the current spreads; do not edit by hand -->

  <style>
    /* scoped to this spread: back matter (${prefix}${k + 1}): ${title.toLowerCase()} */${cssFn(Sk)}
  </style>
${head}
  <!-- ===================== LEFT PAGE ===================== -->
  <div class="${Sk}-cols" style="grid-column: c1 / c12e; grid-row: ${k === 0 ? 'r3' : 'r1'} / r12e">
${L.map(col).join('\n')}
  </div>

  <!-- ===================== RIGHT PAGE ===================== -->
  <div class="${Sk}-cols" style="grid-column: c13 / c24e; grid-row: r1 / r12e">
${R.map(col).join('\n')}
  </div>
${extraHead}
</section>
`;
    });
    return writeSpreads(prefix, slug, htmls);
  }

  const cOut = await render({
    prefix: CREDITS_PREFIX, slug: CREDITS_SLUG, title: 'Picture Credits',
    standfirst: `Every picture in this book, <b>page by page</b>: who made or photographed it, where it comes from, and the license that lets it be printed here.`,
    cssFn: creditCSS, itemsFn: cItems,
  });

  // machine-readable full credits
  const lines = ['# Wine-Dark Sea: picture credits with full source links', `# pages\tid\ttitle\tauthor\tlicense\tlicense_url\tsource\tcredit_line`];
  for (const c of credits) lines.push([c.pages.join('-'), c.id, c.m.title, c.m.author, c.m.license, c.m.licenseUrl, c.m.source, c.m.credit || ''].map(v => String(v ?? '').replace(/[\t\n]/g, ' ')).join('\t'));
  fs.writeFileSync(path.join(DIST, 'credits-full.txt'), lines.join('\n') + '\n');

  // ---------------------------------------------------------- 2. index
  const termsPath = path.join(ROOT, 'tools/index-terms.json');
  const TJ = JSON.parse(fs.readFileSync(termsPath, 'utf8'));
  const terms = TJ.terms;
  // not searched: cover, title page and contents (p0-c00-*), the list of sources and notes (citation
  // apparatus), and the credits and index themselves (not in book)
  const sources = book.filter(s => !/^p0-c00-/.test(s.name) && !/contents|sources[- ]and[- ]notes/i.test(s.name + ' ' + s.title));
  const texts = new Map(sources.map(s => [s, spreadText(s)]));
  if (dumpDir) { fs.mkdirSync(dumpDir, { recursive: true }); for (const [s, t] of texts) fs.writeFileSync(path.join(dumpDir, s.name + '.txt'), `${s.pages.join('-')} ${s.title}\n${t.html}\n---SVG---\n${t.svg}\n`); }
  // Who's Who and Glossary pointers: entry name -> chapter
  const pointers = new Map();
  for (const s of book.filter(s => /^p9-c0[1-3]-/.test(s.name))) {
    for (const m of s.body.matchAll(/<span class="[\w-]+-[nt]">([\s\S]*?)<\/span>([\s\S]*?)<\/(?:div|p)>/g)) {
      const ch = (m[2].match(/data-chapter="(\d+)"/) || [])[1];
      if (ch) { const k = fold(visibleText(m[1])); if (!pointers.has(k)) pointers.set(k, +ch); }
    }
  }
  const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])';
  const compile = t => {
    const pats = t.p || [t.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')];
    return pats.map(p => {
      const lower = /^[a-z]/.test(p) && !t.cs;
      const src = lower ? `[${p[0]}${p[0].toUpperCase()}]${p.slice(1)}` : p;
      const re = new RegExp(B + '(?:' + src + ')' + E, 'u');
      return { re, reCaps: t.cs ? re : new RegExp(B + '(?:' + src + ')' + E, 'iu') };
    });
  };
  const allowed = (t, s) => (!t.in || t.in.some(x => s.name.startsWith(x))) && (!t.notIn || !t.notIn.some(x => s.name.startsWith(x)));
  const results = [];
  const zero = [];
  const hitLog = [];
  const noMain = [];
  for (const t of terms) {
    if (t.see) { results.push({ t, see: t.see }); continue; }
    const res = compile(t);
    const hits = sources.filter(s => { if (!allowed(t, s)) return false; const x = texts.get(s); return res.some(r => r.re.test(x.html) || r.reCaps.test(x.svg)); });
    hitLog.push(`${t.t}${t.q ? ` (${t.q})` : ''}\t${hits.length}\t${hits.map(s => s.name.replace(/^(p\d-c\d+(?:-s\d+)?).*/, '$1')).join(' ')}`);
    if (!hits.length) { zero.push(t.t + (t.q ? ` (${t.q})` : '')); continue; }
    const pch = new Set([...(t.main || []), pointers.get(fold(t.ww || t.t))].filter(Boolean).map(Number));
    const bold = new Set(hits.filter(s => (t.ms || []).some(x => s.name.startsWith(x)) || s.chapter && (pch.has(+s.chapter) || res.some(r => r.re.test(s.title)) || res.some(r => r.re.test(visibleText((s.body.match(/<h1\b[\s\S]*?<\/h1>/i) || [''])[0]))))));
    // merge consecutive spreads of the same weight into ranges
    const runs = [];
    for (const s of hits) {
      const last = runs[runs.length - 1], b = bold.has(s);
      if (last && last.b === b && s.pages[0] <= last.to + 2 && s.pages[0] > last.to) last.to = s.pages[s.pages.length - 1];
      else runs.push({ from: s.pages[0], to: s.pages[s.pages.length - 1], b });
    }
    const many = hits.length > THROUGHOUT;
    if (many && !runs.some(u => u.b)) noMain.push(t.t);
    results.push({ t, runs: many ? runs.filter(u => u.b) : runs, n: hits.length, many });
  }
  const sortKey = t => fold(t.t.replace(/^(the|a) /i, '')).replace(/[^a-z0-9 ]/g, '') + ' ' + fold(t.q || '');
  results.sort((a, b) => sortKey(a.t).localeCompare(sortKey(b.t)));
  const label = t => (t.it ? `<i>${esc(t.t)}</i>` : esc(t.t)) + (t.q ? `<span class="Q">${/^(of|at|in) /.test(t.q) ? ' ' : ', '}${esc(t.q)}</span>` : '');
  const iItems = S => {
    const items = [];
    let letter = '';
    for (const r of results) {
      const L = sortKey(r.t)[0].toUpperCase();
      if (L !== letter) { letter = L; items.push({ html: `<h2 class="${S}-h">${L}</h2>`, keep: true, head: true }); }
      const body = r.see ? ` <i>see</i> ${esc(r.see)}` : ' ' + r.runs.map(u => { const x = range(u.from, u.to); return `<span class="${S}-r" data-goto="${u.from}">${u.b ? `<b>${x}</b>` : x}</span>`; }).join(', ')
      const thr = r.many ? `${r.runs.length ? ', ' : ''}<span class="${S}-r">and throughout</span>` : '';
      const prev = items[items.length - 1], afterHead = prev && prev.head;
      items.push({ html: `<p class="${S}-e">${label(r.t).replace('class="Q"', `class="${S}-q"`)}<span class="${S}-p">${body}${r.see ? '' : thr}</span></p>`, keep: afterHead });
    }
    return items;
  };
  const indexCSS = S => baseCSS(S) + `
    .${S} .${S}-h { display: flex; align-items: baseline; gap: 1.6mm; margin: 2.2mm 0 1mm; font: 600 17pt/1 var(--f-display); color: var(--accent); }
    .${S} .${S}-h::after { content: ""; flex: 1; border-top: .4mm solid var(--accent); transform: translateY(-1.2mm); }
    .${S} .${S}-col > .${S}-h:first-child { margin-top: 0; }
    .${S} .${S}-e { margin: 0 0 .55mm; padding-left: 2.6mm; text-indent: -2.6mm; font: 400 7.2pt/8.6pt var(--f-sans); color: var(--ink); hyphens: none; }
    .${S} .${S}-e > i { font-family: var(--f-serif); }
    .${S} .${S}-q { color: var(--ink-soft); }
    .${S} .${S}-p { font-variant-numeric: lining-nums tabular-nums; color: var(--ink-soft); }
    .${S} .${S}-p b { font-weight: 700; color: var(--ink); }
    .${S} .${S}-r { white-space: nowrap; }
    .${S} .${S}-p i { font-family: var(--f-serif); color: var(--ink); }`;
  const iOut = await render({
    prefix: INDEX_PREFIX, slug: INDEX_SLUG, title: 'Index',
    standfirst: `People, places, gods, things and ideas. <b>Bold numbers</b> mark the main story. Pages come in pairs, as the book is built in spreads; “and throughout” follows names found almost everywhere.`,
    cssFn: indexCSS, itemsFn: iItems,
  });
  if (browser) await browser.close();
  if (dumpDir) fs.writeFileSync(path.join(dumpDir, '_hits.tsv'), hitLog.join('\n') + '\n');

  // ---------------------------------------------------------- summary
  const licCount = [...licSeen].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ');
  console.log(`backmatter: ${book.length} spreads, ${totalPages} pages counted (build.mjs rule: left pages even)${bad.length ? `; unreadable: ${bad.join(', ')}` : ''}`);
  console.log(`credits: ${once.length} credit lines (${credits.length - once.length} repeat uses folded into "Also pp.") for ${usedIds.size} images on ${new Set(credits.map(c => c.sp.rel)).size} spreads; ${refineNote}`);
  console.log(`credits: licences printed: ${licCount}`);
  console.log(`credits: ${unused.length} registered but unused${unused.length ? ': ' + unused.join(', ') : ''}`);
  console.log(`credits: ${missing.size} used but not in the registry${missing.size ? ': ' + [...missing].map(([id, f]) => `${id} (${f.join(', ')})`).join(', ') : ''}`);
  console.log(`credits: ${fieldGaps.length} used images missing author/licence/source${fieldGaps.length ? ': ' + fieldGaps.join(', ') : ''}`);
  console.log(`credits: wrote ${cOut.written.join(', ')}${cOut.removed.length ? `; removed ${cOut.removed.join(', ')}` : ''}; full links -> dist/credits-full.txt`);
  console.log(`index: ${terms.length} terms (${results.filter(r => r.see).length} cross-references), searched ${sources.length} spreads; ${zero.length} with no hits${zero.length ? ': ' + zero.join('; ') : ''}`);
  const heavy = results.filter(r => r.many).map(r => `${r.t.t} (${r.n})`);
  if (heavy.length) console.log(`index: on more than ${THROUGHOUT} spreads, printed as main pages + "and throughout": ${heavy.join(', ')}`);
  if (noMain.length) console.log(`index: WARNING no main treatment found for: ${noMain.join(', ')} (add "main" in tools/index-terms.json)`);
  console.log(`index: wrote ${iOut.written.join(', ')}${iOut.removed.length ? `; removed ${iOut.removed.join(', ')}` : ''}`);
}

main().catch(e => { console.error('backmatter failed:', e.stack || e.message); if (browser) browser.close(); process.exit(1); });

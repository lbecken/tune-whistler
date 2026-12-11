#!/usr/bin/env node
// Wine-Dark Sea — book builder.
//
//   node tools/build.mjs                       all spreads -> dist/book.html + both PDFs
//   node tools/build.mjs --only _demo --png    subset (substring or glob on the path under spreads/), PNG previews
//   node tools/build.mjs --only "1*" --out part-1   per-part PDFs: dist/part-1-spreads.pdf, dist/part-1-pages.pdf
//   node tools/build.mjs --no-pdf              HTML (+ credits, + PNG if asked) only
//   --allow-missing                            unknown image ids become placeholders instead of failing the build
//
// Outputs: dist/book.html, dist/credits.json, dist/<out>-spreads.pdf, dist/<out>-pages.pdf, dist/preview/<name>.png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { PDFDocument, PDFPage } from 'pdf-lib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const MM = 72 / 25.4; // PDF points per mm

// ---------------------------------------------------------------- the book's parts
export const PARTS = {
  0: { roman: '',     name: 'Wine-Dark Sea' },
  1: { roman: 'I',    name: 'The Age of Heroes',      from: -3000, to: -1100, w: 15, color: '#A9772A' },
  2: { roman: 'II',   name: 'Songs and Gods',         from: -1100, to: -800,  w: 12, color: '#5E2B63' },
  3: { roman: 'III',  name: 'The Rise of the Polis',  from: -800,  to: -499,  w: 12, color: '#B9502B' },
  4: { roman: 'IV',   name: 'The Persian Wars',       from: -499,  to: -479,  w: 9,  color: '#A3232E' },
  5: { roman: 'V',    name: 'The Golden Age',         from: -479,  to: -431,  w: 10, color: '#1D5C85' },
  6: { roman: 'VI',   name: 'Greeks Against Greeks',  from: -431,  to: -336,  w: 10, color: '#6E3B3B' },
  7: { roman: 'VII',  name: "Alexander's World",      from: -336,  to: -31,   w: 13, color: '#0F6B6B' },
  8: { roman: 'VIII', name: 'The Long Echo',          from: -31,   to: 2000,  w: 19, color: '#66752F' },
};

// ---------------------------------------------------------------- args
function parseArgs(argv) {
  const a = { only: [], png: false, pdf: true, out: 'wine-dark-sea', allowMissing: false, quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--only') a.only.push(...argv[++i].split(','));
    else if (k.startsWith('--only=')) a.only.push(...k.slice(7).split(','));
    else if (k === '--png') a.png = true;
    else if (k === '--no-pdf') a.pdf = false;
    else if (k === '--out') a.out = argv[++i];
    else if (k.startsWith('--out=')) a.out = k.slice(6);
    else if (k === '--allow-missing') a.allowMissing = true;
    else if (k === '-q' || k === '--quiet') a.quiet = true;
    else if (k === '-h' || k === '--help') { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).join('\n').replace(/^\/\/ ?/gm, '')); process.exit(0); }
    else { console.error(`build: unknown argument ${k}`); process.exit(2); }
  }
  return a;
}

// ---------------------------------------------------------------- playwright (global install)
export async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  const roots = [];
  try { roots.push(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()); } catch {}
  for (const p of (process.env.NODE_PATH || '').split(path.delimiter)) if (p) roots.push(p);
  for (const r of roots) { try { return createRequire(path.join(r, 'noop.js'))('playwright'); } catch {} }
  throw new Error('playwright not found (looked in local node_modules and the global npm root)');
}

// ---------------------------------------------------------------- spread discovery
function globToRe(g) {
  return new RegExp('^' + g.split('').map(c => c === '*' ? '.*' : c === '?' ? '.' : /[.+^${}()|[\]\\]/.test(c) ? '\\' + c : c).join('') + '$');
}
function listSpreads(only) {
  const base = path.join(ROOT, 'spreads');
  const all = [];
  (function walk(dir, rel) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (e.name.endsWith('.html')) all.push(r);
    }
  })(base, '');
  all.sort((x, y) => x.localeCompare(y));
  const hidden = r => r.split('/').some(s => s.startsWith('_'));
  if (!only.length) return all.filter(r => !hidden(r));
  return all.filter(r => only.some(o => /[*?]/.test(o)
    ? globToRe(o).test(r) || globToRe(o).test(path.basename(r)) || globToRe(o + '/*').test(r) || globToRe(o).test(r.split('/')[0])
    : r.includes(o)));
}

// ---------------------------------------------------------------- helpers
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')); return m ? (m[2] ?? m[3]) : undefined; };

export function fmtYear(y) { return y < 0 ? `${-y} BCE` : `${y} CE`; }
export function fmtRange(from, to) {
  if (from === undefined || Number.isNaN(from)) return '';
  if (to === undefined || Number.isNaN(to) || to === from) return fmtYear(from);
  if (from < 0 && to < 0) return `${-from}–${-to} BCE`;
  if (from > 0 && to > 0) return `${from}–${to} CE`;
  return `${-from} BCE – ${to} CE`;
}

// ---------------------------------------------------------------- timeline ribbon
const RIBBON_LEN = 384; // mm of ribbon (two halves of 192 mm, one per page)
const partList = Object.entries(PARTS).filter(([k]) => k !== '0').map(([k, p]) => ({ n: +k, ...p }));
const totalW = partList.reduce((s, p) => s + p.w, 0);
{ let acc = 0; for (const p of partList) { p.x0 = acc / totalW * RIBBON_LEN; acc += p.w; p.x1 = acc / totalW * RIBBON_LEN; } }
function yearToX(y) {
  const first = partList[0], last = partList[partList.length - 1];
  if (y <= first.from) return 0;
  if (y >= last.to) return RIBBON_LEN;
  for (const p of partList) if (y <= p.to) return p.x0 + (y - p.from) / (p.to - p.from) * (p.x1 - p.x0);
  return RIBBON_LEN;
}
function ribbonSVG(part, from, to, label, dark) {
  const ink = dark ? '#EDE3CF' : '#1E1A17';
  const soft = dark ? '#B7AB98' : '#5A5048';
  let s = '';
  for (const p of partList) {
    const cur = p.n === part;
    const y = cur ? 6.0 : 6.55, h = cur ? 2.1 : 1.0;
    s += `<rect x="${(p.x0 + (p.n === 1 ? 0 : .25)).toFixed(2)}" y="${y}" width="${(p.x1 - p.x0 - (p.n === 1 ? .25 : .5)).toFixed(2)}" height="${h}" fill="${p.color}" opacity="${cur ? 1 : 0.42}"/>`;
  }
  s += `<text class="rb-end" x="0" y="9.3" fill="${soft}">3000 BCE</text>`;
  s += `<text class="rb-end" x="${RIBBON_LEN}" y="9.3" text-anchor="end" fill="${soft}">2000 CE</text>`;
  if (from !== undefined && !Number.isNaN(from)) {
    const x0 = yearToX(from), x1 = yearToX(to ?? from);
    const top = 4.0, base = 5.5;
    if (x1 - x0 < 1.4) {
      const xm = (x0 + x1) / 2;
      s += `<path d="M${(xm - 1).toFixed(2)} ${top} L${(xm + 1).toFixed(2)} ${top} L${xm.toFixed(2)} ${base + .3} Z" fill="${ink}"/>`;
    } else {
      s += `<path d="M${x0.toFixed(2)} ${base + .3} V${top} H${x1.toFixed(2)} V${base + .3}" fill="none" stroke="${ink}" stroke-width=".35"/>`;
    }
    // label: keep it on the same half as the marker centre, and inside that half
    const xm = (x0 + x1) / 2, half = xm < RIBBON_LEN / 2 ? 0 : 1;
    const w = label.length * 1.18 + 1; // rough text width in mm
    let lx = Math.min(Math.max(xm, half * 192 + w / 2 + .3), half * 192 + 192 - w / 2 - .3);
    s += `<text class="rb-label" x="${lx.toFixed(2)}" y="2.9" text-anchor="middle" fill="${ink}">${esc(label)}</text>`;
  }
  const mk = vb => `<svg viewBox="${vb} 0 192 9.4" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  return { left: mk(0), right: mk(192) };
}

function furnitureHTML(sp, pages) {
  const mode = sp.furniture;
  if (mode === 'none') return '';
  const P = PARTS[sp.part] || PARTS[0];
  const dark = /\b(dark|opener)\b/.test(sp.cls);
  const partLabel = sp.part > 0 ? `Part ${P.roman} · ${P.name}` : 'Wine-Dark Sea';
  const chap = sp.runfoot || [sp.chapter ? `Chapter ${sp.chapter}` : '', sp.title || ''].filter(Boolean).join(' · ');
  let h = '<div class="furniture" aria-hidden="true">';
  if (sp.single) {
    h += `<div class="foot foot-r"><span>${esc(chap || partLabel)}</span><span class="sep"></span><span class="folio">${pages[0]}</span></div>`;
    return h + '</div>';
  }
  if (mode !== 'folio') {
    if (sp.part > 0) h += `<div class="tab tab-l">${P.roman}</div><div class="tab tab-r">${P.roman}</div>`;
    const label = sp.dates || fmtRange(sp.from, sp.to);
    const r = ribbonSVG(sp.part, sp.from, sp.to, label, dark);
    h += `<div class="ribbon ribbon-l">${r.left}</div><div class="ribbon ribbon-r">${r.right}</div>`;
  }
  h += `<div class="foot foot-l"><span class="folio">${pages[0]}</span><span class="sep"></span><span>${esc(partLabel)}</span></div>`;
  h += `<div class="foot foot-r"><span>${esc(chap)}</span><span class="sep"></span><span class="folio">${pages[1]}</span></div>`;
  return h + '</div>';
}

// ---------------------------------------------------------------- SVG inlining
let svgCount = 0;
function inlineSvg(rel, errors, file) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) return null;
  let s = fs.readFileSync(p, 'utf8');
  s = s.replace(/<\?xml[^>]*\?>/g, '').replace(/<!DOCTYPE[^>]*>/gi, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  const pre = `s${++svgCount}-`;
  const ids = new Set([...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  // keep <style> selectors and aria references pointing at the renamed ids
  s = s.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (a, o, css, c) => o + css.replace(/#([A-Za-z_][\w-]*)/g, (m, id) => ids.has(id) ? `#${pre}${id}` : m) + c)
       .replace(/(\saria-(?:labelledby|describedby)=")([^"]+)"/g, (a, o, v) => o + v.split(/\s+/).map(id => ids.has(id) ? pre + id : id).join(' ') + '"');
  s = s.replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
       .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`)
       .replace(/(\s(?:xlink:)?href)="#([^"]+)"/g, `$1="#${pre}$2"`);
  return s;
}

// ---------------------------------------------------------------- assemble
function assemble(files, manifest, opts) {
  const errors = [], warnings = [];
  const spreads = [];
  let page = 1;
  const used = new Set();
  for (const rel of files) {
    const src = fs.readFileSync(path.join(ROOT, 'spreads', rel), 'utf8');
    const open = src.match(/<section\b[^>]*class\s*=\s*"[^"]*\bspread\b[^"]*"[^>]*>/i);
    if (!open) { errors.push(`${rel}: no <section class="spread"> found`); continue; }
    if ((src.match(/<section\b[^>]*class\s*=\s*"[^"]*\bspread\b/gi) || []).length > 1) errors.push(`${rel}: more than one spread section`);
    const tag = open[0];
    const cls = attr(tag, 'class') || '';
    const num = v => (v === undefined || v === '' ? undefined : Number(v));
    const sp = {
      rel, name: path.basename(rel, '.html'), cls,
      single: /\bsingle\b/.test(cls),
      part: num(attr(tag, 'data-part')) ?? 0,
      chapter: attr(tag, 'data-chapter'),
      title: attr(tag, 'data-title'),
      from: num(attr(tag, 'data-from')), to: num(attr(tag, 'data-to')),
      dates: attr(tag, 'data-dates'),
      runfoot: attr(tag, 'data-runfoot'),
      furniture: attr(tag, 'data-furniture') || 'full',
    };
    if (sp.from !== undefined && Number.isNaN(sp.from)) errors.push(`${rel}: data-from is not a number`);
    if (sp.to !== undefined && Number.isNaN(sp.to)) errors.push(`${rel}: data-to is not a number`);
    if (!sp.single && sp.furniture !== 'none' && sp.from === undefined) warnings.push(`${rel}: no data-from/data-to — timeline marker omitted`);
    // page numbers: left pages are even
    let pages;
    if (sp.single) { pages = [page]; page += 1; }
    else {
      if (page % 2 === 1) { if (spreads.length) warnings.push(`${rel}: spread would start on an odd page; a blank page is assumed before it`); page += 1; }
      pages = [page, page + 1]; page += 2;
    }
    sp.pages = pages;

    let body = src.slice(src.indexOf(tag) + tag.length);
    const close = body.lastIndexOf('</section>');
    if (close < 0) { errors.push(`${rel}: missing </section>`); continue; }
    body = body.slice(0, close);

    // images from the manifest
    body = body.replace(/<img\b[^>]*>/gi, imgTag => {
      const id = attr(imgTag, 'data-img');
      let t = imgTag;
      if (id !== undefined) {
        const m = manifest[id];
        if (!m) {
          errors.push(`${rel}: unknown image id "${id}" (not in assets/images.json)`);
          return t.replace(/<img/i, `<img data-img-unknown="${esc(id)}" alt="MISSING IMAGE ${esc(id)}"`).replace(/\s(src)=("[^"]*"|'[^']*')/i, '');
        }
        used.add(id);
        if (!fs.existsSync(path.join(ROOT, m.file))) warnings.push(`${rel}: image "${id}" is in the manifest but ${m.file} is not downloaded`);
        t = t.replace(/\ssrc\s*=\s*("[^"]*"|'[^']*')/i, '');
        const alt = attr(t, 'alt');
        if (alt === undefined) t = t.replace(/<img/i, `<img alt="${esc(m.title || id)}"`);
        t = t.replace(/<img/i, `<img src="../${m.file}"`);
      } else {
        // plain src: make assets/... paths relative to dist/
        t = t.replace(/\ssrc\s*=\s*"(assets\/[^"]*)"/i, ' src="../$1"');
        if (!attr(t, 'src')) errors.push(`${rel}: <img> without src or data-img`);
      }
      return t;
    });
    // other assets/... references (CSS urls, hrefs)
    body = body.replace(/(\s(?:href|xlink:href|poster)\s*=\s*")(assets\/)/gi, '$1../$2').replace(/url\((['"]?)(assets\/)/gi, 'url($1../$2');

    // inline SVGs (maps, diagrams)
    body = body.replace(/(<(\w+)\b[^>]*\sdata-svg\s*=\s*"([^"]+)"[^>]*>)(\s*)(<\/\2>)?/gi, (all, openTag, tagName, svgPath, ws, closeTag) => {
      const svg = inlineSvg(svgPath, errors, rel);
      if (svg === null) {
        warnings.push(`${rel}: ${svgPath} not found — placeholder used`);
        const t2 = /class\s*=\s*"/.test(openTag) ? openTag.replace(/class\s*=\s*"/, 'class="map-missing ') : openTag.replace(/>$/, ' class="map-missing">');
        return `${t2}<span>${esc(svgPath.split('/').pop())}<br><small>(not generated yet)</small></span>${closeTag || ''}`;
      }
      return `${openTag}${svg}${closeTag || ''}`;
    });

    const openTag = tag.replace(/<section/i, `<section data-file="${esc(rel)}" data-pages="${pages.join('-')}"`);
    spreads.push({ ...sp, html: `${openTag}${body}${furnitureHTML(sp, pages)}</section>` });
  }
  return { spreads, errors, warnings, used };
}

// Runs inside book.html: draws leader lines for .annotated figures once fonts and layout are final,
// then sets <html data-ready>. Notes carry data-at="x,y" (percent of the figure box).
const LEADER_SCRIPT = `
(function(){
  function draw(){
    document.querySelectorAll('.annotated').forEach(function(fig){
      var old = fig.querySelector(':scope > svg.leaders.auto'); if (old) old.remove();
      var fr = fig.getBoundingClientRect(), W = fr.width, H = fr.height;
      var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'leaders auto'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('aria-hidden', 'true');
      var mm = 96 / 25.4;
      fig.querySelectorAll('.note[data-at]').forEach(function(n){
        var at = n.getAttribute('data-at').split(',').map(parseFloat);
        var tx = at[0] / 100 * W, ty = at[1] / 100 * H;
        var r = n.getBoundingClientRect(), L = r.left - fr.left, T = r.top - fr.top, R = L + r.width, B = T + r.height;
        var first = n.firstElementChild || n, fr2 = first.getBoundingClientRect();
        var ay = (fr2.top - fr.top) + Math.min(fr2.height, 5 * mm) / 2, ax;
        var side = n.getAttribute('data-side');
        if (!side) side = tx > R ? 'right' : tx < L ? 'left' : ty > B ? 'bottom' : 'top';
        if (side === 'right') ax = R + 1.2 * mm;
        else if (side === 'left') ax = L - 1.2 * mm;
        else { ax = Math.max(L, Math.min(R, tx)); ay = side === 'bottom' ? B + 1.2 * mm : T - 1.2 * mm; }
        var pts = [[ax, ay]];
        var elbow = n.getAttribute('data-elbow');
        if (elbow === 'h') pts.push([ax + (tx > ax ? 1 : -1) * Math.max(0, Math.abs(tx - ax) - Math.abs(ty - ay)), ay]);
        pts.push([tx, ty]);
        var pl = document.createElementNS(NS, 'polyline');
        pl.setAttribute('points', pts.map(function(p){ return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' '));
        svg.appendChild(pl);
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', tx); c.setAttribute('cy', ty); c.setAttribute('r', 0.9 * mm); c.setAttribute('class', n.classList.contains('hollow') ? '' : 'dot');
        svg.appendChild(c);
        var ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('cx', tx); ring.setAttribute('cy', ty); ring.setAttribute('r', 1.9 * mm); ring.setAttribute('class', 'ring');
        svg.appendChild(ring);
      });
      fig.appendChild(svg);
    });
  }
  function ready(){
    var imgs = Array.prototype.slice.call(document.images).map(function(i){ return i.complete ? null : new Promise(function(r){ i.onload = i.onerror = r; }); });
    Promise.all([document.fonts.ready].concat(imgs)).then(function(){ draw(); document.documentElement.setAttribute('data-ready', '1'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
`;

function pageShell(spreads) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Wine-Dark Sea</title>
<link rel="stylesheet" href="../styles/book.css">
<script>${LEADER_SCRIPT}</script>
</head>
<body>
${spreads.map(s => s.html).join('\n')}
</body>
</html>
`;
}

// ---------------------------------------------------------------- browser work
async function openBook(browser, htmlPath, scale = 1) {
  const page = await browser.newPage({ viewport: { width: 1700, height: 1100 }, deviceScaleFactor: scale });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 120000 });
  return page;
}

async function computeCredits(page, manifest) {
  const hits = await page.evaluate(() => {
    const MM = 96 / 25.4, out = [];
    for (const sec of document.querySelectorAll('section.spread')) {
      const sr = sec.getBoundingClientRect();
      const pages = sec.dataset.pages.split('-').map(Number);
      for (const img of sec.querySelectorAll('img[data-img]')) {
        const r = img.getBoundingClientRect();
        const x0 = Math.max(r.left, sr.left) - sr.left, x1 = Math.min(r.right, sr.right) - sr.left;
        if (x1 <= x0 || r.height === 0) continue;
        const on = [];
        if (pages.length === 1) on.push(pages[0]);
        else { if (x0 < 216 * MM) on.push(pages[0]); if (x1 > 216 * MM) on.push(pages[1]); }
        out.push({ id: img.dataset.img, file: sec.dataset.file, pages: on });
      }
    }
    return out;
  });
  const byPage = {};
  for (const h of hits) for (const p of h.pages) {
    const m = manifest[h.id] || {};
    (byPage[p] ||= []);
    if (!byPage[p].some(e => e.id === h.id)) byPage[p].push({ id: h.id, title: m.title, author: m.author, license: m.license, licenseUrl: m.licenseUrl, source: m.source, origin: m.origin, spread: h.file });
  }
  return Object.fromEntries(Object.entries(byPage).sort((a, b) => a[0] - b[0]));
}

async function renderPNGs(browser, htmlPath, spreads) {
  const dir = path.join(DIST, 'preview');
  fs.mkdirSync(dir, { recursive: true });
  const page = await openBook(browser, htmlPath, 1700 / (432 * 96 / 25.4));
  const out = [];
  for (const sp of spreads) {
    const el = page.locator(`section.spread[data-file="${sp.rel}"]`);
    const f = path.join(dir, `${sp.name}.png`);
    await el.screenshot({ path: f, animations: 'disabled' });
    out.push(path.relative(ROOT, f));
  }
  await page.close();
  return out;
}

// Replace oversized images by copies resampled to ~300 ppi at their printed size (keeps PDFs small).
const PRINT_PPI = 300;
async function downsampleForPrint(page, htmlPath) {
  const { default: sharp } = await import('sharp');
  const list = await page.evaluate(() => [...document.querySelectorAll('img[src]')].map((img, i) => {
    img.dataset.pi = i;
    const r = img.getBoundingClientRect(), fit = getComputedStyle(img).objectFit;
    const sx = r.width / img.naturalWidth, sy = r.height / img.naturalHeight;
    const s = fit === 'cover' ? Math.max(sx, sy) : fit === 'contain' || fit === 'scale-down' ? Math.min(sx, sy) : Math.max(sx, sy);
    return { i, src: img.getAttribute('src'), nw: img.naturalWidth, s };
  }));
  const dir = path.join(DIST, 'print-img');
  fs.mkdirSync(dir, { recursive: true });
  const swaps = [];
  for (const it of list) {
    if (!it.nw || !it.s) continue;
    const want = Math.ceil(it.nw * it.s * PRINT_PPI / 96);
    if (want >= it.nw * 0.85) continue;
    const srcFile = path.resolve(path.dirname(htmlPath), it.src);
    if (!fs.existsSync(srcFile)) continue;
    const ext = path.extname(srcFile).toLowerCase() === '.png' ? '.png' : '.jpg';
    const w = Math.ceil(want / 100) * 100;
    const out = path.join(dir, `${path.basename(srcFile, path.extname(srcFile))}-${w}${ext}`);
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(srcFile).mtimeMs) {
      const img = sharp(srcFile).resize({ width: w });
      await (ext === '.png' ? img.png({ compressionLevel: 9 }) : img.jpeg({ quality: 86, mozjpeg: true })).toFile(out);
    }
    swaps.push({ i: it.i, src: path.relative(path.dirname(htmlPath), out).split(path.sep).join('/') });
  }
  await page.evaluate(async swaps => {
    await Promise.all(swaps.map(({ i, src }) => new Promise(res => {
      const img = document.querySelector(`img[data-pi="${i}"]`);
      img.onload = img.onerror = res; img.src = src;
    })));
  }, swaps);
}

async function printPDFs(browser, htmlPath, spreads, base) {
  const page = await openBook(browser, htmlPath);
  await page.emulateMedia({ media: 'print' });
  await downsampleForPrint(page, htmlPath);
  const raw = await page.pdf({ width: '432mm', height: '280mm', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await page.close();
  const W = 432 * MM, H = 280 * MM, half = W / 2;
  const box = (pg, x, w) => { pg.setMediaBox(x, 0, w, H); pg.setCropBox(x, 0, w, H); pg.setTrimBox(x, 0, w, H); pg.setBleedBox(x, 0, w, H); };

  const doc = await PDFDocument.load(raw);
  if (doc.getPageCount() !== spreads.length) throw new Error(`printed ${doc.getPageCount()} PDF pages for ${spreads.length} spreads — a spread is spilling onto an extra page`);
  doc.setTitle('Wine-Dark Sea: The Epic Story of Ancient Greece'); doc.setCreator('tools/build.mjs'); doc.setProducer('Chromium + pdf-lib');
  doc.getPages().forEach((pg, i) => { if (spreads[i].single) box(pg, 0, half); else box(pg, 0, W); });
  const spreadsPdf = await doc.save();
  fs.writeFileSync(path.join(DIST, `${base}-spreads.pdf`), spreadsPdf);

  // pages PDF: each spread page becomes two pages sharing the same content stream, cropped left / right
  const pd = await PDFDocument.load(raw);
  pd.setTitle('Wine-Dark Sea: The Epic Story of Ancient Greece (single pages)'); pd.setCreator('tools/build.mjs');
  const orig = pd.getPages();
  let insertAt = 0;
  orig.forEach((pg, i) => {
    box(pg, 0, half);
    insertAt += 1;
    if (!spreads[i].single) {
      const leaf = pg.node.clone();
      const ref = pd.context.register(leaf);
      const p2 = PDFPage.of(leaf, ref, pd);
      pd.insertPage(insertAt, p2);
      box(p2, half, half);
      insertAt += 1;
    }
  });
  fs.writeFileSync(path.join(DIST, `${base}-pages.pdf`), await pd.save());
  return [`dist/${base}-spreads.pdf`, `dist/${base}-pages.pdf`];
}

// ---------------------------------------------------------------- main
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const files = listSpreads(opts.only);
  if (!files.length) { console.error(`build: no spreads matched${opts.only.length ? ' --only ' + opts.only.join(',') : ''}`); process.exit(1); }
  const mfPath = path.join(ROOT, 'assets/images.json');
  const manifest = fs.existsSync(mfPath) ? JSON.parse(fs.readFileSync(mfPath, 'utf8')) : {};
  const { spreads, errors, warnings } = assemble(files, manifest, opts);
  fs.mkdirSync(DIST, { recursive: true });
  const htmlPath = path.join(DIST, 'book.html');
  fs.writeFileSync(htmlPath, pageShell(spreads));
  const pageCount = spreads.reduce((n, s) => n + s.pages.length, 0);
  console.log(`build: ${spreads.length} spread(s), ${pageCount} pages -> dist/book.html`);
  for (const w of warnings) console.log(`  warn  ${w}`);
  for (const e of errors) console.log(`  ERROR ${e}`);
  const unknownOnly = errors.length && errors.every(e => /unknown image id/.test(e));
  if (errors.length && !(unknownOnly && opts.allowMissing)) {
    console.log(`build: ${errors.length} error(s); PDFs not written${unknownOnly ? ' (use --allow-missing to build with placeholders)' : ''}`);
    process.exit(1);
  }

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  try {
    const page = await openBook(browser, htmlPath);
    const credits = await computeCredits(page, manifest);
    await page.close();
    fs.writeFileSync(path.join(DIST, 'credits.json'), JSON.stringify(credits, null, 2) + '\n');
    console.log(`build: credits for ${Object.keys(credits).length} page(s) -> dist/credits.json`);
    if (opts.png) {
      const pngs = await renderPNGs(browser, htmlPath, spreads);
      console.log(`build: ${pngs.length} preview(s) -> dist/preview/`);
    }
    if (opts.pdf) {
      const out = await printPDFs(browser, htmlPath, spreads, opts.out);
      console.log(`build: ${out.join(', ')}`);
    }
  } finally { await browser.close(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e => { console.error('build failed:', e.message); process.exit(1); });
}

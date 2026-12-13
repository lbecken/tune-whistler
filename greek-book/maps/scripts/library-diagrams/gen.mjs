// Generator for the inline SVGs of spreads/p7-c39-s2-library.html
// Usage: node gen.mjs   (run from anywhere; paths are absolute)
// Text is measured in Chromium with the book's own fonts, then wrapped by hand.
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/x.js')('playwright');
import fs from 'fs';

const ROOT = '/home/user/tune-whistler/greek-book';
const FILE = `${ROOT}/spreads/p7-c39-s2-library.html`;
const P = 'p7c39s2';
const TEAL = '#0F6B6B', TC = '#B9502B', INK = '#1E1A17', SOFT = '#5A5048', PAPY = '#E8D8B2', PAPYD = '#D3BE8E', GRID = '#D8CCB8';

// ---------- measuring ----------
const browser = await chromium.launch();
const page = await browser.newPage();
fs.writeFileSync('/tmp/claude-0/s/569447175945/scratchpad/w39s2/measure.html',
  `<!doctype html><link rel="stylesheet" href="file://${ROOT}/styles/book.css"><body><span style="font-family:'Source Sans 3'">a</span><span style="font-family:'Source Sans 3';font-weight:700">a</span><span style="font-family:'Source Sans 3';font-style:italic">a</span><span style="font-family:'Source Serif 4';font-weight:600">a</span><span style="font-family:'Cormorant Garamond';font-weight:600">a</span></body>`);
await page.goto('file:///tmp/claude-0/s/569447175945/scratchpad/w39s2/measure.html');
await page.evaluate(async () => {
  for (const f of ["400 20px 'Source Sans 3'", "700 20px 'Source Sans 3'", "600 20px 'Source Sans 3'", "italic 400 20px 'Source Sans 3'", "600 20px 'Source Serif 4'", "600 20px 'Cormorant Garamond'"]) await document.fonts.load(f);
});
const cache = new Map();
async function W(text, st) { // width in mm for a style {size, weight, italic, family, ls}
  const key = JSON.stringify([text, st]);
  if (cache.has(key)) return cache.get(key);
  const w = await page.evaluate(([t, s]) => {
    const c = document.createElement('canvas').getContext('2d');
    c.font = `${s.italic ? 'italic ' : ''}${s.weight || 400} ${s.size * 10}px '${s.family || 'Source Sans 3'}'`;
    return c.measureText(t).width / 10 + (s.ls || 0) * s.size * t.length;
  }, [text, st]);
  cache.set(key, w); return w;
}

// ---------- rich text ----------
// markup: **bold**  _italic_  {soft}
function parse(md) {
  const runs = []; let b = false, i = false, s = false, cur = '';
  const push = () => { if (cur) runs.push({ t: cur, b, i, s }); cur = ''; };
  for (let k = 0; k < md.length; k++) {
    if (md.startsWith('**', k)) { push(); b = !b; k++; continue; }
    if (md[k] === '_' ) { push(); i = !i; continue; }
    if (md[k] === '{') { push(); s = true; continue; }
    if (md[k] === '}') { push(); s = false; continue; }
    cur += md[k];
  }
  push(); return runs;
}
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// base style: {size, weight, family, fill, soft:{size, fill}}
async function wrap(md, maxW, base) {
  const words = []; // {t, run, spaceBefore}
  for (const r of parse(md)) {
    const parts = r.t.split(/( +)/);
    for (const p of parts) {
      if (p === '') continue;
      if (/^ +$/.test(p)) { words.push({ space: true }); continue; }
      words.push({ t: p, r });
    }
  }
  const styleOf = r => ({ size: r.s && base.soft ? base.soft.size : base.size, weight: r.b ? (base.boldW || 700) : (base.weight || 400), italic: r.i, family: base.family, ls: base.ls });
  const lines = []; let line = [], lw = 0, pendingSpace = false;
  for (const w of words) {
    if (w.space) { pendingSpace = true; continue; }
    const st = styleOf(w.r);
    const ww = await W(w.t, st), sw = pendingSpace && line.length ? await W(' ', st) : 0;
    if (line.length && lw + sw + ww > maxW) { lines.push(line); line = []; lw = 0; pendingSpace = false; }
    line.push({ ...w, sp: pendingSpace && line.length > 0 }); lw += (line.length > 1 ? sw : 0) + ww; pendingSpace = false;
  }
  if (line.length) lines.push(line);
  return lines;
}
function lineSVG(line, base) {
  // merge consecutive words with identical style into tspans
  let out = '', prev = null, buf = '';
  const sig = r => `${r.b}|${r.i}|${r.s}`;
  const flush = () => {
    if (!buf) return;
    const r = prev; const a = [];
    if (r.b) a.push(`font-weight="${base.boldW || 700}"`);
    if (r.i) a.push('font-style="italic"');
    if (r.s && base.soft) a.push(`font-size="${base.soft.size}" fill="${base.soft.fill}"`);
    if (r.b && base.boldFill) a.push(`fill="${base.boldFill}"`);
    out += a.length ? `<tspan ${a.join(' ')}>${esc(buf)}</tspan>` : esc(buf);
    buf = '';
  };
  for (const w of line) {
    if (prev && sig(prev) !== sig(w.r)) { flush(); }
    if (w.sp) { if (prev && sig(prev) !== sig(w.r)) out += ' '; else buf += ' '; }
    prev = w.r; buf += w.t;
  }
  flush(); return out;
}
// returns {svg, h, lines}
async function para(md, x, y, maxW, base, lh, opt = {}) {
  const lines = await wrap(md, maxW, base);
  const cls = base.cls ? ` class="${base.cls}"` : '';
  const anchor = opt.anchor ? ` text-anchor="${opt.anchor}"` : '';
  const xx = opt.anchor === 'end' ? x + maxW : opt.anchor === 'middle' ? x + maxW / 2 : x;
  let svg = '';
  lines.forEach((l, k) => { svg += `<text${cls} x="${xx.toFixed(2)}" y="${(y + k * lh).toFixed(2)}"${anchor}>${lineSVG(l, base)}</text>\n`; });
  return { svg, h: lines.length * lh, n: lines.length };
}
const T = { cls: `${P}-t`, size: 2.62, soft: { size: 2.52, fill: SOFT } };
const TS = { cls: `${P}-ts`, size: 2.52, soft: { size: 2.52, fill: SOFT } };
const TN = { cls: `${P}-tn`, size: 3.1, weight: 600, family: 'Source Serif 4', boldW: 600 };
const f2 = n => n.toFixed(2);

// ======================================================================
// 1. DIAGRAM: how the Library worked (190 x 134 mm)
// ======================================================================
async function diagram() {
  const Wd = 190, Hd = 133;
  let s = '';
  // ---- band 1: the roll
  s += `<circle cx="2.3" cy="1.6" r="2.3" fill="${TEAL}"/><text class="${P}-tb" x="2.3" y="2.5" text-anchor="middle">1</text><text class="${P}-tn" x="5.8" y="2.7" style="font-size:3.6px">A book was a roll</text>\n`;
  const y0 = 11, y1 = 37, xs = 16, xe = 134, nSheets = 5, sw = (xe - xs) / nSheets;
  // sheet band with fibres
  s += `<rect x="${xs}" y="${y0}" width="${xe - xs}" height="${y1 - y0}" fill="${PAPY}"/>\n`;
  for (let k = 0; k < 14; k++) { const yy = y0 + 1 + k * (y1 - y0 - 2) / 13; s += `<line x1="${xs}" y1="${f2(yy)}" x2="${xe}" y2="${f2(yy)}" stroke="#F3E8CC" stroke-width=".25"/>\n`; }
  // joins
  for (let k = 1; k < nSheets; k++) { const xj = xs + k * sw; s += `<rect x="${f2(xj - .7)}" y="${y0}" width="1.4" height="${y1 - y0}" fill="${PAPYD}" opacity=".85"/>\n`; }
  // columns of writing (generic grey lines)
  const colW = 15, colGap = 6.6; let cx = xs + 4.5;
  while (cx + colW < xe - 2) {
    for (let k = 0; k < 9; k++) { const yy = y0 + 3.2 + k * 2.45; const ww = colW - ((k * 7 + Math.round(cx)) % 5) * .9; s += `<line x1="${f2(cx)}" y1="${f2(yy)}" x2="${f2(cx + ww)}" y2="${f2(yy)}" stroke="#7D6B55" stroke-width=".55" stroke-linecap="round" opacity=".55"/>\n`; }
    cx += colW + colGap;
  }
  // free right edge (slightly ragged)
  s += `<path d="M${xe} ${y0} l1 3 -0.6 4 0.8 5 -0.5 5 0.7 5 -0.4 4 L${xe} ${y1}" fill="${PAPY}" stroke="none"/>\n`;
  // the rolled part (left)
  const rx = 9.5, rr = 5.2;
  s += `<rect x="${f2(rx - rr)}" y="${y0 - 2.4}" width="${2 * rr}" height="${y1 - y0 + 4.8}" fill="#D9C597" stroke="#9C8460" stroke-width=".3"/>\n`;
  for (let k = 1; k < 5; k++) s += `<line x1="${f2(rx - rr + k * 2 * rr / 5)}" y1="${y0 - 2.4}" x2="${f2(rx - rr + k * 2 * rr / 5)}" y2="${y1 + 2.4}" stroke="#C4AD7C" stroke-width=".25"/>\n`;
  s += `<ellipse cx="${rx}" cy="${y0 - 2.4}" rx="${rr}" ry="1.5" fill="#EEDFBA" stroke="#9C8460" stroke-width=".3"/>\n`;
  for (let k = 1; k < 4; k++) s += `<ellipse cx="${rx}" cy="${y0 - 2.4}" rx="${f2(rr * k / 4)}" ry="${f2(1.5 * k / 4)}" fill="none" stroke="#B39A6A" stroke-width=".2"/>\n`;
  s += `<rect x="${f2(rx + rr - .2)}" y="${y0}" width="${f2(xs - rx - rr + .4)}" height="${y1 - y0}" fill="${PAPY}"/>\n`;
  // label: one sheet (dimension above sheet 3)
  const a = xs + 2 * sw, b = xs + 3 * sw;
  s += `<line x1="${f2(a + .7)}" y1="8.4" x2="${f2(b - .7)}" y2="8.4" stroke="${TEAL}" stroke-width=".3"/><path d="M${f2(a + .7)} 8.4 l1.3 -.8 v1.6z M${f2(b - .7)} 8.4 l-1.3 -.8 v1.6z" fill="${TEAL}"/>\n`;
  s += `<text class="${P}-ts ${P}-halo" x="${f2((a + b) / 2)}" y="7.1" text-anchor="middle" fill="${TEAL}" style="fill:${TEAL}">one sheet of papyrus</text>\n`;
  // label: glued join (sheet boundary 4)
  const xj = xs + 4 * sw;
  s += `<line x1="${f2(xj)}" y1="${y0 + .3}" x2="${f2(xj)}" y2="6.6" stroke="${INK}" stroke-width=".25"/>\n`;
  s += `<text class="${P}-ts" x="${f2(xj + 1)}" y="6.2">sheets glued edge to edge</text>\n`;
  // bracket under
  s += `<path d="M${xs} ${y1 + 1.4} v1.2 H${xe} v-1.2" fill="none" stroke="${INK}" stroke-width=".3"/>\n`;
  s += `<text class="${P}-ts" x="${f2(rx)}" y="${y1 + 4.7}" text-anchor="middle">roll</text>\n`;
  let p = await para('“There are never more than twenty of these sheets to a roll.” {Pliny, _Natural History_ 13.23, tr. Bostock and Riley, 1855}', xs, y1 + 5.6, xe - xs, { ...T, cls: `${P}-t8`, size: 2.8 }, 3.5);
  s += p.svg;
  let yb = y1 + 5.6 + p.h;
  p = await para('So a “book” was one roll: the 24 books of the _Iliad_ were 24 rolls.', xs, yb + .4, xe - xs, T, 3.4);
  s += p.svg;

  // ---- band 2: four stations
  const top = 58.5, gap = 5, sw2 = (Wd - 3 * gap) / 4;
  s += `<line x1="0" y1="${top - 4.2}" x2="${Wd}" y2="${top - 4.2}" stroke="${GRID}" stroke-width=".3"/>\n`;
  const st = [
    { n: 2, title: 'Gather', text: 'A story told by Galen, about 400 years later: Ptolemy III seized books from ships in the harbor, kept the originals and handed back copies. He borrowed Athens’s official copies of Aeschylus, Sophocles and Euripides on a deposit of 15 talents of silver, and kept them; Athens kept the silver. One historian calls Galen’s tales “probably unbelievable”.' },
    { n: 3, title: 'List', text: 'Callimachus of Cyrene, a poet-scholar (not the Callimachus of Marathon), compiled the _Pinakes_ (“Tables”), a catalogue of Greek writers in 120 books. One historian argues that 120 books were far too few to list hundreds of thousands of rolls.' },
    { n: 4, title: 'Correct', text: 'Editing Homer, scholars marked a line they doubted with a dash in the margin, the obelos, as possibly not genuine. From about 150 BCE, Homer papyri show a standard text replacing the earlier, varied copies.' },
    { n: 5, title: 'Copy, or lose it', text: 'Papyrus rots in damp air. A roll lasted perhaps a century, rarely two or three. No papyri survive at Alexandria itself: a text lived on only if someone copied it again.' },
  ];
  const textTop = 95.5;
  for (let k = 0; k < 4; k++) {
    const x = k * (sw2 + gap), o = st[k];
    s += `<circle cx="${f2(x + 2.3)}" cy="${top + 1.6}" r="2.3" fill="${TEAL}"/><text class="${P}-tb" x="${f2(x + 2.3)}" y="${top + 2.5}" text-anchor="middle">${o.n}</text>\n`;
    s += `<text class="${P}-tn" x="${f2(x + 5.8)}" y="${top + 2.7}" style="font-size:3.6px">${esc(o.title)}</text>\n`;
    p = await para(o.text, x, textTop, sw2, T, 3.45);
    s += p.svg;
    if (k < 3) { const ax = x + sw2 + gap / 2; s += `<path d="M${f2(ax - 1)} ${top + 18} l2 2.2 -2 2.2" fill="none" stroke="${TEAL}" stroke-width=".55"/>\n`; }
  }
  // drawing 2: ship and rolls
  {
    const x = 0, by = 86;
    s += `<path d="M${x + 3} ${by - 4.5} Q${x + 4} ${by} ${x + 9} ${by} H${x + 25} Q${x + 29} ${by} ${x + 31} ${by - 5.5} Z" fill="#8C6A48"/>\n`;
    s += `<line x1="${x + 3}" y1="${by - 4.5}" x2="${x + 31}" y2="${by - 5.5}" stroke="#5E4530" stroke-width=".4"/>\n`;
    s += `<line x1="${x + 17}" y1="${by - 4.9}" x2="${x + 17}" y2="${top + 7.5}" stroke="#5E4530" stroke-width=".5"/>\n`;
    s += `<line x1="${x + 9.5}" y1="${top + 8.5}" x2="${x + 24.5}" y2="${top + 8.5}" stroke="#5E4530" stroke-width=".45"/>\n`;
    s += `<path d="M${x + 10} ${top + 8.7} H${x + 24} Q${x + 25.5} ${top + 15} ${x + 24} ${by - 7.6} H${x + 10} Q${x + 8.5} ${top + 15} ${x + 10} ${top + 8.7}Z" fill="#F1E6CF" stroke="#9C8460" stroke-width=".3"/>\n`;
    s += `<path d="M${x + 1} ${by + 1.6} q2 -1 4 0 t4 0 t4 0 t4 0 t4 0 t4 0 t4 0 t4 0" fill="none" stroke="${TEAL}" stroke-width=".35" opacity=".7"/>\n`;
    // rolls stack
    const rx0 = x + 34.5, ry0 = by - 1.6;
    for (const [dx, dy] of [[0, 0], [4.2, 0], [2.1, -3.6]]) s += `<circle cx="${f2(rx0 + dx)}" cy="${f2(ry0 + dy)}" r="2" fill="#E3CFA2" stroke="#9C8460" stroke-width=".3"/><circle cx="${f2(rx0 + dx)}" cy="${f2(ry0 + dy)}" r=".7" fill="none" stroke="#9C8460" stroke-width=".25"/>\n`;
    s += `<path d="M${x + 31.6} ${by - 9.5} q2 -1.5 3.6 .6" fill="none" stroke="${INK}" stroke-width=".3"/><path d="M${x + 35.4} ${by - 8.6} l-.4 -1.6 -1 1.1z" fill="${INK}"/>\n`;
  }
  // drawing 3: 120 rolls
  {
    const x = sw2 + gap, gx = x + 1.4, gy = top + 7.2, cols = 12, rows = 10, d = 2.25;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${f2(gx + c * d + 1)}" cy="${f2(gy + r * d + 1)}" r=".85" fill="#E3CFA2" stroke="#9C8460" stroke-width=".22"/>\n`;
    const lx = gx + cols * d + 1.4;
    s += `<text class="${P}-tn" x="${f2(lx)}" y="${f2(gy + 8)}" style="font-size:4.6px;fill:${TEAL}">120</text>\n`;
    s += `<text class="${P}-ts" x="${f2(lx)}" y="${f2(gy + 11.6)}">rolls of</text><text class="${P}-ts" x="${f2(lx)}" y="${f2(gy + 14.6)}">catalogue</text>\n`;
  }
  // drawing 4: the obelos
  {
    const x = 2 * (sw2 + gap), cx0 = x + 12, gy = top + 7.6;
    s += `<rect x="${f2(cx0 - 2.5)}" y="${f2(gy - 1.8)}" width="30" height="25" fill="${PAPY}"/>\n`;
    for (let k = 0; k < 8; k++) { const yy = gy + k * 2.95; const ww = 25 - (k * 5 % 7) * .8; s += `<line x1="${f2(cx0)}" y1="${f2(yy)}" x2="${f2(cx0 + ww)}" y2="${f2(yy)}" stroke="#7D6B55" stroke-width=".6" stroke-linecap="round" opacity="${k === 4 ? .9 : .55}"/>\n`; }
    const yo = gy + 4 * 2.95;
    s += `<line x1="${f2(cx0 - 6.6)}" y1="${f2(yo)}" x2="${f2(cx0 - 3.2)}" y2="${f2(yo)}" stroke="${TC}" stroke-width=".8" stroke-linecap="round"/>\n`;
    s += `<text class="${P}-ts" x="${f2(x)}" y="${f2(yo - 3.6)}" style="fill:${TC};font-weight:700">obelos</text>\n`;
    s += `<text class="${P}-ts" x="${f2(x)}" y="${f2(yo + 5.2)}">margin</text>\n`;
  }
  // station 5: caption of the photos (photos are HTML overlays)
  {
    const x = 3 * (sw2 + gap);
    p = await para('{Reed pen, Roman Period, 12 cm, and glass inkwell, 1st century CE. Metropolitan Museum.}', x, 85.2, sw2, TS, 3.0);
    s += p.svg;
  }
  return `<svg class="${P}-svg ${P}-diag" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${Hd}" role="img" aria-labelledby="${P}-dg-t ${P}-dg-d">
<title id="${P}-dg-t">How the Library worked: a diagram</title>
<desc id="${P}-dg-d">A papyrus roll, drawn not to scale: sheets of papyrus glued edge to edge, never more than twenty to a roll, according to Pliny; one book was one roll. Then four steps: gather (Galen’s stories of books taken from ships and borrowed from Athens), list (Callimachus’s catalogue in 120 books), correct (a dash in the margin, the obelos, marks a doubtful line of Homer), and copy, or lose it (papyrus rots unless recopied).</desc>
${s}</svg>`;
}

// ======================================================================
// 2. ROLL of librarians (109.17 mm wide)
// ======================================================================
async function roll() {
  const Wr = 109.17;
  const inner = 'P' ; void inner;
  const md = '**1** Zenodotus {(name restored)} → **2** Apollonius of Rhodes {(pupil of Callimachus)} → **3** Eratosthenes {(about 276–195 BCE)} → **4** Aristophanes of Byzantium {(head around 200 BCE)} → **5** Apollonius {“the Classifier”} → **6** Aristarchus of Samothrace {(mid-2nd century BCE; not the astronomer of Samos)} → **7** Cydas, {“of the spearmen”: a soldier}';
  const base = { cls: `${P}-t`, size: 2.85, weight: 600, boldW: 700, boldFill: TEAL, soft: { size: 2.52, fill: SOFT } };
  const x0 = 7.2, x1 = Wr - 7.2, ytop = 1.2;
  const lines = await wrap(md, x1 - x0, base);
  const lh = 4.05, h = lines.length * lh + 2.6;
  let s = '';
  s += `<rect x="3" y="${ytop}" width="${f2(Wr - 6)}" height="${f2(h)}" fill="${PAPY}"/>\n`;
  for (let k = 0; k < 7; k++) { const yy = ytop + .8 + k * (h - 1.6) / 6; s += `<line x1="3" y1="${f2(yy)}" x2="${f2(Wr - 3)}" y2="${f2(yy)}" stroke="#F3E8CC" stroke-width=".25"/>\n`; }
  for (const cx of [3, Wr - 3]) {
    s += `<rect x="${f2(cx - 2.6)}" y="${f2(ytop - 1.1)}" width="5.2" height="${f2(h + 2.2)}" rx="1" fill="#D9C597" stroke="#9C8460" stroke-width=".3"/>\n`;
    s += `<line x1="${f2(cx - .9)}" y1="${f2(ytop - 1)}" x2="${f2(cx - .9)}" y2="${f2(ytop + h + 1)}" stroke="#C4AD7C" stroke-width=".25"/><line x1="${f2(cx + .9)}" y1="${f2(ytop - 1)}" x2="${f2(cx + .9)}" y2="${f2(ytop + h + 1)}" stroke="#C4AD7C" stroke-width=".25"/>\n`;
  }
  lines.forEach((l, k) => { s += `<text class="${P}-t" x="${x0}" y="${f2(ytop + 3.6 + k * lh)}" style="font-size:2.85px;font-weight:600">${lineSVG(l, base)}</text>\n`; });
  let y = ytop + h + 4;
  const p = await para('{P.Oxy. 1241, 2nd century CE (tr. Grenfell and Hunt, 1914). Its slips include “first” king for third and “Philopator” for Philometor. Cydas followed the scholars’ expulsion in 145 BCE. Callimachus is not listed.}', 0, y, Wr, TS, 3.1);
  s += p.svg;
  const H = y + p.h - 1.6;
  return `<svg class="${P}-svg ${P}-roll" xmlns="http://www.w3.org/2000/svg" viewBox="0 -0.2 ${Wr} ${f2(H)}" role="img" aria-labelledby="${P}-rl-t">
<title id="${P}-rl-t">The head librarians in order, from the papyrus P.Oxy. 1241: Zenodotus (restored), Apollonius of Rhodes, Eratosthenes, Aristophanes of Byzantium, Apollonius the Classifier, Aristarchus of Samothrace, Cydas</title>
${s}</svg>`;
}

// ======================================================================
// 3. CHART: how many scrolls (93 mm wide)
// ======================================================================
async function chart() {
  const Wc = 93, xl = 37.5, xr = 91, max = 700000, X = v => xl + (xr - xl) * v / max;
  const rows = [
    { who: 'Aristeas', when: '2nd c. BCE', v: 200000, k: 'held', lab: '200,000+ {(aim: 500,000)}', side: 'r' },
    { who: 'Seneca', when: 'c. 50 CE', v: 40000, k: 'burn', lab: '40,000 {burned}', side: 'r' },
    { who: 'Plutarch', when: 'c. 100 CE', v: 200000, k: 'perg', lab: '200,000 {at Pergamon (doubted)}', side: 'r' },
    { who: 'Gellius', when: '170s CE', v: 700000, k: 'burn', lab: '700,000', side: 'l' },
    { who: 'Ammianus', when: 'c. 390 CE', v: 700000, k: 'burn', lab: '700,000', side: 'l' },
    { who: 'Orosius', when: 'c. 417 CE', v: 400000, k: 'burn', lab: '400,000', side: 'r' },
    { who: 'Tzetzes', when: '12th c. CE', v: 490000, k: 'held', lab: '490,000', side: 'r' },
  ];
  const top = 8.2, rh = 5.05;
  const yAxis = top + rows.length * rh + rh + .6;
  let s = '';
  // legend
  let lx = 0;
  const leg = [['held', 'held in the Library'], ['burn', 'burned in 48 BCE'], ['perg', 'Pergamon']];
  for (const [k, t] of leg) {
    s += dot(lx + 1.2, 2.2, k, 1.05);
    s += `<text class="${P}-ts" x="${f2(lx + 3)}" y="3.1">${t}</text>\n`;
    lx += 3 + await W(t, { size: 2.52 }) + 5;
  }
  s += `<text class="${P}-ts" x="0" y="${f2(top - 1.2)}" style="font-style:italic">who says it, and when he wrote</text>\n`;
  // grid
  for (const v of [0, 100000, 200000, 300000, 400000, 500000, 600000, 700000]) s += `<line x1="${f2(X(v))}" y1="${f2(top - 3)}" x2="${f2(X(v))}" y2="${f2(yAxis)}" stroke="${v ? GRID : '#9C8F78'}" stroke-width="${v ? .22 : .3}"/>\n`;
  s += `<line x1="${xl}" y1="${f2(yAxis)}" x2="${xr}" y2="${f2(yAxis)}" stroke="${INK}" stroke-width=".3"/>\n`;
  for (const v of [0, 200000, 400000, 600000]) s += `<text class="${P}-ts" x="${f2(X(v))}" y="${f2(yAxis + 3.1)}" text-anchor="middle">${v.toLocaleString('en-US')}</text>\n`;
  s += `<text class="${P}-ts" x="${f2(xl - 2)}" y="${f2(yAxis + 3.1)}" text-anchor="end" style="font-style:italic">scrolls</text>\n`;
  // rows
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], y = top + i * rh + rh / 2 + .4;
    s += `<text class="${P}-t" x="0" y="${f2(y + .9)}"><tspan font-weight="700">${r.who}</tspan> <tspan fill="${SOFT}" font-size="2.52">${r.when}</tspan></text>\n`;
    s += `<line x1="${xl}" y1="${f2(y)}" x2="${f2(X(r.v))}" y2="${f2(y)}" stroke="#CDBFAE" stroke-width=".25" stroke-dasharray=".6 .6"/>\n`;
    s += dot(X(r.v), y, r.k, 1.3);
    const lines = await wrap(r.lab, 60, { size: 2.62, soft: { size: 2.52, fill: SOFT } });
    const txt = lineSVG(lines.flat().map((w, j) => ({ ...w, sp: j > 0 && w.sp !== false ? w.sp : w.sp })), { soft: { size: 2.52, fill: SOFT } });
    if (r.side === 'r') s += `<text class="${P}-t ${P}-halo" x="${f2(X(r.v) + 2.2)}" y="${f2(y + .9)}" font-weight="600">${txt}</text>\n`;
    else s += `<text class="${P}-t ${P}-halo" x="${f2(X(r.v) - 2.2)}" y="${f2(y + .9)}" text-anchor="end" font-weight="600">${txt}</text>\n`;
  }
  // survival row
  {
    const y = top + rows.length * rh + rh / 2 + .1;
    s += `<text class="${P}-t" x="0" y="${f2(y + .9)}"><tspan font-weight="700">What survives</tspan></text>\n`;
    s += `<rect x="${f2(X(0))}" y="${f2(y - 1.2)}" width=".5" height="2.4" fill="${INK}"/>\n`;
    s += `<text class="${P}-ts" x="${f2(X(0) + 1.6)}" y="${f2(y + .9)}">pre-200 BCE Greek literature: about 250–380</text>\n`;
  }
  const H = yAxis + 3.6;
  return `<svg class="${P}-svg ${P}-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wc} ${f2(H)}" role="img" aria-labelledby="${P}-ch-t ${P}-ch-d">
<title id="${P}-ch-t">How many scrolls? Every ancient figure, with who gives it and when he wrote</title>
<desc id="${P}-ch-d">Aristeas, 2nd century BCE: more than 200,000, aiming at 500,000. Seneca, about 50 CE: 40,000 burned. Plutarch, about 100 CE: 200,000 at Pergamon, a charge thought false. Gellius, 170s CE: 700,000 burned. Ammianus, about 390 CE: 700,000. Orosius, about 417 CE: 400,000 burned. Tzetzes, 12th century: 490,000. All Greek literature that survives from before about 200 BCE would fill only about 250 to 380 scrolls.</desc>
${s}</svg>`;
}
function dot(x, y, k, r) {
  if (k === 'held') return `<circle cx="${f2(x)}" cy="${f2(y)}" r="${r}" fill="${TEAL}"/>\n`;
  if (k === 'burn') return `<circle cx="${f2(x)}" cy="${f2(y)}" r="${r}" fill="${TC}"/>\n`;
  return `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r - .2)}" fill="#F5EFE2" stroke="#8A7F72" stroke-width=".45"/>\n`;
}

// ======================================================================
// 4. STRIP: what happened to it (190 mm wide)
// ======================================================================
async function strip() {
  const Ws = 190, x0 = 3, x700 = 156, X = yr => x0 + (x700 - x0) * (yr + 160) / 860, x1200 = 177;
  const yA = 30.5; // axis
  let s = '';
  // Museum band
  s += `<defs><linearGradient id="${P}-fade" x1="0" x2="1"><stop offset="0" stop-color="${TEAL}" stop-opacity="1"/><stop offset="1" stop-color="${TEAL}" stop-opacity="0"/></linearGradient></defs>\n`;
  s += `<rect x="${x0}" y="${yA - 1.6}" width="${f2(X(96) - x0)}" height="3.2" fill="${TEAL}"/>\n`;
  s += `<rect x="${f2(X(96))}" y="${yA - 1.6}" width="${f2(X(300) - X(96))}" height="3.2" fill="url(#${P}-fade)"/>\n`;
  s += `<line x1="${f2(X(96))}" y1="${yA}" x2="${f2(x700)}" y2="${yA}" stroke="${INK}" stroke-width=".3"/>\n`;
  s += `<line x1="${f2(x700)}" y1="${yA}" x2="${f2(x700 + 4)}" y2="${yA}" stroke="${INK}" stroke-width=".3"/>\n`;
  s += `<path d="M${f2(x700 + 4.3)} ${yA + 1.4} l1.2 -2.8 M${f2(x700 + 5.7)} ${yA + 1.4} l1.2 -2.8" stroke="${INK}" stroke-width=".3"/>\n`;
  s += `<line x1="${f2(x700 + 7.3)}" y1="${yA}" x2="${f2(Ws - 1)}" y2="${yA}" stroke="${INK}" stroke-width=".3"/>\n`;
  // band label (inside the solid part, between leaders)
  s += `<text class="${P}-ts" x="${f2((X(-25) + X(81)) / 2)}" y="${f2(yA + .85)}" text-anchor="middle" style="fill:#fff;font-weight:700">Museum at work</text>\n`;
  // ticks
  const ticks = [[-100, '100 BCE'], [0, 'BCE | CE'], [100, '100 CE'], [200, '200'], [300, '300'], [400, '400'], [500, '500'], [600, '600'], [700, '700 CE']];
  for (const [yr, t] of ticks) {
    s += `<line x1="${f2(X(yr))}" y1="${yA + 1.6}" x2="${f2(X(yr))}" y2="${yA + 2.6}" stroke="${INK}" stroke-width=".3"/>\n`;
    s += `<text class="${P}-ts" x="${f2(X(yr))}" y="${f2(yA + 5.1)}" text-anchor="middle">${t}</text>\n`;
  }
  s += `<line x1="${x1200}" y1="${yA + 1.6}" x2="${x1200}" y2="${yA + 2.6}" stroke="${INK}" stroke-width=".3"/><text class="${P}-ts" x="${x1200}" y="${f2(yA + 5.1)}" text-anchor="middle">1200</text>\n`;

  const B = { cls: `${P}-t9`, size: 2.9, boldW: 700, boldFill: TEAL, soft: { size: 2.52, fill: SOFT } };
  const BR = { ...B, boldFill: TC };
  const lh = 3.75;
  async function above(md, bx, bw, bottom, base = B) { const ls = await wrap(md, bw, base); const y = bottom - (ls.length - 1) * lh; const p = await para(md, bx, y, bw, base, lh); return { svg: p.svg, top: y - 2.4, bottom }; }
  async function below(md, bx, bw, topY, base = B) { const p = await para(md, bx, topY + 2.3, bw, base, lh); return { svg: p.svg, top: topY, bottom: topY + p.h }; }
  const lead = (x, ya, yb, col = INK) => { const inBand = x < X(96) + .1; const y0 = inBand ? (yb < yA ? yA - 1.6 : yA + 1.6) : ya; return `<line x1="${f2(x)}" y1="${f2(y0)}" x2="${f2(x)}" y2="${f2(yb)}" stroke="${col}" stroke-width=".28"/>\n` + (inBand ? '' : `<circle cx="${f2(x)}" cy="${f2(yA)}" r=".8" fill="${col}"/>\n`); };

  // tier B (bottom at 25.6), tier A above
  const tierB = yA - 4.9;
  const still = await above('**Still at work** Strabo describes the Museum in the 20s BCE. Emperor Domitian (81–96 CE) sends scribes to Alexandria to copy books.', X(-35), 50, tierB);
  s += still.svg + lead(X(-25), yA, tierB + 1) + lead(X(88), yA, tierB + 1);
  s += `<rect x="${f2(X(81))}" y="${yA - .5}" width="${f2(X(96) - X(81))}" height="1" fill="${INK}"/>\n`;
  const e145 = await above('**145 BCE** Ptolemy VIII drives the scholars out of Alexandria.', X(-160), 46, still.top - 1.2);
  s += e145.svg + lead(X(-145), yA, e145.bottom + 1);
  const e391 = await above('**391 CE** The Serapeum temple is destroyed. Socrates Scholasticus (about 50 years later) and Eunapius (about 400 CE) describe the temple’s end; neither mentions books.', X(391) - 3, 47, tierB);
  s += e391.svg + lead(X(391), yA, tierB + 1);
  const e1200 = await above('**c. 1200** Over 550 years later, a story first appears that Caliph Omar had ordered the books burned in 642. Butler (1902) called it “a tissue of absurdities”.', 150, Ws - 150, tierB, BR);
  s += e1200.svg + lead(x1200, yA, tierB + 1, TC);

  // below
  const bTop = yA + 7.4;
  const e48 = await below('**48 BCE** In Caesar’s war in Alexandria, fire spreads from the dockyards. Dio, writing about 280 years later: storehouses of grain and of books near the docks burned. Plutarch, about 150 years later: it “spread from the dockyards and destroyed the great library” (_Caesar_ 49.3, tr. Perrin, 1919). Gellius: an accident.', x0, 64, bTop);
  s += e48.svg + lead(X(-48), yA, bTop);
  const e272 = await below('**272–273 CE** Fighting wrecks the palace quarter, “which ... had long been the abode of eminent men” (Ammianus, about 120 years later, 22.16.15, tr. Yonge, 1862). No ancient writer says what happened to the books.', X(272) - 9, 54, bTop);
  s += e272.svg + lead(X(272.5), yA, bTop);
  const e642 = await below('**642 CE** Arab conquest of Alexandria. A legend told much later sets the burning of the Library here.', X(642) - 10, 41, bTop);
  s += e642.svg + lead(X(642), yA, bTop);

  // papyrus rotting band
  const yr = Math.max(e48.bottom, e272.bottom, e642.bottom) + 2.4;
  s += `<rect x="${x0}" y="${f2(yr)}" width="${Ws - x0}" height="3.6" fill="${PAPY}"/>\n`;
  s += `<text class="${P}-ts" x="${x0 + 1.5}" y="${f2(yr + 2.6)}" style="fill:${INK}"><tspan font-weight="700">All the while:</tspan> papyrus rotted unless someone copied it again.</text>\n`;
  const H = yr + 3.8;
  const T0 = Math.min(e145.top, e1200.top, e391.top) - .4;
  return `<svg class="${P}-svg ${P}-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 ${f2(T0)} ${Ws} ${f2(H - T0)}" role="img" aria-labelledby="${P}-st-t ${P}-st-d">
<title id="${P}-st-t">What happened to the Library: a dated strip, 160 BCE to 700 CE, with 1200 CE</title>
<desc id="${P}-st-d">145 BCE: Ptolemy VIII drives the scholars out. 48 BCE: during Caesar’s war a fire spreads from the dockyards; Dio says storehouses of grain and books near the docks burned; Plutarch says it destroyed the great library; Gellius says it was an accident. Scholars still at work: Strabo in the 20s BCE; Domitian’s copyists, 81 to 96 CE. 272 to 273 CE: fighting wrecks the palace quarter; no writer says what happened to the books. 391 CE: the Serapeum temple is destroyed; no source mentions books. 642 CE: the Arab conquest; the story of a caliph’s order to burn the books first appears about 1200 and is rejected. All the while, papyrus rotted unless recopied.</desc>
${s}</svg>`;
}

// ---------- write ----------
let html = fs.readFileSync(FILE, 'utf8');
const put = (tag, svg) => { html = html.replace(new RegExp(`<!-- ${tag}:BEGIN -->[\\s\\S]*?<!-- ${tag}:END -->`), `<!-- ${tag}:BEGIN -->\n${svg}\n<!-- ${tag}:END -->`); };
put('DIAG', await diagram());
put('ROLL', await roll());
put('CHART', await chart());
put('STRIP', await strip());
fs.writeFileSync(FILE, html);
await browser.close();
console.log('ok');

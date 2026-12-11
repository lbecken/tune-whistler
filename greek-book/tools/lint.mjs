#!/usr/bin/env node
// Wine-Dark Sea — layout lint. Run after tools/build.mjs.
//
//   node tools/lint.mjs                 lint dist/book.html (whatever the last build contained)
//   node tools/lint.mjs --only cyclops  only spreads whose file path contains this text
//   node tools/lint.mjs --quiet         print only spreads with problems
//   node tools/lint.mjs path/to/book.html
//
// Checks per spread: text overflowing its box; elements outside the spread or in the bottom
// furniture zone; text in the gutter (12 mm either side of the spine); broken / missing images and
// unknown image ids; text smaller than 7 pt; word count (target 350-550). Exit code 1 on errors.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadPlaywright } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
let htmlPath = path.join(ROOT, 'dist/book.html'), only = [], quiet = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--only') only.push(...args[++i].split(','));
  else if (args[i] === '--quiet' || args[i] === '-q') quiet = true;
  else if (args[i] === '-h' || args[i] === '--help') { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).join('\n').replace(/^\/\/ ?/gm, '')); process.exit(0); }
  else htmlPath = path.resolve(args[i]);
}
if (!fs.existsSync(htmlPath)) { console.error(`lint: ${path.relative(ROOT, htmlPath)} not found — run node tools/build.mjs first`); process.exit(2); }

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1700, height: 1100 } });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 120000 }).catch(() => {});

const results = await page.evaluate(() => {
  const MM = 96 / 25.4, PT = 96 / 72;
  const TOL = 0.6 * MM;                      // tolerance for edge checks
  const FOOT = 263;                          // mm: top of the bottom furniture zone (280 - 17)
  const GUTTER = 12;                         // mm either side of the spine
  const out = [];

  const describe = el => {
    let s = el.tagName.toLowerCase();
    if (el.classList.length) s += '.' + [...el.classList].slice(0, 3).join('.');
    const t = (el.innerText || el.getAttribute('alt') || '').replace(/\s+/g, ' ').trim();
    return t ? `${s} "${t.slice(0, 38)}${t.length > 38 ? '…' : ''}"` : s;
  };
  const skip = el => el.closest('.furniture, svg, .allow-overflow');
  const intentionalBleed = el => el.closest('.bleed, .bleed-L, .bleed-R, .bleed-x, .hero, [data-bleed], .to-top, .to-bottom');
  const hasOwnText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const textRects = el => {
    const rects = [];
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 0.5 && q.height > 0.5) rects.push(q);
    }
    return rects;
  };

  // text line rects trimmed to 1 em around the line centre (display fonts have tall content areas)
  const inkRects = el => {
    const fsz = parseFloat(getComputedStyle(el).fontSize);
    return textRects(el).map(r => { const c = (r.top + r.bottom) / 2, h = Math.min(r.height, fsz) / 2; return { left: r.left, right: r.right, top: c - h, bottom: c + h }; });
  };

  for (const sec of document.querySelectorAll('section.spread')) {
    const file = sec.dataset.file;
    const S = sec.getBoundingClientRect();
    const single = sec.classList.contains('single');
    const furniture = !!sec.querySelector(':scope > .furniture');
    const problems = [];
    const add = (level, kind, el, extra = '') => {
      const key = level + kind + (el ? describe(el) : '') + extra;
      if (!problems.some(p => p.key === key)) problems.push({ key, level, kind, what: (el ? describe(el) : '') + (extra ? ` ${extra}` : '') });
    };
    const all = [...sec.querySelectorAll('*')].filter(el => !skip(el));

    // 1. overflow: content taller than a box whose height is fixed by the layout.
    //    (Glyphs poking out of tight display line-heights are not overflow: we compare the box with
    //    the height it would take if it were free to grow.)
    const over = [];
    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.display === 'inline' || cs.display === 'contents' || el.tagName === 'IMG') continue;
      if (!el.innerText || !el.innerText.trim()) continue;
      if (el.scrollHeight - el.clientHeight <= 1.5) continue;
      const h0 = el.getBoundingClientRect().height;
      const saved = el.getAttribute('style');
      el.style.setProperty('height', 'auto', 'important'); el.style.setProperty('min-height', '0', 'important');
      el.style.setProperty('max-height', 'none', 'important'); el.style.setProperty('flex', '0 0 auto', 'important');
      el.style.setProperty('align-self', 'start', 'important');
      if (cs.columnCount !== 'auto') el.style.setProperty('column-fill', 'auto', 'important');
      const h1 = el.getBoundingClientRect().height;
      if (saved === null) el.removeAttribute('style'); else el.setAttribute('style', saved);
      if (cs.columnCount !== 'auto') continue; // multi-column: checked below
      if (h1 - h0 > 1.5) over.push({ el, d: h1 - h0 });
    }
    for (const o of over) {
      if (over.some(p => p !== o && o.el.contains(p.el))) continue; // a descendant explains it
      add('ERROR', 'overflow', o.el, `(+${(o.d / MM).toFixed(1)} mm)`);
    }
    // text wider than its own box (long words in narrow boxes)
    for (const el of all) {
      if (!hasOwnText(el)) continue;
      const r = el.getBoundingClientRect();
      if (textRects(el).some(q => q.right > r.right + TOL && getComputedStyle(el).whiteSpace !== 'nowrap')) add('ERROR', 'overflow', el, '(text wider than its box)');
    }
    // multi-column text that spills into an extra column to the right
    for (const el of sec.querySelectorAll('.text.cols-2, .text.cols-3, ol.legend.cols-2, ol.legend.cols-3')) {
      const r = el.getBoundingClientRect();
      const last = [...el.querySelectorAll('p, li, h3')].pop();
      if (last) { const lr = last.getBoundingClientRect(); if (lr.right > r.right + TOL || lr.bottom > r.bottom + TOL) add('ERROR', 'overflow', el, '(text runs past the last column)'); }
    }

    // 2. outside the spread / into the furniture zone
    for (const el of all) {
      if (intentionalBleed(el)) continue;
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      const r = { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
      for (const q of inkRects(el)) { r.left = Math.min(r.left, q.left); r.right = Math.max(r.right, q.right); r.top = Math.min(r.top, q.top); r.bottom = Math.max(r.bottom, q.bottom); }
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      const own = hasOwnText(el) || el.tagName === 'IMG';
      if (!own && el.children.length) continue; // containers: check their contents instead
      if (r.left < S.left - TOL || r.right > S.right + TOL || r.top < S.top - TOL || r.bottom > S.bottom + TOL) add('ERROR', 'outside', el, '(extends beyond the trim)');
      else if (furniture && r.bottom > S.top + FOOT * MM + TOL) add('ERROR', 'foot-zone', el, `(bottom at ${((r.bottom - S.top) / MM).toFixed(1)} mm; limit ${FOOT} mm)`);
      else if (hasOwnText(el) && parseFloat(cs.fontSize) < 48 * PT && (r.left < S.left + 12 * MM - TOL || r.right > S.right - 12 * MM + TOL || r.top < S.top + 13 * MM - TOL)) add('WARN', 'margin', el, '(text outside the margins)');
    }

    // 3. text in the gutter
    if (!single) {
      const g0 = S.left + (216 - GUTTER) * MM, g1 = S.left + (216 + GUTTER) * MM;
      for (const el of all) {
        if (!hasOwnText(el)) continue;
        if (el.closest('.map-missing')) continue;
        for (const q of textRects(el)) if (q.right > g0 + 0.3 && q.left < g1 - 0.3) { add('ERROR', 'gutter', el); break; }
      }
      // text inside inlined SVG maps and diagrams (generate spread-wide maps with the map tool's gutter option)
      for (const t of sec.querySelectorAll('svg text')) {
        if (t.closest('.furniture') || !t.textContent.trim()) continue;
        const q = t.getBoundingClientRect();
        if (q.width && q.right > g0 + 0.3 && q.left < g1 - 0.3) add('ERROR', 'gutter', null, `svg text "${t.textContent.trim().slice(0, 30)}" in ${t.closest('[data-svg]')?.getAttribute('data-svg') || 'inline SVG'}`);
      }
    }

    // 3b. collisions: text of one block printed over text of another block
    {
      const tops = [...sec.children].filter(c => !c.classList.contains('furniture'));
      const boxes = [];
      tops.forEach((top, i) => {
        for (const el of [top, ...top.querySelectorAll('*')]) {
          if (skip(el) || !hasOwnText(el)) continue;
          // use the ink band (~0.75 em around the line centre), not the font's tall content area
          const fsz = parseFloat(getComputedStyle(el).fontSize);
          for (const r of textRects(el)) { const c = (r.top + r.bottom) / 2, h = Math.min(r.height, fsz * 0.75) / 2; boxes.push({ i, el, q: { left: r.left, right: r.right, top: c - h, bottom: c + h } }); }
        }
      });
      const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const seen = new Set();
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const A = boxes[a], B = boxes[b];
        if (A.i === B.i || !hit(A.q, B.q)) continue;
        const k = A.i + '/' + B.i; if (seen.has(k)) continue; seen.add(k);
        add('ERROR', 'collision', A.el, `overlaps ${describe(B.el)}`);
      }
    }

    // 4. images
    for (const img of sec.querySelectorAll('img')) {
      if (img.dataset.imgUnknown) add('ERROR', 'image-id', img, `(unknown id "${img.dataset.imgUnknown}")`);
      else if (!img.getAttribute('src')) add('ERROR', 'image', img, '(no src)');
      else if (!img.complete || img.naturalWidth === 0) add('ERROR', 'image', img, `(broken: ${img.getAttribute('src')})`);
      else {
        // resolution check: effective ppi when printed
        const r = img.getBoundingClientRect();
        const fit = getComputedStyle(img).objectFit;
        const scale = fit === 'cover' ? Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight) : Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
        const ppi = 96 / scale;
        if (r.width > 20 * MM && ppi < 150) add('WARN', 'low-res', img, `(${Math.round(ppi)} ppi)`);
      }
    }
    for (const m of sec.querySelectorAll('.map-missing')) add('WARN', 'map', m, '(SVG not generated yet)');

    // 5. tiny text
    for (const el of all) {
      if (!hasOwnText(el)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize) / PT;
      if (fs < 6.95) add('ERROR', 'tiny-text', el, `(${fs.toFixed(1)} pt)`);
    }

    // 6. word count (furniture and SVG excluded)
    const clone = sec.cloneNode(true);
    clone.querySelectorAll('.furniture, svg, style, script').forEach(n => n.remove());
    const words = (clone.textContent.match(/[\p{L}\p{N}][\p{L}\p{N}’'\-]*/gu) || []).length;
    const opener = sec.classList.contains('opener') || sec.classList.contains('single') || sec.dataset.furniture === 'none';
    const map = !!sec.querySelector('.map');
    if (!opener && !map && (words < 350 || words > 550)) add('WARN', 'words', null, `${words} words (target 350–550)`);
    out.push({ file, pages: sec.dataset.pages, words, problems: problems.map(({ key, ...p }) => p) });
  }
  return out;
});
await browser.close();

let errors = 0, warns = 0, shown = 0;
for (const r of results) {
  if (only.length && !only.some(o => r.file.includes(o))) continue;
  const e = r.problems.filter(p => p.level === 'ERROR').length, w = r.problems.length - e;
  errors += e; warns += w;
  if (quiet && !r.problems.length) continue;
  shown++;
  const status = e ? `${e} error${e > 1 ? 's' : ''}` : w ? `${w} warning${w > 1 ? 's' : ''}` : 'ok';
  console.log(`${r.file.padEnd(34)} p.${String(r.pages).padEnd(8)} ${String(r.words).padStart(4)} words  ${status}`);
  for (const p of r.problems) console.log(`   ${p.level === 'ERROR' ? 'ERROR' : 'warn '} ${p.kind.padEnd(10)} ${p.what}`);
}
console.log(`lint: ${results.length} spread(s), ${errors} error(s), ${warns} warning(s)`);
process.exit(errors ? 1 : 0);

// Diagram 2 "How to read a scroll without opening it" for p8-c44-s2 (Chapter 44, spread 2).
// Inline SVG, 1 unit = 1 mm, drawn for c13 / c24e (190 mm wide).
// Five stages exactly as the Chapter 44 log's "Safe for the diagram 2" table gives them:
// fixturing -> synchrotron X-ray scanning -> virtual unwrapping (segmentation, mesh, flattening)
// -> ink detection on microscopic patches -> papyrologists read and cross-check.
// Numbers only from the table: ESRF BM18, 2.4 µm, 78 keV; 31 wraps; about 25 hours of manual
// annotation per wrap; nine papyrologists. No readable Greek anywhere: grey strokes only.

export const P = 'p8c44s2';
const W = 190;
export const DH = 92.4;
const FS = 2.6, LH = 3.12, CW = 0.5 * FS;
const f = (n) => (+n).toFixed(2);

// column geometry
const COLS = [
  { w: 27, n: 1, t: 'Fixturing' },
  { w: 39, n: 2, t: 'X-ray scanning' },
  { w: 48, n: 3, t: 'Virtual unwrapping' },
  { w: 33, n: 4, t: 'Ink detection' },
  { w: 27, n: 5, t: 'Reading' },
];
const GAP = (W - COLS.reduce((a, c) => a + c.w, 0)) / (COLS.length - 1);
let acc = 0;
for (const c of COLS) { c.x = acc; acc += c.w + GAP; }

// tiny deterministic noise
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function wrapText(s, maxW) {
  const words = s.split(' ');
  const lines = []; let cur = '';
  const len = (t) => t.replace(/<[^>]+>/g, '').length * CW;
  for (const w of words) {
    if (cur && len(cur + ' ' + w) > maxW) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}
function para(x, y, w, s, cls = 'tx') {
  // s may contain <b>…</b> runs that never wrap across lines
  const out = [];
  const lines = wrapText(s, w);
  lines.forEach((l, i) => {
    const body = l.replace(/<b>/g, `<tspan class="${P}-b">`).replace(/<\/b>/g, '</tspan>')
      .replace(/<i>/g, `<tspan class="${P}-i">`).replace(/<\/i>/g, '</tspan>');
    out.push(`<text class="${P}-${cls}" x="${f(x)}" y="${f(y + i * LH)}">${body}</text>`);
  });
  return { svg: out.join('\n'), h: lines.length * LH, n: lines.length };
}

// a lumpy closed path around a rounded rectangle (the charred roll seen from the side)
function lumpyRoll(cx, cy, w, h) {
  const pts = [];
  const N = 64;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    // superellipse
    const c = Math.cos(a), s = Math.sin(a);
    const ex = 4;
    let x = Math.sign(c) * Math.pow(Math.abs(c), 2 / ex) * w / 2;
    let y = Math.sign(s) * Math.pow(Math.abs(s), 2 / ex) * h / 2;
    const k = 1 + (rnd() - 0.5) * 0.07;
    x *= k; y *= 1 + (rnd() - 0.5) * 0.025;
    pts.push([cx + x, cy + y]);
  }
  return 'M' + pts.map((p) => p.map(f).join(' ')).join(' L') + ' Z';
}

// crushed, irregular spiral (cross-section of a squashed roll)
function crushedSpiral(cx, cy, scale, wraps, hiWrap) {
  const segs = [];
  let hi = [];
  const per = 90;
  const N = wraps * per;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const th = (i / per) * Math.PI * 2;
    let r = 0.35 + 1.0 * (i / per);
    r *= 1 + 0.07 * Math.sin(3 * th + 1.3) + 0.05 * Math.sin(5 * th + 0.4) + 0.03 * Math.sin(11 * th);
    let x = r * Math.cos(th) * 1.25;
    let y = r * Math.sin(th) * 0.42;
    // bend and shear: the roll was crushed unevenly
    y += 0.018 * x * x - 0.06 * x;
    x += 0.12 * y;
    pts.push([cx + x * scale, cy + y * scale]);
  }
  const path = (a) => 'M' + a.map((p) => p.map(f).join(' ')).join(' L');
  const a0 = hiWrap * per, a1 = (hiWrap + 1) * per;
  return { all: path(pts), hi: path(pts.slice(a0, a1 + 1)), outer: pts.slice(N - per) };
}

function arrowRight(x, y) {
  return `<path class="${P}-ar" d="M${f(x)} ${f(y - 2.2)} L${f(x + 2.6)} ${f(y)} L${f(x)} ${f(y + 2.2)} Z"/>`;
}
function arrowDown(x, y, len) {
  return `<line class="${P}-al" x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y + len - 1.4)}"/>` +
    `<path class="${P}-ah" d="M${f(x - 1.2)} ${f(y + len - 1.6)} L${f(x)} ${f(y + len)} L${f(x + 1.2)} ${f(y + len - 1.6)} Z"/>`;
}

export function diagramSVG() {
  const s = [];
  s.push(`<svg class="${P}-dg" viewBox="0 0 ${W} ${DH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${P}-dgt ${P}-dgd">`);
  s.push(`<title id="${P}-dgt">How to read a scroll without opening it (simplified)</title>`);
  s.push(`<desc id="${P}-dgd">Five stages, simplified. 1 Fixturing: the closed roll is fixed in a holder. 2 Synchrotron X-ray scanning: X-rays pass through the closed roll; the scan of PHerc. 1667 was made at ESRF BM18, Grenoble, with 2.4 µm pixels and 78 keV. 3 Virtual unwrapping: each wrap is traced through the 3-D scan (segmentation), turned into a mesh and flattened; PHerc. 1667 has 31 wraps; about 25 hours of manual annotation per wrap. 4 Ink detection: machine-learning models mark where ink lies, patch by microscopic patch; they are not trained on letters or words. 5 Reading: nine papyrologists read the letters and cross-check. The computer marks ink; people read the text.</desc>`);
  s.push(`<defs><clipPath id="${P}-c4"><rect x="${f(COLS[3].x + 1)}" y="12" width="${f(COLS[3].w - 2)}" height="34"/></clipPath></defs>`);

  const TOP = 11, DRAW_B = 58, TXT_Y = 61.6;
  // headers, separators, text
  COLS.forEach((c, i) => {
    s.push(`<circle class="${P}-nb" cx="${f(c.x + 2.7)}" cy="3.4" r="2.7"/>`);
    s.push(`<text class="${P}-nbt" x="${f(c.x + 2.7)}" y="4.55" text-anchor="middle">${c.n}</text>`);
    s.push(`<text class="${P}-hd" x="${f(c.x + 6.6)}" y="4.6">${c.t}</text>`);
    s.push(`<line class="${P}-hr" x1="${f(c.x)}" y1="8.2" x2="${f(c.x + c.w)}" y2="8.2"/>`);
    if (i < COLS.length - 1) s.push(arrowRight(c.x + c.w + GAP / 2 - 1.3, 33));
  });

  // ---------- 1 fixturing ----------
  {
    const c = COLS[0], cx = c.x + 9.2;
    // holder: a fitted case (cut-away) on a base
    s.push(`<rect class="${P}-base" x="${f(cx - 9)}" y="54" width="18" height="2.2" rx=".6"/>`);
    s.push(`<rect class="${P}-pin" x="${f(cx - 1.2)}" y="50.5" width="2.4" height="3.6"/>`);
    s.push(`<path class="${P}-case" d="M${f(cx - 7.2)} 50.5 L${f(cx - 7.2)} 16 Q${f(cx - 7.2)} 13.5 ${f(cx - 4.7)} 13.5 L${f(cx + 4.7)} 13.5 Q${f(cx + 7.2)} 13.5 ${f(cx + 7.2)} 16 L${f(cx + 7.2)} 50.5 Z"/>`);
    s.push(`<path class="${P}-roll" d="${lumpyRoll(cx, 32.2, 11, 33)}"/>`);
    for (let k = 0; k < 9; k++) {
      const yy = 18 + k * 3.6 + (rnd() - 0.5) * 1.2;
      s.push(`<path class="${P}-rtex" d="M${f(cx - 4.5)} ${f(yy)} Q${f(cx)} ${f(yy + (rnd() - 0.5) * 1.6)} ${f(cx + 4.3)} ${f(yy + (rnd() - 0.5))}"/>`);
    }
    const lx = cx + 9;
    s.push(`<line class="${P}-ld" x1="${f(cx + 3)}" y1="23.6" x2="${f(lx - 0.6)}" y2="23.6"/>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="22.6">closed</text>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="25.7">roll</text>`);
    s.push(`<line class="${P}-ld" x1="${f(cx + 7.2)}" y1="44.6" x2="${f(lx - 0.6)}" y2="44.6"/>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="45.5">holder</text>`);
    s.push(para(c.x, TXT_Y, c.w, 'The roll stays closed. It is fixed in a holder so it can be scanned.').svg);
  }

  // ---------- 2 synchrotron scanning ----------
  {
    const c = COLS[1];
    const rx = c.x + 7.6, ry = 31;
    // ring (simplified), seen at an angle, on the left; the beam runs straight through the roll to a detector
    s.push(`<ellipse class="${P}-ring" cx="${f(rx)}" cy="${f(ry)}" rx="7" ry="11"/>`);
    s.push(`<ellipse class="${P}-ringi" cx="${f(rx)}" cy="${f(ry)}" rx="5" ry="8.6"/>`);
    s.push(`<text class="${P}-sm" x="${f(rx)}" y="${f(ry + 16)}" text-anchor="middle">synchrotron</text>`);
    const rollX = c.x + 27.8, rollY = 31, detX = c.x + 36.4;
    s.push(`<path class="${P}-beam" d="M${f(rx + 7.2)} ${f(ry)} L${f(rollX - 2.5)} ${f(ry)}"/>`);
    s.push(`<path class="${P}-beam2" d="M${f(rollX + 2.5)} ${f(ry)} L${f(detX)} ${f(ry)}"/>`);
    s.push(`<path class="${P}-roll" d="${lumpyRoll(rollX, rollY, 4.6, 13)}"/>`);
    s.push(`<rect class="${P}-base" x="${f(rollX - 4)}" y="${f(rollY + 7)}" width="8" height="1.4" rx=".4"/>`);
    s.push(`<rect class="${P}-det" x="${f(detX)}" y="${f(rollY - 7)}" width="1.8" height="14" rx=".3"/>`);
    s.push(`<text class="${P}-lbx" x="${f((rx + 7.2 + rollX - 2.5) / 2)}" y="${f(ry - 1.6)}" text-anchor="middle">X-rays</text>`);
    s.push(`<text class="${P}-lb" x="${f(rollX)}" y="${f(rollY - 9.2)}" text-anchor="middle">closed roll</text>`);
    s.push(`<text class="${P}-lb" x="${f(c.x + c.w)}" y="${f(rollY + 14.6)}" text-anchor="end">detector</text>`);
    s.push(`<text class="${P}-simp" x="${f(c.x)}" y="${f(DRAW_B - 0.4)}">simplified, not to scale</text>`);
    s.push(para(c.x, TXT_Y, c.w, 'A synchrotron, a giant ring-shaped machine, makes very bright X-rays that pass through the closed roll. <b>PHerc. 1667:</b> ESRF BM18, Grenoble; 2.4 µm pixels, 78 keV.').svg);
  }

  // ---------- 3 virtual unwrapping ----------
  {
    const c = COLS[2];
    const sx = c.x + 13.5, sy = 19.5;
    const sp = crushedSpiral(sx, sy, 1.18, 8, 5);
    // outer charcoal mass
    s.push(`<path class="${P}-sbg" d="${sp.all}"/>`);
    s.push(`<path class="${P}-sp" d="${sp.all}"/>`);
    s.push(`<path class="${P}-sph" d="${sp.hi}"/>`);
    // mesh patch (warped grid)
    const mx = c.x + 3.5, my = 33.5, mw = 20, mh = 8.4;
    const warp = (u, v) => [mx + u * mw + Math.sin(v * 3.1 + u * 2) * 1.0, my + v * mh + Math.sin(u * 5.5) * 1.3];
    const ml = [];
    for (let i = 0; i <= 6; i++) { const a = []; for (let j = 0; j <= 4; j++) a.push(warp(i / 6, j / 4)); ml.push('M' + a.map((p) => p.map(f).join(' ')).join(' L')); }
    for (let j = 0; j <= 4; j++) { const a = []; for (let i = 0; i <= 12; i++) a.push(warp(i / 12, j / 4)); ml.push('M' + a.map((p) => p.map(f).join(' ')).join(' L')); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = warp(i / 6, j / 4), b = warp((i + 1) / 6, (j + 1) / 4); ml.push(`M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`); }
    s.push(`<path class="${P}-mesh" d="${ml.join(' ')}"/>`);
    // flattened sheet
    const fx = c.x + 2.5, fy = 48.5, fw = 23, fh = 7.2;
    s.push(`<rect class="${P}-sheet" x="${f(fx)}" y="${f(fy)}" width="${fw}" height="${fh}"/>`);
    s.push(`<rect class="${P}-sheeth" x="${f(fx)}" y="${f(fy)}" width="${fw}" height="${fh}"/>`);
    // arrows between the three sub-steps
    s.push(arrowDown(c.x + 13.5, 25.6, 6.6));
    s.push(arrowDown(c.x + 13.5, 43.5, 4.6));
    // sub-labels at right
    const lx = c.x + 28.4;
    s.push(`<text class="${P}-lbb" x="${f(lx)}" y="18.6">Segmentation</text>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="21.7">one wrap traced</text>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="24.8">through the scan</text>`);
    s.push(`<text class="${P}-lbb" x="${f(lx)}" y="37.4">Mesh</text>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="40.5">a digital surface</text>`);
    s.push(`<text class="${P}-lbb" x="${f(lx)}" y="51.6">Flattening</text>`);
    s.push(`<text class="${P}-lb" x="${f(lx)}" y="54.7">laid out flat</text>`);
    s.push(`<text class="${P}-simp" x="${f(c.x)}" y="${f(DRAW_B + 1.6)}">simplified; PHerc. 1667 has 31 wraps</text>`);
    s.push(para(c.x, TXT_Y + 1.2, c.w, 'Each wrap of papyrus is traced through the 3-D scan, turned into a mesh and flattened, like peeling the layers apart on screen. <b>PHerc. 1667:</b> 31 wraps, and about 25 hours of manual annotation per wrap.').svg);
  }

  // ---------- 4 ink detection ----------
  {
    const c = COLS[3];
    const gx = c.x + 2, gy = 13, n = 9, cell = (c.w - 4) / n, rows = 6;
    // probability field (blobs, no letters): grey levels per tiny patch
    const blobs = [[0.22, 0.3], [0.5, 0.62], [0.78, 0.35], [0.36, 0.86]];
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / rows;
      let p = 0;
      for (const [bu, bv] of blobs) p += Math.exp(-(((u - bu) / 0.13) ** 2 + ((v - bv) / 0.2) ** 2));
      p = Math.min(1, p * 0.95 + rnd() * 0.12);
      s.push(`<rect class="${P}-pt" x="${f(gx + i * cell)}" y="${f(gy + j * cell)}" width="${f(cell)}" height="${f(cell)}" fill-opacity="${(0.08 + 0.82 * p).toFixed(2)}"/>`);
    }
    for (let i = 0; i <= n; i++) s.push(`<line class="${P}-gl" x1="${f(gx + i * cell)}" y1="${f(gy)}" x2="${f(gx + i * cell)}" y2="${f(gy + rows * cell)}"/>`);
    for (let j = 0; j <= rows; j++) s.push(`<line class="${P}-gl" x1="${f(gx)}" y1="${f(gy + j * cell)}" x2="${f(gx + n * cell)}" y2="${f(gy + j * cell)}"/>`);
    // magnified single patch
    const px = gx + 5 * cell, py = gy + 3 * cell;
    s.push(`<rect class="${P}-pick" x="${f(px)}" y="${f(py)}" width="${f(cell)}" height="${f(cell)}"/>`);
    const zx = c.x + 9, zy = 40.5, zs = 11;
    s.push(`<line class="${P}-zl" x1="${f(px)}" y1="${f(py + cell)}" x2="${f(zx)}" y2="${f(zy)}"/>`);
    s.push(`<line class="${P}-zl" x1="${f(px + cell)}" y1="${f(py + cell)}" x2="${f(zx + zs)}" y2="${f(zy)}"/>`);
    s.push(`<rect class="${P}-zoom" x="${f(zx)}" y="${f(zy)}" width="${zs}" height="${zs}"/>`);
    // papyrus fibres inside the zoomed patch
    for (let k = 1; k < 7; k++) s.push(`<line class="${P}-fib" x1="${f(zx + 0.3)}" y1="${f(zy + k * zs / 7)}" x2="${f(zx + zs - 0.3)}" y2="${f(zy + k * zs / 7 + (rnd() - 0.5) * 0.6)}"/>`);
    s.push(`<text class="${P}-q" x="${f(zx + zs / 2)}" y="${f(zy + zs / 2 + 1.3)}" text-anchor="middle">ink?</text>`);
    s.push(`<text class="${P}-lb" x="${f(zx + zs + 1.6)}" y="${f(zy + 3.6)}">one tiny</text>`);
    s.push(`<text class="${P}-lb" x="${f(zx + zs + 1.6)}" y="${f(zy + 6.7)}">patch</text>`);
    s.push(para(c.x, TXT_Y, c.w, 'Machine-learning models mark where ink lies, patch by microscopic patch. They are not trained on letters or words.').svg);
  }

  // ---------- 5 reading ----------
  {
    const c = COLS[4];
    const sx = c.x + 1, sy = 12.5, sw = c.w - 2, sh = 24;
    s.push(`<rect class="${P}-sheet" x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}"/>`);
    // two columns of neutral grey strokes (no letters)
    const colW = (sw - 5) / 2;
    for (let cc = 0; cc < 2; cc++) {
      for (let k = 0; k < 9; k++) {
        const x0 = sx + 1.6 + cc * (colW + 1.8);
        const len = colW * (0.62 + rnd() * 0.38);
        const yy = sy + 2.4 + k * 2.4;
        // a broken stroke, like a line of damaged writing
        const cut = x0 + len * (0.3 + rnd() * 0.4);
        s.push(`<line class="${P}-st" x1="${f(x0)}" y1="${f(yy)}" x2="${f(cut - 0.5)}" y2="${f(yy)}"/>`);
        s.push(`<line class="${P}-st" x1="${f(cut + 0.6)}" y1="${f(yy)}" x2="${f(x0 + len)}" y2="${f(yy)}"/>`);
      }
    }
    // nine readers
    for (let k = 0; k < 9; k++) {
      const col = k % 5, row = Math.floor(k / 5);
      const hx = c.x + 3.2 + col * 5.15 + (row ? 2.6 : 0), hy = 40.2 + row * 7.6;
      s.push(`<circle class="${P}-hd2" cx="${f(hx)}" cy="${f(hy)}" r="1.25"/>`);
      s.push(`<path class="${P}-hd2" d="M${f(hx - 2)} ${f(hy + 4.4)} Q${f(hx - 2)} ${f(hy + 1.6)} ${f(hx)} ${f(hy + 1.6)} Q${f(hx + 2)} ${f(hy + 1.6)} ${f(hx + 2)} ${f(hy + 4.4)} Z"/>`);
    }
    s.push(`<text class="${P}-lb" x="${f(c.x + c.w / 2)}" y="${f(DRAW_B - 0.6)}" text-anchor="middle">nine papyrologists</text>`);
    s.push(para(c.x, TXT_Y, c.w, 'People read the letters. Nine papyrologists read and cross-checked PHerc. 1667.').svg);
  }

  // ---------- who does what (bottom band) ----------
  const by = 78.6;
  const c4 = COLS[3], c5 = COLS[4];
  s.push(`<rect class="${P}-tagc" x="${f(c4.x)}" y="${by}" width="${c4.w}" height="7.6" rx=".8"/>`);
  s.push(`<text class="${P}-tagt" x="${f(c4.x + c4.w / 2)}" y="${f(by + 3.1)}" text-anchor="middle">The computer asks:</text>`);
  s.push(`<text class="${P}-tagt" x="${f(c4.x + c4.w / 2)}" y="${f(by + 6.1)}" text-anchor="middle">where is there ink?</text>`);
  s.push(`<rect class="${P}-tagp" x="${f(c5.x)}" y="${by}" width="${c5.w}" height="7.6" rx=".8"/>`);
  s.push(`<text class="${P}-tagtp" x="${f(c5.x + c5.w / 2)}" y="${f(by + 3.1)}" text-anchor="middle">People ask:</text>`);
  s.push(`<text class="${P}-tagtp" x="${f(c5.x + c5.w / 2)}" y="${f(by + 6.1)}" text-anchor="middle">what does it say?</text>`);
  s.push(`<line class="${P}-hr" x1="0" y1="${f(86.6)}" x2="${W}" y2="${f(86.6)}"/>`);
  s.push(`<text class="${P}-nt" x="0" y="${f(90.6)}"><tspan class="${P}-b">No single machine turns a scan into Greek.</tspan> Stages as in the 2026 preprint on PHerc. 1667; drawings simplified, no real text shown.</text>`);
  s.push(`</svg>`);
  return s.join('\n');
}

export const DIAGRAM_CSS = `
    .${P} svg.${P}-dg { display: block; width: 100%; height: auto; overflow: visible; }
    .${P} svg.${P}-dg text { font-family: var(--f-sans); fill: var(--ink); }
    .${P} svg.${P}-dg .${P}-tx { font-size: ${FS}px; }
    .${P} svg.${P}-dg .${P}-b { font-weight: 700; }
    .${P} svg.${P}-dg .${P}-i { font-style: italic; }
    .${P} svg.${P}-dg .${P}-hd { font-size: 3.3px; font-weight: 700; }
    .${P} svg.${P}-dg .${P}-nb { fill: var(--accent); }
    .${P} svg.${P}-dg .${P}-nbt { font-size: 3.3px; font-weight: 700; fill: var(--paper); }
    .${P} svg.${P}-dg .${P}-hr { stroke: var(--accent); stroke-width: .35; }
    .${P} svg.${P}-dg .${P}-ar { fill: var(--accent); }
    .${P} svg.${P}-dg .${P}-al { stroke: var(--ink-soft); stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-ah { fill: var(--ink-soft); }
    .${P} svg.${P}-dg .${P}-lb { font-size: 2.5px; fill: var(--ink-soft); }
    .${P} svg.${P}-dg .${P}-lbb { font-size: 2.5px; font-weight: 700; }
    .${P} svg.${P}-dg .${P}-lbx { font-size: 2.5px; font-weight: 700; fill: #B5532A; }
    .${P} svg.${P}-dg .${P}-sm { font-size: 2.5px; font-style: italic; fill: var(--ink-soft); }
    .${P} svg.${P}-dg .${P}-simp { font-size: 2.5px; font-style: italic; fill: var(--accent); }
    .${P} svg.${P}-dg .${P}-ld { stroke: var(--ink-soft); stroke-width: .2; }
    .${P} svg.${P}-dg .${P}-base { fill: #9A938A; }
    .${P} svg.${P}-dg .${P}-pin { fill: #B8B2A8; }
    .${P} svg.${P}-dg .${P}-case { fill: #E4DED2; fill-opacity: .55; stroke: #7C766D; stroke-width: .3; stroke-dasharray: 1 .6; }
    .${P} svg.${P}-dg .${P}-roll { fill: #3A332E; stroke: #1E1A17; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-rtex { fill: none; stroke: #5E554D; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-ring { fill: none; stroke: #8E8A84; stroke-width: 2.2; }
    .${P} svg.${P}-dg .${P}-ringi { fill: none; stroke: #B9B4AC; stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-beam { fill: none; stroke: #B5532A; stroke-width: .9; }
    .${P} svg.${P}-dg .${P}-beam2 { fill: none; stroke: #B5532A; stroke-width: .5; stroke-dasharray: .9 .6; }
    .${P} svg.${P}-dg .${P}-det { fill: #6F6A62; }
    .${P} svg.${P}-dg .${P}-rot { fill: none; stroke: var(--ink-soft); stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-sbg { fill: #CFC6B6; stroke: none; }
    .${P} svg.${P}-dg .${P}-sp { fill: none; stroke: #2E2620; stroke-width: .42; stroke-linejoin: round; }
    .${P} svg.${P}-dg .${P}-sph { fill: none; stroke: var(--accent); stroke-width: .95; stroke-linecap: round; }
    .${P} svg.${P}-dg .${P}-mesh { fill: none; stroke: var(--accent); stroke-width: .22; }
    .${P} svg.${P}-dg .${P}-sheet { fill: #D9CBAE; stroke: #8C7A5C; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-sheeth { fill: none; stroke: var(--accent); stroke-width: .6; }
    .${P} svg.${P}-dg .${P}-pt { fill: #1E1A17; }
    .${P} svg.${P}-dg .${P}-gl { stroke: #F5EFE2; stroke-width: .12; }
    .${P} svg.${P}-dg .${P}-pick { fill: none; stroke: #B5532A; stroke-width: .45; }
    .${P} svg.${P}-dg .${P}-zl { stroke: #B5532A; stroke-width: .2; stroke-dasharray: .6 .4; }
    .${P} svg.${P}-dg .${P}-zoom { fill: #D9CBAE; stroke: #B5532A; stroke-width: .45; }
    .${P} svg.${P}-dg .${P}-fib { stroke: #A8957A; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-q { font-size: 2.8px; font-weight: 700; fill: #B5532A; }
    .${P} svg.${P}-dg .${P}-st { stroke: #8A8580; stroke-width: .75; stroke-linecap: round; }
    .${P} svg.${P}-dg .${P}-hd2 { fill: var(--ink-soft); }
    .${P} svg.${P}-dg .${P}-tagc { fill: #E4DED2; stroke: #8E8A84; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-tagp { fill: var(--accent); }
    .${P} svg.${P}-dg .${P}-tagt { font-size: 2.5px; font-weight: 700; }
    .${P} svg.${P}-dg .${P}-tagtp { font-size: 2.5px; font-weight: 700; fill: var(--paper); }
    .${P} svg.${P}-dg .${P}-nt { font-size: 2.55px; fill: var(--ink-soft); }`;

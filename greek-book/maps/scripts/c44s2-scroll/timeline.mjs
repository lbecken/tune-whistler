// Timeline strip for p8-c44-s2, continuing spread 1's "Two and a half centuries of digging"
// (copied from /tmp/claude-0/s/569447175945/scratchpad/w44s1/timeline.mjs and adapted; same look).
// Inline SVG, 1 unit = 1 mm, spans c1 / c24e (408 mm).
// Left page: 1940 -> 2014 over x 0..190 (ten-year ticks). Right page, MAGNIFIED: 2014 -> 2028 over
// x 218..400 (one-year ticks), then an open dashed end. Rows: the Chapter 44 log's "Safe for the
// timeline" table from 1949 on (the rows spread 1 did not print).

export const PREFIX = 'p8c44s2';
const P = PREFIX;
const W = 408, LEFT = [0, 190], RIGHT = [218, 408];
const L0 = 1940, L1 = 2014, R0 = 2014, R1 = 2028, RX1 = 400;
const KL = 190 / (L1 - L0), KR = (RX1 - RIGHT[0]) / (R1 - R0);
export const x = (y, page) => ((page === 'L' || (page !== 'R' && y < L1)) ? (y - L0) * KL : RIGHT[0] + (y - R0) * KR);

const FS = 2.6, LH = 3.05, CW = 0.49 * FS;
const AX_T = 28.4, AX_B = 33.0;
const TIERS = {
  B: { top: 18.7, side: 'up' },
  C: { top: 35.0, side: 'dn' },
  A: { top: 8.9, side: 'up' },
  D: { top: 44.9, side: 'dn' },
};
export const H = 54.6;

export const ENTRIES = [
  { y: 1949, t: '1949', lines: ['Libby tests radiocarbon dating', 'on objects of known age'] },
  { y: 2015, t: '2015', lines: ['Griffin Warrior grave'], xr: '3' },
  { y: 2017, t: '2017', lines: ['First ancient-DNA study of', 'Minoans and Mycenaeans'], xr: '2–3', xrPlural: true },
  { y: 2022, t: '2022', lines: ['Himera soldiers’ DNA reveals', 'unrecorded foreign fighters'], xr: '23' },
  { y: 2023, t: '2023', fixed: true, lines: ['First word (“purple”) read', 'inside a closed Herculaneum roll'] },
  { y: 2025, t: '2025', fixed: true, lines: ['First title read', 'inside a closed roll'] },
  { y: 2026, t: '2026', fixed: true, lines: ['A damaged scroll core', 'read end to end (preprint)'] },
];

const strip = (s) => s.replace(/<[^>]+>/g, '');
// reserved: title block (left, tiers A/B), the "previous pages" bracket (left, tier B), the open end (right)
const RESERVED = [
  { tier: 'A', x0: 0, x1: 150 },
  { tier: 'B', x0: x(1951) - 1, x1: x(1995) + 1 },
  { tier: 'A', x0: 362, x1: 408 }, { tier: 'C', x0: 384, x1: 408 },
];
function wrap(e, maxc) {
  if (e.fixed) return e.lines;
  const words = e.lines.join(' ').split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const lim = maxc - (lines.length === 0 ? e.t.length + 1 : 0);
    if (cur && (cur + ' ' + w).length > lim) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}
function geom(e, tier, anch, maxc) {
  const lines = wrap(e, maxc);
  if (e.xr) lines.push(`→ Chapter${e.xrPlural ? 's' : ''} ${e.xr}`);
  if (lines.length > 3) return null;
  const yearW = (e.t.length + 1) * CW * 1.08;
  const widths = lines.map((l, i) => (i === 0 ? yearW : 0) + strip(l).length * CW);
  const w = Math.max(...widths);
  const xe = x(e.y);
  const x0 = anch === 's' ? xe : xe - w - 1.4;
  const x1 = anch === 's' ? xe + w + 1.4 : xe;
  return { ...e, tier, anch, lines, w, xe, x0, x1, h: lines.length * LH };
}
function ok(a, placed) {
  const page = a.xe < 200 ? LEFT : RIGHT;
  if (a.x0 < page[0] - 0.01 || a.x1 > page[1] + 0.01) return false;
  for (const r of RESERVED) if (r.tier === a.tier && a.x0 < r.x1 && r.x0 < a.x1) return false;
  // a far-tier leader must not cross a reserved near-tier box either
  const nearOf = { A: 'B', D: 'C' };
  for (const r of RESERVED) if (nearOf[a.tier] === r.tier && a.xe > r.x0 && a.xe < r.x1) return false;
  for (const b of placed) {
    if (a.tier === b.tier && a.x0 < b.x1 + 1.8 && b.x0 < a.x1 + 1.8) return false;
    if (nearOf[a.tier] === b.tier && a.xe > b.x0 - 2.5 && a.xe < b.x1 + 2.5) return false;
    if (nearOf[b.tier] === a.tier && b.xe > a.x0 - 2.5 && b.xe < a.x1 + 2.5) return false;
  }
  return true;
}
const OPTS = [['B', 's'], ['C', 's'], ['A', 's'], ['D', 's'], ['B', 'e'], ['C', 'e'], ['A', 'e'], ['D', 'e']];
function solve(i, placed) {
  if (i === ENTRIES.length) return placed;
  for (const [t, an] of OPTS) for (const mc of [34, 30, 26, 22]) {
    const g = geom(ENTRIES[i], t, an, mc);
    if (g && ok(g, placed)) { const r = solve(i + 1, [...placed, g]); if (r) return r; }
  }
  return null;
}

export function timelineSVG() {
  const out = solve(0, []);
  const issues = out ? [] : ['no solution'];
  const s = [];
  s.push(`<svg class="${P}-tl" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${P}-tlt ${P}-tld">`);
  s.push(`<title id="${P}-tlt">Two and a half centuries of digging, continued</title>`);
  s.push(`<desc id="${P}-tld">Timeline continued from the previous pages, 1949 to 2026. Left page: 1940 to 2014, each tick ten years; 1952 to 1994 are told on the previous pages. Right page, magnified: 2014 to 2026, each tick one year. ${(out || []).map((e) => e.t + ': ' + strip(e.lines.join(' '))).join('. ')}. The strip ends open: and the digging goes on. Places to stand: Chapter 45.</desc>`);
  s.push(`<text class="${P}-tlh" x="0" y="4.6">Two and a half centuries of digging, continued</text>`);
  s.push(`<text class="${P}-tls" x="0" y="9.6">Left page: each tick is ten years. Right page, magnified: each tick is one year</text>`);
  const band = (xa, xb) => `<rect class="${P}-band" x="${xa.toFixed(2)}" y="${AX_T}" width="${(xb - xa).toFixed(2)}" height="${AX_B - AX_T}"/>`;
  s.push(band(0, 190));
  const endX = x(2027, 'R');
  s.push(band(218, endX));
  // open end: dashed tail + arrow
  const my = (AX_T + AX_B) / 2;
  s.push(`<path class="${P}-tail" d="M${endX.toFixed(2)} ${my} L${(W - 3.2).toFixed(2)} ${my}"/>`);
  s.push(`<path class="${P}-arrow" d="M${W - 3.6} ${AX_T - 0.6} L${W} ${my} L${W - 3.6} ${AX_B + 0.6} Z"/>`);
  // magnified-scale marker at the start of the right page
  s.push(`<path class="${P}-brkm" d="M219.2 ${AX_T + 0.6} l1.4 1.7 l-1.4 1.7"/>`);
  // ticks and labels: left (decades)
  for (let y = 1940; y <= 2010; y += 10) {
    const xx = x(y, 'L');
    s.push(`<line class="${P}-tick" x1="${xx.toFixed(2)}" y1="${AX_T + 2.4}" x2="${xx.toFixed(2)}" y2="${AX_B}"/>`);
    if (y >= 1950) s.push(`<text class="${P}-dec" x="${(xx + 0.9).toFixed(2)}" y="${my + 0.9}">${y}</text>`);
  }
  // right (years)
  for (let y = 2015; y <= 2027; y++) {
    const xx = x(y, 'R');
    s.push(`<line class="${P}-tick" x1="${xx.toFixed(2)}" y1="${AX_T + 3.0}" x2="${xx.toFixed(2)}" y2="${AX_B}"/>`);
  }
  for (const y of [2015, 2020, 2025]) s.push(`<text class="${P}-dec" x="${(x(y, 'R') + 0.9).toFixed(2)}" y="${my + 0.9}">${y}</text>`);
  // "told on the previous pages" bracket over 1952–1994 (spread 1's later rows)
  {
    const a = x(1952, 'L'), b = x(1994, 'L'), yb = 25.2;
    s.push(`<path class="${P}-brk" d="M${a.toFixed(2)} ${yb + 1.6} L${a.toFixed(2)} ${yb} L${b.toFixed(2)} ${yb} L${b.toFixed(2)} ${yb + 1.6}"/>`);
    s.push(`<text class="${P}-pv" x="${((a + b) / 2).toFixed(2)}" y="${yb - 1.2}" text-anchor="middle">◀ 1952–1994: Linear B to Uluburun, on the previous pages</text>`);
  }
  for (const e of out || []) {
    const T = TIERS[e.tier];
    const up = T.side === 'up';
    const top = T.top, bottom = top + e.h - 0.6;
    const ly1 = up ? top - 0.3 : AX_B;
    const ly2 = up ? AX_T : bottom + 0.4;
    s.push(`<line class="${P}-ld" x1="${e.xe.toFixed(2)}" y1="${ly1.toFixed(2)}" x2="${e.xe.toFixed(2)}" y2="${ly2.toFixed(2)}"/>`);
    s.push(`<circle class="${P}-dot" cx="${e.xe.toFixed(2)}" cy="${up ? AX_T : AX_B}" r=".85"/>`);
    const tx = e.anch === 's' ? e.xe + 1.2 : e.xe - 1.2;
    const anchor = e.anch === 's' ? 'start' : 'end';
    e.lines.forEach((l, i) => {
      const yy = top + 2.05 + i * LH;
      const isX = l.startsWith('→');
      const body = i === 0 ? `<tspan class="${P}-yr">${e.t}</tspan> ${l}` : l;
      s.push(`<text class="${P}-${isX ? 'xr' : 'lb'}" x="${tx.toFixed(2)}" y="${yy.toFixed(2)}" text-anchor="${anchor}">${body}</text>`);
    });
  }
  // open end labels
  s.push(`<text class="${P}-nx" x="${W}" y="${(TIERS.A.top + 2.4).toFixed(2)}" text-anchor="end">…and the digging goes on</text>`);
  s.push(`<text class="${P}-lb" x="${W}" y="${(TIERS.C.top + 2.05).toFixed(2)}" text-anchor="end">Places to stand</text>`);
  s.push(`<text class="${P}-xr" x="${W}" y="${(TIERS.C.top + 2.05 + LH).toFixed(2)}" text-anchor="end">→ Chapter 45</text>`);
  s.push(`</svg>`);
  return { svg: s.join('\n'), issues, out };
}

export const TIMELINE_CSS = `
    .${P} svg.${P}-tl { display: block; width: 100%; height: auto; overflow: visible; }
    .${P} svg.${P}-tl text { font-family: var(--f-sans); fill: var(--ink); }
    .${P} svg.${P}-tl .${P}-tlh { font-family: var(--f-display); font-weight: 600; font-size: 5px; }
    .${P} svg.${P}-tl .${P}-tls { font-size: 2.55px; fill: var(--ink-soft); font-style: italic; }
    .${P} svg.${P}-tl .${P}-band { fill: var(--accent); }
    .${P} svg.${P}-tl .${P}-tail { stroke: var(--accent); stroke-width: 1.6; stroke-dasharray: 1.6 1; fill: none; }
    .${P} svg.${P}-tl .${P}-arrow { fill: var(--accent); }
    .${P} svg.${P}-tl .${P}-brkm { stroke: var(--paper); stroke-width: .35; fill: none; }
    .${P} svg.${P}-tl .${P}-tick { stroke: var(--paper); stroke-width: .25; }
    .${P} svg.${P}-tl .${P}-dec { font-size: 2.5px; font-weight: 700; fill: var(--paper); }
    .${P} svg.${P}-tl .${P}-prev { fill: #3E4A1A; fill-opacity: .55; }
    .${P} svg.${P}-tl .${P}-brk { stroke: var(--ink-soft); stroke-width: .22; fill: none; }
    .${P} svg.${P}-tl .${P}-pv { font-size: 2.5px; font-style: italic; fill: var(--ink-soft); }
    .${P} svg.${P}-tl .${P}-ld { stroke: var(--ink-soft); stroke-width: .22; }
    .${P} svg.${P}-tl .${P}-dot { fill: var(--ink); stroke: var(--paper); stroke-width: .3; }
    .${P} svg.${P}-tl .${P}-lb { font-size: 2.6px; }
    .${P} svg.${P}-tl .${P}-yr { font-weight: 700; fill: var(--accent); }
    .${P} svg.${P}-tl .${P}-xr { font-size: 2.5px; font-weight: 700; fill: var(--accent); }
    .${P} svg.${P}-tl .${P}-nx { font-size: 2.9px; font-weight: 700; font-style: italic; fill: var(--accent); }`;

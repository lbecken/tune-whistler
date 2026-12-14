// Timeline strip "Two and a half centuries of digging" for p8-c44-s1.
// Emits an inline SVG (1 unit = 1 mm) that spans grid columns c1 / c24e (408 mm).
// Left page: 1730 -> 1865 over x 0..190; right page: 1865 -> 2000 over x 218..408 (same scale).
// Usage: import { timelineSVG } from './timeline.mjs'  (see build.mjs). Reusable: change ENTRIES,
// YEAR range, PREFIX and the reserved boxes; spread 2 can continue from 1994 with the same look.

export const PREFIX = 'p8c44s1';
const P = PREFIX;
const W = 408, LEFT = [0, 190], RIGHT = [218, 408];
const Y0 = 1730, YS = 1865, Y1 = 2000;
const K = 190 / (YS - Y0);                         // mm per year (both pages)
export const x = (y) => (y <= YS ? (y - Y0) * K : RIGHT[0] + (y - YS) * K);

const FS = 2.6;          // label font size (mm) = 7.4 pt
const LH = 3.05;         // line height
const CW = 0.49 * FS;    // average character width estimate
// Tiers: top y of the text block, side
const AX_T = 28.4, AX_B = 33.0;            // axis band
const TIERS = {
  B: { top: 18.7, side: 'up' },  // above, near
  C: { top: 35.0, side: 'dn' },  // below, near
  A: { top: 8.9, side: 'up' },   // above, far
  D: { top: 44.9, side: 'dn' },  // below, far
};
export const H = 54.6;

// Entries: rows of the log's "Safe for the timeline" table, 1738 to 1984-94 (Libby 1949 left to spread 2).
// lines[0] follows the year on the first line. xr = chapter pointer (rows marked † in the log, plus a few).
export const ENTRIES = [
  { y: 1738, t: '1738', fixed: true, lines: ['Tunneling begins', 'at Herculaneum'] },
  { y: 1750, y2: 1754, t: '1750–54', lines: ['Villa of the Papyri found; about', 'a thousand rolls recovered'] },
  { y: 1801, t: '1801', lines: ['Elgin’s men begin removing', 'Parthenon sculptures'], xr: '27' },
  { y: 1834, t: '1834', lines: ['Greek law: antiquities', 'belong to the nation'] },
  { y: 1837, t: '1837', lines: ['Archaeological Society', 'at Athens founded'], xr: '3' },
  { y: 1870, y2: 1876, t: '1870s', lines: ['Schliemann at Troy', '(1870) and Mycenae (1876)'], xr: '4' },
  { y: 1875, t: '1875', lines: ['German dig at Olympia begins;', 'main finds stay in Greece'], xr: '17' },
  { y: 1891, t: '1891', fixed: true, lines: ['Lost <tspan font-style="italic">Constitution of</tspan>', '<tspan font-style="italic">the Athenians</tspan> published', 'from papyrus'], chars: [22, 24, 12] },
  { y: 1892, t: '1892', lines: ['Kastri houses cleared; Great', 'Excavation at Delphi'], xr: '12' },
  { y: 1896.5, t: '1896/97', lines: ['Grenfell and Hunt dig', 'Oxyrhynchus’s rubbish mounds'] },
  { y: 1900, t: '1900', lines: ['Evans begins at Knossos;', 'Antikythera wreck found'], xr: '2, 40', xrPlural: true },
  { y: 1921, t: '1921', lines: ['Blegen’s Korakou report orders', 'the Bronze Age by layers'] },
  { y: 1931, t: '1931', lines: ['Agora dig begins; hundreds', 'of buildings demolished'], xr: '29' },
  { y: 1952, t: '1952', lines: ['Ventris reads', 'Linear B'], xr: '3' },
  { y: 1960, t: '1960', lines: ['Cape Gelidonya wreck', 'excavated on the seabed'] },
  { y: 1962, t: '1962', lines: ['Derveni papyrus found in a', 'funeral pyre’s remains'], xr: '9' },
  { y: 1967, t: '1967', lines: ['Akrotiri on Thera'], xr: '2' },
  { y: 1977, t: '1977', lines: ['Royal tombs at', 'Vergina (Aigai)'], xr: '36' },
  { y: 1984, y2: 1994, t: '1984–94', lines: ['Uluburun wreck', 'excavated'], xr: '4' },
];

// fixed tier choices (decided by eye; the solver below checks them and reports clashes)
const PLACE = {
  1738: ['B', 's'], 1750: ['C', 's'], 1801: ['B', 's'], 1834: ['C', 's'], 1837: ['B', 's'],
  1870: ['B', 's'], 1875: ['A', 's'], 1891: ['C', 'e'], 1892: ['D', 's'], 1896.5: ['C', 's'],
  1900: ['B', 's'], 1921: ['A', 's'], 1931: ['C', 's'], 1952: ['B', 's'], 1960: ['A', 's'],
  1962: ['C', 's'], 1967: ['D', 's'], 1977: ['B', 's'], 1984: ['A', 'e'],
};

const esc = (s) => s; // labels are hand-written, already safe
const strip = (s) => s.replace(/<[^>]+>/g, '');

const RESERVED = [{ tier: 'A', x0: 405, x1: 408 }, { tier: 'B', x0: 405, x1: 408 }, { tier: 'A', x0: 0, x1: 120 }];
function wrap(e, maxc) {
  if (e.fixed) return e.lines;
  const words = e.lines.join(' ').split(' ');
  const lines = []; let cur = '', first = true;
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
  const near = { A: 'B', D: 'C' };
  for (const b of placed) {
    if (a.tier === b.tier && a.x0 < b.x1 + 1.8 && b.x0 < a.x1 + 1.8) return false;
    if (near[a.tier] === b.tier && a.xe > b.x0 - 1 && a.xe < b.x1 + 1) return false;
    if (near[b.tier] === a.tier && b.xe > a.x0 - 1 && b.xe < a.x1 + 1) return false;
  }
  return true;
}
const OPTS = [['B','s'],['C','s'],['A','s'],['D','s'],['B','e'],['C','e'],['A','e'],['D','e']];
function solve(i, placed) {
  if (i === ENTRIES.length) return placed;
  for (const [t, an] of OPTS) for (const mc of [34, 30, 26, 22, 19]) {
    const g = geom(ENTRIES[i], t, an, mc);
    if (g && ok(g, placed)) { const r = solve(i + 1, [...placed, g]); if (r) return r; }
  }
  return null;
}
function layout() {
  const sol = solve(0, []);
  if (!sol) return { out: [], issues: ['no solution'] };
  return { out: sol, issues: [] };
  const out = [];
  for (const e of ENTRIES) {
    const [tier, anch] = PLACE[e.y];
    const lines = [...e.lines];
    if (e.xr) lines.push(`→ Chapter${e.xrPlural ? 's' : ''} ${e.xr}`);
    const yearW = (e.t.length + 1) * CW * 1.08;
    const widths = lines.map((l, i) => (i === 0 ? yearW : 0) + strip(l).length * CW);
    const w = Math.max(...widths);
    const xe = x(e.y);
    const x0 = anch === 's' ? xe : xe - w - 1.4;
    const x1 = anch === 's' ? xe + w + 1.4 : xe;
    out.push({ ...e, tier, anch, lines, w, xe, x0, x1, h: lines.length * LH });
  }
  // clash report
  const issues = [];
  for (const a of out) {
    const page = a.xe < 200 ? LEFT : RIGHT;
    if (a.x0 < page[0] - 0.01 || a.x1 > page[1] + 0.01) issues.push(`${a.t}: outside page (${a.x0.toFixed(1)}–${a.x1.toFixed(1)})`);
    for (const b of out) {
      if (a === b) continue;
      if (a.tier === b.tier && a.x0 < b.x1 + 1.5 && b.x0 < a.x1 + 1.5 && a.t < b.t) issues.push(`${a.t} overlaps ${b.t} in ${a.tier}`);
      // far leader through near label
      const far = { A: 'B', D: 'C' }[a.tier];
      if (far && b.tier === far && a.xe > b.x0 - 0.8 && a.xe < b.x1 + 0.8) issues.push(`${a.t} leader crosses ${b.t}`);
    }
  }
  return { out, issues };
}

export function timelineSVG() {
  const { out, issues } = layout();
  const s = [];
  s.push(`<svg class="${P}-tl" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${P}-tlt ${P}-tld">`);
  s.push(`<title id="${P}-tlt">Two and a half centuries of digging</title>`);
  s.push(`<desc id="${P}-tld">Timeline from 1738 to 1994, one scale on both pages; it continues on the next pages. ${out.map((e) => e.t + ': ' + strip(e.lines.join(' '))).join('. ')}.</desc>`);
  // title (left page, top-left; tier A is empty there)
  s.push(`<text class="${P}-tlh" x="0" y="4.6">Two and a half centuries of digging</text>`);
  s.push(`<text class="${P}-tls" x="0" y="9.6">One scale on both pages, which meet at 1865; each tick is ten years</text>`);
  // axis bands
  const band = (xa, xb) => `<rect class="${P}-band" x="${xa.toFixed(2)}" y="${AX_T}" width="${(xb - xa).toFixed(2)}" height="${AX_B - AX_T}"/>`;
  s.push(band(0, 190));
  s.push(band(218, x(1995)));
  // continuation: dashed tail + arrow
  const tx = x(1995);
  s.push(`<path class="${P}-tail" d="M${tx.toFixed(2)} ${(AX_T + AX_B) / 2} L${(W - 3.2).toFixed(2)} ${(AX_T + AX_B) / 2}"/>`);
  s.push(`<path class="${P}-arrow" d="M${W - 3.6} ${AX_T - 0.6} L${W} ${(AX_T + AX_B) / 2} L${W - 3.6} ${AX_B + 0.6} Z"/>`);
  // page-break marks at 1865
  // ticks and fifty-year labels
  for (let y = 1740; y <= 1990; y += 10) {
    if (y === 1870 - 0) { /* fine */ }
    const xx = x(y);
    const big = y % 50 === 0;
    s.push(`<line class="${P}-tick" x1="${xx.toFixed(2)}" y1="${AX_T + (big ? 0 : 3.2)}" x2="${xx.toFixed(2)}" y2="${AX_B}"/>`);
  }
  for (const y of [1750, 1800, 1850, 1900, 1950]) {
    const left = y === 1750;
    s.push(`<text class="${P}-dec" x="${(x(y) + (left ? -0.9 : 0.9)).toFixed(2)}" y="${(AX_T + AX_B) / 2 + 0.9}"${left ? ' text-anchor="end"' : ''}>${y}</text>`);
  }
  // events
  for (const e of out) {
    const T = TIERS[e.tier];
    const up = T.side === 'up';
    const top = T.top, bottom = top + e.h - 0.6;
    // range bar
    if (e.y2) s.push(`<rect class="${P}-rng" x="${x(e.y).toFixed(2)}" y="${AX_T - 0.9}" width="${(x(e.y2) - x(e.y)).toFixed(2)}" height="${AX_B - AX_T + 1.8}" rx=".5"/>`);
    // leader
    const ly1 = up ? top - 0.3 : AX_B;
    const ly2 = up ? AX_T : bottom + 0.4;
    s.push(`<line class="${P}-ld" x1="${e.xe.toFixed(2)}" y1="${(up ? ly1 : ly1).toFixed(2)}" x2="${e.xe.toFixed(2)}" y2="${ly2.toFixed(2)}"/>`);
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
  // hand-off to spread 2
  s.push(`<text class="${P}-nx" x="${W}" y="5.2" text-anchor="end">Continues on the next pages ▶</text>`);
  s.push(`<line class="${P}-ld" x1="${W - 1}" y1="6.6" x2="${W - 1}" y2="${AX_T - 1}"/>`);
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
    .${P} svg.${P}-tl .${P}-tick { stroke: var(--paper); stroke-width: .25; }
    .${P} svg.${P}-tl .${P}-dec { font-size: 2.5px; font-weight: 700; fill: var(--paper); }
    .${P} svg.${P}-tl .${P}-brk { font-size: 2.5px; fill: var(--paper); font-style: italic; }
    .${P} svg.${P}-tl .${P}-rng { fill: #3E4A1A; }
    .${P} svg.${P}-tl .${P}-ld { stroke: var(--ink-soft); stroke-width: .22; }
    .${P} svg.${P}-tl .${P}-dot { fill: var(--ink); stroke: var(--paper); stroke-width: .3; }
    .${P} svg.${P}-tl .${P}-lb { font-size: 2.6px; }
    .${P} svg.${P}-tl .${P}-yr { font-weight: 700; fill: var(--accent); }
    .${P} svg.${P}-tl .${P}-xr { font-size: 2.5px; font-weight: 700; fill: var(--accent); }
    .${P} svg.${P}-tl .${P}-nx { font-size: 2.7px; font-weight: 700; fill: var(--accent); }`;

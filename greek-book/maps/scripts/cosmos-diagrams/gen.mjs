// Chapter 40 spread 2 (p7-c40-s2): three inline SVGs, 1 user unit = 1 mm at print size.
//   era.svg    Eratosthenes measures the Earth   (Ch40 log, "Safe for the diagram 2"; Coordinates table)
//   ari.svg    Aristarchus' half-moon triangle   (Ch40 log, "Safe for the diagram 3")
//   strip.svg  "How far off were they?"          (Ch40 log, Safe-to-print summary 36, 37, 38, 44)
// usage: node gen.mjs <outdir>
import fs from 'node:fs';
import path from 'node:path';

const P = 'p7c40s2';
const OUT = process.argv[2] || '.';
const C = {
  ink: '#1E1A17', soft: '#5A5048', rule: '#CDBFAE', paper: '#F5EFE2', deep: '#EAE0CB',
  acc: '#0F6B6B', accL: '#CFE3E0', sun: '#C9962E', sunL: '#F2DFAE', modern: '#7A6650',
  recon: '#B9502B', earth: '#E3D8C2', earthLine: '#9C8F78', sea: '#D3E2E6',
};
const f = (n) => +(+n).toFixed(2);
const rad = (d) => d * Math.PI / 180;
const esc = (s) => s;

function mk() {
  const out = [];
  const add = (s) => out.push(s);
  const text = (x, y, cls, s, anchor, extra = '') => add(`<text class="${P}-${cls}" x="${f(x)}" y="${f(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}${extra}>${esc(s)}</text>`);
  const lines = (x, y, cls, arr, lh = 3.2, anchor) => arr.forEach((s, i) => text(x, y + i * lh, cls, s, anchor));
  const line = (x1, y1, x2, y2, stroke, w, extra = '') => add(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}"${extra}/>`);
  const leader = (pts, color = C.soft) => add(`<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="${color}" stroke-width=".22"/><circle cx="${f(pts[pts.length - 1][0])}" cy="${f(pts[pts.length - 1][1])}" r=".45" fill="${color}"/>`);
  // arc path centred (cx,cy), radius r, from angle a0 to a1 (degrees, measured clockwise from "up")
  const pt = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
  const arc = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
    return `M${f(x0)},${f(y0)} A${f(r)},${f(r)} 0 ${large} ${sweep} ${f(x1)},${f(y1)}`;
  };
  return { out, add, text, lines, line, leader, pt, arc };
}

// ============================================================================================
// 1. ERATOSTHENES (190 x 144 mm)
// ============================================================================================
function era() {
  const W = 190, H = 144;
  const { out, add, text, lines, line, leader, pt, arc } = mk();
  const TRUE = 360 / 50;          // 7.2 degrees: 1/50 of a circle (Cleomedes)
  const DRAW = 20;                // drawn angle: exaggerated for legibility, labelled on the drawing
  const STADES = 5000, TOTAL = 50 * STADES; // 250,000
  if (TOTAL !== 250000 || Math.abs(TRUE - 7.2) > 1e-9) throw new Error('arithmetic');

  // ---- header -----------------------------------------------------------------------------
  text(0, 6.2, 'dt', 'How Eratosthenes measured the Earth');
  text(0, 10.6, 'sub', 'As Cleomedes reports it, 200–400 years later. Not to scale; the angle is exaggerated.');

  // ---- geometry ---------------------------------------------------------------------------
  const cx = 64, cy = 126, R = 62;
  const clipId = `${P}-eclip`;
  add(`<defs><clipPath id="${clipId}"><rect x="0" y="14" width="128" height="${H - 14 - 9}"/></clipPath>
<marker id="${P}-ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="${C.sun}"/></marker>
<radialGradient id="${P}-eg" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#EFE6D3"/><stop offset="1" stop-color="${C.earth}"/></radialGradient></defs>`);
  const yTop = 18;   // rays start
  const surfY = (x) => cy - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2));
  const S = pt(cx, cy, R, 0);            // Syene
  const A = pt(cx, cy, R, DRAW);         // Alexandria
  const stick = 9.5;
  const St = pt(cx, cy, R + stick, 0);   // tip of the Syene stick
  const At = pt(cx, cy, R + stick, DRAW);// tip of the Alexandria stick

  add(`<g clip-path="url(#${clipId})">`);
  // Earth
  add(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${P}-eg)" stroke="${C.earthLine}" stroke-width=".45"/>`);
  // rays: parallel, vertical, stopping at the surface (skip where the sticks are)
  const rayXs = [];
  for (let x = 6; x <= 124; x += 7.4) rayXs.push(x);
  for (const x of rayXs) {
    if (Math.abs(x - S[0]) < 3 || Math.abs(x - At[0]) < 3) continue;
    const yEnd = (Math.abs(x - cx) < R ? surfY(x) : H) - 0.9;
    line(x, yTop, x, yEnd, C.sun, .42, ` marker-end="url(#${P}-ah)"`);
  }
  // the two rays that matter, slightly heavier
  line(S[0], yTop, St[0], St[1] - 0.6, C.sun, .6, ` marker-end="url(#${P}-ah)"`);
  const shadowEndX = At[0], shadowEndY = surfY(At[0]);
  line(At[0], yTop, At[0], shadowEndY - 0.6, C.sun, .6, ` marker-end="url(#${P}-ah)"`);

  // radii (dashed) from the centre through each site to the stick tips
  line(cx, cy, St[0], St[1], C.acc, .35, ' stroke-dasharray="1.4 .9"');
  line(cx, cy, At[0], At[1], C.acc, .35, ' stroke-dasharray="1.4 .9"');
  // arc of 5,000 stades along the surface
  add(`<path d="${arc(cx, cy, R, 0, DRAW)}" fill="none" stroke="${C.acc}" stroke-width="1.5" stroke-linecap="round"/>`);
  // shadow at Alexandria (on the ground, from the foot of the stick to where the tip ray lands)
  const shadowA = Math.asin((shadowEndX - cx) / R) * 180 / Math.PI;
  add(`<path d="${arc(cx, cy, R + 0.15, DRAW, shadowA)}" fill="none" stroke="${C.ink}" stroke-width="1.1"/>`);
  // sticks
  line(S[0], S[1], St[0], St[1], C.ink, .8, ' stroke-linecap="round"');
  line(A[0], A[1], At[0], At[1], C.ink, .8, ' stroke-linecap="round"');
  // the two equal angles
  // at the centre: between "up" (to Syene) and the radius to Alexandria
  add(`<path d="M${cx},${cy} L${f(pt(cx, cy, 13, 0)[0])},${f(pt(cx, cy, 13, 0)[1])} A13,13 0 0 1 ${f(pt(cx, cy, 13, DRAW)[0])},${f(pt(cx, cy, 13, DRAW)[1])} Z" fill="${C.accL}" stroke="${C.acc}" stroke-width=".35"/>`);
  // at the stick tip: between the stick (pointing down to the centre) and the ray (pointing straight down)
  // direction "down" = 180 deg; direction from tip to centre = 180 + DRAW deg (clockwise from up)
  const tr = 7.5;
  add(`<path d="M${f(At[0])},${f(At[1])} L${f(pt(At[0], At[1], tr, 180)[0])},${f(pt(At[0], At[1], tr, 180)[1])} A${tr},${tr} 0 0 1 ${f(pt(At[0], At[1], tr, 180 + DRAW)[0])},${f(pt(At[0], At[1], tr, 180 + DRAW)[1])} Z" fill="${C.accL}" stroke="${C.acc}" stroke-width=".35"/>`);
  add(`</g>`);
  // centre dot
  add(`<circle cx="${cx}" cy="${cy}" r=".8" fill="${C.ink}"/>`);
  // site dots
  add(`<circle cx="${f(S[0])}" cy="${f(S[1])}" r=".95" fill="${C.acc}" stroke="${C.paper}" stroke-width=".3"/>`);
  add(`<circle cx="${f(A[0])}" cy="${f(A[1])}" r=".95" fill="${C.acc}" stroke="${C.paper}" stroke-width=".3"/>`);

  // ---- labels on the geometry ------------------------------------------------------------
  // rays
  add(`<rect x="2" y="19.2" width="40" height="7.6" fill="${C.paper}" opacity=".92"/>`);
  lines(3, 22.2, 'lbb', ['Sunlight arrives in parallel lines'], 3.2);
  text(3, 25.5, 'sm', 'Assumption 1');
  // Syene
  add(`<rect x="2" y="38.2" width="47" height="11.6" fill="${C.paper}" opacity=".92"/>`);
  text(3, 41.4, 'site', 'SYENE');
  lines(3, 44.7, 'lb', ['Noon, midsummer: the Sun is straight', 'overhead. The stick casts no shadow.'], 3.2);
  leader([[49, 44.2], [S[0] - 4, 44.2], [S[0] - 0.8, S[1] - 3]]);
  // Alexandria
  add(`<rect x="${At[0] + 6}" y="30.4" width="40" height="18.4" fill="${C.paper}" opacity=".92"/>`);
  text(At[0] + 7, 33.6, 'site', 'ALEXANDRIA');
  lines(At[0] + 7, 36.9, 'lb', ['Same moment, farther north:', 'a shadow-stick or bowl sundial', 'shows the Sun 1/50 of a circle', 'from overhead.'], 3.2);
  text(At[0] - 2.4, shadowEndY + 6.2, 'sm', 'shadow');
  leader([[At[0] + 0.2, shadowEndY + 3.9], [At[0] - 0.9, shadowEndY + 0.6]]);
  leader([[At[0] + 6, 44.2], [At[0] + 2.4, 44.2], [At[0] + 0.6, At[1] - 4.6]]);
  // the angle at the tip
  const tipLab = pt(At[0], At[1], tr + 3.6, 180 + DRAW / 2);
  void tipLab;
  text(At[0] + 1.6, At[1] + 6.4, 'ang', '7.2°', 'start');
  // shadow label
  // 5,000 stades along the arc
  const mid = pt(cx, cy, R - 4.8, DRAW / 2);
  text(mid[0], mid[1] + 1, 'arcl', '5,000 stades', 'middle');
  text(mid[0], mid[1] + 4.2, 'sm', 'assumption 3', 'middle');
  // centre
  text(cx - 2, cy + 3.6, 'lbb', 'Earth’s center', 'end');
  const cLab = pt(cx, cy, 14.5, DRAW + 9);
  text(cLab[0], cLab[1] + 1, 'ang', '7.2°', 'start');
  // the rule of alternate angles
  add(`<rect x="7" y="94" width="47" height="17.6" rx="1" fill="${C.paper}" stroke="${C.acc}" stroke-width=".3"/>`);
  text(9, 97.6, 'h', 'WHY THE TWO ANGLES MATCH');
  lines(9, 101.2, 'lb', ['One straight line (the dashed radius)', 'crosses two parallel lines (the rays):', 'the angles it makes are equal.'], 3.2);

  // the answer in km: a reconstruction (the stade is unknown), boxed and labelled as such
  add(`<rect x="80" y="96" width="37" height="25.6" rx="1" fill="${C.paper}" stroke="${C.recon}" stroke-width=".35" stroke-dasharray="1.2 .7"/>`);
  text(82, 99.6, 'hr', 'A RECONSTRUCTION');
  lines(82, 103.2, 'lb', ['In kilometers? Nobody knows', 'how long his stade was, so', 'his answer was about', '37,000–53,000 km: close to', '40,000 km if his stade was', 'the short one.'], 3.2);

  // ---- right column ----------------------------------------------------------------------
  const X0 = 133, CW = W - X0;   // 57 mm
  // (a) true size
  text(X0, 18, 'h', '1/50 OF A CIRCLE, TRUE SIZE');
  line(X0, 19.4, W, 19.4, C.rule, .25);
  const pcx = X0 + 12.5, pcy = 34, pr = 11;
  add(`<circle cx="${pcx}" cy="${pcy}" r="${pr}" fill="${C.paper}" stroke="${C.soft}" stroke-width=".35"/>`);
  // 50 tick marks
  for (let i = 0; i < 50; i++) {
    const a = i * TRUE;
    const [x1, y1] = pt(pcx, pcy, pr, a), [x2, y2] = pt(pcx, pcy, pr - (i % 5 ? 1 : 1.8), a);
    line(x1, y1, x2, y2, C.soft, .18);
  }
  add(`<path d="M${pcx},${pcy} L${f(pt(pcx, pcy, pr, 0)[0])},${f(pt(pcx, pcy, pr, 0)[1])} A${pr},${pr} 0 0 1 ${f(pt(pcx, pcy, pr, TRUE)[0])},${f(pt(pcx, pcy, pr, TRUE)[1])} Z" fill="${C.acc}"/>`);
  lines(X0 + 27, 27.6, 'lb', ['360° ÷ 50 = 7.2°.', 'Cleomedes gives the', 'angle as 1/50 of a', 'circle; the ticks', 'mark all 50 parts.'], 3.2);

  // (b) the sum
  text(X0, 54, 'h', 'THE SUM');
  line(X0, 55.4, W, 55.4, C.rule, .25);
  lines(X0, 59.6, 'lb', ['1/50 of the way round = 5,000 stades,'], 3.2);
  text(X0, 62.8, 'lb', 'so all the way round is');
  text(X0, 68.6, 'big', '50 × 5,000 = 250,000 stades');
  lines(X0, 72.6, 'sm', ['Strabo, Theon and Pliny later give 252,000:', '700 stades to each degree (252,000 ÷ 360).'], 3.0);
  if (252000 / 360 !== 700) throw new Error('700');

  // (c) where the two cities really are: graticule from modern coordinates (Pleiades)
  text(X0, 83, 'hm', 'WHERE THEY REALLY ARE');
  line(X0, 84.4, W, 84.4, C.rule, .25);
  const AL = { lat: 31.20, lon: 29.91 }, SY = { lat: 24.09, lon: 32.90 };
  const TROPIC = 23.72;   // obliquity about 240 BCE (log: 23.72 deg)
  const lat0 = 22.5, lat1 = 32.0, lon0 = 28.5, lon1 = 33.8;
  const k = 4.6, kx = k * Math.cos(rad(27.6));
  const gx0 = X0 + 2, gy0 = 88;
  const GX = (lon) => gx0 + (lon - lon0) * kx, GY = (lat) => gy0 + (lat1 - lat) * k;
  add(`<rect x="${f(GX(lon0))}" y="${f(GY(lat1))}" width="${f((lon1 - lon0) * kx)}" height="${f((lat1 - lat0) * k)}" fill="#EFE8D8" stroke="${C.rule}" stroke-width=".25"/>`);
  for (let la = 23; la <= 32; la++) line(GX(lon0), GY(la), GX(lon1), GY(la), '#DCD1BD', .15);
  for (let lo = 29; lo <= 33; lo++) line(GX(lo), GY(lat0), GX(lo), GY(lat1), '#DCD1BD', .15);
  // tropic
  line(GX(lon0), GY(TROPIC), GX(lon1), GY(TROPIC), C.sun, .45, ' stroke-dasharray="1.2 .7"');
  // due north of Syene (what he assumed)
  line(GX(SY.lon), GY(SY.lat), GX(SY.lon), GY(AL.lat), C.acc, .35, ' stroke-dasharray="1 .7"');
  // the real offset: about 3 degrees west
  line(GX(AL.lon), GY(AL.lat), GX(SY.lon), GY(AL.lat), C.modern, .45);
  add(`<circle cx="${f(GX(AL.lon))}" cy="${f(GY(AL.lat))}" r="1" fill="${C.modern}"/>`);
  add(`<circle cx="${f(GX(SY.lon))}" cy="${f(GY(SY.lat))}" r="1" fill="${C.modern}"/>`);
  // degree labels on the left edge (lat) and bottom (lon)
  for (const la of [24, 26, 28, 30, 32]) text(GX(lon0) - 0.8, GY(la) + 0.9, 'tk', `${la}°N`, 'end');
  // labels
  const gr = GX(lon1) + 1.6;
  text(gr, GY(AL.lat) + 0.9, 'lbm', 'Alexandria');
  text(gr, GY(SY.lat) - 2.4, 'lbm', 'Syene');
  leader([[gr - 0.4, GY(SY.lat) - 3.3], [GX(SY.lon) + 1.4, GY(SY.lat) - 0.9]], C.modern);
  lines(gr, GY(TROPIC) + 1.2, 'sm', ['tropic, about 240 BCE:', 'where the midsummer', 'Sun is exactly overhead'], 3.0);
  text((GX(AL.lon) + GX(SY.lon)) / 2, GY(AL.lat) - 1.3, 'tkm', 'about 3° west', 'middle');
  text(GX(SY.lon) - 1.0, (GY(AL.lat) + GY(SY.lat)) / 2 - 1.2, 'tka', 'due north', 'end');
  text(GX(SY.lon) - 1.0, (GY(AL.lat) + GY(SY.lat)) / 2 + 1.9, 'tka', '(assumption 2)', 'end');
  lines(gr, GY(29.6), 'sm', ['7.11° apart in', 'latitude, about', '790 km north–', 'south. He used', '7.2°.'], 3.0);

  // ---- key ----------------------------------------------------------------------------
  const ky = H - 3.2;
  line(0, ky - 4.4, W, ky - 4.4, C.rule, .25);
  add(`<rect x="0" y="${ky - 2.4}" width="5" height="2.4" fill="${C.acc}"/>`);
  text(6.4, ky, 'ky', 'From Cleomedes’ account');
  add(`<rect x="44" y="${ky - 2.4}" width="5" height="2.4" fill="${C.modern}"/>`);
  text(50.4, ky, 'ky', 'From modern coordinates (Pleiades)');
  add(`<rect x="98" y="${ky - 2.4}" width="5" height="2.4" fill="${C.sun}"/>`);
  text(104.4, ky, 'ky', 'Sunlight; the tropic');
  add(`<rect x="134.4" y="${ky - 2.6}" width="5" height="2.8" fill="none" stroke="${C.recon}" stroke-width=".35" stroke-dasharray="1.2 .7"/>`);
  text(141, ky, 'ky', 'Reconstruction');

  const svg = `<svg class="${P}-era" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-era-t ${P}-era-d">
<title id="${P}-era-t">How Eratosthenes measured the Earth, as Cleomedes reports it</title>
<desc id="${P}-era-d">Not to scale, with the angle exaggerated. Parallel sunrays fall on a curved Earth. At Syene, at noon on midsummer day, the Sun is straight overhead and an upright stick casts no shadow. At the same moment at Alexandria, to the north, a stick casts a shadow: the sunlight meets the stick at 1/50 of a circle, 7.2 degrees. Because the rays are parallel, the angle between the radii to Syene and Alexandria at the Earth's center is also 7.2 degrees. The 5,000 stades between the cities are therefore 1/50 of the circumference: 50 times 5,000 is 250,000 stades. Later writers, Strabo, Theon and Pliny, give 252,000 stades, 700 to a degree. A small grid from modern coordinates shows that Alexandria is about 3 degrees west of Syene, not due north, and that Syene lay slightly north of the tropic around 240 BCE; the two cities are 7.11 degrees apart in latitude, about 790 kilometers north to south. A boxed reconstruction: nobody knows how long his stade was, so his answer was about 37,000 to 53,000 kilometers, close to 40,000 kilometers if his stade was the short one.</desc>
${out.join('\n')}
</svg>`;
  return svg;
}

// ============================================================================================
// 2. ARISTARCHUS (93 x 74 mm)
// ============================================================================================
function ari() {
  const W = 93, H = 76;
  const { out, add, text, lines, line, leader } = mk();
  text(0, 5.2, 'dt2', 'The half-moon triangle');
  text(0, 9.2, 'sub', 'From Aristarchus’s own book. Not to scale.');
  const DRAWN = 68;                       // drawn angle at the Earth (his 87 deg drawn smaller)
  const E = [7, 54], d = 28.6;
  const ES = d / Math.cos(rad(DRAWN));
  const Sx = E[0] + ES, S = [Sx, E[1]];
  const M = [E[0] + d * Math.cos(rad(DRAWN)), E[1] - d * Math.sin(rad(DRAWN))];
  // check right angle at M
  const v1 = [E[0] - M[0], E[1] - M[1]], v2 = [S[0] - M[0], S[1] - M[1]];
  if (Math.abs(v1[0] * v2[0] + v1[1] * v2[1]) > 1e-6) throw new Error('not a right angle');
  add(`<defs><radialGradient id="${P}-sg"><stop offset="0" stop-color="#FFF4D2"/><stop offset=".6" stop-color="${C.sunL}"/><stop offset="1" stop-color="${C.sun}"/></radialGradient>
<clipPath id="${P}-sclip"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>`);
  // triangle
  add(`<path d="M${f(E[0])},${f(E[1])} L${f(M[0])},${f(M[1])} L${f(S[0])},${f(S[1])} Z" fill="#EFE8D8" stroke="${C.acc}" stroke-width=".45"/>`);
  // Sun (big, partly off the edge)
  add(`<g clip-path="url(#${P}-sclip)"><circle cx="${f(S[0] + 4)}" cy="${f(S[1])}" r="9" fill="url(#${P}-sg)"/></g>`);
  // Earth
  add(`<circle cx="${E[0]}" cy="${E[1]}" r="3" fill="#BFD5DC" stroke="#1D5C85" stroke-width=".35"/>`);
  // Moon: half lit, the lit half facing the Sun
  const mr = 2.2;
  const toS = Math.atan2(S[1] - M[1], S[0] - M[0]);   // direction to Sun
  const nx = Math.cos(toS + Math.PI / 2), ny = Math.sin(toS + Math.PI / 2);
  const p1 = [M[0] + nx * mr, M[1] + ny * mr], p2 = [M[0] - nx * mr, M[1] - ny * mr];
  add(`<circle cx="${f(M[0])}" cy="${f(M[1])}" r="${mr}" fill="#5A5048"/>`);
  // lit half: semicircle on the Sun side
  const sideSweep = 0; // choose the arc that bulges toward the Sun
  const bulge = [M[0] + Math.cos(toS) * mr, M[1] + Math.sin(toS) * mr];
  // pick sweep so that the arc passes through 'bulge'
  const cross = (p2[0] - p1[0]) * (bulge[1] - p1[1]) - (p2[1] - p1[1]) * (bulge[0] - p1[0]);
  add(`<path d="M${f(p1[0])},${f(p1[1])} A${mr},${mr} 0 0 ${cross > 0 ? 0 : 1} ${f(p2[0])},${f(p2[1])} Z" fill="#F7F1E1"/>`);
  add(`<circle cx="${f(M[0])}" cy="${f(M[1])}" r="${mr}" fill="none" stroke="${C.soft}" stroke-width=".25"/>`);
  void sideSweep;
  // right-angle mark at the Moon
  const u1 = [v1[0] / Math.hypot(...v1), v1[1] / Math.hypot(...v1)], u2 = [v2[0] / Math.hypot(...v2), v2[1] / Math.hypot(...v2)];
  const q = 3.6;
  const a = [M[0] + u1[0] * q, M[1] + u1[1] * q], b = [M[0] + u1[0] * q + u2[0] * q, M[1] + u1[1] * q + u2[1] * q], c = [M[0] + u2[0] * q, M[1] + u2[1] * q];
  add(`<polyline points="${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])} ${f(c[0])},${f(c[1])}" fill="none" stroke="${C.acc}" stroke-width=".35"/>`);
  // angle at the Earth
  const ar = 7;
  const aE0 = [E[0] + ar, E[1]], aE1 = [E[0] + ar * Math.cos(rad(DRAWN)), E[1] - ar * Math.sin(rad(DRAWN))];
  add(`<path d="M${E[0]},${E[1]} L${f(aE0[0])},${f(aE0[1])} A${ar},${ar} 0 0 0 ${f(aE1[0])},${f(aE1[1])} Z" fill="${C.accL}" stroke="${C.acc}" stroke-width=".35"/>`);
  // labels
  text(E[0], E[1] + 6.4, 'lbb', 'Earth', 'middle');
  text(M[0] - 3.2, M[1] - 1, 'lbb', 'Moon', 'end');
  text(M[0] - 3.2, M[1] + 2.3, 'sm', 'half lit', 'end');
  text(S[0] - 1, S[1] - 10.4, 'lbb', 'Sun', 'end');
  // 90 label
  text(M[0] + 5.2, M[1] + 1.2, 'ang', '90°');
  lines(M[0] + 7.5, M[1] - 9.4, 'lb', ['At half moon, the angle at', 'the Moon is a right angle.'], 3.2);
  // 87 label
  text(E[0] + 8.4, E[1] - 3, 'ang', '87°');
  text(E[0] + 9, E[1] + 4.6, 'lb', 'His measured angle at the Earth (drawn smaller here)');
  // results
  const ry = 66.4;
  line(0, ry - 3.4, W, ry - 3.4, C.rule, .25);
  text(0, ry, 'h', 'HIS RESULT');
  lines(0, ry + 3.6, 'lb', ['The Sun is 18–20 times', 'farther away than the Moon.'], 3.2);
  text(48, ry, 'hm', 'TODAY');
  lines(48, ry + 3.6, 'lb', ['The angle is about 89°51′;', 'the Sun is about 390 times farther.'], 3.2);

  return `<svg class="${P}-ari" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-ari-t ${P}-ari-d">
<title id="${P}-ari-t">Aristarchus's half-moon triangle</title>
<desc id="${P}-ari-d">Not to scale. Earth, Moon and Sun form a triangle. At half moon the angle at the Moon is a right angle. Aristarchus took the angle at the Earth as 87 degrees, drawn smaller here, and proved that the Sun is 18 to 20 times farther away than the Moon. Today: the angle is about 89 degrees 51 minutes, and the Sun is about 390 times farther away than the Moon.</desc>
${out.join('\n')}
</svg>`;
}

// ============================================================================================
// 3. STRIP: how far off were they? (190 x 36 mm)
// ============================================================================================
function strip() {
  const W = 190, H = 36;
  const { out, add, text, lines, line } = mk();
  text(0, 5.4, 'dt2', 'How far off were they?');
  text(W, 5.4, 'sub', 'Each row has its own scale.', 'end');
  line(0, 7.6, W, 7.6, C.ink, .3);
  // column heads
  const cA = 0, cB = 50, cC = 80, cD = 140;
  text(cA, 11.4, 'hm', 'MEASUREMENT · WHO GIVES IT');
  text(cB, 11.4, 'hm', 'ANCIENT ANSWER');
  text(cC, 11.4, 'hm', 'HOW CLOSE?');
  // row 1: the Earth
  const y1 = 16.4;
  text(cA, y1, 'lbb', 'The Earth, all the way round');
  lines(cA, y1 + 3.3, 'sm', ['250,000 stades: Cleomedes’ account', '252,000: Strabo, Theon, Pliny'], 3.0);
  text(cB, y1 + 1.2, 'big2', '250,000 or');
  text(cB, y1 + 5.6, 'big2', '252,000 stades');
  // dot plot: percent of the true size; 100 = true
  const px0 = cC + 4, pw = 50, pmin = 90, pmax = 120;
  const PX = (p) => px0 + (p - pmin) / (pmax - pmin) * pw;
  const py = y1 + 1.6;
  line(PX(pmin), py, PX(pmax), py, C.soft, .25);
  for (let p = pmin; p <= pmax; p += 10) { line(PX(p), py - .7, PX(p), py + .7, C.soft, .25); }
  text(PX(100), py + 4.4, 'tk', 'true size', 'middle');
  text(PX(pmin), py + 4.4, 'tk', '−10%', 'middle');
  text(PX(pmax), py + 4.4, 'tk', '+20%', 'middle');
  text(PX(110), py + 4.4, 'tk', '+10%', 'middle');
  line(PX(100), py - 2.6, PX(100), py + 1.6, C.ink, .35);
  add(`<rect x="${f(PX(98))}" y="${f(py - 1.3)}" width="${f(PX(102) - PX(98))}" height="2.6" rx="1.3" fill="${C.acc}" opacity=".9"/>`);
  add(`<circle cx="${f(PX(116))}" cy="${f(py)}" r="1.3" fill="${C.recon}"/>`);
  lines(cD, y1, 'sm', ['It depends on the length of his stade,', 'which nobody knows. With one proposed', 'stade he was within about 2% (teal); with', 'the Attic stade, about 16% too high (red).'], 3.0);
  // row 2: the Sun
  const y2 = 32;
  line(0, y2 - 5.4, W, y2 - 5.4, C.rule, .25);
  text(cA, y2 - 1, 'lbb', 'The Sun’s distance, in Moon distances');
  text(cA, y2 + 2.3, 'sm', 'Aristarchus’s own book');
  text(cB, y2 + 0.6, 'big2', '18–20 times');
  // bars to scale: 18–20 against about 390
  const bx0 = px0, bk = pw / 390;
  add(`<rect x="${f(bx0)}" y="${f(y2 - 3.2)}" width="${f(18 * bk)}" height="2.2" fill="${C.acc}"/>`);
  add(`<rect x="${f(bx0 + 18 * bk)}" y="${f(y2 - 3.2)}" width="${f(2 * bk)}" height="2.2" fill="${C.acc}" opacity=".45"/>`);
  add(`<rect x="${f(bx0)}" y="${f(y2 - 0.1)}" width="${f(390 * bk)}" height="2.2" fill="${C.modern}"/>`);
  text(bx0 + 20 * bk + 1.2, y2 - 1.2, 'tk', '18–20');
  text(bx0 + 390 * bk - 1.2, y2 + 1.75, 'tkw', 'about 390', 'end');
  lines(cD, y2 - 1, 'sm', ['Far too small: the true figure is about', '390 (bars drawn to scale).'], 3.0);
  return `<svg class="${P}-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-st-t ${P}-st-d">
<title id="${P}-st-t">How far off were they?</title>
<desc id="${P}-st-d">The Earth's circumference: 250,000 stades in Cleomedes' account of Eratosthenes, 252,000 in Strabo, Theon and Pliny. How close this is depends on the length of his stade, which nobody knows: with one proposed stade he was within about 2 percent; with the common Attic stade, about 16 percent too high. The Sun's distance: Aristarchus's own book gives 18 to 20 times the Moon's distance; the true figure is about 390.</desc>
${out.join('\n')}
</svg>`;
}

fs.writeFileSync(path.join(OUT, 'era.svg'), era());
fs.writeFileSync(path.join(OUT, 'ari.svg'), ari());
fs.writeFileSync(path.join(OUT, 'strip.svg'), strip());
console.log('wrote era.svg ari.svg strip.svg to', OUT);

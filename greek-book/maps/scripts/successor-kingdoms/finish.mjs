// Hand-finishing for the Chapter 38 spread 1 map (map.mjs cannot do these):
//  1. soft washes: a Gaussian blur on the kingdom fills, so that they fade at the edges and no frontier line is drawn
//     (the log's "Safe for the map - Map 1": "no hard frontier lines anywhere"); the blurred fill is still clipped to land;
//  2. a north arrow;
//  3. every font size under 7 pt raised to 7 pt (map.mjs draws the scale bar at 6.6 pt).
// Edits the SVG in place.  usage: node finish.mjs assets/maps/p7-c38-s1-kingdoms.svg <x_mm> <y_mm>
import fs from 'node:fs';
const [f, xmm = '300', ymm = '12'] = process.argv.slice(2);
let svg = fs.readFileSync(f, 'utf8');
const id = 'map-p7-c38-s1-kingdoms';
const PT = 72 / 25.4;
const vb = svg.match(/viewBox="([-0-9. ]+)"/)[1].split(/\s+/).map(Number);
const WASH = ['#7E5BA6', '#2E9483', '#D19A2E'];

// 1. soft washes
const filt = `<filter id="${id}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${vb[2]}" height="${vb[3]}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7.5"/></filter>`;
svg = svg.replace(/<defs>/, `<defs>${filt}`);
let n = 0;
for (const c of WASH) {
  const re = new RegExp(`<path d="([^"]+)" fill="${c}" fill-opacity="([0-9.]+)"/>`, 'g');
  svg = svg.replace(re, (m, d, o) => (n++, `<path d="${d}" fill="${c}" fill-opacity="${o}" filter="url(#${id}-soft)"/>`));
}

// 1b. map.mjs draws every city dot in ink; colour the dots of the free cities, Pergamon and the kingdom towns
//     (each dot is the one nearest to its own label's anchor)
const DOT = { Athens: '#6A625B', 'Achaean League': '#6A625B', Delphi: '#6A625B', Rhodes: '#6A625B', Lysimacheia: '#6A625B',
  Pergamon: '#6B7A2A', Memphis: '#1F7A6E', Cyrene: '#1F7A6E', Apamea: '#A8701A', Bactra: '#A8701A', Ancyra: '#7A4E2A' };
const dots = [...svg.matchAll(/<circle cx="([0-9.]+)" cy="([0-9.]+)" r="1.75" fill="#2E2620"/g)].map((m) => ({ s: m[0], x: +m[1], y: +m[2] }));
let nd = 0;
for (const [name, col] of Object.entries(DOT)) {
  const m = svg.match(new RegExp(`<text[^>]*x="([0-9.]+)" y="([0-9.]+)"[^>]*>${name}(<|\\n)`));
  if (!m) { console.log('  no label for', name); continue; }
  const tx = +m[1], ty = +m[2];
  let best = null, bd = 1e9;
  for (const d of dots) { const dd = Math.hypot(d.x - tx, d.y - ty); if (dd < bd) { bd = dd; best = d; } }
  if (best && bd < 40) { svg = svg.replace(best.s, best.s.replace('fill="#2E2620"', `fill="${col}"`)); best.s = 'X'; nd++; }
  else console.log('  no dot near', name, bd);
}
console.log('  dots recoloured:', nd);

// 2. north arrow
const x = +xmm * PT, y = +ymm * PT, INK = '#2E2620', PAPER = '#F7F2E5';
const arrow = `<g id="${id}-north" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
  `<circle r="9.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -7.2L3 4.6L0 2.6Z" fill="${INK}"/><path d="M0 -7.2L-3 4.6L0 2.6Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-11.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, arrow + '</svg>\n');

// 3. 7 pt minimum
let k = 0;
svg = svg.replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? (k++, 'font-size:7px') : m));
svg = svg.replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? (k++, 'font-size="7"') : m));
fs.writeFileSync(f, svg);
console.log(f, ':', n, 'washes softened;', k, 'font sizes raised to 7 pt; north arrow at', xmm, ymm, 'mm');

// Hand-finishing for assets/maps/glance-master.svg (pattern copied from maps/scripts/far-east/finish.mjs):
// 1. nests the "full reach" locator strip (built from glance-reach.json) into the master map at (X, Y) mm,
//    with a paper frame; 2. adds a north arrow (map.mjs draws none); 3. raises every font size under 7 pt to 7 pt.
// usage: node finish.mjs <master.svg> <reach.svg> <reachX_mm> <reachY_mm> <northX_mm> <northY_mm>
import fs from 'node:fs';
const [f, reachF, rx, ry, nx, ny] = process.argv.slice(2);
const PT = 72 / 25.4;
const raise = (svg) => svg.replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? 'font-size:7px' : m))
  .replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? 'font-size="7"' : m));
let svg = fs.readFileSync(f, 'utf8');
const id = (svg.match(/id="(map-[^"]+)"/) || [])[1];
const INK = '#2E2620', PAPER = '#F7F2E5';
// --- reach strip
let r = fs.readFileSync(reachF, 'utf8').replace(/<\?xml[^>]*>\s*/, '');
const vb = r.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
const x = +rx * PT, y = +ry * PT, w = vb[2], h = vb[3];
r = r.replace(/<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\s(width|height|x|y)="[^"]*"/g, '') + ` x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}">`);
const frame = `<rect x="${(x - 2.2).toFixed(1)}" y="${(y - 2.2).toFixed(1)}" width="${(w + 4.4).toFixed(1)}" height="${(h + 4.4).toFixed(1)}" fill="${PAPER}" stroke="${INK}" stroke-width=".8"/>`;
// --- north arrow
const ax = +nx * PT, ay = +ny * PT;
const arrow = `<g id="${id}-north" transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)})">` +
  `<circle r="8.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -6.4L2.7 4.1L0 2.3Z" fill="${INK}"/><path d="M0 -6.4L-2.7 4.1L0 2.3Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-10.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, `<g id="${id}-reach">${frame}${r}</g>${arrow}</svg>\n`);
svg = raise(svg);
fs.writeFileSync(f, svg);
console.log(f, 'reach strip at', rx, ry, 'mm; north arrow at', nx, ny, 'mm');

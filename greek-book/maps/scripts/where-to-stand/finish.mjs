// Hand-finishing for assets/maps/where-to-stand.svg (pattern of maps/scripts/glance/finish.mjs):
// adds a north arrow (map.mjs draws none) and raises any font size under 7 pt to 7 pt.
// usage: node finish.mjs <svg> <northX_mm> <northY_mm>
import fs from 'node:fs';
const [f, nx, ny] = process.argv.slice(2);
const PT = 72 / 25.4;
let svg = fs.readFileSync(f, 'utf8');
const id = (svg.match(/id="(map-[^"]+)"/) || [])[1];
const INK = '#2E2620', PAPER = '#F7F2E5';
const ax = +nx * PT, ay = +ny * PT;
const arrow = `<g id="${id}-north" transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)})">` +
  `<circle r="8.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -6.4L2.7 4.1L0 2.3Z" fill="${INK}"/><path d="M0 -6.4L-2.7 4.1L0 2.3Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-10.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, `${arrow}</svg>\n`)
  .replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? 'font-size:7px' : m))
  .replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? 'font-size="7"' : m));
fs.writeFileSync(f, svg);
console.log(f, 'north arrow at', nx, ny, 'mm; fonts >= 7 pt');

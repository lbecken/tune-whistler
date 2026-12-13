// Hand-finishing for the Chapter 35 spread 1 map: adds a north arrow (map.mjs draws none).
// in: assets/maps/ten-thousand.svg  out: assets/maps/p6-c35-s1-ten-thousand.svg
// usage: node finish.mjs <in.svg> <out.svg> <x_mm> <y_mm>
import fs from 'node:fs';
const [inp, out, xmm = '226', ymm = '181'] = process.argv.slice(2);
let svg = fs.readFileSync(inp, 'utf8');
const PT = 72 / 25.4, x = +xmm * PT, y = +ymm * PT;
const INK = '#2E2620', PAPER = '#F7F2E5';
const arrow = `<g id="map-ten-thousand-north" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
  `<circle r="9.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -7.2L3 4.6L0 2.6Z" fill="${INK}"/><path d="M0 -7.2L-3 4.6L0 2.6Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-11.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, arrow + '</svg>\n');
fs.writeFileSync(out, svg);
console.log('north arrow at', xmm, ymm, 'mm ->', out);

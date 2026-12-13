// Hand-finishing for the Chapter 37 spread 2 map (map.mjs draws no north arrow and sets some furniture text under 7 pt).
// in: assets/maps/p7-c37-s2-march.svg (raw map.mjs output)  out: the same or another path
// usage: node finish.mjs <in.svg> <out.svg> <x_mm> <y_mm>
import fs from 'node:fs';
const [inp, out, xmm = '400', ymm = '170'] = process.argv.slice(2);
let svg = fs.readFileSync(inp, 'utf8');
const PT = 72 / 25.4, x = +xmm * PT, y = +ymm * PT;
const INK = '#2E2620', PAPER = '#F7F2E5';
// 1. minimum type size: any font-size under 7 in the style block or attributes becomes 7
let n = 0;
svg = svg.replace(/font-size(:|=")(\d+(?:\.\d+)?)(px)?/g, (m, sep, v, px) => (+v < 7 ? (n++, `font-size${sep}7${px || ''}`) : m));
// 2. north arrow
const arrow = `<g id="map-p7-c37-s2-march-north" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
  `<circle r="9.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -7.2L3 4.6L0 2.6Z" fill="${INK}"/><path d="M0 -7.2L-3 4.6L0 2.6Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-11.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, arrow + '</svg>\n');
fs.writeFileSync(out, svg);
console.log(`${n} font sizes raised to 7; north arrow at ${xmm},${ymm} mm -> ${out}`);

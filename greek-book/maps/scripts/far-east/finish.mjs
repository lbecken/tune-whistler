// Hand-finishing for the Chapter 38 spread 2 map (copied from maps/scripts/ten-thousand and macedon-growth):
// adds a north arrow (map.mjs draws none) and raises any font size under 7 pt to 7 pt. Edits in place.
// usage: node finish.mjs <svg> <x_mm> <y_mm> [more svgs to raise only]
import fs from 'node:fs';
const [f, xmm, ymm, ...more] = process.argv.slice(2);
const PT = 72 / 25.4;
function raise(svg) {
  let n = 0;
  svg = svg.replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? (n++, 'font-size:7px') : m));
  svg = svg.replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? (n++, 'font-size="7"') : m));
  return [svg, n];
}
let svg = fs.readFileSync(f, 'utf8');
const id = (svg.match(/id="(map-[^"]+)"/) || [])[1];
const INK = '#2E2620', PAPER = '#F7F2E5', x = +xmm * PT, y = +ymm * PT;
const arrow = `<g id="${id}-north" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
  `<circle r="8.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -6.4L2.7 4.1L0 2.3Z" fill="${INK}"/><path d="M0 -6.4L-2.7 4.1L0 2.3Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-10.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, arrow + '</svg>\n');
let n; [svg, n] = raise(svg); fs.writeFileSync(f, svg); console.log(f, 'north arrow at', xmm, ymm, 'mm;', n, 'font sizes raised');
for (const g of more) { let s = fs.readFileSync(g, 'utf8'); [s, n] = raise(s); fs.writeFileSync(g, s); console.log(g, n, 'font sizes raised'); }

// Hand-finishing for Map 1 "Rome comes east" (p8-c42-s1): north arrow; every font size under 7 pt raised to 7 pt;
// route date labels in Rome's colour. Edits the SVG in place. usage: node finish.mjs assets/maps/rome-comes-east.svg <x_mm> <y_mm>
import fs from 'node:fs';
const [f, xmm = '330', ymm = '14'] = process.argv.slice(2);
let svg = fs.readFileSync(f, 'utf8');
const id = 'map-rome-comes-east';
const PT = 72 / 25.4;
const x = +xmm * PT, y = +ymm * PT, INK = '#2E2620', PAPER = '#F7F2E5';
const arrow = `<g id="${id}-north" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
  `<circle r="9.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -7.2L3 4.6L0 2.6Z" fill="${INK}"/><path d="M0 -7.2L-3 4.6L0 2.6Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-11.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g>`;
svg = svg.replace(/<\/svg>\s*$/, arrow + '</svg>\n');
let k = 0;
svg = svg.replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? (k++, 'font-size:7px') : m));
svg = svg.replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? (k++, 'font-size="7"') : m));
fs.writeFileSync(f, svg);
console.log(f, ':', k, 'font sizes raised to 7 pt; north arrow at', xmm, ymm, 'mm');

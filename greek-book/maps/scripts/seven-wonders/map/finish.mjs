// Hand-finishing for the Chapter 41 spread 3 map (map.mjs cannot do these):
//  1. hollow badge for Babylon (log: "gardens' existence and location debated": a hollow marker) and for its key entry;
//  2. a north arrow;  3. every font size under 7 pt raised to 7 pt.
// usage: node finish.mjs assets/maps/p7-c41-s3-wonders.svg <north_x_mm> <north_y_mm>
import fs from 'node:fs';
const [f, xmm = '180', ymm = '60'] = process.argv.slice(2);
let svg = fs.readFileSync(f, 'utf8');
const id = 'map-p7-c41-s3-wonders', ACC = '#0F6B6B', INK = '#2E2620', PAPER = '#F7F2E5', PT = 72 / 25.4;
// 1. hollow badges: the map badge "1" (Babylon; translate x > 100 pt) and the key badge "?"
let h = 0;
svg = svg.replace(/translate\(([0-9.]+) ([0-9.]+)\)"><circle r="([0-9.]+)" fill="#0F6B6B" stroke="#F7F2E5" stroke-width="\.9"\/><text ([^>]*) fill="#fff">(1|\?)<\/text>/g,
  (m, x, y, r, attrs, t) => {
    const isMap = t === '1' && +x > 100, isKey = t === '?';
    if (!isMap && !isKey) return m;
    h++;
    return `translate(${x} ${y})"><circle r="${r}" fill="${PAPER}" stroke="${ACC}" stroke-width="1.1" stroke-dasharray="1.6 1"/><text ${attrs} fill="${ACC}">${isKey ? '1' : t}</text>`;
  });
// 2. north arrow
const x = +xmm * PT, y = +ymm * PT;
svg = svg.replace(/<\/svg>\s*$/, `<g id="${id}-north" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">` +
  `<circle r="9.5" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5"/>` +
  `<path d="M0 -7.2L3 4.6L0 2.6Z" fill="${INK}"/><path d="M0 -7.2L-3 4.6L0 2.6Z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>` +
  `<text y="-11.4" text-anchor="middle" font-family="'Source Sans 3',Arial,sans-serif" font-weight="700" font-size="7.4" fill="${INK}">N</text></g></svg>\n`);
// 3. 7 pt minimum
let k = 0;
svg = svg.replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? (k++, 'font-size:7px') : m));
svg = svg.replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? (k++, 'font-size="7"') : m));
fs.writeFileSync(f, svg);
console.log(f, ':', h, 'badges hollowed;', k, 'font sizes raised to 7 pt; north arrow at', xmm, ymm, 'mm');

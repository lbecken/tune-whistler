// Post-processing for the Chapter 36 spread 1 maps: raise every font size under 7 pt to 7 pt
// (map.mjs draws the scale bar at 6.6 pt; the book's rule is 7 pt minimum). Edits the SVG in place.
// usage: node finish.mjs assets/maps/p6-c36-s1-macedon.svg [more.svg]
import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  let svg = fs.readFileSync(f, 'utf8'), n = 0;
  svg = svg.replace(/font-size:\s*([0-9.]+)px/g, (m, v) => (+v < 7 ? (n++, 'font-size:7px') : m));
  svg = svg.replace(/font-size="([0-9.]+)"/g, (m, v) => (+v < 7 ? (n++, 'font-size="7"') : m));
  fs.writeFileSync(f, svg);
  console.log(f, ':', n, 'font sizes raised to 7 pt');
}

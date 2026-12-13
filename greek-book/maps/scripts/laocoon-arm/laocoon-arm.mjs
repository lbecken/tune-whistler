// Generates the "Laocoön then and now" arm sketch for spreads/p7-c41-s1-sculpture.html
// and writes it between <!-- ARM:BEGIN --> and <!-- ARM:END --> in the spread.
// Safe-for-the-diagrams row "Laocoön then and now": before 1957–59 restored arm stretched up;
// after: the original bent arm found 1906. Schematic only (not traced from a photo).
import fs from 'node:fs';
const P = 'p7c41s1';
const file = process.argv[2] || '/home/user/tune-whistler/greek-book/spreads/p7-c41-s1-sculpture.html';
const W = 36, H = 42; // mm per panel
function figure(x0, restored) {
  const g = [];
  const t = (x, y) => `${(x0 + x).toFixed(2)},${y.toFixed(2)}`;
  // seat block
  g.push(`<rect class="${P}-ar-seat" x="${x0 + 9}" y="29" width="18" height="5" rx=".6"/>`);
  // legs
  g.push(`<polyline class="${P}-ar-body" points="${t(15.5, 26)} ${t(12, 31)} ${t(11, 36.5)}"/>`);
  g.push(`<polyline class="${P}-ar-body" points="${t(20.5, 26)} ${t(25, 30)} ${t(27.5, 36.5)}"/>`);
  // torso
  g.push(`<path class="${P}-ar-torso" d="M${t(13.2, 15)} L${t(22.8, 15)} L${t(21.4, 27)} L${t(14.6, 27)} Z"/>`);
  // head (tilted back)
  g.push(`<circle class="${P}-ar-torso" cx="${x0 + 18.6}" cy="11.4" r="2.6"/>`);
  // his left arm (viewer's right), pushing the serpent away
  g.push(`<polyline class="${P}-ar-body" points="${t(22.8, 15.6)} ${t(27.5, 20)} ${t(28.5, 24.5)}"/>`);
  // serpent (schematic)
  g.push(`<path class="${P}-ar-snake" d="M${t(30.5, 34)} C${t(34, 28)} ${t(25, 26)} ${t(28.5, 22)} S${t(33, 16)} ${t(29, 13)}"/>`);
  if (restored) {
    g.push(`<polyline class="${P}-ar-rest" points="${t(13.4, 15.6)} ${t(10.6, 9)} ${t(9.6, 2.2)}"/>`);
    g.push(`<circle class="${P}-ar-hand-r" cx="${x0 + 9.5}" cy="1.9" r="1"/>`);
  } else {
    g.push(`<polyline class="${P}-ar-orig" points="${t(13.4, 15.6)} ${t(10.4, 9.2)} ${t(15.4, 6.6)}"/>`);
    g.push(`<circle class="${P}-ar-hand-o" cx="${x0 + 15.6}" cy="6.5" r="1"/>`);
  }
  return g.join('\n');
}
const lab = (x, y, a, b, cls) =>
  `<text class="${P}-ar-t ${cls}" x="${x}" y="${y}" text-anchor="middle">${a}</text>` +
  `<text class="${P}-ar-s" x="${x}" y="${y + 3.2}" text-anchor="middle">${b}</text>`;
const svg = `<svg class="${P}-arm" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * W + 4} ${H + 7}" role="img" aria-labelledby="${P}-ar-ti ${P}-ar-de">
<title id="${P}-ar-ti">Laocoön's right arm, then and now (schematic sketch)</title>
<desc id="${P}-ar-de">Left: before 1957, restored arm stretched straight up. Right: the original arm, found in 1906 and attached in 1957 to 1959, bent back toward his head. Schematic, drawn for this book.</desc>
${figure(0, true)}
${figure(W + 4, false)}
<line class="${P}-ar-div" x1="${W + 2}" y1="2" x2="${W + 2}" y2="${H + 5}"/>
${lab(W / 2, H - 1.2, 'Restored arm', 'until 1957', `${P}-ar-tr`)}
${lab(W + 4 + W / 2, H - 1.2, 'Arm found in 1906', 'attached 1957–59', `${P}-ar-to`)}
</svg>`;
let html = fs.readFileSync(file, 'utf8');
html = html.replace(/<!-- ARM:BEGIN -->[\s\S]*?<!-- ARM:END -->/, `<!-- ARM:BEGIN -->\n${svg}\n<!-- ARM:END -->`);
fs.writeFileSync(file, html);
console.log('arm sketch written');

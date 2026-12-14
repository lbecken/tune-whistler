// Generator for the "From pen to press" shelf on spreads/p8-c43-s3-greek-comes-back.html
// Rerun:  node /tmp/claude-0/s/569447175945/scratchpad/w43s3/shelf.mjs
// It rewrites the block between <!-- SHELF:BEGIN --> and <!-- SHELF:END --> in the spread file.
// Units: 1 SVG unit = 1 mm (the SVG is drawn 408 mm wide). 7 pt = 2.47 mm: every font-size below is >= 2.55.
// Gutter: the spine is at x = 204; no text between x = 190 and x = 218.
import fs from 'node:fs';

const FILE = '/home/user/tune-whistler/greek-book/spreads/p8-c43-s3-greek-comes-back.html';
const P = 'p8c43s3';
const W = 408, H = 59.5;

// Every edition and date below is from research/43-survival-of-greek-learning.md, Verification log:
// Batrachomyomachia, Brescia 1474 (claim 3.5, verifier note: "first printed entirely in Greek", UMich);
// Homer, Florence 1488/89 (Corrections 3.6; safe point 48);
// Aldine Aristotle 1495–98, Aristophanes 1498, Sophocles 1502, Herodotus 1502, Euripides 1503 (four plays at Florence 1495),
// Demosthenes 1504, Pindar 1513, Plato 1513, Athenaeus 1514 (safe point 49; claim 3.7 verifier note, Grolier panels);
// Archimedes first printed in Greek, Basel 1544 ("Safe for the map" table, Museo Galileo).
const books = [
  { name: 'FROGS & MICE', year: '1474', place: 'Brescia', notes: ['first book printed', 'all in Greek'], c: 'vellum', h: 35 },
  { name: 'HOMER', year: '1488/89', place: 'Florence', ptr: 'Chapters 7–8', c: 'oxblood', h: 32 },
  { name: 'ARISTOTLE', year: '1495–98', place: 'Venice', ptr: 'Chapter 34', c: 'olive', h: 34, aldus: true },
  { name: 'ARISTOPHANES', year: '1498', place: 'Venice', ptr: 'Chapter 28', c: 'blue', h: 36, aldus: true },
  { name: 'SOPHOCLES', year: '1502', place: 'Venice', ptr: 'Chapter 28', c: 'tan', h: 33, aldus: true },
  { name: 'HERODOTUS', year: '1502', place: 'Venice', ptr: 'Chapter 24', c: 'green', h: 34, aldus: true },
  { name: 'EURIPIDES', year: '1503', place: 'Venice', ptr: 'Chapter 28', notes: ['4 plays: Florence, 1495'], c: 'plum', h: 32, aldus: true },
  { name: 'DEMOSTHENES', year: '1504', place: 'Venice', ptr: 'Chapter 36', c: 'oxblood', h: 36, aldus: true },
  { name: 'PINDAR', year: '1513', place: 'Venice', ptr: 'Chapter 18', c: 'teal', h: 30, aldus: true },
  { name: 'PLATO', year: '1513', place: 'Venice', ptr: 'Chapter 34', c: 'blue', h: 33, aldus: true },
  { name: 'ATHENAEUS', year: '1514', place: 'Venice', ptr: 'Chapter 39', c: 'slate', h: 34, aldus: true },
  { name: 'ARCHIMEDES', year: '1544', place: 'Basel', ptr: 'Chapter 40', notes: ['first in Greek'], c: 'brown', h: 35 },
];

const leather = {
  vellum: ['#EFE5CC', '#E2D3AE', '#C9B68A'],
  oxblood: ['#8E3A2E', '#76291F', '#561B14'],
  olive: ['#7A8740', '#606D2F', '#46511F'],
  blue: ['#3E5B78', '#2E4660', '#1F3247'],
  tan: ['#A87445', '#8C5E34', '#6A4524'],
  green: ['#4F7058', '#3E5A45', '#2B4132'],
  plum: ['#6E4855', '#5B3A44', '#3F2730'],
  ochre: ['#B38A3E', '#9B7430', '#765621'],
  slate: ['#5A6672', '#45505A', '#30383F'],
  teal: ['#3F7472', '#2F5E5C', '#1F4240'],
  brown: ['#6A4A36', '#563A28', '#3C281B'],
};
const GILT = '#D9B868', GILT_DARK = '#7A5A2C';

// slots: 5 on the left page after the title block, 7 on the right page
const PITCH = 27, SPW = 21;
const slots = [];
for (let i = 0; i < 5; i++) slots.push(54 + PITCH * i + PITCH / 2);
for (let i = 0; i < 7; i++) slots.push(219 + PITCH * i + PITCH / 2);

const SHELF_Y = 46;
const f = n => n.toFixed(2);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
let o = [];

o.push(`<svg class="${P}-shelf" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-sh-t ${P}-sh-d">`);
o.push(`<title id="${P}-sh-t">From pen to press: first printed editions of Greek authors met in this book</title>`);
o.push(`<desc id="${P}-sh-d">A shelf of twelve books in date order. The Battle of the Frogs and Mice, Brescia, 1474, the first book printed all in Greek. Homer, Florence, 1488/89 (Chapters 7 and 8). Printed by Aldus Manutius in Venice: Aristotle, 1495 to 1498 (Chapter 34); Aristophanes, 1498, Sophocles, 1502, and Euripides, 1503, after four plays printed at Florence in 1495 (Chapter 28); Herodotus, 1502 (Chapter 24); Demosthenes, 1504 (Chapter 36); Pindar, 1513 (Chapter 18); Plato, 1513 (Chapter 34); Athenaeus, 1514 (Chapter 39). Archimedes, Basel, 1544, first printed in Greek (Chapter 40). Spine sizes and colors are decoration.</desc>`);
o.push(`<style>
.${P} svg.${P}-shelf text { font-family: 'Source Sans 3', 'Helvetica Neue', Arial, sans-serif; fill: #1E1A17; }
.${P} svg.${P}-shelf .${P}-ti { font-family: 'Cormorant Garamond', 'Cormorant', Georgia, serif; font-weight: 600; font-size: 6.4px; fill: #1E1A17; }
.${P} svg.${P}-shelf .${P}-su { font-family: 'Source Serif 4', Georgia, serif; font-style: italic; font-size: 2.65px; fill: #5A5048; }
.${P} svg.${P}-shelf .${P}-nt { font-size: 2.55px; fill: #5A5048; }
.${P} svg.${P}-shelf .${P}-al { font-size: 2.6px; font-weight: 700; letter-spacing: .14em; fill: #66752F; }
.${P} svg.${P}-shelf .${P}-nm { font-weight: 600; letter-spacing: .08em; }
.${P} svg.${P}-shelf .${P}-yr { font-weight: 700; font-size: 2.75px; letter-spacing: .02em; }
.${P} svg.${P}-shelf .${P}-pl { font-family: 'Source Serif 4', Georgia, serif; font-style: italic; font-size: 2.65px; fill: #3A322C; }
.${P} svg.${P}-shelf .${P}-pt { font-size: 2.6px; font-weight: 700; fill: #66752F; }
</style>`);

// gradients per leather
o.push('<defs>');
for (const [k, [hi, mid, lo]] of Object.entries(leather)) {
  o.push(`<linearGradient id="${P}-lg-${k}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${lo}"/><stop offset=".18" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`);
}
o.push(`<linearGradient id="${P}-wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9C7650"/><stop offset=".35" stop-color="#7E5B3A"/><stop offset="1" stop-color="#5E4128"/></linearGradient>`);
o.push(`<linearGradient id="${P}-shadow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1E1A17" stop-opacity=".22"/><stop offset="1" stop-color="#1E1A17" stop-opacity="0"/></linearGradient>`);
o.push('</defs>');

// title block (left of the first spine)
o.push(`<text class="${P}-ti" x="0" y="17.2">From pen</text>`);
o.push(`<text class="${P}-ti" x="0" y="23.4">to press</text>`);
const sub = ['First printed editions of', 'Greek authors you have met', 'in this book, in date order,', 'with the chapter where', 'you met each one.'];
sub.forEach((t, i) => o.push(`<text class="${P}-su" x="0" y="${f(28.6 + i * 3.35)}">${t}</text>`));
o.push(`<text class="${P}-nt" x="0" y="${f(28.6 + 5 * 3.35 + 1.6)}">Spine sizes and colors</text>`);
o.push(`<text class="${P}-nt" x="0" y="${f(28.6 + 6 * 3.35 + 1.6)}">are decoration.</text>`);
o.push(`<line x1="0" y1="7.6" x2="40" y2="7.6" stroke="#66752F" stroke-width=".6"/>`);

// Aldus bracket over the Venice books (slots 2..10)
const aL = slots[2] - SPW / 2, aR = slots[10] + SPW / 2, aY = 7.6;
o.push(`<path d="M${f(aL)},${f(aY + 2.0)} V${f(aY)} H${f(aR)} V${f(aY + 2.0)}" fill="none" stroke="#66752F" stroke-width=".35"/>`);
const alLabel = 'PRINTED BY ALDUS MANUTIUS IN VENICE';
o.push(`<rect x="${f(aL + 6)}" y="${f(aY - 1.8)}" width="66" height="3.6" fill="#F5EFE2"/>`);
o.push(`<text class="${P}-al" x="${f(aL + 7.5)}" y="${f(aY + 0.95)}">${alLabel}</text>`);
o.push(`<rect x="${f(slots[5] - 13)}" y="${f(aY - 1.8)}" width="${f(slots[10] - slots[5] + 15)}" height="3.6" fill="#F5EFE2"/>`);
o.push(`<text class="${P}-al" x="${f(slots[5] - 11.5)}" y="${f(aY + 0.95)}">1495–1514 · ALDUS DIED IN 1515</text>`);

// shelf plank (graphic may cross the spine; no text there)
o.push(`<rect x="51" y="${SHELF_Y}" width="${W - 51}" height="3" fill="url(#${P}-wood)"/>`);
o.push(`<rect x="51" y="${SHELF_Y}" width="${W - 51}" height=".55" fill="#B89470"/>`);
o.push(`<rect x="51" y="${SHELF_Y + 3}" width="${W - 51}" height="1.6" fill="url(#${P}-shadow)"/>`);

// books
books.forEach((b, i) => {
  const cx = slots[i], x = cx - SPW / 2, top = SHELF_Y - b.h, bot = SHELF_Y;
  const dark = b.c !== 'vellum';
  const ink = dark ? GILT : GILT_DARK;
  // small cast shadow to the right
  o.push(`<rect x="${f(x + 0.8)}" y="${f(top + 0.8)}" width="${SPW}" height="${f(b.h - 0.8)}" rx=".8" fill="#1E1A17" opacity=".12"/>`);
  o.push(`<rect x="${f(x)}" y="${f(top)}" width="${SPW}" height="${b.h}" rx=".9" fill="url(#${P}-lg-${b.c})" stroke="${leather[b.c][2]}" stroke-width=".2"/>`);
  // raised bands and gilt rules
  const rule = (y, w = 0.22) => o.push(`<line x1="${f(x + 1.2)}" y1="${f(y)}" x2="${f(x + SPW - 1.2)}" y2="${f(y)}" stroke="${ink}" stroke-width="${w}"/>`);
  rule(top + 1.7); rule(top + 2.35, 0.12);
  rule(bot - 8.0, 0.12); rule(bot - 7.35);
  rule(bot - 1.6, 0.12);
  // inner frame for the title panel
  o.push(`<rect x="${f(x + 2.6)}" y="${f(top + 3.4)}" width="${f(SPW - 5.2)}" height="${f(b.h - 3.4 - 9)}" fill="none" stroke="${ink}" stroke-width=".14" opacity=".8"/>`);
  // name, rotated to read bottom to top
  const panelTop = top + 3.4, panelBot = bot - 9, panelMid = (panelTop + panelBot) / 2;
  const avail = panelBot - panelTop - 1.6;
  // Source Serif 4 semibold caps with .12em tracking: about 0.78 em per letter
  let fsz = Math.min(3.3, avail / (b.name.length * 0.7));
  fsz = Math.max(fsz, 2.55);
  o.push(`<text class="${P}-nm" x="${f(cx)}" y="${f(panelMid)}" transform="rotate(-90 ${f(cx)} ${f(panelMid)})" text-anchor="middle" dominant-baseline="central" font-size="${f(fsz)}" style="fill:${ink}">${esc(b.name)}</text>`);
  // year on the foot of the spine
  o.push(`<text class="${P}-yr" x="${f(cx)}" y="${f(bot - 3.6)}" text-anchor="middle" style="fill:${ink}">${b.year}</text>`);
  // labels under the shelf
  let y = SHELF_Y + 6.6;
  o.push(`<text class="${P}-pl" x="${f(cx)}" y="${f(y)}" text-anchor="middle">${b.place}</text>`);
  if (b.ptr) { y += 3.3; o.push(`<text class="${P}-pt" x="${f(cx)}" y="${f(y)}" text-anchor="middle">→ ${b.ptr}</text>`); }
  for (const n of b.notes || []) { y += 3.2; o.push(`<text class="${P}-nt" x="${f(cx)}" y="${f(y)}" text-anchor="middle">${esc(n)}</text>`); }
});

o.push('</svg>');

const html = fs.readFileSync(FILE, 'utf8');
const out = html.replace(/<!-- SHELF:BEGIN -->[\s\S]*?<!-- SHELF:END -->/, `<!-- SHELF:BEGIN -->\n${o.join('\n')}\n<!-- SHELF:END -->`);
fs.writeFileSync(FILE, out);
console.log('shelf written', o.length, 'lines');

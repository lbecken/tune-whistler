// Chapter 40 spread 1 (p7-c40-s1): Euclid, Elements I.1, drawn exactly (inline SVG; 1 unit = 1 mm at 93 mm wide).
// From Safe-to-print point 7 (I.1 "done with two circles", tr. Heath, 1908). Geometry: |AB| = r; both circles have
// radius r; C is their upper intersection, at height r·√3/2 above the midpoint of AB, so AC = BC = AB exactly.
// usage: node gen_euclid.mjs out.svg [width]
import fs from 'node:fs';

const P = 'p7c40s1';
const W = +(process.argv[3] || 93), H = 63;
const C = { ink: '#1E1A17', soft: '#5A5048', accent: '#0F6B6B', accentLight: '#CFE3E0', tc: '#B9502B', paper: '#F5EFE2' };
const f = (n) => +(+n).toFixed(2);
const out = [];
const add = (s) => out.push(s);
const text = (x, y, cls, s, anchor) => add(`<text class="${P}-${cls}" x="${f(x)}" y="${f(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`);
const lines = (x, y, cls, arr, lh = 3.25) => arr.forEach((s, i) => text(x, y + i * lh, cls, s));

const r = 13.4, ya = 26.4;
const A = [r + 1.2, ya], B = [2 * r + 1.2, ya];
const Cc = [(A[0] + B[0]) / 2, ya - r * Math.sqrt(3) / 2];
// circles
add(`<circle cx="${f(A[0])}" cy="${f(A[1])}" r="${f(r)}" fill="${C.accentLight}" fill-opacity=".45" stroke="${C.accent}" stroke-width=".35"/>`);
add(`<circle cx="${f(B[0])}" cy="${f(B[1])}" r="${f(r)}" fill="${C.accentLight}" fill-opacity=".45" stroke="${C.accent}" stroke-width=".35"/>`);
// triangle
add(`<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(Cc[0])},${f(Cc[1])}" fill="${C.tc}" fill-opacity=".12" stroke="none"/>`);
add(`<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(Cc[0])}" y2="${f(Cc[1])}" stroke="${C.tc}" stroke-width=".55"/>`);
add(`<line x1="${f(B[0])}" y1="${f(B[1])}" x2="${f(Cc[0])}" y2="${f(Cc[1])}" stroke="${C.tc}" stroke-width=".55"/>`);
add(`<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${C.ink}" stroke-width=".8"/>`);
for (const [p, lab, dx, dy, anc] of [[A, 'A', -1.4, 3.4, 'end'], [B, 'B', 1.4, 3.4, 'start'], [Cc, 'C', 0, -1.9, 'middle']]) {
  add(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r=".75" fill="${C.ink}"/>`);
  text(p[0] + dx, p[1] + dy, 'pt', lab, anc);
}
// step numbers placed on the circles
text(A[0] - r * 0.71 - 1.6, ya - r * 0.71 + 0.8, 'stepn', '1', 'middle');
text(B[0] + r * 0.71 + 1.6, ya - r * 0.71 + 0.8, 'stepn', '2', 'middle');

const tx = 2 * r + r + 5.2;   // text column
text(0, 3.4, 'eh', 'EUCLID’S FIRST PROOF');
text(0, 7.4, 'esrc', 'Elements, Book I, Proposition 1');
lines(tx, 12.6, 'eq', ['“On a given finite straight', 'line to construct an', 'equilateral triangle”', '(tr. Heath, 1908)']);
lines(tx, 27.0, 'el', [
  '<tspan class="' + P + '-stepn">1</tspan>  A circle around A, through B.',
  '<tspan class="' + P + '-stepn">2</tspan>  A circle around B, through A.',
  '<tspan class="' + P + '-stepn">3</tspan>  Join A and B to C, where they cross.',
]);
lines(tx, 37.4, 'eb', ['AC and BC are radii, equal to AB:', 'all three sides are equal.']);
add(`<line x1="0" y1="44.4" x2="${W}" y2="44.4" stroke="#CDBFAE" stroke-width=".25"/>`);
lines(0, 48.4, 'el', [
  '<tspan class="' + P + '-eb2">Starting rules.</tspan> Every proof rests on a few postulates, such as Postulate 1:',
  '“To draw a straight line from any point to any point” (tr. Heath, 1908).',
  '<tspan class="' + P + '-eb2">Book IX, Proposition 20:</tspan> “Prime numbers are more than any assigned',
  'multitude of prime numbers” (tr. Heath, 1908). In modern words, there is no',
  'largest prime number.',
]);

const svg = `<svg class="${P}-euc" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-eu-t ${P}-eu-d">
<title id="${P}-eu-t">Euclid, Elements Book I, Proposition 1</title>
<desc id="${P}-eu-d">A straight line AB. A circle centered on A passes through B; a circle centered on B passes through A. Where they cross, at C, lines to A and B make a triangle whose three sides are all equal to AB, because each is a radius of one of the circles.</desc>
${out.join('\n')}
</svg>`;
fs.writeFileSync(process.argv[2] || 'euc.svg', svg);
console.log('wrote', process.argv[2] || 'euc.svg');

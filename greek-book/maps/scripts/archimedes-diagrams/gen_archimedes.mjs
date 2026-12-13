// Chapter 40 spread 1 (p7-c40-s1): "Archimedes at work", four mini-diagrams (inline SVG; 1 unit = 1 mm at 190 mm wide).
// Built only from the Ch40 verification log, "Safe for the diagram 1 (s1: lever, buoyancy, pi, sphere and cylinder)"
// and Safe-to-print points 12, 13, 15, 16, 17, 18, 19, 20. Geometry is computed, not sketched:
//   lever: arms 1 m and 2 m drawn at 26 mm per metre; blocks of equal width, heights 2:1 (the log's example 2 kg / 1 kg)
//   pi: regular 6-, 12-, 24-gons truly inscribed (vertices on the circle) and circumscribed (sides tangent to it)
//   sphere and cylinder: cylinder width = height = sphere diameter; bars 2:3 for volume and for surface (with ends)
// usage: node gen_archimedes.mjs out.svg
import fs from 'node:fs';

const P = 'p7c40s1';
const W = 190, H = 165;
const C = {
  ink: '#1E1A17', soft: '#5A5048', rule: '#CDBFAE', accent: '#0F6B6B', accentLight: '#CFE3E0',
  tc: '#B9502B', gold: '#B8892B', goldLight: '#E2C47E', alloy: '#C9B27A', paper: '#F5EFE2',
  water: '#D3E2E6', waterEdge: '#7FA6B3', wood: '#7A5A3A', grey: '#9A8F85',
};
const f = (n) => +(+n).toFixed(2);
const out = [];
const add = (s) => out.push(s);
const esc = (s) => s.replace(/&(?!#?\w+;)/g, '&amp;');
const text = (x, y, cls, s, anchor) => add(`<text class="${P}-${cls}" x="${f(x)}" y="${f(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`);
const lines = (x, y, cls, arr, lh = 3.2, anchor) => arr.forEach((s, i) => text(x, y + i * lh, cls, s, anchor));
const line = (x1, y1, x2, y2, stroke, w, extra = '') => add(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}"${extra}/>`);
const poly = (pts, fill, stroke, w, extra = '') => add(`<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${extra}/>`);
const rect = (x, y, w, h, fill, stroke = 'none', sw = 0, extra = '') => add(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`);
// a stacked fraction: whole number, numerator over denominator; returns the x after it
function frac(x, y, whole, num, den, size) {
  const wW = whole.length * size * 0.52, fs2 = size * 0.62, fw = Math.max(num.length, den.length) * fs2 * 0.55 + 0.6;
  add(`<text class="${P}-fr" style="font-size:${f(size)}px" x="${f(x)}" y="${f(y)}">${whole}</text>`);
  const fx = x + wW + 0.5;
  add(`<text class="${P}-fr" style="font-size:${f(fs2)}px" x="${f(fx + fw / 2)}" y="${f(y - size * 0.42)}" text-anchor="middle">${num}</text>`);
  line(fx, y - size * 0.3, fx + fw, y - size * 0.3, C.ink, 0.22);
  add(`<text class="${P}-fr" style="font-size:${f(fs2)}px" x="${f(fx + fw / 2)}" y="${f(y + size * 0.26)}" text-anchor="middle">${den}</text>`);
  return fx + fw;
}
function cellHead(cx, cy, n, title, src) {
  add(`<circle cx="${f(cx + 2.3)}" cy="${f(cy + 1.7)}" r="2.3" fill="${C.accent}"/>`);
  text(cx + 2.3, cy + 2.72, 'badge', String(n), 'middle');
  text(cx + 6.4, cy + 2.75, 'h', title.toUpperCase());
  text(cx + 6.4, cy + 6.6, 'src', src);
}

// =================================== header ===================================
text(0, 6.6, 'dt', 'Archimedes at work');
const tagW = 62;
rect(W - tagW, 1.6, tagW, 5, C.accent);
text(W - tagW / 2, 4.95, 'tag', 'DIAGRAM · DRAWN FOR THIS BOOK', 'middle');
text(0, 12.0, 'cap', 'How he worked, from his Method: “certain things first became clear to me by a mechanical method, although they had to be');
text(0, 15.4, 'cap', 'demonstrated by geometry afterwards” (tr. Heath, 1912). Four results from his own books, drawn to true proportion.');
line(0, 17.6, W, 17.6, C.ink, 0.3);
line(95, 21, 95, 164, C.rule, 0.25);
line(0, 92.4, W, 92.4, C.rule, 0.25);

// =================================== 1: the lever ===================================
{
  const cx = 0, cy = 21.4;
  cellHead(cx, cy, 1, 'The lever', 'On the Equilibrium of Planes I.6–7 · his own text');
  const s = 26;                         // mm per metre
  const xf = cx + 31, yb = cy + 28.0;   // fulcrum x, beam top
  const xl = xf - 1 * s, xr = xf + 2 * s; // load centres: 1 m and 2 m from the fulcrum
  // ground and fulcrum
  poly([[xf, yb + 1.3], [xf - 4.2, yb + 8.4], [xf + 4.2, yb + 8.4]], C.grey, C.soft, 0.25);
  line(cx + 2, yb + 8.4, cx + 90, yb + 8.4, C.soft, 0.35);
  for (let x = cx + 3; x < cx + 90; x += 2.2) line(x, yb + 8.4, x - 1.4, yb + 9.8, C.rule, 0.22);
  // beam
  rect(xl - 6.2, yb, (xr + 6.2) - (xl - 6.2), 1.3, C.wood);
  // blocks: equal width, heights 2:1 (2 kg and 1 kg)
  const bw = 9.6, h1 = 5.4;
  rect(xl - bw / 2, yb - 2 * h1, bw, 2 * h1, C.accent);
  rect(xr - bw / 2, yb - h1, bw, h1, C.accent);
  text(xl, yb - h1 + 0.95, 'wt', '2 kg', 'middle');
  text(xr, yb - h1 / 2 + 0.95, 'wt', '1 kg', 'middle');
  // dimension line above the beam (between load centres and fulcrum)
  const yd = yb - 2 * h1 - 3.4;
  const dim = (x1, x2, label) => {
    line(x1, yd, x2, yd, C.soft, 0.25);
    line(x1, yd - 1.2, x1, yd + 1.2, C.soft, 0.25); line(x2, yd - 1.2, x2, yd + 1.2, C.soft, 0.25);
    rect((x1 + x2) / 2 - 3.6, yd - 2.1, 7.2, 3.2, C.paper);
    text((x1 + x2) / 2, yd + 0.9, 'lbb', label, 'middle');
  };
  dim(xl, xf, '1 m'); dim(xf, xr, '2 m');
  line(xf, yd + 1.2, xf, yb, C.soft, 0.18, ' stroke-dasharray=".6 .5"');
  line(xl, yd + 1.2, xl, yb - 2 * h1, C.soft, 0.18, ' stroke-dasharray=".6 .5"');
  line(xr, yd + 1.2, xr, yb - h1, C.soft, 0.18, ' stroke-dasharray=".6 .5"');
  const ty = cy + 44.0;
  text(cx, ty, 'what', 'Twice the weight balances at half the distance.');
  lines(cx, ty + 3.6, 'lb', [
    'Weight × distance is the same on both sides: 2 × 1 = 1 × 2. In his words,',
    '“Two magnitudes … balance at distances reciprocally proportional to the',
    'magnitudes” (tr. Heath, 1897).',
  ]);
  lines(cx, ty + 15.0, 'sm', [
    '“Give me a place to stand on, and I can move the earth” (tr. Heath, 1897) is not',
    'in his books: Pappus reports it, about 530 years after his death.',
  ]);
}

// =================================== 2: floating bodies ===================================
{
  const cx = 99, cy = 21.4;
  cellHead(cx, cy, 2, 'Floating bodies', 'On Floating Bodies I.7 · his own text');
  // a balance: post, beam pivot at (px, py), arm a, tilt deg (positive = left side up)
  const crown = (x, y, wdt) => {   // a simple wreath-crown, base centred at (x, y)
    const h = wdt * 0.62, b = wdt / 2;
    const pts = [[x - b, y], [x + b, y], [x + b, y - h * 0.55], [x + b * 0.55, y - h * 0.3], [x + b * 0.32, y - h], [x, y - h * 0.38],
      [x - b * 0.32, y - h], [x - b * 0.55, y - h * 0.3], [x - b, y - h * 0.55]];
    poly(pts, C.alloy, '#8C7340', 0.25);
  };
  const goldBlock = (x, y, wdt) => { rect(x - wdt / 2, y - wdt * 0.62, wdt, wdt * 0.62, C.gold, '#8A6630', 0.25); };
  function balance(px, py, a, tilt, pan) {
    const t = tilt * Math.PI / 180;
    const lx = px - a * Math.cos(t), ly = py - a * Math.sin(t);
    const rx = px + a * Math.cos(t), ry = py + a * Math.sin(t);
    line(px, py, px, pan.base, C.soft, 0.55);                       // post
    line(px - 5, pan.base, px + 5, pan.base, C.soft, 0.55);          // foot
    line(lx, ly, rx, ry, C.wood, 0.9);                               // beam
    add(`<circle cx="${f(px)}" cy="${f(py)}" r=".7" fill="${C.ink}"/>`);
    const drop = pan.drop;
    for (const [x, y, item] of [[lx, ly, 'crown'], [rx, ry, 'gold']]) {
      const yp = y + drop;
      line(x, y, x - 3.4, yp, C.soft, 0.18); line(x, y, x + 3.4, yp, C.soft, 0.18);
      add(`<path d="M${f(x - 4)},${f(yp)} Q${f(x)},${f(yp + 1.6)} ${f(x + 4)},${f(yp)} Z" fill="${C.soft}"/>`);
      if (item === 'crown') crown(x, yp + 0.15, 6.4); else goldBlock(x, yp + 0.15, 4.4);
    }
    return { lx, ly, rx, ry };
  }
  // scene A: in air, level
  const ax = cx + 21, ay = cy + 15.4;
  balance(ax, ay, 12, 0, { drop: 9.2, base: cy + 32.2 });
  text(ax - 12, cy + 28.4, 'lab', 'crown', 'middle');
  text(ax + 12, cy + 28.4, 'lab', 'pure gold', 'middle');
  text(ax, cy + 36.4, 'lbb', 'In air: they balance', 'middle');
  // scene B: in water, crown side up (the bulkier crown is buoyed more)
  const bx = cx + 67, by = cy + 15.4;
  rect(bx - 19.5, cy + 18.0, 39, 14.2, C.water, C.waterEdge, 0.3);
  line(bx - 19.5, cy + 18.0, bx + 19.5, cy + 18.0, C.waterEdge, 0.45);
  balance(bx, by, 12, 7, { drop: 9.2, base: cy + 32.2 });
  text(bx, cy + 36.4, 'lbb', 'In water: the crown rises', 'middle');
  // reconstruction label
  text(cx + 6.4, cy + 10.6, 'rec', 'RECONSTRUCTION: ONE WAY HE MIGHT HAVE DONE IT');
  const ty = cy + 44.0;
  text(cx, ty, 'what', 'In water, things seem lighter by the water they push aside.');
  lines(cx, ty + 3.6, 'lb', [
    'A solid is “lighter than its true weight by the weight of the fluid displaced”',
    '(tr. Heath, 1897). A crown with silver in it is bulkier than the same weight',
    'of gold, pushes aside more water, and so rises.',
  ]);
  lines(cx, ty + 14.8, 'sm', [
    'The bath story is told only by Vitruvius, about 190 years later: Archimedes “rushed',
    'home naked” shouting “<tspan class="' + P + '-gk">Εὕρηκα, εὕρηκα</tspan>” (tr. Morgan, 1914), then compared the water spilled',
    'by the crown and by equal weights of gold and silver. A modern calculation shows the',
    'overflow would differ by less than half a millimeter.',
  ]);
}

// =================================== 3: trapping pi ===================================
{
  const cx = 0, cy = 95.6;
  cellHead(cx, cy, 3, 'Trapping pi', 'Measurement of a Circle, Prop. 3 · his own text');
  const r = 10.8, yc = cy + 22.6;
  const centres = [cx + 13.2, cx + 40.4, cx + 67.6];
  [6, 12, 24].forEach((n, i) => {
    const x0 = centres[i];
    const inner = [], outer = [];
    const R = r / Math.cos(Math.PI / n);      // circumscribed polygon: sides tangent to the circle
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + k * 2 * Math.PI / n;
      inner.push([x0 + r * Math.cos(a), yc + r * Math.sin(a)]);
      const b = a + Math.PI / n;                // outer vertices sit between inner ones, so each outer side touches the circle at an inner vertex
      outer.push([x0 + R * Math.cos(b), yc + R * Math.sin(b)]);
    }
    poly(outer, 'none', C.tc, 0.32);
    add(`<circle cx="${f(x0)}" cy="${f(yc)}" r="${f(r)}" fill="${C.accentLight}" stroke="${C.ink}" stroke-width=".3"/>`);
    poly(inner, 'none', C.accent, 0.32);
    text(x0, cy + 39.0, 'lbb', `${n} sides`, 'middle');
  });
  text(cx + 82.0, yc + 0.2, 'lb', '→ 48', 'start');
  text(cx + 82.0, yc + 3.6, 'lb', '→ 96', 'start');
  text(cx + 82.0, yc + 7.0, 'sm', 'sides', 'start');
  // key
  line(cx + 79.0, cy + 1.0, cx + 82.6, cy + 1.0, C.tc, 0.5); text(cx + 83.6, cy + 1.9, 'sm', 'outside');
  line(cx + 79.0, cy + 4.4, cx + 82.6, cy + 4.4, C.accent, 0.5); text(cx + 83.6, cy + 5.3, 'sm', 'inside');
  const ty = cy + 44.0;
  text(cx, ty, 'what', 'Polygons just inside and outside a circle trap its length.');
  lines(cx, ty + 3.6, 'lb', [
    'Doubling the sides up to 96 squeezed circumference ÷ diameter (our π):',
  ]);
  // big formula
  let x = cx + 1, yf = ty + 9.8;
  x = frac(x, yf, '3', '10', '71', 4.4);
  text(x + 2.2, yf, 'fr2', '<', 'middle');
  add(`<text class="${P}-fr" style="font-size:4.6px;font-style:italic" x="${f(x + 6.2)}" y="${f(yf)}" text-anchor="middle">π</text>`);
  text(x + 10.2, yf, 'fr2', '<', 'middle');
  frac(x + 12.6, yf, '3', '1', '7', 4.4);
  // number line, to scale (modern decimals)
  const n0 = 3.1400, n1 = 3.1435, X0 = cx + 44, X1 = cx + 91;
  const X = (v) => X0 + (v - n0) / (n1 - n0) * (X1 - X0);
  const yl = ty + 8.6;
  line(X0, yl, X1, yl, C.soft, 0.3);
  for (let v = 3.140; v <= 3.1435 + 1e-9; v += 0.0005) line(X(v), yl - 0.6, X(v), yl + 0.6, C.soft, 0.2);
  rect(X(3 + 10 / 71), yl - 1.3, X(3 + 1 / 7) - X(3 + 10 / 71), 2.6, C.accentLight, 'none', 0, ' opacity=".9"');
  line(X(3 + 10 / 71), yl - 1.8, X(3 + 10 / 71), yl + 1.8, C.ink, 0.35);
  line(X(3 + 1 / 7), yl - 1.8, X(3 + 1 / 7), yl + 1.8, C.ink, 0.35);
  add(`<circle cx="${f(X(Math.PI))}" cy="${f(yl)}" r=".75" fill="${C.tc}"/>`);
  text(X(3 + 10 / 71), yl - 2.6, 'sm', '3.1408', 'middle');
  text(X(3 + 1 / 7), yl - 2.6, 'sm', '3.1429', 'middle');
  text(X(Math.PI), yl + 4.2, 'sm', 'π = 3.14159…', 'middle');
  lines(cx, ty + 16.0, 'lb', [
    'His words: “less than 3 1/7 but greater than 3 10/71” (tr. Heath, 1897).',
  ]);
  lines(cx, ty + 19.6, 'sm', [
    'Decimals are modern. Only 6, 12 and 24 sides are drawn: by 96 the polygons and the',
    'circle could not be told apart at this size.',
  ]);
}

// =================================== 4: sphere and cylinder ===================================
{
  const cx = 99, cy = 95.6;
  cellHead(cx, cy, 4, 'Sphere and cylinder', 'On the Sphere and Cylinder I, preface · his own text');
  const r = 12.2, x0 = cx + 14.6, yc = cy + 24.0, ry = 3.2;
  const top = yc - r, bot = yc + r;
  // cylinder: back half of the bottom ellipse dashed, body, sphere, top ellipse
  add(`<path d="M${f(x0 - r)},${f(top)} L${f(x0 - r)},${f(bot)} A${f(r)},${ry} 0 0 0 ${f(x0 + r)},${f(bot)} L${f(x0 + r)},${f(top)}" fill="${C.goldLight}" fill-opacity=".45" stroke="${C.gold}" stroke-width=".4"/>`);
  add(`<path d="M${f(x0 - r)},${f(bot)} A${f(r)},${ry} 0 0 1 ${f(x0 + r)},${f(bot)}" fill="none" stroke="${C.gold}" stroke-width=".3" stroke-dasharray=".7 .6"/>`);
  add(`<circle cx="${f(x0)}" cy="${f(yc)}" r="${f(r)}" fill="${C.accentLight}" stroke="${C.accent}" stroke-width=".45"/>`);
  add(`<path d="M${f(x0 - r)},${f(yc)} A${f(r)},${ry} 0 0 0 ${f(x0 + r)},${f(yc)}" fill="none" stroke="${C.accent}" stroke-width=".25"/>`);
  add(`<path d="M${f(x0 - r)},${f(yc)} A${f(r)},${ry} 0 0 1 ${f(x0 + r)},${f(yc)}" fill="none" stroke="${C.accent}" stroke-width=".22" stroke-dasharray=".6 .6"/>`);
  add(`<ellipse cx="${f(x0)}" cy="${f(top)}" rx="${f(r)}" ry="${ry}" fill="${C.goldLight}" fill-opacity=".7" stroke="${C.gold}" stroke-width=".4"/>`);
  // dimensions: height and width both = the sphere's diameter
  const dx = x0 + r + 2.4;
  line(dx, top, dx, bot, C.soft, 0.25); line(dx - 1, top, dx + 1, top, C.soft, 0.25); line(dx - 1, bot, dx + 1, bot, C.soft, 0.25);
  const dy = bot + ry + 2.2;
  line(x0 - r, dy, x0 + r, dy, C.soft, 0.25); line(x0 - r, dy - 1, x0 - r, dy + 1, C.soft, 0.25); line(x0 + r, dy - 1, x0 + r, dy + 1, C.soft, 0.25);
  text(x0, dy + 3.4, 'sm', 'height = width', 'middle');
  // bars: 2 : 3 for volume and for surface (counting the ends)
  const bx = cx + 37, u = 12.2, bh = 3.3;
  const bars = (y, label) => {
    text(bx, y, 'lbb', label);
    for (let k = 0; k < 2; k++) rect(bx + k * u, y + 1.4, u - 0.5, bh, C.accent);
    text(bx + 2 * u + 1, y + 1.4 + bh - 0.75, 'sm', 'sphere: 2');
    for (let k = 0; k < 3; k++) rect(bx + k * u, y + 1.4 + bh + 1.1, u - 0.5, bh, C.gold);
    text(bx + 3 * u + 1, y + 1.4 + 2 * bh + 1.1 - 0.75, 'sm', 'cylinder: 3');
  };
  bars(cy + 13.6, 'Volume');
  bars(cy + 27.0, 'Surface, counting the two ends');
  const ty = cy + 48.6;
  text(cx, ty, 'what', 'The cylinder holds 1½ times as much as the sphere inside it.');
  lines(cx, ty + 3.6, 'lb', [
    'Its surface, counting the two ends, is also 1½ times the sphere’s: in both,',
    'the cylinder is to the sphere as 3 is to 2.',
  ]);
  lines(cx, ty + 11.2, 'sm', [
    'Cicero found this figure on Archimedes’ tomb (left). The cylinder fits the',
    'sphere exactly: its height and width both equal the sphere’s diameter.',
  ]);
}

const svg = `<svg class="${P}-arch" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-ar-t ${P}-ar-d">
<title id="${P}-ar-t">Archimedes at work: the lever, floating bodies, trapping pi, the sphere and cylinder</title>
<desc id="${P}-ar-d">Four panels drawn to true proportion. 1, the lever: a 2 kilogram block 1 meter from the pivot balances a 1 kilogram block 2 meters away (example weights). 2, floating bodies: a crown and an equal weight of pure gold balance in air; lowered into water, the bulkier crown rises (a reconstruction of one way he might have tested the crown). 3, trapping pi: regular polygons of 6, 12 and 24 sides drawn inside and outside a circle, doubling up to 96 sides, give a ratio between 3 and 10/71 and 3 and 1/7; a number line places pi between them. 4, sphere and cylinder: a sphere just fits inside a cylinder whose height equals its width; bars compare volume and surface, 2 for the sphere to 3 for the cylinder.</desc>
${out.join('\n')}
</svg>`;
fs.writeFileSync(process.argv[2] || 'arch.svg', svg);
console.log('wrote', process.argv[2] || 'arch.svg');

// Generator for the three SVGs of spreads/p7-c40-s4-antikythera.html (the Antikythera mechanism).
// Usage: node gen.mjs [path-to-spread]  — rewrites the SVGs between <!-- SVG:name --> markers.
// Units: 1 SVG unit = 1 mm at print size. Text >= 2.5 units (7.1 pt).
// Evidence code (Verification log, "Safe for the diagram 6"):
//   1 SURVIVES (certain from the object)        bronze, solid lines, filled round badge
//   2 READ IN THE INSCRIPTIONS (from the text)  oxblood, dotted, filled square badge
//   3 MODERN RECONSTRUCTION                     slate blue, dashed, dashed round badge
import fs from 'node:fs';

const FILE = process.argv[2] || '/home/user/tune-whistler/greek-book/spreads/p7-c40-s4-antikythera.html';
const P = 'p7c40s4';
const C1 = '#7A5A22', B1 = '#E3CF9E', B1b = '#CDB074', C2 = '#9E3B2C', C3 = '#3F6488', INK = '#1E1A17', SOFT = '#5A5048', PAPER = '#F5EFE2', WOOD = '#9B7348', LEAD = '#6E645A';
const f = n => (Math.round(n * 100) / 100).toString();
const rad = d => d * Math.PI / 180;
const pol = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function badge(n, x, y) {
  if (n === 1) return `<circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="${C1}"/><text class="${P}-nb" x="${f(x)}" y="${f(y + 0.9)}" text-anchor="middle">1</text>`;
  if (n === 2) return `<rect x="${f(x - 1.75)}" y="${f(y - 1.75)}" width="3.5" height="3.5" rx=".5" fill="${C2}"/><text class="${P}-nb" x="${f(x)}" y="${f(y + 0.9)}" text-anchor="middle">2</text>`;
  return `<circle cx="${f(x)}" cy="${f(y)}" r="1.65" fill="#FBF8F1" stroke="${C3}" stroke-width=".32" stroke-dasharray=".7 .45"/><text class="${P}-nb3" x="${f(x)}" y="${f(y + 0.9)}" text-anchor="middle">3</text>`;
}
const LH = 3.15;
// label block: badge then bold title, lines below, all left-aligned at tx
function label(x, y, n, title, lines) {
  let s = badge(n, x + 1.8, y - 0.9);
  s += `<text class="${P}-lb" x="${f(x + 4.4)}" y="${f(y)}">${esc(title)}</text>`;
  lines.forEach((l, i) => { s += `<text class="${P}-l" x="${f(x + 4.4)}" y="${f(y + LH * (i + 1))}">${l}</text>`; });
  return s;
}
function leader(x1, y1, x2, y2, n, elbowX) {
  const col = n === 2 ? C2 : SOFT;
  const dash = n === 2 ? ' stroke-dasharray=".5 .5"' : '';
  const pts = elbowX !== undefined ? `${f(x1)},${f(y1)} ${f(elbowX)},${f(y1)} ${f(x2)},${f(y2)}` : `${f(x1)},${f(y1)} ${f(x2)},${f(y2)}`;
  return `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width=".22"${dash}/><circle cx="${f(x2)}" cy="${f(y2)}" r=".55" fill="${col}"/>`;
}
function ticks(cx, cy, r1, r2, n, w, col, skipEvery = 0, r2b = null) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * 360 / n - 90;
    const big = skipEvery && i % skipEvery === 0;
    const [x1, y1] = pol(cx, cy, r1, a), [x2, y2] = pol(cx, cy, big && r2b ? r2b : r2, a);
    d += `M${f(x1)},${f(y1)}L${f(x2)},${f(y2)}`;
  }
  return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none"/>`;
}
function spiral(cx, cy, rin, pitch, turns, cells, col, glyphs = []) {
  // groove of an Archimedean spiral: inner edge r(t), outer edge r(t)+pitch; month cells as radial ticks
  const N = 360 * turns / 3;
  const r = t => rin + pitch * t / 360;
  let d1 = '', d2 = '';
  for (let i = 0; i <= N; i++) {
    const t = i * 3; const a = t - 90;
    const [x, y] = pol(cx, cy, r(t), a); d1 += (i ? 'L' : 'M') + f(x) + ',' + f(y);
    const [x2, y2] = pol(cx, cy, r(t) + pitch, a); d2 += (i ? 'L' : 'M') + f(x2) + ',' + f(y2);
  }
  let dt = '', gl = '';
  for (let k = 0; k <= cells; k++) {
    const t = 360 * turns * k / cells; const a = t - 90;
    const [x1, y1] = pol(cx, cy, r(t), a), [x2, y2] = pol(cx, cy, r(t) + pitch, a);
    dt += `M${f(x1)},${f(y1)}L${f(x2)},${f(y2)}`;
  }
  for (const k of glyphs) {
    const t = 360 * turns * (k + 0.5) / cells; const a = t - 90;
    const [x, y] = pol(cx, cy, r(t) + pitch / 2, a);
    gl += `<circle cx="${f(x)}" cy="${f(y)}" r=".5" fill="${C1}"/>`;
  }
  return `<path d="${d2}" fill="none" stroke="${col}" stroke-width=".3"/><path d="${d1}" fill="none" stroke="${col}" stroke-width=".3"/><path d="${dt}" fill="none" stroke="${col}" stroke-width=".1"/>${gl}`;
}

// ---------------------------------------------------------------- main diagram
function mainSVG() {
  const W = 190, H = 151;
  const S = 1 / 3.5;                    // print scale
  const pw = 170 * S, ph = 315 * S;      // back plate about 31.5 x 17 cm (Jones 2020, safe point 71)
  const top = 36;
  const fx = 34.4, bx = 190 - 34.4 - pw; // front and back plate x
  let s = '';
  s += `<title id="${P}-mt">The Antikythera mechanism, front and back: what each dial showed and how we know</title>`;
  s += `<desc id="${P}-md">Front and back faces drawn to the size of the back plate, about 31.5 by 17 centimeters, at about one third of real size; dial sizes and positions are schematic. Every element is tagged: 1, survives in the fragments; 2, read in the inscriptions; 3, modern reconstruction. Front: wooden case (1, traces of wood survive, size not known); calendar ring of the 365-day Egyptian year that could be moved (1); the number of holes under it, about 354 or 365, still argued (3); zodiac dial in 360 degrees (1); Moon pointer with pin-and-slot gearing following the Moon theory of Hipparchus of Nicaea (1); half-black, half-white ball showing the Moon's phase (1); five planet pointers and their gearing (3, Freeth et al. 2021); cover inscription giving cycles for Venus and Saturn (2); hand crank (3, only the keyway survives). Back: calendar spiral of 5 turns and 235 months, 19 years (1); games dial, 4-year cycle (1); Callippic dial, conjectural (3); eclipse spiral of 4 turns and 223 months with glyphs marking predicted eclipses (1); Exeligmos dial, whose pointer hub survives (1).</desc>`;
  // title and key
  s += `<text class="${P}-h" x="0" y="5.6">Front and back: what each dial showed</text>`;
  s += `<text class="${P}-sub" x="0" y="10.2">Plates drawn to scale, about 1:3.5 (the back plate was about 31.5 × 17 cm; the front is drawn the same size). Dial sizes and places are schematic.</text>`;
  const keys = [
    [1, 'SURVIVES', 'In the fragments: seen or X-rayed', C1, ''],
    [2, 'READ IN THE INSCRIPTIONS', 'Its own Greek text says so; parts lost', C2, '.6 .6'],
    [3, 'MODERN RECONSTRUCTION', 'Proposed by researchers to fill gaps', C3, '1.6 .9'],
  ];
  s += `<rect x="0" y="13.4" width="190" height="11.6" fill="#EDE5D3"/>`;
  keys.forEach(([n, t, d, col, dash], i) => {
    const x = 2 + i * 63.2;
    s += badge(n, x + 2, 19.2);
    s += `<text class="${P}-k" x="${f(x + 5.2)}" y="${f(18.2)}" style="fill:${col}">${t}</text>`;
    s += `<text class="${P}-l" x="${f(x + 5.2)}" y="${f(22.2)}">${d}</text>`;
  });
  // ---- FRONT
  const fcx = fx + pw / 2, fcy = top + ph / 2;
  s += `<text class="${P}-face" x="${f(fcx)}" y="${f(top - 3.4)}" text-anchor="middle">FRONT</text>`;
  s += `<rect x="${f(fx - 1.6)}" y="${f(top - 1.6)}" width="${f(pw + 3.2)}" height="${f(ph + 3.2)}" rx=".6" fill="${WOOD}" stroke="${C1}" stroke-width=".25"/>`;
  s += `<rect x="${f(fx)}" y="${f(top)}" width="${f(pw)}" height="${f(ph)}" fill="${B1}" stroke="${C1}" stroke-width=".35"/>`;
  // calendar ring 365 (survives), zodiac 360 (survives)
  const Rc1 = 20.4, Rc2 = 23.2, Rz1 = 15.4, Rz2 = 19.7;
  s += `<circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f((Rc1 + Rc2) / 2)}" fill="none" stroke="${B1b}" stroke-width="${f(Rc2 - Rc1)}"/>`;
  s += `<circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f(Rc2)}" fill="none" stroke="${C1}" stroke-width=".3"/><circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f(Rc1)}" fill="none" stroke="${C1}" stroke-width=".3"/>`;
  s += ticks(fcx, fcy, Rc2 - 0.9, Rc2, 73, 0.12, C1);
  // holes under the ring: count is reconstruction (debated)
  let holes = '';
  for (let i = 0; i < 60; i++) { const [x, y] = pol(fcx, fcy, (Rc1 + Rc2) / 2 - 0.35, i * 6); holes += `<circle cx="${f(x)}" cy="${f(y)}" r=".32" fill="none" stroke="${C3}" stroke-width=".16"/>`; }
  s += holes;
  s += `<circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f((Rz1 + Rz2) / 2)}" fill="none" stroke="#EADCB8" stroke-width="${f(Rz2 - Rz1)}"/>`;
  s += `<circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f(Rz2)}" fill="none" stroke="${C1}" stroke-width=".3"/><circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f(Rz1)}" fill="none" stroke="${C1}" stroke-width=".3"/>`;
  s += ticks(fcx, fcy, Rz1, Rz1 + 1.0, 72, 0.12, C1, 6, Rz2);
  s += ticks(fcx, fcy, Rz2 - 0.8, Rz2, 72, 0.1, C1);
  // five planet rings (reconstruction)
  const pr = [5.6, 7.5, 9.4, 11.3, 13.2], pa = [200, 25, 245, 120, 300];
  pr.forEach((r, i) => {
    s += `<circle cx="${f(fcx)}" cy="${f(fcy)}" r="${f(r)}" fill="none" stroke="${C3}" stroke-width=".22" stroke-dasharray="1 .6"/>`;
    const [x, y] = pol(fcx, fcy, r, pa[i]);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r=".75" fill="#FBF8F1" stroke="${C3}" stroke-width=".25" stroke-dasharray=".5 .35"/>`;
  });
  // Moon pointer (survives) with phase ball (survives)
  const ma = 106;
  const [mx, my] = pol(fcx, fcy, Rz2 - 0.3, ma), [mbx, mby] = pol(fcx, fcy, 9.4, ma);
  s += `<line x1="${f(fcx)}" y1="${f(fcy)}" x2="${f(mx)}" y2="${f(my)}" stroke="${C1}" stroke-width=".7" stroke-linecap="round"/>`;
  s += `<circle cx="${f(fcx)}" cy="${f(fcy)}" r="1.5" fill="${C1}"/>`;
  s += `<circle cx="${f(mbx)}" cy="${f(mby)}" r="1.7" fill="#fff" stroke="${INK}" stroke-width=".22"/><path d="M${f(mbx)},${f(mby - 1.7)}A1.7,1.7 0 0 0 ${f(mbx)},${f(mby + 1.7)}Z" fill="${INK}"/>`;
  // keyway (survives) + crank (reconstruction) on the right side
  const ky = fcy;
  s += `<rect x="${f(fx + pw + 1.6)}" y="${f(ky - 1.1)}" width="1.4" height="2.2" fill="${C1}"/>`;
  const cx0 = fx + pw + 3.0;
  s += `<path d="M${f(cx0)},${f(ky)}H${f(cx0 + 4.5)}V${f(ky + 8)}H${f(cx0 + 9)}" fill="none" stroke="${C3}" stroke-width=".45" stroke-dasharray="1.1 .6"/>`;
  s += `<rect x="${f(cx0 + 9)}" y="${f(ky + 6.8)}" width="2.8" height="2.4" rx="1" fill="#FBF8F1" stroke="${C3}" stroke-width=".35" stroke-dasharray=".7 .4"/>`;
  // front labels (left column)
  const LX = 0.4, AX = fx - 2.6;
  const at = (r, a) => pol(fcx, fcy, r, a);
  const FL = [
    { y: 38.0, n: 1, t: 'Wooden case', l: ['Traces of wood survive;', 'its size is not known.'], to: [fx - 0.8, 42] },
    { y: 51.0, n: 1, t: 'Calendar ring', l: ['The 365 days of the', 'Egyptian year. It could', 'be moved.'], to: at(Rc2 - 0.5, 212) },
    { y: 66.5, n: 3, t: 'How many holes?', l: ['Holes under the ring:', 'about 354 (a lunar year)', 'or 365? Still argued.'], to: at((Rc1 + Rc2) / 2 - 0.35, 180) },
    { y: 84.5, n: 1, t: 'Zodiac dial', l: ['The star signs,', 'marked out in', '360 degrees.'], to: at((Rz1 + Rz2) / 2, 160) },
    { y: 99.0, n: 3, t: 'Five planets', l: ['Proposed pointers and', 'gearing (Freeth et al.', '2021).'], to: at(11.3, 140) },
    { y: 113.5, n: 2, t: 'Venus and Saturn', l: ['The cover inscription', 'gives their cycles:', '462 and 442 years.'], to: at(13.2, 128) },
  ];
  for (const L of FL) {
    s += label(LX, L.y, L.n, L.t, L.l);
    s += leader(AX, L.y - 0.9, L.to[0], L.to[1], L.n, AX + 1.2);
  }
  // below front: Moon phase (left) and Moon pointer (right)
  s += label(0.4, 134, 1, 'Moon pointer', ['A pin-and-slot gear', 'speeds it up and slows', 'it down, following the', 'Moon theory of', 'Hipparchus of Nicaea.']);
  s += leader(24, 130.4, mx - 0.2, my - 0.6, 1);
  s += label(48.6, 134, 1, 'Moon’s phase', ['A ball, half black and', 'half white, turned to', 'show it. Traces survive.']);
  s += leader(mbx + 1.4, 130.4, mbx + 0.6, mby + 1.6, 1);
  // crank label (centre column)
  const ccx = (fx + pw + bx) / 2 - 1.4;
  s += badge(3, ccx, ky + 13.6);
  s += `<text class="${P}-lb" x="${f(ccx)}" y="${f(ky + 18.4)}" text-anchor="middle">Hand crank</text>`;
  ['Only its keyway', 'survives.'].forEach((l, i) => { s += `<text class="${P}-l" x="${f(ccx)}" y="${f(ky + 18.4 + LH * (i + 1))}" text-anchor="middle">${l}</text>`; });
  // ---- BACK
  const bcx = bx + pw / 2;
  s += `<text class="${P}-face" x="${f(bcx)}" y="${f(top - 3.4)}" text-anchor="middle">BACK</text>`;
  s += `<rect x="${f(bx - 1.6)}" y="${f(top - 1.6)}" width="${f(pw + 3.2)}" height="${f(ph + 3.2)}" rx=".6" fill="${WOOD}" stroke="${C1}" stroke-width=".25"/>`;
  s += `<rect x="${f(bx)}" y="${f(top)}" width="${f(pw)}" height="${f(ph)}" fill="${B1}" stroke="${C1}" stroke-width=".35"/>`;
  const ucy = top + 22.4, lcy = top + ph - 22.4;
  s += spiral(bcx, ucy, 7.8, 2.37, 5, 235, C1);
  const glyphs = [3, 9, 15, 21, 27, 33, 38, 44, 50, 56, 62, 68, 74, 80, 86, 91, 97, 103, 109, 115, 121, 127, 133, 139, 144, 150, 156, 162, 168, 174, 180, 186, 192, 197, 203, 209, 215, 221];
  s += spiral(bcx, lcy, 10.2, 2.36, 4, 223, C1, glyphs);
  // games dial (survives) and Callippic dial (conjectural) inside the upper spiral
  const gx = bcx + 3.7, cxl = bcx - 3.7, sr = 3.1;
  s += `<circle cx="${f(gx)}" cy="${f(ucy)}" r="${sr}" fill="#EADCB8" stroke="${C1}" stroke-width=".3"/>`;
  s += `<path d="M${f(gx - sr)},${f(ucy)}H${f(gx + sr)}M${f(gx)},${f(ucy - sr)}V${f(ucy + sr)}" stroke="${C1}" stroke-width=".18"/>`;
  s += `<circle cx="${f(cxl)}" cy="${f(ucy)}" r="${sr}" fill="none" stroke="${C3}" stroke-width=".3" stroke-dasharray=".9 .5"/>`;
  // Exeligmos (survives: pointer hub)
  s += `<circle cx="${f(bcx)}" cy="${f(lcy)}" r="4.2" fill="#EADCB8" stroke="${C1}" stroke-width=".3"/><circle cx="${f(bcx)}" cy="${f(lcy)}" r=".9" fill="${C1}"/>`;
  // back labels (right column)
  const RX = bx + pw + 2.6;
  const RL = [
    { y: 38.0, n: 1, t: 'Calendar spiral', l: ['5 turns of 235', 'months: the 19-year', 'cycle of Chapter 32.'], to: pol(bcx, ucy, 7.8 + 2.37 * 5.6, -28) },
    { y: 53.5, n: 1, t: 'Games dial', l: ['Which games fall', 'this year, in a 4-year', 'cycle (see below).'], to: [gx + 2.0, ucy - 1.6] },
    { y: 69.0, n: 3, t: 'Callippic dial', l: ['Conjectural: a dial', 'proposed by modern', 'researchers.'], to: [cxl - 1.0, ucy + 2.8] },
    { y: 88.0, n: 1, t: 'Eclipse spiral', l: ['4 turns of 223', 'months. Glyphs mark', 'the months of', 'predicted eclipses.'], to: pol(bcx, lcy, 10.2 + 2.36 * 4.3, -20) },
    { y: 107.5, n: 1, t: 'Exeligmos dial', l: ['A small dial for the', 'eclipse cycle; its', 'pointer’s hub', 'survives.'], to: [bcx + 3.2, lcy + 1.2] },
  ];
  for (const L of RL) {
    s += label(RX + 1.4, L.y, L.n, L.t, L.l);
    s += leader(RX, L.y - 0.9, L.to[0], L.to[1], L.n, RX - 1.2);
  }
  // dimensions (back plate, survives)
  const dy = top + ph + 4.8;
  s += `<path d="M${f(bx)},${f(dy)}H${f(bx + pw)}M${f(bx)},${f(dy - 1.2)}V${f(dy + 1.2)}M${f(bx + pw)},${f(dy - 1.2)}V${f(dy + 1.2)}" stroke="${SOFT}" stroke-width=".22"/>`;
  s += `<rect x="${f(bcx - 9.5)}" y="${f(dy - 1.9)}" width="19" height="3.6" fill="${PAPER}"/><text class="${P}-dim" x="${f(bcx)}" y="${f(dy + 0.9)}" text-anchor="middle">about 17 cm</text>`;
  const dx = bx - 4.2;
  s += `<path d="M${f(dx)},${f(top)}V${f(top + ph)}M${f(dx - 1.2)},${f(top)}H${f(dx + 1.2)}M${f(dx - 1.2)},${f(top + ph)}H${f(dx + 1.2)}" stroke="${SOFT}" stroke-width=".22"/>`;
  s += `<rect x="${f(dx - 1.9)}" y="${f(top + 22 - 10)}" width="3.8" height="20" fill="${PAPER}"/><text class="${P}-dim" transform="translate(${f(dx + 0.9)},${f(top + 22)}) rotate(-90)" text-anchor="middle">about 31.5 cm</text>`;
  s += badge(1, bcx + 12.6, dy);
  // scale bar
  const sb = 100 * S, sx = bx + pw - sb, sy = dy + 9;
  s += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sb / 2)}" height="1.2" fill="${INK}"/><rect x="${f(sx + sb / 2)}" y="${f(sy)}" width="${f(sb / 2)}" height="1.2" fill="#fff" stroke="${INK}" stroke-width=".2"/>`;
  s += `<text class="${P}-dim" x="${f(sx - 1.5)}" y="${f(sy + 1.1)}" text-anchor="end">0</text><text class="${P}-dim" x="${f(sx + sb + 1.5)}" y="${f(sy + 1.1)}">10 cm</text>`;
  s += `<text class="${P}-sub" x="${f(sx + sb + 10.5)}" y="${f(sy + 6)}" text-anchor="end">Glyph places schematic</text>`;
  return `<svg class="${P}-dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-mt ${P}-md">${s}</svg>`;
}

// ---------------------------------------------------------------- games dial
function gamesSVG() {
  const W = 60.68, H = 46, cx = W / 2, cy = 23, R = 21.5;
  // Year order as printed in p3-c17-s3, with Naa (year 2) and Halieia (year 4) added (Verification log, "Already printed")
  const Y = [['YEAR 1', 'Isthmia', 'Olympia'], ['YEAR 2', 'Nemea', 'Naa'], ['YEAR 3', 'Isthmia', 'Pythia'], ['YEAR 4', 'Nemea', 'Halieia']];
  let s = `<title id="${P}-gt">The games dial</title><desc id="${P}-gd">A dial in four quarters, one for each year of a four-year cycle. Year 1: Isthmia and Olympia. Year 2: Nemea and Naa. Year 3: Isthmia and Pythia. Year 4: Nemea and Halieia. It survives in the fragments.</desc>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${R}" fill="${B1}" stroke="${C1}" stroke-width=".4"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${R - 1.2}" fill="none" stroke="${C1}" stroke-width=".15"/>`;
  s += `<path d="M${f(cx - R)},${f(cy)}H${f(cx + R)}M${f(cx)},${f(cy - R)}V${f(cy + R)}" stroke="${C1}" stroke-width=".3"/>`;
  const q = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  Y.forEach(([yr, a, b], i) => {
    const qx = cx + q[i][0] * 9.8, qy = cy + q[i][1] * 8.6;
    s += `<text class="${P}-yr" x="${f(qx)}" y="${f(qy - 2.6)}" text-anchor="middle">${yr}</text>`;
    s += `<text class="${P}-gm" x="${f(qx)}" y="${f(qy + 0.9)}" text-anchor="middle">${a}</text>`;
    s += `<text class="${P}-gm" x="${f(qx)}" y="${f(qy + 4.1)}" text-anchor="middle">${b}</text>`;
  });
  s += badge(1, cx + R + 1.6, cy - R + 1.8);
  return `<svg class="${P}-dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${H}" role="img" aria-labelledby="${P}-gt ${P}-gd">${s}</svg>`;
}

// ---------------------------------------------------------------- turn the handle
function gearPath(cx, cy, r, n, h) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = i * 360 / n, a1 = a0 + 360 / n * 0.25, a2 = a0 + 360 / n * 0.5, a3 = a0 + 360 / n * 0.75;
    const p = [pol(cx, cy, r, a0), pol(cx, cy, r + h, a1), pol(cx, cy, r + h, a2), pol(cx, cy, r, a3)];
    d += (i ? 'L' : 'M') + p.map(([x, y]) => f(x) + ',' + f(y)).join('L');
  }
  return d + 'Z';
}
function handleSVG() {
  const W = 60.68, H = 76;
  let s = `<title id="${P}-ht">Turn the handle one year</title><desc id="${P}-hd">The hand crank (a reconstruction; only its keyway survives) turns the gears inside, of which 30 gearwheels survive, 27 of them in Fragment A. One year of turning moves the games dial on by one quarter of a turn, and moves about 12 and a third month cells along each back spiral: 235 months divided by 19 years.</desc>`;
  // crank (3)
  s += `<path d="M3,9.5H8V15.5H12.5" fill="none" stroke="${C3}" stroke-width=".5" stroke-dasharray="1.1 .6"/><rect x="12.4" y="14.3" width="3" height="2.4" rx="1" fill="#FBF8F1" stroke="${C3}" stroke-width=".35" stroke-dasharray=".7 .4"/>`;
  s += badge(3, 3.2, 4.0);
  s += `<text class="${P}-l" x="6.2" y="4.9">Crank</text>`;
  // arrow to gears
  s += `<path d="M17.5,12H23" stroke="${SOFT}" stroke-width=".3"/><path d="M23.6,12l-1.6,-1v2z" fill="${SOFT}"/>`;
  // gears (1)
  s += `<path d="${gearPath(31.5, 11, 6, 22, 1.1)}" fill="${B1b}" stroke="${C1}" stroke-width=".25"/><circle cx="31.5" cy="11" r="1.2" fill="${C1}"/>`;
  s += `<path d="${gearPath(40.6, 15.6, 3.2, 12, 1.0)}" fill="${B1}" stroke="${C1}" stroke-width=".25"/><circle cx="40.6" cy="15.6" r=".8" fill="${C1}"/>`;
  s += badge(1, 46.6, 4.0);
  s += `<text class="${P}-l" x="49.4" y="4.9">Gears</text>`;
  s += `<text class="${P}-l" x="33.6" y="25.2">30 gearwheels</text><text class="${P}-l" x="33.6" y="28.35">survive, 27 in</text><text class="${P}-l" x="33.6" y="31.5">Fragment A.</text>`;
  // outputs
  const out = [
    ['Games dial', 'moves on one quarter turn:', 'the next year’s games.'],
    ['Calendar spiral', 'about 12⅓ of its', '235 month cells.'],
    ['Eclipse spiral', 'about 12⅓ of its', '223 month cells.'],
  ];
  s += `<path d="M31.5,18.5V34" stroke="${SOFT}" stroke-width=".3"/><path d="M3.5,34H31.5" stroke="${SOFT}" stroke-width=".3"/>`;
  out.forEach(([t, a, b], i) => {
    const y = 40.2 + i * 10.6;
    s += `<path d="M3.5,34V${f(y - 0.9)}H6.2" fill="none" stroke="${SOFT}" stroke-width=".3"/><path d="M6.8,${f(y - 0.9)}l-1.4,-.9v1.8z" fill="${SOFT}"/>`;
    s += badge(1, 9.4, y - 0.9);
    s += `<text class="${P}-lb" x="12.4" y="${f(y)}">${t}</text><text class="${P}-l" x="12.4" y="${f(y + LH)}">${a}</text><text class="${P}-l" x="12.4" y="${f(y + 2 * LH)}">${b}</text>`;
  });
  s += `<text class="${P}-sub" x="0" y="${f(H - 0.8)}">12⅓ = 235 months ÷ 19 years</text>`;
  return `<svg class="${P}-dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${H}" role="img" aria-labelledby="${P}-ht ${P}-hd">${s}</svg>`;
}


// ---------------------------------------------------------------- planets: from inscription to reconstruction
function planetsSVG() {
  const W = 60.68, H = 31;
  let s = `<title id="${P}-pt">From the inscription to the reconstruction</title><desc id="${P}-pd">The front cover inscription (read in the text) gives cycles of 462 years for Venus and 442 years for Saturn. An arrow leads to a proposed planet display of five dashed rings, a modern reconstruction.</desc>`;
  s += `<rect x=".3" y="4.5" width="27" height="20" rx=".8" fill="#F3E3DA" stroke="${C2}" stroke-width=".35" stroke-dasharray=".6 .6"/>`;
  s += badge(2, 3.0, 2.4);
  s += `<text class="${P}-lb" x="5.8" y="3.3">Cover text</text>`;
  s += `<text class="${P}-l" x="2.4" y="11.2">Venus</text><text class="${P}-lb" x="25.2" y="11.2" text-anchor="end">462 yrs</text>`;
  s += `<path d="M2.4,13.6H25.2" stroke="${C2}" stroke-width=".15" stroke-dasharray=".5 .5"/>`;
  s += `<text class="${P}-l" x="2.4" y="18.6">Saturn</text><text class="${P}-lb" x="25.2" y="18.6" text-anchor="end">442 yrs</text>`;
  s += `<path d="M29.4,14.5H34.2" stroke="${SOFT}" stroke-width=".3"/><path d="M34.9,14.5l-1.6,-1v2z" fill="${SOFT}"/>`;
  const cx = 47.6, cy = 14.5;
  [3.2, 5.0, 6.8, 8.6, 10.4].forEach((r, i) => {
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C3}" stroke-width=".22" stroke-dasharray="1 .6"/>`;
    const [x, y] = pol(cx, cy, r, [200, 25, 245, 120, 300][i]);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r=".7" fill="#FBF8F1" stroke="${C3}" stroke-width=".25" stroke-dasharray=".5 .35"/>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="1" fill="${C3}"/>`;
  s += badge(3, 37.4, 2.4);
  s += `<text class="${P}-lb" x="40.2" y="3.3">Proposed</text>`;
  s += `<text class="${P}-l" x="${cx}" y="${f(H - 2.2)}" text-anchor="middle">five planets</text>`;
  return `<svg class="${P}-dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${H}" role="img" aria-labelledby="${P}-pt ${P}-pd">${s}</svg>`;
}

let html = fs.readFileSync(FILE, 'utf8');
for (const [name, svg] of [['main', mainSVG()], ['games', gamesSVG()], ['handle', handleSVG()], ['planets', planetsSVG()]]) {
  const re = new RegExp(`<!-- SVG:${name} -->[\\s\\S]*?<!-- /SVG:${name} -->`);
  if (!re.test(html)) throw new Error('marker missing: ' + name);
  html = html.replace(re, `<!-- SVG:${name} -->\n${svg}\n<!-- /SVG:${name} -->`);
}
fs.writeFileSync(FILE, html);
console.log('wrote', FILE);

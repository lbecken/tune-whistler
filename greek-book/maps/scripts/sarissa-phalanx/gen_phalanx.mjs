// Chapter 36 spread 1: the sarissa phalanx diagram (inline SVG, 1 user unit = 1 mm at 190 mm wide).
// Every number comes from the "Safe for the diagram (sarissa phalanx)" table of the Ch36 verification log
// and from the Ch15 hoplite figures already printed (p3-c15-s1). Figures are schematic silhouettes.
// usage: node gen_phalanx.mjs out.svg
import fs from 'node:fs';

const P = 'p6c36s1';
const W = 190, H = 123;
const CUBIT = 0.45;                 // m, the log's working value ("the cubit is debated")
const C = {
  ink: '#1E1A17', soft: '#5A5048', rule: '#CDBFAE', accent: '#6E3B3B',
  mac: '#4B3D5E', macLight: '#8E7DA6', hop: '#7A6D62', wood: '#7A5A3A', iron: '#33302D',
  bronze: '#B68B4C', band: '#E6DDED', ground: '#8C7B6B', paper: '#F5EFE2', grey: '#B9AEA3',
};
const f = (n) => +n.toFixed(2);
const out = [];
const add = (s) => out.push(s);
const text = (x, y, cls, s, anchor) => add(`<text class="${P}-${cls}" x="${f(x)}" y="${f(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`);
const lines = (x, y, cls, arr, lh = 3.15, anchor) => arr.forEach((s, i) => text(x, y + i * lh, cls, s, anchor));
const line = (x1, y1, x2, y2, stroke, w, extra = '') => add(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}"${extra}/>`);
const leader = (pts) => add(`<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="${C.soft}" stroke-width=".22"/><circle cx="${f(pts[pts.length - 1][0])}" cy="${f(pts[pts.length - 1][1])}" r=".5" fill="${C.soft}"/>`);

// ---- a schematic man facing right; (x, g) = foot centre on the ground, s = mm per metre ------------------
function man({ x, g, s, color, shield = 0.6, hands = [], arms = true }) {
  const X = (m) => x + m * s, Y = (m) => g - m * s;
  let o = `<g fill="${color}" stroke="none">`;
  // legs
  o += `<path d="M${f(X(-0.04))},${f(Y(0.92))} L${f(X(-0.22))},${f(Y(0))} L${f(X(-0.12))},${f(Y(0))} L${f(X(0.02))},${f(Y(0.6))} L${f(X(0.14))},${f(Y(0))} L${f(X(0.25))},${f(Y(0))} L${f(X(0.1))},${f(Y(0.92))} Z"/>`;
  // torso
  o += `<path d="M${f(X(-0.14))},${f(Y(0.9))} L${f(X(0.14))},${f(Y(0.9))} L${f(X(0.16))},${f(Y(1.46))} Q${f(X(0))},${f(Y(1.52))} ${f(X(-0.16))},${f(Y(1.46))} Z"/>`;
  // head
  o += `<circle cx="${f(X(0.03))}" cy="${f(Y(1.63))}" r="${f(0.125 * s)}"/>`;
  // arms to the hands
  if (arms) for (const [hx, hy] of hands) o += `<line x1="${f(X(0.04))}" y1="${f(Y(1.4))}" x2="${f(X(hx))}" y2="${f(Y(hy))}" stroke="${color}" stroke-width="${f(0.085 * s)}" stroke-linecap="round"/>`;
  o += `</g>`;
  // shield: a round shield seen almost edge-on (diameter = shield, in metres)
  o += `<ellipse cx="${f(X(0.2))}" cy="${f(Y(1.17))}" rx="${f(0.07 * s + shield * 0.1 * s)}" ry="${f(shield / 2 * s)}" fill="${C.bronze}" stroke="#8A6630" stroke-width="${f(0.012 * s)}"/>`;
  return o;
}
// a pike from butt (bx, by) along angle (deg, up = positive) with total length L metres; head 0.135 m
function pike({ bx, by, ang, L, s, ghostTo = 0, head = true, w = 0.05 }) {
  const a = ang * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a);
  const ex = bx + ux * L * s, ey = by + uy * L * s;
  const hx = ex - ux * 0.135 * s, hy = ey - uy * 0.135 * s;
  let o = `<line x1="${f(bx)}" y1="${f(by)}" x2="${f(hx)}" y2="${f(hy)}" stroke="${C.wood}" stroke-width="${f(w * s)}" stroke-linecap="round"/>`;
  if (head) {
    const nx = -uy, ny = ux, hw = 0.03 * s;
    o += `<path d="M${f(hx + nx * hw)},${f(hy + ny * hw)} L${f(ex)},${f(ey)} L${f(hx - nx * hw)},${f(hy - ny * hw)} Z" fill="${C.iron}"/>`;
  }
  if (ghostTo > L) {
    const gx = bx + ux * ghostTo * s, gy = by + uy * ghostTo * s;
    o += `<line x1="${f(ex)}" y1="${f(ey)}" x2="${f(gx)}" y2="${f(gy)}" stroke="${C.wood}" stroke-width="${f(w * s)}" stroke-dasharray="${f(0.6)} ${f(0.5)}" opacity=".7"/>`;
  }
  return { svg: o, tip: [ex, ey] };
}

// =================================== header ===================================
text(0, 6.4, 'dt', 'The sarissa phalanx');
add(`<rect x="${W - 64}" y="1.2" width="64" height="5" fill="${C.accent}"/>`);
text(W - 32, 4.55, 'tag', 'RECONSTRUCTION · AFTER POLYBIUS', 'middle');
text(0, 11.6, 'cap', 'Polybius’s description of the phalanx of his own day, about 150 years after Philip: one file of 16 men, seen from the side, drawn to scale.');

// =================================== panel A: the file ===================================
const s = 8.5, g = 67;               // 8 mm per metre; ground line
const x1 = 147;                    // front-rank man
const sp = 2 * CUBIT;              // 3 feet a man = 2 cubits (0.9 m)
const L = 14 * CUBIT;              // the file is drawn with Polybius's 14 cubits "in practice"
const grip = 4 * CUBIT;            // shaft behind the hands
const rearPikes = [], levelPikes = [], men = [];
const levelH = (k) => 1.0 + 0.085 * (k - 1);   // stagger the five level pikes so each can be seen
const tips = [];
for (let k = 16; k >= 1; k--) {
  const xm = x1 - (k - 1) * sp * s;
  if (k <= 5) {
    const hy = levelH(k), hxF = 0.32, hxB = hxF - 0.42;
    const handX = xm + hxF * s;
    const p = pike({ bx: handX - grip * s, by: g - hy * s, ang: 0, L, s });
    levelPikes.push(p.svg); tips[k] = p.tip;
    men.push(man({ x: xm, g, s, color: C.mac, hands: [[hxF, hy], [hxB, hy]] }));
  } else {
    const ang = 50, hy = 1.45, hxF = 0.3;
    const a = ang * Math.PI / 180;
    const hX = xm + hxF * s, hY = g - hy * s;
    const p = pike({ bx: hX - Math.cos(a) * grip * s, by: hY + Math.sin(a) * grip * s, ang, L, s });
    rearPikes.push(p.svg);
    men.push(man({ x: xm, g, s, color: C.mac, hands: [[hxF, hy], [hxF - Math.cos(a) * 0.42, hy - Math.sin(a) * 0.42]] }));
    if (k === 16) tips[16] = p.tip;
  }
}
add(`<g>${rearPikes.join('')}</g>`);
add(`<g>${men.join('')}</g>`);
add(`<g>${levelPikes.join('')}</g>`);
// ground
line(20, g, W, g, C.ground, 0.35);

// points-ahead dimension: ticks under each of the five points
const handFront = x1 + 0.32 * s;
line(handFront, g - 0.4, handFront, g - 6.4, C.soft, 0.2, ' stroke-dasharray=".6 .5"');
const cub = [10, 8, 6, 4, 2];
for (let k = 1; k <= 5; k++) {
  const [tx, ty] = tips[k];
  line(tx, ty + 0.6, tx, g - 2.6, C.soft, 0.2, ' stroke-dasharray=".6 .5"');
  text(tx, g - 0.8, 'num', String(cub[k - 1]), 'middle');
}
// labels under the ground, front zone
lines(handFront + 1.5, g + 3.6, 'sm', ['cubits ahead of the front man’s hands:', 'about 4.5, 3.6, 2.7, 1.8 and 0.9 m']);

// sixteen-deep bracket
const xRear = x1 - 15 * sp * s;
const by = g + 2.6;
add(`<path d="M${f(xRear)},${f(by - 1)} V${f(by)} H${f(x1)} V${f(by - 1)}" fill="none" stroke="${C.soft}" stroke-width=".25"/>`);
text((xRear + x1) / 2, by + 3.4, 'lb', '<tspan class="' + P + '-lbb">“Sixteen deep”</tspan> · about 3 feet (0.9 m) a man in close order', 'middle');

// scale bar, 0-3 m, bottom left
{
  const sx = 2, sy = g + 2.4, m = 3;
  for (let i = 0; i < m; i++) add(`<rect x="${f(sx + i * s)}" y="${f(sy)}" width="${s}" height="1.1" fill="${i % 2 ? C.paper : C.ink}" stroke="${C.ink}" stroke-width=".2"/>`);
  for (let i = 0; i <= m; i++) text(sx + i * s, sy + 4.2, 'sm', String(i) + (i === m ? ' m' : ''), 'middle');
}

// callouts
// rear ranks (top left)
lines(0, 19.5, 'lbb', ['Ranks 6 to 16']);
lines(0, 22.8, 'lb', ['slant their pikes up', 'over the men in front.', 'Polybius says this', 'helped to ward off', 'missiles.']);
lines(0, 39.4, 'sm', ['Drawn with Polybius’s', '14 cubits, his length', '“in practice”. A cubit is', 'taken as about 45 cm;', 'its length is debated.']);
// right column, right-aligned
text(W, 19.5, 'lbb', 'Ranks 1 to 5', 'end');
lines(W, 22.8, 'lb', ['hold their pikes level, so five', 'points stick out in front of', 'each front-rank man'], 3.15, 'end');
{ // grip
  const hx = x1 + 0.32 * s - 0.42 * s, hy = g - levelH(1) * s;
  lines(131, 42.6, 'lb', ['Both hands, with 4 cubits', '(about 1.8 m) of shaft', 'behind them']);
  leader([[136, 50.4], [hx, hy - 0.6]]);
}
{ // iron head
  const [tx, ty] = tips[1];
  lines(W, 34.4, 'lb', ['Small iron head: heads found', 'at Olynthus are about 13.5 cm'], 3.15, 'end');
  leader([[tx - 0.6, 38.4], [tx - 0.6, ty - 0.7]]);
}
{ // shield
  const sx = x1 + 0.2 * s, sy = g - 1.17 * s;
  text(W - 6, 52.4, 'lb', 'Small bronze shield', 'end');
  leader([[W - 30.5, 51.6], [sx + 1.0, sy - 1.8]]);
}

// ============================ panel B: pikeman vs hoplite ============================
const top2 = 76.5;
line(0, top2 - 2.2, W, top2 - 2.2, C.rule, 0.3);
text(0, top2 + 2, 'h', 'PIKEMAN AND HOPLITE, SAME SCALE');
{
  const s2 = 7;
  const gx = 14, g1 = top2 + 18;
  const hy = 1.05, hxF = 0.32;
  const handX = gx + hxF * s2;
  const p = pike({ bx: handX - grip * s2, by: g1 - hy * s2, ang: 0, L: 10 * CUBIT, ghostTo: 16 * CUBIT, s: s2 });
  add(man({ x: gx, g: g1, s: s2, color: C.mac, hands: [[hxF, hy], [hxF - 0.42, hy]] }));
  add(p.svg);
  line(1, g1, 58, g1, C.ground, 0.3);
  text(60, top2 + 7.2, 'lbb', 'Pikeman');
  lines(60, top2 + 10.4, 'lb', ['pike about 4.5–7 m (the', 'sources disagree), in both', 'hands; shield about 60 cm,', 'says a later handbook'], 3.05);
  const g2 = top2 + 39.5, gx2 = 14;
  const sp2 = pike({ bx: gx2 - 0.55 * s2, by: g2 - 1.62 * s2, ang: -4, L: 2.0, ghostTo: 2.5, s: s2 });
  add(man({ x: gx2, g: g2, s: s2, color: C.hop, shield: 0.9, hands: [[0.12, 1.72]] }));
  add(sp2.svg);
  line(1, g2, 58, g2, C.ground, 0.3);
  text(60, top2 + 28.2, 'lbb', 'Hoplite <tspan class="' + P + '-sm">(Chapter 15)</tspan>');
  lines(60, top2 + 31.4, 'lb', ['spear about 2–2.5 m, in one', 'hand; shield about 90 cm;', 'phalanx usually 8 deep'], 3.05);
  // scale bar 0-2 m under the hoplite's row
  const sx = 40, sy = top2 + 38.2;
  for (let i = 0; i < 2; i++) add(`<rect x="${f(sx + i * s2)}" y="${f(sy - 1.1)}" width="${s2}" height="1" fill="${i % 2 ? C.paper : C.ink}" stroke="${C.ink}" stroke-width=".2"/>`);
  text(sx + 2 * s2 + 1.2, sy, 'sm', '2 m');
}

// ============================ panel C: how long? ============================
{
  const x0 = 100;
  line(x0 - 3.5, top2 - 0.5, x0 - 3.5, H, C.rule, 0.3);
  text(x0, top2 + 2, 'h', 'HOW LONG? THE SOURCES DISAGREE');
  const ax0 = 150, k = 4.75;               // 0 m at ax0; 0-8 m
  const X = (m) => ax0 + m * k;
  const rh = 6.0, r0 = top2 + 7.8;
  const rows = [
    { n: 'Polybius: 16 cubits', q: '“according to the original design”', m: [16 * CUBIT], open: true },
    { n: 'Polybius: 14 cubits', q: '“reduced in practice”', m: [14 * CUBIT] },
    { n: 'Theophrastus: 12 cubits', q: '“the longest Macedonian spear”', m: [12 * CUBIT] },
    { n: 'Asclepiodotus: 10–12 cubits', q: 'a handbook, 1st century BCE', m: [10 * CUBIT, 12 * CUBIT] },
  ];
  const yb = r0 - 3.1, hb = rows.length * rh + 0.2;
  add(`<rect x="${f(X(10 * CUBIT))}" y="${f(yb)}" width="${f(6 * CUBIT * k)}" height="${f(hb)}" fill="${C.band}"/>`);
  rows.forEach((r, i) => {
    const y = r0 + i * rh;
    text(x0, y, 'lbb', r.n);
    text(x0, y + 2.9, 'sm', r.q);
    const ly = y + 0.4;
    line(X(0), ly, X(8), ly, C.rule, 0.2);
    if (r.m.length === 2) add(`<rect x="${f(X(r.m[0]))}" y="${f(ly - 0.9)}" width="${f((r.m[1] - r.m[0]) * k)}" height="1.8" rx=".9" fill="${C.mac}"/>`);
    else add(`<circle cx="${f(X(r.m[0]))}" cy="${f(ly)}" r="1.05" fill="${r.open ? C.paper : C.mac}" stroke="${C.mac}" stroke-width=".45"/>`);
  });
  // hoplite reference bar, just above the axis
  const hyb = r0 + rows.length * rh + 0.2;
  add(`<rect x="${f(X(2))}" y="${f(hyb - 0.9)}" width="${f(0.5 * k)}" height="1.8" rx=".9" fill="${C.grey}"/>`);
  text(x0, hyb + 0.9, 'sm', 'For comparison: hoplite spear, 2–2.5 m');
  // axis
  const ay = hyb + 2.4;
  line(X(0), r0 - 3.1, X(0), ay, C.soft, 0.2);
  for (let m = 0; m <= 8; m += 1) {
    line(X(m), ay - 0.2, X(m), ay + (m % 2 ? 0.5 : 0.9), C.soft, 0.2);
    if (m % 2 === 0) text(X(m), ay + 3.5, 'sm', m === 8 ? '8 m' : String(m), 'middle');
  }
  text(X(13 * CUBIT), top2 + 2, 'num', 'about 4.5–7 m', 'middle');
  // sources
  lines(x0, ay + 6.9, 'src', [
    'Polybius 18.29–30, tr. Evelyn Shuckburgh, 1889; Theophrastus, <tspan font-style="italic">Enquiry</tspan>',
    '<tspan font-style="italic">into Plants</tspan> 3.12.2, tr. Arthur Hort, 1916; Asclepiodotus 5.1, paraphrased.',
  ], 2.85);
}

const svg = `<svg class="${P}-phalanx" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${P}-ph-t ${P}-ph-d">
<title id="${P}-ph-t">The sarissa phalanx, after Polybius</title>
<desc id="${P}-ph-d">Reconstruction drawn from Polybius's description of the phalanx of his own day, about 150 years after Philip. Top: one file of sixteen pikemen seen from the side, to scale, at about 3 feet (0.9 m) a man. The first five ranks hold their pikes level, so five points stick out 10, 8, 6, 4 and 2 cubits (about 4.5, 3.6, 2.7, 1.8 and 0.9 m) ahead of the front man's hands; ranks 6 to 16 slant their pikes up over the men in front, which Polybius says helped to ward off missiles. Each man holds his pike in both hands with 4 cubits of shaft behind them and carries a small bronze shield; the pike has a small iron head (heads found at Olynthus are about 13.5 cm). Bottom left: a pikeman and a hoplite at the same scale: pike about 4.5 to 7 m and shield about 60 cm (a later handbook), against the hoplite's spear of about 2 to 2.5 m and shield of about 90 cm. Bottom right: the ancient lengths compared: Polybius 14 cubits in practice and 16 in the original design; Theophrastus, who lived in Philip's time, 12 cubits; the handbook of Asclepiodotus 10 to 12 cubits; cubits taken at about 45 cm.</desc>
${out.join('\n')}
</svg>`;
fs.writeFileSync(process.argv[2], svg);
console.log('wrote', process.argv[2], (svg.length / 1024).toFixed(1), 'KB');

// Generates the Laurion cutaway SVG (spread millimetres, viewBox 0 0 432 280) for p5-c30-s2.
// Main drawing: 4 mm = 1 m (depths shortened by a break band). Insets: 16 mm = 1 m and 12 mm = 1 m.
const P = 'p5c30s2';
const DY = 21.17;
const f = n => +n.toFixed(2);
const out = [];
const add = s => out.push(s);

// ---------- palette ----------
const C = {
  ink: '#1E1A17', soft: '#5A5048', paper: '#F5EFE2',
  soil: '#A98D66', rockU1: '#E3D8C3', rockU2: '#D9CCB2', rockL1: '#D5C6AA', rockL2: '#C9B898',
  strata: '#BCAA8B', ore: '#6E7176', oreHi: '#A7ACB1', voidA: '#2F2621', voidB: '#4B3C31',
  water: '#8DB9C7', waterD: '#6FA0B2', plaster: '#EEE5D2', plasterS: '#D9CDB4', stone: '#B7AB97', stoneD: '#8F8573',
  wood: '#8E5B34', woodD: '#5E3A20', skin: '#A8724C', skinD: '#7E5235', tunic: '#E6DDCB', tunicD: '#C9BDA6',
  accent: '#1D5C85', air: '#3F86AE', glow: '#F2C66B', scrub: '#7D8452',
};

// ---------- tiny utils ----------
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pts = a => a.map(p => `${f(p[0])},${f(p[1])}`).join(' ');
function lerpY(P, x) { for (let i = 0; i < P.length - 1; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1]; if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return P[P.length - 1][1]; }
function smooth(points) { // Catmull-Rom to cubic path through points
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}
function wavePts(y, x0, x1, amp, per, ph = 0) { const a = []; for (let x = x0; x <= x1 + .01; x += 2) a.push([x, y + amp * Math.sin((x + ph) / per * Math.PI * 2)]); return a; }
function jag(x0, x1, y, amp, step) { const a = []; for (let x = x0; x <= x1 + .01; x += step) a.push([x, y + (rnd() - .5) * 2 * amp]); return a; }

// ---------- geometry ----------
const XL = -2, XR = 343;                  // section block
const SURF = [[-2, 114.5], [25, 113.2], [60, 115.2], [100, 118.2], [140, 120.2], [180, 123], [212, 127], [236, 130.2], [300, 131], [343, 130.6]];
const sy = x => lerpY(SURF, x);
const BRK0 = 154.5, BRK1 = 160.5;          // break band
const BOT = 199;
const brkTop = wavePts(BRK0, XL, XR, .9, 26), brkBot = wavePts(BRK1, XL, XR, .9, 26, 9);
const botEdge = jag(XL, XR, BOT, .7, 3);

// =====================================================================
add(`<svg class="${P}-cut" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 280" width="432mm" height="280mm" role="img" aria-labelledby="${P}-tt ${P}-dd">`);
add(`<title id="${P}-tt">A silver mine at Laurion: a reconstruction</title>`);
add(`<desc id="${P}-dd">A cutaway of a hillside. On the surface, men turn a wooden windlass over a square shaft, others pound ore in stone mortars, a small furnace smokes, and on the right a plastered washery and a roofed rainwater cistern sit in a shallow valley. Below ground the drawing is broken to show that the shaft goes down about 100 meters. At the bottom, low tunnels follow a band of grey ore; to the left a large worked-out chamber is held up by rock pillars, where a miner works by lamplight. A second shaft carries air. Insets show a miner lying on his side at the end of a tunnel less than a meter high, with a lamp in a niche and a carrier crawling with a sack, and the shaft seen from above, plain and split into two compartments.</desc>`);
add(`<defs>
<linearGradient id="${P}-ru" gradientUnits="userSpaceOnUse" x1="0" y1="113" x2="0" y2="155"><stop offset="0" stop-color="${C.rockU1}"/><stop offset="1" stop-color="${C.rockU2}"/></linearGradient>
<linearGradient id="${P}-rl" gradientUnits="userSpaceOnUse" x1="0" y1="160" x2="0" y2="199"><stop offset="0" stop-color="${C.rockL1}"/><stop offset="1" stop-color="${C.rockL2}"/></linearGradient>
<linearGradient id="${P}-vd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.voidA}"/><stop offset="1" stop-color="${C.voidB}"/></linearGradient>
<linearGradient id="${P}-wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC4D0"/><stop offset="1" stop-color="#6E9FB1"/></linearGradient>
<radialGradient id="${P}-gl"><stop offset="0" stop-color="${C.glow}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
<marker id="${P}-ah" viewBox="0 0 6 6" refX="4.6" refY="3" markerWidth="2.2" markerHeight="2.2" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .4 L5.6 3 L0 5.6 Z" fill="${C.air}"/></marker>
<marker id="${P}-aw" viewBox="0 0 6 6" refX="4.6" refY="3" markerWidth="2.2" markerHeight="2.2" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .4 L5.6 3 L0 5.6 Z" fill="${C.waterD}"/></marker>
<clipPath id="${P}-cu"><path d="M${XL},${sy(XL)} ${SURF.map(p => `L${p[0]},${p[1]}`).join(' ')} L${XR},${BRK0} ${[...brkTop].reverse().map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} Z"/></clipPath>
<clipPath id="${P}-cl"><path d="M${pts(brkBot).split(' ').join(' L')} L${XR},${BOT} ${[...botEdge].reverse().map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} Z"/></clipPath>
</defs>`);
add(`<g transform="translate(0 ${-DY})">`);

// ---------- rock masses ----------
add(`<g id="${P}-rock">`);
add(`<path d="M${XL},${sy(XL)} ${SURF.map(p => `L${p[0]},${p[1]}`).join(' ')} L${XR},${BRK0} ${[...brkTop].reverse().map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} Z" fill="url(#${P}-ru)"/>`);
add(`<path d="M${pts(brkBot).split(' ').join(' L')} L${XR},${BOT} ${[...botEdge].reverse().map(p => `L${f(p[0])},${f(p[1])}`).join(' ')} Z" fill="url(#${P}-rl)"/>`);
// strata
let st = '';
for (const [y0, a, per, ph] of [[136, 1.4, 70, 0], [145, 1.2, 90, 30], [128, 1, 60, 10]]) st += `<path d="${smooth(wavePts(y0, XL, XR, a, per, ph).filter((_, i) => i % 6 === 0))}" fill="none" stroke="${C.strata}" stroke-width=".22" stroke-dasharray="6 2 1.5 2" opacity=".8"/>`;
add(`<g clip-path="url(#${P}-cu)">${st}</g>`);
st = '';
for (const [y0, a, per, ph] of [[165, 1.2, 80, 5], [193, 1.4, 70, 40]]) st += `<path d="${smooth(wavePts(y0, XL, XR, a, per, ph).filter((_, i) => i % 6 === 0))}" fill="none" stroke="${C.strata}" stroke-width=".22" stroke-dasharray="6 2 1.5 2" opacity=".8"/>`;
// ore band (lower level)
const oreTop = [[-2, 170], [30, 168.5], [70, 171], [110, 175], [150, 176.5], [190, 175.5], [230, 177], [270, 174.5], [310, 171.5], [343, 172.5]];
const oreBot = [[-2, 186], [30, 188], [70, 190], [110, 191], [150, 189.5], [190, 187.5], [230, 188.5], [270, 186], [310, 182], [343, 183.5]];
const oreD = `${smooth(oreTop)} L${oreBot[oreBot.length - 1].join(',')} ${smooth([...oreBot].reverse()).replace(/^M[^C]*/, '')} Z`;
st += `<path d="${oreD}" fill="${C.ore}" opacity=".42"/>`;
let sp = ''; for (let i = 0; i < 420; i++) { const x = XL + rnd() * (XR - XL); const t = lerpY(oreTop, x), b = lerpY(oreBot, x); const y = t + rnd() * (b - t); sp += `<rect x="${f(x)}" y="${f(y)}" width="${f(.35 + rnd() * .5)}" height="${f(.25 + rnd() * .35)}" fill="${rnd() > .5 ? C.oreHi : '#55585D'}" opacity=".8"/>`; }
st += sp;
const oreLayer = `<path d="${oreD}" fill="${C.ore}" opacity=".42"/>` + sp;
add(`<g clip-path="url(#${P}-cl)">${st}</g>`);
// pebbles in rock
let pb = ''; for (let i = 0; i < 260; i++) { const x = XL + rnd() * (XR - XL); const lower = rnd() > .45; const y = lower ? BRK1 + 2 + rnd() * (BOT - BRK1 - 4) : sy(x) + 3 + rnd() * (BRK0 - sy(x) - 4); pb += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(.25 + rnd() * .5)}" ry="${f(.18 + rnd() * .3)}" fill="${C.strata}" opacity=".55"/>`; }
add(`<g clip-path="url(#${P}-cu)">${pb}</g><g clip-path="url(#${P}-cl)">${pb}</g>`);
// soil skin + scrub
add(`<path d="M${XL},${sy(XL)} ${SURF.map(p => `L${p[0]},${p[1]}`).join(' ')} L${XR},${sy(XR) + 1.6} ${[...SURF].reverse().map(p => `L${p[0]},${f(p[1] + 1.6)}`).join(' ')} Z" fill="${C.soil}"/>`);
let sc = '';
for (const x of [6, 13, 44, 52, 78, 90, 200, 206, 222, 228, 304]) { const y = sy(x); sc += `<path d="M${x - 1.8},${f(y + .3)} q.3,-1.6 1.2,-1.5 q.5,-1.1 1.2,-.3 q.9,-.6 1.1,.6 q.6,.1 .3,1.2 Z" fill="${C.scrub}" opacity=".9"/>`; }
add(sc);
// block edges: right torn edge, bottom edge, break band lines
add(`<path d="M${XR},${sy(XR)} L${XR},${BRK0} M${XR},${BRK1} L${XR},${BOT}" stroke="${C.stoneD}" stroke-width=".25" fill="none"/>`);
add(`<path d="M${pts(botEdge).split(' ').join(' L')}" stroke="${C.stoneD}" stroke-width=".25" fill="none"/>`);
add(`<path d="M${pts(brkTop).split(' ').join(' L')}" stroke="${C.stoneD}" stroke-width=".3" fill="none"/><path d="M${pts(brkBot).split(' ').join(' L')}" stroke="${C.stoneD}" stroke-width=".3" fill="none"/>`);
add(`</g>`);

// ---------- figures ----------
// joints: head, neck, hip; arms: [shoulder, elbow, hand] near & far; legs: [knee, foot] near & far. H = standing height (mm)
function man(j, H, o = {}) {
  const w = k => f(H * k * (o.k || 1));
  const ol = o.ol || 0; const lim = (a, wd, col) => { const d = `M${a.map(p => `${f(p[0])},${f(p[1])}`).join(' L')}`; return (ol ? `<path d="${d}" fill="none" stroke="#2A1D14" stroke-opacity=".7" stroke-width="${f(+wd + ol)}" stroke-linecap="round" stroke-linejoin="round"/>` : '') + `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  let s = `<g class="${P}-man">`;
  // far limbs
  if (j.legF) s += lim([j.hip, ...j.legF], w(.105), C.skinD);
  if (j.armF) s += lim([j.sh, ...j.armF], w(.085), C.skinD);
  // tunic torso + skirt
  s += lim([j.neck, j.hip], w(.2), o.tunic || C.tunic);
  const kn = j.legN[0], knF = (j.legF || j.legN)[0];
  const m1 = [j.hip[0] + (kn[0] - j.hip[0]) * .5, j.hip[1] + (kn[1] - j.hip[1]) * .5];
  const m2 = [j.hip[0] + (knF[0] - j.hip[0]) * .5, j.hip[1] + (knF[1] - j.hip[1]) * .5];
  // near leg
  s += lim([j.hip, ...j.legN], w(.115), C.skin);
  s += `<path d="M${f(j.hip[0])},${f(j.hip[1])} L${f(m1[0])},${f(m1[1])} L${f(m2[0])},${f(m2[1])} Z" fill="${o.tunic || C.tunic}" stroke="${o.tunic || C.tunic}" stroke-width="${w(.12)}" stroke-linejoin="round"/>`;
  s += lim([j.neck, j.hip], w(.2), o.tunic || C.tunic);
  // head
  const hrad = f(H * .068 * (o.hk || 1));
  s += `<circle cx="${f(j.head[0])}" cy="${f(j.head[1])}" r="${hrad}" fill="${C.skin}"${ol ? ` stroke="#2A1D14" stroke-opacity=".7" stroke-width="${f(ol / 2)}"` : ''}/>`;
  s += `<path d="M${f(j.head[0] - hrad)},${f(j.head[1] - H * .005)} a${hrad},${hrad} 0 0 1 ${f(2 * hrad)},0 Z" fill="#3B2B20" transform="rotate(${o.hr || 0} ${f(j.head[0])} ${f(j.head[1])})"/>`;
  // near arm
  if (j.armN) s += lim([j.sh, ...j.armN], w(.09), C.skin);
  if (o.extra) s += o.extra;
  return s + '</g>';
}
// standing figure helper: base point (x of feet, y ground), facing dir (1 = right)
function stand(x, y, H, dir, pose = 'stand') {
  const d = dir; const X = v => x + v * H * d, Y = v => y - v * H;
  const hip = [X(0), Y(.5)], neck = [X(.03), Y(.83)], head = [X(.04), Y(.91)], sh = [X(.03), Y(.81)];
  if (pose === 'crank') return man({ head: [X(.1), Y(.89)], neck: [X(.08), Y(.81)], hip: [X(-.02), Y(.5)], sh: [X(.08), Y(.79)], armN: [[X(.2), Y(.66)], [X(.34), Y(.7)]], armF: [[X(.2), Y(.7)], [X(.33), Y(.76)]], legN: [[X(.06), Y(.26)], [X(.02), Y(0)]], legF: [[X(-.08), Y(.25)], [X(-.17), Y(0)]] }, H);
  if (pose === 'pound') return man({ head: [X(.07), Y(.9)], neck: [X(.05), Y(.82)], hip: [X(-.01), Y(.5)], sh: [X(.05), Y(.8)], armN: [[X(.17), Y(.82)], [X(.22), Y(.98)]], armF: [[X(.15), Y(.86)], [X(.22), Y(1.0)]], legN: [[X(.04), Y(.26)], [X(.05), Y(0)]], legF: [[X(-.06), Y(.25)], [X(-.12), Y(0)]] }, H, { extra: `<path d="M${f(X(.22))},${f(Y(1.08))} L${f(X(.22))},${f(Y(.42))}" stroke="${C.woodD}" stroke-width="${f(H * .045)}" stroke-linecap="round"/>` });
  if (pose === 'bend') return man({ head: [X(.33), Y(.55)], neck: [X(.25), Y(.58)], hip: [X(0), Y(.5)], sh: [X(.24), Y(.57)], armN: [[X(.3), Y(.34)], [X(.38), Y(.13)]], armF: [[X(.27), Y(.36)], [X(.33), Y(.14)]], legN: [[X(.03), Y(.25)], [X(.04), Y(0)]], legF: [[X(-.04), Y(.25)], [X(-.1), Y(0)]] }, H, { hr: 50 * d });
  if (pose === 'pick') return man({ head: [X(.08), Y(.89)], neck: [X(.05), Y(.81)], hip: [X(-.03), Y(.5)], sh: [X(.05), Y(.79)], armN: [[X(.17), Y(.72)], [X(.26), Y(.84)]], armF: [[X(.14), Y(.76)], [X(.25), Y(.8)]], legN: [[X(.07), Y(.27)], [X(.08), Y(0)]], legF: [[X(-.08), Y(.25)], [X(-.13), Y(0)]] }, H, { extra: `<path d="M${f(X(.21))},${f(Y(.96))} L${f(X(.29))},${f(Y(.7))}" stroke="${C.woodD}" stroke-width="${f(H * .035)}" stroke-linecap="round"/><path d="M${f(X(.255))},${f(Y(.78))} L${f(X(.31))},${f(Y(.83))}" stroke="#55585D" stroke-width="${f(H * .04)}" stroke-linecap="round"/>` });
  if (pose === 'sack') return man({ head: [X(.2), Y(.78)], neck: [X(.14), Y(.72)], hip: [X(-.02), Y(.47)], sh: [X(.14), Y(.71)], armN: [[X(.08), Y(.82)], [X(.02), Y(.86)]], armF: [[X(.07), Y(.84)], [X(.01), Y(.89)]], legN: [[X(.1), Y(.24)], [X(.08), Y(0)]], legF: [[X(-.08), Y(.23)], [X(-.13), Y(0)]] }, H, { hr: 25 * d, extra: `<path d="M${f(X(-.12))},${f(Y(.92))} q${f(H * .18 * d)},${f(-H * .1)} ${f(H * .24 * d)},${f(H * .06)} l${f(-H * .04 * d)},${f(H * .26)} q${f(-H * .14 * d)},${f(H * .05)} ${f(-H * .22 * d)},${f(-H * .06)} Z" fill="#9C8C70" stroke="#6E6250" stroke-width=".12"/>` });
  return man({ head, neck, hip, sh, armN: [[X(.06), Y(.62)], [X(.08), Y(.46)]], armF: [[X(.0), Y(.62)], [X(-.02), Y(.47)]], legN: [[X(.03), Y(.26)], [X(.03), Y(0)]], legF: [[X(-.03), Y(.26)], [X(-.05), Y(0)]] }, H);
}
const H1 = 1.7 * 4; // a 1.7 m man at main scale

// ---------- MAIN SHAFT (x 116.2 – 123.8) ----------
const SX0 = 116.2, SX1 = 123.8, SBOT = 191.5;
const sTop = sy(SX0);
add(`<g id="${P}-shaft">`);
// rock-cut steps at the mouth (left)
add(`<path d="M107,${f(sy(107))} L109.5,${f(sy(107))} L109.5,${f(sy(107) + 1.2)} L112,${f(sy(107) + 1.2)} L112,${f(sy(107) + 2.4)} L${SX0},${f(sy(107) + 2.4)} L${SX0},${f(sTop)} Z" fill="${C.voidB}" opacity=".0"/>`);
const stepsD = `M106,${f(sy(106))} L108.4,${f(sy(106))} L108.4,${f(sy(106) + 1.3)} L111,${f(sy(106) + 1.3)} L111,${f(sy(106) + 2.6)} L113.6,${f(sy(106) + 2.6)} L113.6,${f(sy(106) + 3.9)} L${SX0},${f(sy(106) + 3.9)}`;
add(`<path d="${stepsD} L${SX0},${f(sTop)} L106,${f(sTop)} Z" fill="${C.rockU2}"/>`);
add(`<path d="${stepsD}" fill="none" stroke="${C.stoneD}" stroke-width=".25"/>`);
// shaft void, upper + lower
add(`<rect x="${SX0}" y="${f(sTop)}" width="${f(SX1 - SX0)}" height="${f(BRK0 + 1 - sTop)}" fill="url(#${P}-vd)"/>`);
add(`<rect x="${SX0}" y="${BRK1 - 1}" width="${f(SX1 - SX0)}" height="${f(SBOT - BRK1 + 1)}" fill="url(#${P}-vd)"/>`);
// wall shading
add(`<path d="M${SX0},${f(sTop)} V${BRK0} M${SX0},${BRK1} V${SBOT} M${SX1},${f(sy(SX1))} V${BRK0} M${SX1},${BRK1} V${SBOT}" stroke="${C.stoneD}" stroke-width=".3"/>`);
// notches + ladders on the climbing side, partition (dashed, reconstructed)
const PX = SX0 + (SX1 - SX0) * .4 / 1.7;
let lad = '';
for (const [a, b] of [[sTop + 1, BRK0], [BRK1, SBOT]]) {
  for (let y = a + 1.2; y < b - .5; y += 3.2) lad += `<rect x="${SX0}" y="${f(y)}" width=".55" height=".55" fill="${C.voidA}" stroke="${C.stoneD}" stroke-width=".08"/>`;
  lad += `<path d="M${f(SX0 + .45)},${f(a)} V${f(b)} M${f(PX - .35)},${f(a)} V${f(b)}" stroke="#B5845A" stroke-width=".28"/>`;
  for (let y = a + .9; y < b; y += 1.6) lad += `<path d="M${f(SX0 + .45)},${f(y)} H${f(PX - .35)}" stroke="#B5845A" stroke-width=".2"/>`;
  lad += `<path d="M${f(PX)},${f(a)} V${f(b)}" stroke="#D9C6A5" stroke-width=".22" stroke-dasharray=".9 .7"/>`;
}
add(lad);
// rope and basket on the hoisting side
const RX = (PX + SX1) / 2 + .4;
add(`<path d="M${f(RX)},109.6 V${BRK0} M${f(RX)},${BRK1} V183.2" stroke="#CDB28A" stroke-width=".2"/>`);
add(`<path d="M${f(RX - 1.6)},183.2 L${f(RX + 1.6)},183.2 L${f(RX + 1.2)},186 L${f(RX - 1.2)},186 Z" fill="#8C7556" stroke="#5E4B36" stroke-width=".12"/><path d="M${f(RX - 1.6)},183.2 L${f(RX)},181.6 L${f(RX + 1.6)},183.2" fill="none" stroke="#CDB28A" stroke-width=".14"/>`);
add(`</g>`);

// ---------- WINDLASS (reconstruction) ----------
{
  const gy = sTop; const cx = (SX0 + SX1) / 2;
  let w = `<g id="${P}-windlass">`;
  // two A-frames (posts) and drum
  for (const x of [SX0 - 2.6, SX1 + 2.6]) w += `<path d="M${f(x - 1.6)},${f(sy(x))} L${f(x)},109.4 L${f(x + 1.6)},${f(sy(x))}" fill="none" stroke="${C.wood}" stroke-width=".55" stroke-linejoin="round"/>`;
  w += `<rect x="${f(SX0 - 3.4)}" y="108.7" width="${f(SX1 - SX0 + 6.8)}" height="1.6" rx=".6" fill="${C.wood}" stroke="${C.woodD}" stroke-width=".15"/>`;
  w += `<path d="M${f(SX0 - 3.4)},109.5 h-1.6 v2.4" fill="none" stroke="${C.woodD}" stroke-width=".35" stroke-linecap="round"/><path d="M${f(SX1 + 3.4)},109.5 h1.6 v-2.2" fill="none" stroke="${C.woodD}" stroke-width=".35" stroke-linecap="round"/>`;
  // a beam across the mouth
  w += `<rect x="${f(SX0 - 1.2)}" y="${f(gy - .7)}" width="${f(SX1 - SX0 + 2.4)}" height=".7" fill="${C.wood}"/>`;
  w += stand(SX0 - 9.2, sy(SX0 - 9.2), H1, 1, 'crank') + stand(SX1 + 9.4, sy(SX1 + 9.4), H1, -1, 'crank');
  add(w + '</g>');
}

// ---------- AIR SHAFT (x 150–156) + airflow arrows ----------
const AX0 = 172.4, AX1 = 178;
add(`<rect x="${AX0}" y="${f(sy(AX0))}" width="${f(AX1 - AX0)}" height="${f(BRK0 + 1 - sy(AX0))}" fill="url(#${P}-vd)"/><rect x="${AX0}" y="${BRK1 - 1}" width="${f(AX1 - AX0)}" height="${f(171 - BRK1 + 1)}" fill="url(#${P}-vd)"/>`);
add(`<path d="M${AX0},${f(sy(AX0))} V${BRK0} M${AX0},${BRK1} V171 M${AX1},${f(sy(AX1))} V${BRK0} M${AX1},${BRK1} V166.6" stroke="${C.stoneD}" stroke-width=".3"/>`);

// ---------- GALLERIES, STOPE (lower level) ----------
function tunnel(points, h0, h1) { // centreline points, heights at start and end (mm)
  const n = points.length; const top = [], bot = [];
  points.forEach((p, i) => { const h = h0 + (h1 - h0) * i / (n - 1); top.push([p[0], p[1] - h / 2]); bot.push([p[0], p[1] + h / 2]); });
  return `${smooth(top)} L${f(bot[n - 1][0])},${f(bot[n - 1][1])} ${smooth([...bot].reverse()).replace(/^M[^C]*/, '')} Z`;
}
const G = [];
// G1: shaft bottom left to stope
G.push(tunnel([[117, 188.4], [105, 188.8], [95, 188.2], [84, 188.6]], 3.4, 3.2));
// G2: shaft bottom right, following the ore, across the gutter to the face at x 318
const G2c = [[123, 187.6], [140, 186.2], [160, 184], [180, 181.6], [200, 181], [222, 181.6], [244, 182.2], [266, 180], [288, 177.2], [306, 175.6], [319, 175]];
G.push(tunnel(G2c, 3.6, 2.6));
// G3: upper level gallery right from the shaft to the air shaft and on to a face
G.push(tunnel([[123, 168.6], [140, 168], [152, 168.4], [158, 168.6], [172, 167.6], [186, 168.4], [196, 169.4]], 3.2, 2.5));
// incline between G3 and G2 at x ~ 178–186
G.push(tunnel([[160, 169], [161.4, 174], [162.6, 179], [163.4, 183.4]], 2.6, 2.8));
// G4 short gallery left of shaft (upper)
G.push(tunnel([[117, 168.4], [108, 168.8], [99, 168.1]], 3, 2.4));
// G5 branch down-right from G2 (dead end)
G.push(tunnel([[244, 182.4], [252, 186.6], [262, 189.2], [272, 190]], 2.8, 2.4));
// G6 upper-right branch from G2 near the face
G.push(tunnel([[266, 180.2], [276, 174.4], [287, 170.6], [296, 169.4]], 2.6, 2.3));
// stope (worked-out chamber) x 12–86
let stope = 'M86,186.6'; { const r = []; for (let x = 84; x >= 14; x -= 3.5) r.push([x, 164.2 + 1.2 * Math.sin(x / 9) + (rnd() - .5) * 1.1 + (x > 76 ? (x - 76) * .5 : 0)]); stope += ` L85.4,${f(r[0][1] + 1)} ` + r.map(p => `L${f(p[0])},${f(p[1])}`).join(' '); const l = [[12.6, 168], [11.6, 174], [12.2, 181], [11.4, 188], [12.8, 194.6]]; stope += ' ' + l.map(p => `L${f(p[0] + (rnd() - .5) * .6)},${f(p[1])}`).join(' '); for (let x = 16; x <= 84; x += 4) stope += ` L${f(x)},${f(196.2 - (x > 70 ? (x - 70) * .4 : 0) + (rnd() - .5) * .5)}`; stope += ' L86,190.4 Z'; }
add(`<g id="${P}-voids">${G.map(d => `<path d="${d}" fill="url(#${P}-vd)" stroke="#6E5D4C" stroke-width=".18"/>`).join('')}<path d="${stope}" fill="url(#${P}-vd)" stroke="#6E5D4C" stroke-width=".2"/><path d="${stope}" fill="#6B5644" opacity=".35"/></g>`);
// pillars in the stope (hourglass / squat)
function pillar(x, wTop, wMid, wBot, y0, y1) { const ym = (y0 + y1) / 2 + .5; return `M${f(x - wTop / 2)},${f(y0)} C${f(x - wTop / 2)},${f(y0 + 4)} ${f(x - wMid / 2)},${f(ym - 4)} ${f(x - wMid / 2)},${f(ym)} C${f(x - wMid / 2)},${f(ym + 4)} ${f(x - wBot / 2)},${f(y1 - 4)} ${f(x - wBot / 2)},${f(y1)} L${f(x + wBot / 2)},${f(y1)} C${f(x + wBot / 2)},${f(y1 - 4)} ${f(x + wMid / 2)},${f(ym + 4)} ${f(x + wMid / 2)},${f(ym)} C${f(x + wMid / 2)},${f(ym - 4)} ${f(x + wTop / 2)},${f(y0 + 4)} ${f(x + wTop / 2)},${f(y0)} Z`; }
const PILL = [[31, 11, 3.8, 10.5, 162.6, 196.4], [56, 10.5, 4.2, 10, 162.9, 196.1], [74.5, 9.5, 4, 9, 165.6, 193.2]];
{ const PD = PILL.map(p => pillar(p[0], p[1], p[2], p[3], p[4] - 3, p[5] + 3));
  add(`<clipPath id="${P}-pc">${PD.map(d => `<path d="${d}"/>`).join('')}</clipPath><clipPath id="${P}-sc"><path d="${stope}"/></clipPath><linearGradient id="${P}-pg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E6DAC3"/><stop offset=".45" stop-color="#D2C2A5"/><stop offset="1" stop-color="#9C8A70"/></linearGradient>`);
  add(`<g id="${P}-pillars" clip-path="url(#${P}-sc)">${PD.map(d => `<path d="${d}" fill="url(#${P}-pg)"/>`).join('')}<g clip-path="url(#${P}-pc)" opacity=".75">${oreLayer}</g>${PD.map(d => `<path d="${d}" fill="none" stroke="#5E4D3E" stroke-width=".25"/>`).join('')}</g>`); }
{ let r = ''; for (let i = 0; i < 40; i++) { const x = 14 + rnd() * 70; r += `<ellipse cx="${f(x)}" cy="${f(195.4 - (x > 70 ? (x - 70) * .4 : 0) + rnd() * .6)}" rx="${f(.3 + rnd() * .7)}" ry=".3" fill="#8A7660"/>`; } add(`<g clip-path="url(#${P}-sc)">${r}</g>`); }
// lamps (glows) in niches
const LAMPS = [[18.4, 186.2], [92, 187], [134, 185.2], [171, 166.4], [229, 180.4], [270, 178.6], [316.4, 173.6], [101, 167.4]];
add(`<g id="${P}-lamps">${LAMPS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="url(#${P}-gl)"/><circle cx="${x}" cy="${y}" r=".45" fill="#FFE7A3"/>`).join('')}</g>`);
// figures underground (main scale): miner at the stope wall with a pick, a carrier with a sack
add(stand(17.8, 195.6, H1, 1, 'pick').replace(`class="${P}-man"`, `class="${P}-man" transform="rotate(0)"`));
add(`<g transform="translate(41.4 0)">${stand(0, 196.2, H1, 1, 'sack')}</g>`);
// airflow arrows (reconstructed): down the main shaft, along G3, up the air shaft
add(`<g id="${P}-air" fill="none" stroke="${C.air}" stroke-width=".38" stroke-dasharray="1.1 .8" stroke-linecap="round">
<path d="M${f(SX1 - 2)},${f(sTop - 6)} V${f(sTop + 9)}" marker-end="url(#${P}-ah)"/>
<path d="M${f(SX1 - 2)},${BRK1 + 1} V164" />
<path d="M126,168.4 H168" marker-end="url(#${P}-ah)"/>
<path d="M${f((AX0 + AX1) / 2)},162 V${BRK1 + 1}" marker-end="url(#${P}-ah)"/>
<path d="M${f((AX0 + AX1) / 2)},${BRK0 - 1} V${f(sy(AX0) - 5)}" marker-end="url(#${P}-ah)"/>
</g>`);

// ---------- CRUSHING FLOOR (x 160–190) ----------
{
  let c = `<g id="${P}-crush">`;
  const fl0 = 136, fl1 = 166; // floor
  c += `<path d="M${fl0},${f(sy(fl0) - .2)} L${fl1},${f(sy(fl1) - .2)} L${fl1},${f(sy(fl1) + .9)} L${fl0},${f(sy(fl0) + .9)} Z" fill="${C.stone}"/>`;
  for (const x of [141.5, 155]) { const y = sy(x) - .2; c += `<path d="M${x - 2},${f(y)} L${x - 1.7},${f(y - 2.6)} L${x + 1.7},${f(y - 2.6)} L${x + 2},${f(y)} Z" fill="${C.stone}" stroke="${C.stoneD}" stroke-width=".18"/><ellipse cx="${x}" cy="${f(y - 2.6)}" rx="1.7" ry=".45" fill="#6F665A"/>`; }
  // ore heap
  c += `<path d="M159,${f(sy(159) - .2)} q2.6,-3.4 6,0 Z" fill="${C.ore}" opacity=".85"/>`;
  c += stand(137.4, sy(137.4) - .2, H1, 1, 'pound') + stand(151, sy(151) - .2, H1, 1, 'pound');
  add(c + '</g>');
}

// ---------- SMELTING FURNACE (far left, nearby) ----------
{
  const x = 22, y = sy(22);
  add(`<g id="${P}-furnace"><path d="M${x - 4},${f(y)} L${x - 3},${f(y - 6.2)} Q${x},${f(y - 8.4)} ${x + 3},${f(y - 6.2)} L${x + 4},${f(y)} Z" fill="${C.stone}" stroke="${C.stoneD}" stroke-width=".2"/><path d="M${x - 1.1},${f(y)} v-1.8 a1.1,1.1 0 0 1 2.2,0 v1.8 Z" fill="#C2552E"/><path d="M${x - .3},${f(y - 8)} q-1.4,-2.4 .4,-4.2 q1.6,-1.8 .2,-4.4" fill="none" stroke="#A39C92" stroke-width=".6" stroke-linecap="round" opacity=".7"/><path d="M${x + 1},${f(y - 8.3)} q1.2,-2 -.2,-3.8" fill="none" stroke="#A39C92" stroke-width=".45" stroke-linecap="round" opacity=".55"/></g>`);
}

// ---------- WASHERY (x 234–290) ----------
const WG = 130.6; // ground at washery
{
  let w = `<g id="${P}-washery">`;
  // reservoir: raised masonry tank
  w += `<rect x="234" y="121.4" width="9.6" height="${f(WG - 121.4)}" fill="${C.stone}" stroke="${C.stoneD}" stroke-width=".2"/>`;
  w += `<rect x="235.2" y="122.6" width="7.2" height="${f(WG - 123.8)}" fill="${C.plaster}"/><rect x="235.2" y="124.4" width="7.2" height="${f(WG - 125.6)}" fill="url(#${P}-wt)"/>`;
  for (let y = 123; y < WG; y += 1.5) w += `<path d="M234,${f(y)} h1.2 M242.4,${f(y)} h1.2" stroke="${C.stoneD}" stroke-width=".1"/>`;
  // spouts + water sheet down the sloping floor
  w += `<path d="M243.6,125.4 h1.6" stroke="${C.woodD}" stroke-width=".5"/>`;
  // sloping washing floor (plastered)
  w += `<path d="M243.6,${WG - .6} L268,${WG + 1.2} L268,${WG + 2.2} L243.6,${WG + .4} Z" fill="${C.plaster}" stroke="${C.plasterS}" stroke-width=".15"/>`;
  w += `<path d="M245.2,125.6 q1.8,1.6 1.6,4.4 L268,${WG + 1}" fill="none" stroke="${C.water}" stroke-width=".55" opacity=".9"/>`;
  // ore sand on the floor
  for (let x = 249; x < 264; x += 2.2) w += `<path d="M${x},${f(WG - .4 + (x - 243.6) * .074)} q.9,-.9 1.8,0 Z" fill="${C.ore}" opacity=".7"/>`;
  // channel and three settling basins
  const bs = [[269.2, 274.6, 4.4], [276, 281.4, 3.8], [282.8, 288.2, 3.2]];
  w += `<path d="M268,${WG + 1.2} L269.2,${WG + 1.2}" stroke="${C.plasterS}" stroke-width=".3"/>`;
  for (const [a, b, d] of bs) {
    w += `<path d="M${a - .6},${WG} L${a - .6},${f(WG + d + .6)} L${b + .6},${f(WG + d + .6)} L${b + .6},${WG} Z" fill="${C.stone}"/>`;
    w += `<rect x="${a}" y="${WG}" width="${f(b - a)}" height="${d}" fill="${C.plaster}"/><rect x="${a}" y="${f(WG + 1)}" width="${f(b - a)}" height="${f(d - 1)}" fill="url(#${P}-wt)"/>`;
    w += `<rect x="${a}" y="${f(WG + d - .8)}" width="${f(b - a)}" height=".8" fill="${C.ore}" opacity=".55"/>`;
  }
  // flow arrows between basins + return to the reservoir
  w += `<path d="M268.4,${WG + .2} q.9,-1.4 2.2,-.2 M274.6,${WG + .4} q.7,-1.2 1.7,-.2 M281.4,${WG + .4} q.7,-1.2 1.7,-.2" fill="none" stroke="${C.waterD}" stroke-width=".3" marker-end="url(#${P}-aw)"/>`;
  w += `<path d="M285.5,${WG - 1.4} C285,116.6 266,113.2 240.4,119.8" fill="none" stroke="${C.waterD}" stroke-width=".35" stroke-dasharray="1.1 .8" marker-end="url(#${P}-aw)"/>`;
  // worker bending at the floor
  w += stand(258.2, WG + .5, H1, -1, 'bend');
  add(w + '</g>');
}

// ---------- CISTERN (x 297–340.6) + settling basin ----------
const CX0 = 297.2, CX1 = CX0 + 10.9 * 4, CY0 = sy(318), CD = 5.4 * 4;
{
  let c = `<g id="${P}-cistern">`;
  // small settling basin (2–5 m3)
  c += `<rect x="290.6" y="${f(CY0)}" width="5" height="5" fill="${C.plaster}" stroke="${C.plasterS}" stroke-width=".2"/><rect x="291.2" y="${f(CY0 + 1.4)}" width="3.8" height="3.1" fill="url(#${P}-wt)"/>`;
  c += `<path d="M295.6,${f(CY0 + 2)} H${CX0}" stroke="${C.waterD}" stroke-width=".4"/>`;
  // excavation + plaster lining
  c += `<rect x="${CX0}" y="${f(CY0)}" width="${f(CX1 - CX0)}" height="${CD}" fill="${C.plaster}"/>`;
  c += `<rect x="${CX0 + .8}" y="${f(CY0)}" width="${f(CX1 - CX0 - 1.6)}" height="${f(CD - .8)}" fill="#3E3A35" opacity=".18"/>`;
  c += `<rect x="${CX0 + .8}" y="${f(CY0 + 7)}" width="${f(CX1 - CX0 - 1.6)}" height="${f(CD - 7.8)}" fill="url(#${P}-wt)"/>`;
  c += `<path d="M${CX0 + .8},${f(CY0 + 7)} H${f(CX1 - .8)}" stroke="#CFE3EA" stroke-width=".3"/>`;
  c += `<rect x="${CX0}" y="${f(CY0)}" width="${f(CX1 - CX0)}" height="${CD}" fill="none" stroke="${C.plasterS}" stroke-width=".35"/>`;
  // plank roof, cut away on the left
  for (let x = CX0 + 14; x < CX1 + .5; x += 2.15) c += `<rect x="${f(x)}" y="${f(CY0 - 1)}" width="1.95" height="1" fill="${C.wood}" stroke="${C.woodD}" stroke-width=".1"/>`;
  c += `<path d="M${CX0 - .5},${f(CY0 - .2)} H${f(CX1 + .5)}" stroke="${C.woodD}" stroke-width=".25"/>`;
  c += `<path d="M${CX0 + 14},${f(CY0 - 1.4)} l-.8,.9 .9,.9 -.7,.8" fill="none" stroke="${C.woodD}" stroke-width=".15"/>`;
  // dimension lines (10.90 m wide, 5.40 m deep)
  const dy = CY0 + CD + 2.6;
  c += `<path d="M${CX0},${f(dy)} H${f(CX1)} M${CX0},${f(dy - 1)} v2 M${f(CX1)},${f(dy - 1)} v2" stroke="${C.ink}" stroke-width=".18"/>`;
  c += `<text class="${P}-d" x="${f((CX0 + CX1) / 2)}" y="${f(dy + 2.9)}" text-anchor="middle">10.90 m</text>`;
  add(c + '</g>');
}

// ---------- break band text ----------
add(`<text class="${P}-brk" x="128" y="${f((BRK0 + BRK1) / 2 + 1)}">DEPTH SHORTENED: SHAFTS ABOUT 100 M</text>`);
add(`<text class="${P}-brk" x="236" y="${f((BRK0 + BRK1) / 2 + 1)}">DEPTH SHORTENED</text>`);

// ---------- magnifier ring at the face of G2 ----------
const RING = [316.2, 175.2, 5.4];
add(`<circle cx="${RING[0]}" cy="${RING[1]}" r="${RING[2]}" fill="none" stroke="${C.ink}" stroke-width=".3"/>`);

// =====================================================================
// LABELS
const LBL = [];
function badge(x, y, n) { return `<circle cx="${f(x)}" cy="${f(y)}" r="1.85" fill="${C.accent}"/><text class="${P}-n" x="${f(x)}" y="${f(y + .86)}" text-anchor="middle">${n}</text>`; }
function glyph(x, y, kind) { // 'f' found, 'r' reconstructed
  return kind === 'f' ? `<circle cx="${f(x)}" cy="${f(y)}" r=".85" fill="${C.ink}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r=".72" fill="${C.paper}" stroke="${C.ink}" stroke-width=".28"/>`;
}
// label(x, y, n, title, kinds, lines, opts) : x,y = baseline of the title start (after badge)
function label(x, y, n, title, kinds, lines, o = {}) {
  let s = `<g class="${P}-lbl">` + badge(x - 2.6, y - .95, n);
  s += `<text class="${P}-t" x="${f(x)}" y="${f(y)}">${title}</text>`;
  const tw = title.length * 1.74 + (o.tw || 0);
  kinds.split('').forEach((k, i) => { s += glyph(x + tw + 1.6 + i * 2.2, y - .9, k); });
  lines.forEach((t, i) => { s += `<text class="${P}-c" x="${f(x)}" y="${f(y + 3.3 * (i + 1))}">${t}</text>`; });
  return s + '</g>';
}
function leader(a, b, via) { const p = via ? [a, ...via, b] : [a, b]; return `<path class="${P}-ld" d="M${p.map(q => `${f(q[0])},${f(q[1])}`).join(' L')}"/><circle class="${P}-dot" cx="${f(b[0])}" cy="${f(b[1])}" r=".6"/>`; }

// 1 hoist
LBL.push(label(129, 93.4, 1, 'HOIST', 'r', ['a simple windlass, perhaps;', 'its real form is unknown']) + leader([128, 97.2], [SX1 + 1.6, 109.6], [[127, 99]]));
// 2 shaft
LBL.push(label(129, 128.6, 2, 'SHAFT', 'f', ['square-cut, vertical, usually', '1.9 × 1.3 m. Many reached about', '100 m; the deepest known, 119 m.', 'One estimate: 1½–2 years to dig', 'a 100 m shaft']) + leader([127.6, 127.6], [SX1 - .4, 132]));
// 3 ladders
LBL.push(label(67, 127.6, 3, 'LADDERS', 'fr', ['notches cut in the wall held', 'wooden ladders; rock-cut steps', 'at the mouth']) + leader([102, 126.6], [SX0 + .8, 135.6], [[110, 126.6]]) + leader([102, 126.6], [110, sy(110) + 1.6], [[106, 124]]));
// 4 crushing
LBL.push(label(138, 105.6, 4, 'CRUSHING', 'f', ['stone mortars and hand mills']) + leader([142, 109.8], [148.6, sy(155) - 2.8], [[142, 111.2]]));
// 5 furnace
LBL.push(label(36, 106.2, 5, 'SMELTING FURNACE', 'f', ['nearby; shape simplified']) + leader([35, 109.6], [25.6, sy(25.6) - 4.6], [[29, 109.6]]));
// 6 air
LBL.push(label(158, 80.8, 6, 'AIR', 'r', ['a second shaft may have drawn', 'air through. In 2005 explorers', 'breathed at 73 m in one shaft;', 'next day, not below 35 m']) + leader([175.2, 95.4], [175.2, sy(AX0) - 1]));
// 9 washery, 10 cistern
LBL.push(label(247, 98.6, 9, 'WASHERY', 'f', ['water from a raised tank swept crushed', 'ore across a sloping plastered floor;', 'heavy ore settled, the water ran on through', 'three basins and was lifted back.', 'Washeries were 4 to over 15 m a side']) + leader([246, 102], [239, 121.6], [[241, 102]]) + leader([279, 117], [278.7, WG + 2]));
LBL.push(label(305, 106.8, 10, 'CISTERN', 'f', ['rain was the only water;', 'plastered, roofed with planks,', 'with a small settling basin.', 'Megala Pevka: 10.90 × 8.30 m,', '5.40 m deep']) + leader([306, 124.6], [320, CY0 - 1.2]) + leader([306, 124.6], [293.1, CY0 + 1], [[296, 124.6]]));
add(LBL.join('\n'));
// galleries detail lines placed in the lower rock between G3 and G2
add(`<g class="${P}-lbl">${badge(130 - 2.6, 189.6 - .95, 7)}<text class="${P}-t" x="130" y="189.6">GALLERIES</text>${glyph(130 + 9 * 1.86 + 1.6, 188.7, 'f')}<text class="${P}-c" x="130" y="192.9">never more than 1 m high, often 60 cm;</text><text class="${P}-c" x="130" y="196.2">60–90 cm wide. They followed the ore</text>${leader([127.4, 187], [127.4, 184.6])}</g>`);
// chamber label (on dark): place above the chamber in the lower rock, leader down
add(label(14, 133.4 + 0, 8, 'WORKED-OUT CHAMBER', 'f', ['ore pillars, often 8–10 m high,', 'were left to hold up the roof']) + leader([41.6, 140.6], [44, 172], [[41.6, 150]]));
// ore band label inside the lower rock at right
add(`<g class="${P}-lbl"><text class="${P}-t" x="236" y="195.4">ORE</text>${glyph(236 + 3 * 1.86 + 1.6, 194.5, 'f')}<text class="${P}-c" x="246" y="195.4">lead ore (galena) rich in silver</text></g>`);
// remove the stray empty label 7 (pushed above) -> handled by not printing (see below)

// key + scale (left sky)
add(`<g id="${P}-key"><path d="M62,145 H102" stroke="${C.ink}" stroke-width=".25"/><rect x="62" y="144.5" width="20" height="1" fill="${C.ink}"/><rect x="82" y="144.5" width="20" height="1" fill="none" stroke="${C.ink}" stroke-width=".2"/>
<text class="${P}-c" x="62" y="142.9" text-anchor="middle">0</text><text class="${P}-c" x="82" y="142.9" text-anchor="middle">5</text><text class="${P}-c" x="102" y="142.9" text-anchor="middle">10 m</text>
<text class="${P}-ts" x="60.6" y="148.8">Reconstruction after E. Ardaillon (1897)</text><text class="${P}-ts" x="60.6" y="152">and D. Morin and others (2012)</text></g>`);

// =====================================================================
// INSETS
INSETS_HERE
process.stdout.write(out.join('\n') + '\n</g></svg>\n');

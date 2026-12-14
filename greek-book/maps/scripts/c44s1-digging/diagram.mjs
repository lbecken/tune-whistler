// Diagram 1 "Reading the layers" for p8-c44-s1. Inline SVG, 1 unit = 1 mm, drawn for c13 / c24e (190 mm).
// Every element is from the Ch44 log's "Safe for the diagram 1" table; see README.md.
const P = 'p8c44s1';
export const DW = 190, DH = 92.5;
const SH = 12; // the section and its callouts are drawn 12 mm higher than their local coordinates

// seeded random
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Catmull-Rom through points -> cubic path segments (no leading M)
function smooth(pts) {
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}
const f = (n) => n.toFixed(2);
// interpolate y on a polyline
const yAt = (pts, xx) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if (xx >= x0 && xx <= x1) return y0 + ((y1 - y0) * (xx - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// --- main section geometry (x 0..124) ---
const X1 = 124, YB = 89;
const surf = [[0, 47], [12, 45], [24, 38.5], [38, 34], [52, 32.5], [66, 32], [80, 33.5], [94, 36.5], [108, 42], [124, 47]];
const b1 = surf.map(([x, y]) => [x, y + (x > 30 && x < 100 ? 4.2 : 3.2)]);                 // base of topsoil
const b2 = [[0, 57], [14, 56], [28, 52.5], [42, 50.5], [56, 51.5], [70, 49.5], [84, 51], [98, 53], [112, 56.5], [124, 58]];     // Late / Middle
const b3 = [[0, 70], [12, 69.5], [26, 67], [40, 66.5], [54, 68.5], [68, 66], [82, 67.5], [96, 68], [110, 69.5], [124, 70.5]];  // Middle / Early
const b4 = [[0, 83], [16, 82.5], [30, 81], [46, 82.5], [62, 80.5], [78, 82], [94, 81], [110, 82.5], [124, 83.5]];             // Early / rock

const band = (top, bot, cls) => {
  const rev = [...bot].reverse();
  return `<path class="${P}-${cls}" d="M${top[0][0]} ${top[0][1]}${smooth(top)} L${rev[0][0]} ${rev[0][1]}${smooth(rev)} Z"/>`;
};
const line = (pts, cls) => `<path class="${P}-${cls}" d="M${pts[0][0]} ${pts[0][1]}${smooth(pts)}"/>`;
const bottom = [[0, YB], [X1, YB]];

function stones(n, x0, x1, topPts, botPts, rmin, rmax, cls) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const xx = x0 + rnd() * (x1 - x0);
    const yt = yAt(topPts, xx) + 1.2, yb = yAt(botPts, xx) - 1.2;
    if (yb <= yt) continue;
    const yy = yt + rnd() * (yb - yt);
    const r = rmin + rnd() * (rmax - rmin);
    s += `<ellipse class="${P}-${cls}" cx="${f(xx)}" cy="${f(yy)}" rx="${f(r)}" ry="${f(r * (0.55 + rnd() * 0.3))}" transform="rotate(${Math.round(rnd() * 60 - 30)} ${f(xx)} ${f(yy)})"/>`;
  }
  return s;
}
const sherd = (cx, cy, rot, sc = 1) =>
  `<path class="${P}-sh" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${sc})" d="M-1.3 -0.5 L0.2 -0.9 L1.4 -0.2 L0.9 0.7 L-0.9 0.6 Z"/>`;
const arrowUp = (x, y0, y1) => `<path class="${P}-mv" d="M${x} ${y0} L${x} ${y1 + 0.9}"/><path class="${P}-mvh" d="M${x - 0.75} ${y1 + 1.1} L${x} ${y1} L${x + 0.75} ${y1 + 1.1} Z"/>`;
const arrowDn = (x, y0, y1) => `<path class="${P}-mv" d="M${x} ${y0} L${x} ${y1 - 0.9}"/><path class="${P}-mvh" d="M${x - 0.75} ${y1 - 1.1} L${x} ${y1} L${x + 0.75} ${y1 - 1.1} Z"/>`;

function txt(x, y, lines, cls = 'lb', anchor = 'start', lh = 3.15) {
  return lines.map((l, i) => `<text class="${P}-${cls}" x="${f(x)}" y="${f(y + i * lh)}" text-anchor="${anchor}">${l}</text>`).join('');
}
const lead = (pts) => `<path class="${P}-lk" d="M${pts.map((p) => p.map(f).join(' ')).join(' L')}"/><circle class="${P}-lkd" cx="${f(pts[pts.length - 1][0])}" cy="${f(pts[pts.length - 1][1])}" r=".55"/>`;

export function diagramSVG() {
  seed = 7;
  const s = [];
  s.push(`<svg class="${P}-dg" viewBox="0 0 ${DW} ${DH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${P}-dgt ${P}-dgd">`);
  s.push(`<title id="${P}-dgt">Reading the layers (simplified)</title>`);
  s.push(`<desc id="${P}-dgd">Simplified cross-section of a mound. Lower layers are older than upper ones. Three bands are marked Early, Middle and Late, the division Carl Blegen made at Korakou. A whole pot sits in its layer; small sherds have moved up and one down. A later pit cuts down into older layers. Tools: trowel, brush, measuring grid, labeled finds bag. Side panel, schematic: Troy's nine cities, I to IX, with Schliemann's trench of 1872, 98 feet (30 m) wide at the top and 65 feet (20 m) at the bottom, cut through every layer.</desc>`);
  s.push(`<defs><pattern id="${P}-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="2.2" class="${P}-hl"/></pattern>
<clipPath id="${P}-clip"><path d="M0 ${surf[0][1]}${smooth(surf)} L${X1} ${YB} L0 ${YB} Z"/></clipPath></defs>`);

  // ---------- main section ----------
  s.push(`<g transform="translate(0 -${SH})">`);
  s.push(`<g clip-path="url(#${P}-clip)">`);
  s.push(band(surf, b1, 'top'));
  s.push(band(b1, b2, 'late'));
  s.push(band(b2, b3, 'mid'));
  s.push(band(b3, b4, 'early'));
  s.push(band(b4, bottom, 'rock'));
  s.push(band(b4, bottom, 'rockh'));
  s.push(stones(26, 2, 122, b1, b2, 0.35, 0.8, 'st'));
  s.push(stones(22, 2, 122, b2, b3, 0.35, 0.9, 'st'));
  s.push(stones(18, 2, 122, b3, b4, 0.4, 1.0, 'st'));
  s.push(stones(10, 2, 122, b4, bottom, 0.8, 1.8, 'rs'));
  // a later pit, cut from the base of the topsoil down into the Early layer
  const px0 = 82, px1 = 99;
  const pit = `M${px0} ${f(yAt(b1, px0))} C${px0 + 0.6} 58, ${px0 + 2.4} 75.5, ${px0 + 7.5} 76.4 C${px1 - 3} 77, ${px1 - 0.6} 64, ${px1} ${f(yAt(b1, px1))} Z`;
  s.push(`<path class="${P}-pit" d="${pit}"/>`);
  for (let i = 0; i < 26; i++) {
    const xx = px0 + 2 + rnd() * (px1 - px0 - 4), yy = yAt(b1, xx) + 2 + rnd() * 30;
    if (yy > 74 - Math.abs(xx - (px0 + px1) / 2) * 1.3) continue;
    s.push(`<circle class="${P}-pitsp" cx="${f(xx)}" cy="${f(yy)}" r="${f(0.25 + rnd() * 0.35)}"/>`);
  }
  s.push(sherd(88, 62, 25, 0.9), sherd(92.5, 70, -30, 0.9), sherd(89.5, 52, 70, 0.85));
  s.push(`<path class="${P}-pitl" d="${pit}"/>`);
  s.push(line(b1, 'bd'), line(b2, 'bd'), line(b3, 'bd'), line(b4, 'bd'));
  // whole pot in the Middle layer
  s.push(`<g transform="translate(36 61.2)"><path class="${P}-pot" d="M-2.2 -5.4 L2.2 -5.4 L2 -4.6 C4.6 -3.8 5.2 -0.6 4.2 1.8 C3.4 3.6 1.8 4.4 0 4.4 C-1.8 4.4 -3.4 3.6 -4.2 1.8 C-5.2 -0.6 -4.6 -3.8 -2 -4.6 Z"/><path class="${P}-potd" d="M-4.5 -1.4 L4.5 -1.4 M-4.3 0.2 L4.3 0.2"/></g>`);
  // sherds near the pot (in place), sherds moved up into Late, one moved down into Early
  s.push(sherd(47, 62, 10), sherd(51, 64.5, -40, 0.9), sherd(24, 63.5, 60, 0.85));
  s.push(sherd(46, 45.5, -20), sherd(52, 47.2, 35, 0.9), sherd(58.5, 44.6, 80, 0.85), sherd(27.5, 47.5, 15, 0.85));
  s.push(arrowUp(46, 49.4, 46.9), arrowUp(52, 51.2, 48.6), arrowUp(58.5, 48.6, 46));
  s.push(sherd(55, 75.6, 20, 0.85), arrowDn(55, 71.2, 74.2));
  // grass on the surface
  for (let xx = 3; xx < 122; xx += 4.3 + rnd() * 2.5) {
    const yy = yAt(surf, xx);
    s.push(`<path class="${P}-gr" d="M${f(xx - 0.8)} ${f(yy + 0.3)} L${f(xx - 0.3)} ${f(yy - 1.3)} M${f(xx)} ${f(yy + 0.3)} L${f(xx + 0.2)} ${f(yy - 1.6)} M${f(xx + 0.7)} ${f(yy + 0.3)} L${f(xx + 1.1)} ${f(yy - 1.1)}"/>`);
  }
  s.push(`</g>`);
  s.push(`<path class="${P}-edge" d="M0 ${surf[0][1]}${smooth(surf)} L${X1} ${YB} L0 ${YB} Z"/>`);
  // excavation square on the mound top: pegs and string (grid in side view)
  const gx = [40, 47, 54, 61];
  for (const g of gx) { const yy = yAt(surf, g); s.push(`<path class="${P}-peg" d="M${g} ${f(yy + 0.6)} L${g} ${f(yy - 3.2)}"/>`); }
  s.push(`<path class="${P}-str" d="M40 ${f(yAt(surf, 40) - 2.4)} L61 ${f(yAt(surf, 61) - 2.4)}"/>`);

  // band names inside the section (left edge)
  s.push(`<text class="${P}-bn" x="2.2" y="${f((yAt(b1, 3) + yAt(b2, 3)) / 2 + 1.1)}">Late</text>`);
  s.push(`<text class="${P}-bn" x="2.2" y="${f((yAt(b2, 3) + yAt(b3, 3)) / 2 + 1.1)}">Middle</text>`);
  s.push(`<text class="${P}-bn" x="2.2" y="${f((yAt(b3, 3) + yAt(b4, 3)) / 2 + 1.1)}">Early</text>`);
  s.push(`<text class="${P}-bnr" x="2.2" y="${YB - 2.4}">Natural rock</text>`);

  // ---------- callouts above the mound ----------
  // tools (top left)
  s.push(`<g transform="translate(1.5 13.2)">
<g transform="rotate(-18 6 6)"><path class="${P}-tb" d="M1 6 L6 3.6 L11 6 L6 8.4 Z"/><path class="${P}-tk" d="M11 6 L14 6"/><rect class="${P}-thw" x="14" y="5" width="5" height="2" rx=".9"/></g>
<g transform="translate(20.5 0.6)"><rect class="${P}-thw" x="0.6" y="0" width="1.8" height="6.2" rx=".7"/><path class="${P}-bh" d="M-0.2 6.2 L3.2 6.2 L3.8 10.4 L-0.8 10.4 Z"/></g>
<g transform="translate(26 0)"><path class="${P}-bag" d="M0 2.2 L8 2.2 L8.6 11 L-0.6 11 Z"/><path class="${P}-bagt" d="M1 2.2 L1.6 0.6 M7 2.2 L6.4 0.6"/><rect class="${P}-tag" x="2.2" y="5" width="3.8" height="2.6"/></g>
<g transform="translate(38 0.4)"><rect class="${P}-gd" x="0" y="0" width="10" height="10"/><path class="${P}-gdl" d="M3.33 0 V10 M6.67 0 V10 M0 3.33 H10 M0 6.67 H10"/></g>
</g>`);
  s.push(txt(1.5, 30, ['Trowel, brush, finds bag', 'and measuring grid'], 'ds'));
  s.push(lead([[30.5, 29.1], [44, 29.1], [44, yAt(surf, 44) - 2.8]]));

  // sherds quote (top middle)
  s.push(txt(54, 14.6, ['<tspan class="' + P + '-b">Small sherds</tspan> “may move upward', 'in surprising numbers, and a few', 'percolate downward”', '<tspan class="' + P + '-cr">John Caskey, 1960</tspan>'], 'lb'));
  s.push(lead([[66, 25.9], [66, 29.5], [58.5, 43.6]]));
  // pot (label in the topsoil gap at right of pot is crowded: place below the quote, right)
  // pit label (top right)
  s.push(txt(124, 14.6, ['<tspan class="' + P + '-b">A later pit</tspan>', 'cut down into', 'older layers'], 'lb', 'end'));
  s.push(lead([[105.6, 19.9], [96.5, 19.9], [93, 46]]));

  // whole pots label, inside a paper chip in the Middle band
  s.push(`<rect class="${P}-chip" x="57" y="56.6" width="23.8" height="3.9" rx=".6"/>`);
  s.push(txt(68.9, 59.45, ['Whole pots stay put'], 'chipt', 'middle'));
  s.push(lead([[57, 58.55], [44, 58.55], [40.2, 59.6]]));

  // lower is older: arrow at the right edge of the section
  s.push(`<path class="${P}-age" d="M128.5 ${YB} L128.5 38.5"/><path class="${P}-ageh" d="M126.9 40.6 L128.5 36.6 L130.1 40.6 Z"/>`);
  s.push(`<text class="${P}-agt" transform="translate(132.4 ${YB}) rotate(-90)">Lower is older; higher, younger</text>`);
  s.push(`</g>`);

  // under the section: Korakou + honest note
  s.push(txt(0, 81.2, ['<tspan class="' + P + '-b">Korakou, near Corinth.</tspan> Carl Blegen dug there in', '1915–16 and published in 1921. The order of the layers', 'let him divide the Bronze Age of the northeastern', 'Peloponnese into Early, Middle and Late.'], 'ds'));
  s.push(txt(68, 81.2, ['<tspan class="' + P + '-b">Real layers are messy:</tspan> later people dug pits,', 'animals burrowed, and small pieces of pottery can', 'move up or down. Archaeologists read the whole', 'section, not just the order.'], 'ds'));

  // ---------- Troy panel (x 140..190) ----------
  const TX = 141, TW = 49, TT = 40, TB = 71.5;
  s.push(`<path class="${P}-sep" d="M136.6 1 L136.6 ${DH - 1}"/>`);
  s.push(txt(TX, 4.6, ['Troy: a trench through', 'nine cities'], 'th', 'start', 4.4));
  s.push(txt(TX, 13.6, ['<tspan class="' + P + '-it">Schematic</tspan> · full section in', '<tspan class="' + P + '-xr">→ Chapter 4</tspan>'], 'ds'));
  // nine thin bands on a mound
  const n = 9;
  const tSurf = (xx) => TT + 4 * Math.pow((xx - (TX + TW / 2)) / (TW / 2), 2);
  const tones = ['#E2CDA4', '#D4B88C', '#E2CDA4', '#D4B88C', '#E2CDA4', '#C9A87A', '#E2CDA4', '#D4B88C', '#E2CDA4'];
  const by = (k, xx) => { // boundary k (0 = bottom), wavy
    const top = tSurf(xx);
    const t = k / n;
    return TB - (TB - top) * t + (k > 0 && k < n ? Math.sin(xx * 0.35 + k * 1.7) * 0.6 : 0);
  };
  for (let k = 0; k < n; k++) {
    const xs = []; for (let xx = TX; xx <= TX + TW + 0.01; xx += 2.45) xs.push(xx);
    const top = xs.map((xx) => [xx, by(k + 1, xx)]);
    const bot = xs.map((xx) => [xx, by(k, xx)]).reverse();
    s.push(`<path fill="${tones[k]}" class="${P}-tb9" d="M${top.map((p) => p.map(f).join(' ')).join(' L')} L${bot.map((p) => p.map(f).join(' ')).join(' L')} Z"/>`);
  }
  s.push(`<rect class="${P}-trock" x="${TX}" y="${TB}" width="${TW}" height="3"/>`);
  // trench: wide at top (30 m), narrower at the bottom (20 m), down to Troy I
  const cx = TX + TW / 2, wt = 21, wb = 14;
  const trench = `M${f(cx - wt / 2)} ${f(tSurf(cx - wt / 2) - 0.2)} L${f(cx + wt / 2)} ${f(tSurf(cx + wt / 2) - 0.2)} L${f(cx + wb / 2)} ${f(by(0.55, cx) )} L${f(cx - wb / 2)} ${f(by(0.55, cx))} Z`;
  s.push(`<path class="${P}-tr" d="${trench}"/>`);
  s.push(`<text class="${P}-rn" x="${TX + 1.2}" y="${f(by(0, TX + 1) - 1.1)}">I</text>`);
  s.push(`<text class="${P}-rn" x="${TX + 1.2}" y="${f(by(8, TX + 1) - 0.9)}">IX</text>`);
  s.push(`<text class="${P}-rn" x="${TX + TW - 1.2}" y="${f(by(0, TX + TW - 1) - 1.1)}" text-anchor="end">I</text>`);
  s.push(`<text class="${P}-rn" x="${TX + TW - 1.2}" y="${f(by(8, TX + TW - 1) - 0.9)}" text-anchor="end">IX</text>`);
  // dimension lines
  const yTop = TT - 3.2;
  s.push(`<path class="${P}-dim" d="M${f(cx - wt / 2)} ${yTop} L${f(cx + wt / 2)} ${yTop} M${f(cx - wt / 2)} ${yTop - 1} L${f(cx - wt / 2)} ${yTop + 1} M${f(cx + wt / 2)} ${yTop - 1} L${f(cx + wt / 2)} ${yTop + 1}"/>`);
  s.push(`<text class="${P}-dm" x="${f(cx)}" y="${yTop - 1.2}" text-anchor="middle">98 ft (30 m)</text>`);
  const yBot = TB + 6.2;
  s.push(`<path class="${P}-dim" d="M${f(cx - wb / 2)} ${yBot} L${f(cx + wb / 2)} ${yBot} M${f(cx - wb / 2)} ${yBot - 1} L${f(cx - wb / 2)} ${yBot + 1} M${f(cx + wb / 2)} ${yBot - 1} L${f(cx + wb / 2)} ${yBot + 1}"/>`);
  s.push(`<text class="${P}-dm" x="${f(cx)}" y="${yBot + 3.2}" text-anchor="middle">65 ft (20 m)</text>`);
  s.push(txt(TX, 22.4, ['<tspan class="' + P + '-b">Schliemann’s trench, 1872:</tspan>', '98 feet (30 m) wide at the top,', '65 feet (20 m) at the bottom,', 'cut through every layer to Troy I'], 'ds'));
  s.push(txt(TX, 84.4, ['In <tspan class="' + P + '-it">Archaeology</tspan> magazine’s', 'words, his workers “cut a', 'massive ditch through the site”'], 'ds'));
  s.push(`</svg>`);
  return s.join('\n');
}

export const DIAGRAM_CSS = `
    .${P} svg.${P}-dg { display: block; width: 100%; height: auto; }
    .${P} svg.${P}-dg text { font-family: var(--f-sans); fill: var(--ink); }
    .${P} svg.${P}-dg .${P}-lb { font-size: 2.75px; }
    .${P} svg.${P}-dg .${P}-ds { font-size: 2.6px; }
    .${P} svg.${P}-dg .${P}-b { font-weight: 700; }
    .${P} svg.${P}-dg .${P}-it { font-style: italic; }
    .${P} svg.${P}-dg .${P}-cr { font-size: 2.5px; fill: var(--ink-soft); font-style: italic; }
    .${P} svg.${P}-dg .${P}-xr { font-weight: 700; fill: var(--accent); }
    .${P} svg.${P}-dg .${P}-th { font-family: var(--f-display); font-weight: 600; font-size: 4.3px; }
    .${P} svg.${P}-dg .${P}-bn { font-size: 3.1px; font-weight: 700; letter-spacing: .25px; text-transform: uppercase; fill: #3A2A1C; }
    .${P} svg.${P}-dg .${P}-bnr { font-size: 2.6px; font-style: italic; fill: #F5EFE2; }
    .${P} svg.${P}-dg .${P}-bnt { font-size: 2.6px; font-style: italic; fill: #F5EFE2; }
    .${P} svg.${P}-dg .${P}-chipt { font-size: 2.6px; font-weight: 700; }
    .${P} svg.${P}-dg .${P}-chip { fill: #F5EFE2; fill-opacity: .9; }
    .${P} svg.${P}-dg .${P}-agt { font-size: 2.6px; font-style: italic; fill: var(--ink-soft); }
    .${P} svg.${P}-dg .${P}-rn { font-size: 2.6px; font-weight: 700; fill: #3A2A1C; }
    .${P} svg.${P}-dg .${P}-dm { font-size: 2.5px; font-weight: 700; fill: #8A5F1C; }
    .${P} svg.${P}-dg .${P}-top { fill: #7E6650; }
    .${P} svg.${P}-dg .${P}-late { fill: #DCC398; }
    .${P} svg.${P}-dg .${P}-mid { fill: #C9A271; }
    .${P} svg.${P}-dg .${P}-early { fill: #AD7F55; }
    .${P} svg.${P}-dg .${P}-rock { fill: #8F897F; }
    .${P} svg.${P}-dg .${P}-rockh { fill: url(#${P}-hatch); }
    .${P} svg.${P}-dg .${P}-hl { stroke: #6F6A62; stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-st { fill: #000; fill-opacity: .13; }
    .${P} svg.${P}-dg .${P}-rs { fill: #6F6A62; fill-opacity: .6; }
    .${P} svg.${P}-dg .${P}-bd { fill: none; stroke: #4A3A2C; stroke-width: .28; stroke-opacity: .7; }
    .${P} svg.${P}-dg .${P}-edge { fill: none; stroke: #3A2A1C; stroke-width: .4; }
    .${P} svg.${P}-dg .${P}-pit { fill: #6B4F3A; }
    .${P} svg.${P}-dg .${P}-pitl { fill: none; stroke: #2E2620; stroke-width: .35; stroke-dasharray: 1.1 .6; }
    .${P} svg.${P}-dg .${P}-pitsp { fill: #E9DCC2; fill-opacity: .55; }
    .${P} svg.${P}-dg .${P}-pot { fill: #B9502B; stroke: #5A2A16; stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-potd { fill: none; stroke: #2E2620; stroke-width: .35; }
    .${P} svg.${P}-dg .${P}-sh { fill: #B9502B; stroke: #3A1F12; stroke-width: .2; }
    .${P} svg.${P}-dg .${P}-mv { stroke: #2E2620; stroke-width: .3; stroke-dasharray: .7 .45; fill: none; }
    .${P} svg.${P}-dg .${P}-mvh { fill: #2E2620; }
    .${P} svg.${P}-dg .${P}-gr { stroke: var(--accent); stroke-width: .3; fill: none; }
    .${P} svg.${P}-dg .${P}-peg { stroke: #2E2620; stroke-width: .5; }
    .${P} svg.${P}-dg .${P}-str { stroke: #B9502B; stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-lk { fill: none; stroke: #2E2620; stroke-width: .22; }
    .${P} svg.${P}-dg .${P}-lkd { fill: #2E2620; }
    .${P} svg.${P}-dg .${P}-age { stroke: var(--accent); stroke-width: .9; }
    .${P} svg.${P}-dg .${P}-ageh { fill: var(--accent); }
    .${P} svg.${P}-dg .${P}-tb { fill: #B8BCC0; stroke: #2E2620; stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-tk { stroke: #2E2620; stroke-width: .6; }
    .${P} svg.${P}-dg .${P}-thw { fill: #A66A3C; stroke: #2E2620; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-bh { fill: #D9C08E; stroke: #2E2620; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-bag { fill: #F1E7D2; stroke: #2E2620; stroke-width: .3; }
    .${P} svg.${P}-dg .${P}-bagt { stroke: #2E2620; stroke-width: .3; fill: none; }
    .${P} svg.${P}-dg .${P}-tag { fill: #fff; stroke: #B9502B; stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-gd { fill: none; stroke: #B9502B; stroke-width: .35; }
    .${P} svg.${P}-dg .${P}-gdl { stroke: #B9502B; stroke-width: .2; }
    .${P} svg.${P}-dg .${P}-sep { stroke: var(--rule); stroke-width: .25; }
    .${P} svg.${P}-dg .${P}-tb9 { stroke: #5A4A3A; stroke-width: .15; }
    .${P} svg.${P}-dg .${P}-trock { fill: #8F897F; }
    .${P} svg.${P}-dg .${P}-tr { fill: #F5EFE2; stroke: #8A5F1C; stroke-width: .35; stroke-dasharray: 1 .5; }
    .${P} svg.${P}-dg .${P}-dim { stroke: #8A5F1C; stroke-width: .25; fill: none; }`;

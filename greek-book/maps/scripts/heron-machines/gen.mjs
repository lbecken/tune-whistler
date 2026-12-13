// Generates the two cutaway diagrams for p7-c40-s3 (Chapter 40, spread 3: Machines and bodies).
// Units: 1 SVG unit = 1 mm at print size. All text >= 2.5 units (7.1 pt).
// Sources: research/40-great-age-of-science.md, Verification log, "Safe for the diagram 4" (aeolipile, Pneumatics §50)
// and "Safe for the diagram 5" (temple doors, §37), claims 3.9 and 3.11; letters as in tr. Greenwood, 1851.
import { writeFileSync } from 'node:fs';
const P = 'p7c40s3';
const f = n => +(+n).toFixed(2);
const C = {
  ink: '#1E1A17', soft: '#5A5048', paper: '#F5EFE2', deep: '#EAE0CB', acc: '#0F6B6B', tc: '#B9502B',
  bronze: '#B07A3E', bronzeL: '#D3A268', bronzeD: '#7A4F25', cut: '#5E3B1C',
  water: '#9CC4D0', waterD: '#6E9FB1', steam: '#FFFFFF', steamS: '#9AA7AD',
  fire1: '#E9822F', fire2: '#F2C66B', fire3: '#C4482A', stone: '#E2D6BF', stoneS: '#C7B898', stoneD: '#A8987A',
  wood: '#8E5B34', woodD: '#5E3A20', inside: '#E7DDC8', lead: '#6F7377', leadL: '#A3A8AD', air: '#E58A5C',
};

// ---------- helpers ----------
const T = (x, y, s, cls = 'l', anchor = 'start', extra = '') =>
  `<text class="${P}-${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}"${extra}>${s}</text>`;
// multi-line text block
const TB = (x, y, lines, cls = 'l', lh = 3.15, anchor = 'start') =>
  lines.map((s, i) => T(x, y + i * lh, s, cls, anchor)).join('');
const leader = (pts, dot = true) => {
  const d = 'M' + pts.map(p => `${f(p[0])},${f(p[1])}`).join(' L');
  const [ex, ey] = pts[pts.length - 1];
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width=".22"/>` + (dot ? `<circle cx="${f(ex)}" cy="${f(ey)}" r=".6" fill="${C.ink}"/>` : '');
};
const num = (x, y, n, r = 2.3) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${C.acc}" stroke="${C.paper}" stroke-width=".45"/>` +
  `<text class="${P}-nb" x="${f(x)}" y="${f(y + r * .42)}" text-anchor="middle">${n}</text>`;
const arrowDefs = `
<marker id="${P}-as" viewBox="0 0 6 6" refX="4.4" refY="3" markerWidth="2.4" markerHeight="2.4" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .3 L5.8 3 L0 5.7 Z" fill="${C.steamS}"/></marker>
<marker id="${P}-ak" viewBox="0 0 6 6" refX="4.4" refY="3" markerWidth="2.6" markerHeight="2.6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .3 L5.8 3 L0 5.7 Z" fill="${C.acc}"/></marker>
<marker id="${P}-aw" viewBox="0 0 6 6" refX="4.4" refY="3" markerWidth="2.4" markerHeight="2.4" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .3 L5.8 3 L0 5.7 Z" fill="${C.waterD}"/></marker>
<marker id="${P}-aa" viewBox="0 0 6 6" refX="4.4" refY="3" markerWidth="2.4" markerHeight="2.4" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .3 L5.8 3 L0 5.7 Z" fill="${C.air}"/></marker>`;
function flame(cx, base, w, h, k = 1) { // stylised flame cluster
  const tongue = (x, ww, hh, col) => `<path d="M${f(x - ww / 2)},${f(base)} C${f(x - ww / 2)},${f(base - hh * .45)} ${f(x - ww * .1)},${f(base - hh * .6)} ${f(x + ww * .05)},${f(base - hh)} C${f(x + ww * .12)},${f(base - hh * .62)} ${f(x + ww / 2)},${f(base - hh * .45)} ${f(x + ww / 2)},${f(base)} Z" fill="${col}"/>`;
  let s = '';
  s += tongue(cx - w * .28, w * .42, h * .78, C.fire3);
  s += tongue(cx + w * .26, w * .44, h * .82, C.fire3);
  s += tongue(cx, w * .62, h, C.fire1);
  s += tongue(cx - w * .14, w * .34, h * .62, C.fire2);
  s += tongue(cx + w * .13, w * .32, h * .55, C.fire2);
  return s;
}
function puff(x, y, s, dir = 1) { // a steam puff: overlapping circles
  const c = [[0, 0, 1.6], [1.9 * dir, -.5, 1.9], [3.9 * dir, .2, 2.2], [6.1 * dir, -.6, 2.4]];
  return `<g opacity=".95">` + c.map(([dx, dy, r]) => `<circle cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" r="${f(r * s)}" fill="${C.steam}" stroke="${C.steamS}" stroke-width=".22"/>`).join('') + `</g>`;
}
function chainH(x0, x1, y) { // chain drawn as small links
  let s = ''; for (let x = x0; x < x1 - .4; x += 1.3) s += `<rect x="${f(x)}" y="${f(y - .45)}" width="1.5" height=".9" rx=".45" fill="none" stroke="${C.lead}" stroke-width=".28"/>`;
  return s;
}
function chainV(x, y0, y1) {
  let s = ''; for (let y = y0; y < y1 - .4; y += 1.3) s += `<rect x="${f(x - .45)}" y="${f(y)}" width=".9" height="1.5" rx=".45" fill="none" stroke="${C.lead}" stroke-width=".28"/>`;
  return s;
}
function chainP(x0, y0, x1, y1) { // straight chain between two points, as a strong dashed line
  return `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="${C.lead}" stroke-width=".7" stroke-dasharray="1.1 .35" stroke-linecap="butt"/>`;
}

// =====================================================================
// (a) AEOLIPILE, 101 x 186 mm
// =====================================================================
function aeolipile() {
  const W = 109, H = 190;
  const o = [];
  const add = s => o.push(s);
  add(`<svg class="${P}-dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" role="img" aria-labelledby="${P}-at ${P}-ad">`);
  add(`<title id="${P}-at">Heron's steam-spun ball: a reconstruction drawn from his text</title>`);
  add(`<desc id="${P}-ad">A cutaway drawing. A covered bronze cauldron of water stands over a fire. A bent tube rises from the lid and turns sideways into a hollow ball; on the other side a pivot rising from the lid holds the ball, so it can turn on a level axis. Two short bent pipes stick out of the top and bottom of the ball. An end view shows the two pipes bent in opposite directions: steam rushes out of each, and the ball turns. Letters follow Heron's text: cauldron A B, lid C D, tube E F G, ball H K, pivot L M.</desc>`);
  add(`<defs>${arrowDefs}
<radialGradient id="${P}-ball" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#E9C08A"/><stop offset=".55" stop-color="${C.bronze}"/><stop offset="1" stop-color="${C.bronzeD}"/></radialGradient>
<linearGradient id="${P}-pipeV" x1="0" x2="1"><stop offset="0" stop-color="${C.bronzeD}"/><stop offset=".4" stop-color="${C.bronzeL}"/><stop offset="1" stop-color="${C.bronzeD}"/></linearGradient>
<linearGradient id="${P}-pipeH" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.bronzeD}"/><stop offset=".4" stop-color="${C.bronzeL}"/><stop offset="1" stop-color="${C.bronzeD}"/></linearGradient>
<linearGradient id="${P}-wat" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.water}"/><stop offset="1" stop-color="${C.waterD}"/></linearGradient>
<linearGradient id="${P}-glow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.fire2}" stop-opacity="0"/><stop offset="1" stop-color="${C.fire2}" stop-opacity=".55"/></linearGradient>
<pattern id="${P}-hatch" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.2" height="1.2" fill="${C.bronzeD}"/><line x1="0" y1="0" x2="0" y2="1.2" stroke="${C.cut}" stroke-width=".5"/></pattern>
</defs>`);

  // --- title
  add(T(0, 6, 'A ball spun by steam', 'h'));
  add(T(0, 11.2, 'Heron, <tspan font-style="italic">Pneumatics</tspan> §50 · a reconstruction drawn from his text', 'sub'));
  add(TB(0, 17.4, ['“Place a cauldron over a fire: a ball', 'shall revolve on a pivot.”'], 'q', 4.1));
  add(T(0, 26.6, 'Heron, tr. Greenwood, 1851', 'src'));
  add(TB(0, 30.6, ['Letters and parts follow Heron’s text;', 'the stand, shapes and colors are ours.'], 'tag', 3));

  add(`<g transform="translate(0 5)">`);
  // --- geometry
  const bx = 52, by = 53, br = 14;          // ball
  const lidY = 94, lidX0 = 21, lidX1 = 83;    // lid C D
  const cx0 = 24, cx1 = 80, cTop = 96.5, cBot = 124; // cauldron
  const tubeX = 73.5, pivX = 30.5, tw = 2.6;  // tube E F G (right), pivot L M (left)
  const ground = 141;

  // ground + soft glow
  add(`<rect x="10" y="${ground - 16}" width="84" height="16" fill="url(#${P}-glow)"/>`);
  add(`<line x1="8" y1="${ground}" x2="96" y2="${ground}" stroke="${C.soft}" stroke-width=".35"/>`);
  // stand: three-legged iron stand (reconstruction), two legs visible + back leg
  add(`<path d="M${cx0 + 6},${cBot - 6} L${cx0 - 2},${ground}" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`);
  add(`<path d="M${cx1 - 6},${cBot - 6} L${cx1 + 2},${ground}" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`);
  // logs + fire
  add(`<rect x="36" y="${ground - 3}" width="32" height="2.6" rx="1.3" fill="${C.wood}" stroke="${C.woodD}" stroke-width=".3" transform="rotate(-6 52 ${ground - 1.7})"/>`);
  add(`<rect x="38" y="${ground - 3}" width="28" height="2.6" rx="1.3" fill="${C.woodD}" transform="rotate(7 52 ${ground - 1.7})"/>`);
  add(flame(52, ground - 2.2, 26, 14));

  // --- cauldron A B (cutaway: front half removed)
  const bowl = (x0, x1, top, bot, inset = 0) => {
    const a = x0 + inset, b = x1 - inset, t = top, btm = bot - inset;
    return `M${f(a)},${f(t)} L${f(a)},${f(t + (btm - t) * .45)} C${f(a)},${f(btm)} ${f(a + (b - a) * .2)},${f(btm)} ${f((a + b) / 2)},${f(btm)} C${f(b - (b - a) * .2)},${f(btm)} ${f(b)},${f(btm)} ${f(b)},${f(t + (btm - t) * .45)} L${f(b)},${f(t)}`;
  };
  // back inside wall (darker), water, then section rim
  add(`<path d="${bowl(cx0, cx1, cTop, cBot, 1.1)} Z" fill="#E9DCC3"/>`);
  // water
  const wY = 108;
  add(`<clipPath id="${P}-cin"><path d="${bowl(cx0, cx1, cTop, cBot, 1.1)} Z"/></clipPath>`);
  let wave = `M${cx0},${wY}`; for (let x = cx0; x <= cx1 + .1; x += 1) wave += ` L${f(x)},${f(wY + .45 * Math.sin(x / 2.3))}`;
  add(`<g clip-path="url(#${P}-cin)"><path d="${wave} L${cx1},${cBot + 2} L${cx0},${cBot + 2} Z" fill="url(#${P}-wat)"/>`);
  for (const [x, y, r] of [[40, 117, .7], [46, 113, .9], [55, 119, .6], [61, 114, .8], [67, 118, .65], [50, 120, .5], [35, 113, .55], [58, 110.6, .5]])
    add(`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width=".25" opacity=".9"/>`);
  // steam wisps above water, heading to tube mouth E
  for (const [x0, k] of [[38, 0], [50, 1], [62, 2]])
    add(`<path d="M${x0},${wY - 1} C${x0 + 3},${wY - 4} ${x0 + 9},${wY - 3 - k} ${tubeX - 1},${cTop + 2.4}" fill="none" stroke="${C.steamS}" stroke-width=".35" stroke-dasharray="1.2 .8" marker-end="url(#${P}-as)" opacity=".9"/>`);
  add(`</g>`);
  // section of the bowl wall
  const outer = bowl(cx0, cx1, cTop, cBot, 0);
  add(`<path d="${outer}" fill="none" stroke="${C.bronzeD}" stroke-width="1.1"/>`);
  add(`<path d="${outer}" fill="none" stroke="${C.ink}" stroke-width=".22"/>`);
  // rim lips
  add(`<rect x="${cx0 - 1.6}" y="${cTop - .8}" width="3.2" height="1.6" rx=".5" fill="${C.bronze}" stroke="${C.ink}" stroke-width=".2"/>`);
  add(`<rect x="${cx1 - 1.6}" y="${cTop - .8}" width="3.2" height="1.6" rx=".5" fill="${C.bronze}" stroke="${C.ink}" stroke-width=".2"/>`);
  // lid C D (section)
  add(`<rect x="${lidX0}" y="${lidY}" width="${lidX1 - lidX0}" height="2.2" rx=".6" fill="${C.bronze}" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<line x1="${lidX0 + .8}" y1="${lidY + .6}" x2="${lidX1 - .8}" y2="${lidY + .6}" stroke="${C.bronzeL}" stroke-width=".35"/>`);
  // tube E F G: from inside cauldron (E, just below lid) up to F, then left to G in ball
  const gx = bx + br - .6;
  add(`<path d="M${tubeX},${cTop + 3} L${tubeX},${by + 3} Q${tubeX},${by} ${tubeX - 3},${by} L${gx},${by}" fill="none" stroke="${C.ink}" stroke-width="${tw + .5}" stroke-linejoin="round"/>`);
  add(`<path d="M${tubeX},${cTop + 3} L${tubeX},${by + 3} Q${tubeX},${by} ${tubeX - 3},${by} L${gx},${by}" fill="none" stroke="${C.bronzeL}" stroke-width="${tw - .1}" stroke-linejoin="round"/>`);
  add(`<path d="M${tubeX - .55},${cTop + 3} L${tubeX - .55},${by + 3}" stroke="#E9C08A" stroke-width=".5" opacity=".8"/>`);
  // steam chevrons in tube
  for (let y = 88; y > by + 6; y -= 8) add(`<path d="M${tubeX - .75},${y + .6} L${tubeX},${y - .4} L${tubeX + .75},${y + .6}" fill="none" stroke="#fff" stroke-width=".4"/>`);
  add(`<path d="M${tubeX - 6},${by - .75} L${tubeX - 7},${by} L${tubeX - 6},${by + .75}" fill="none" stroke="#fff" stroke-width=".4"/>`);
  // collar where tube passes the lid
  add(`<rect x="${tubeX - 2.4}" y="${lidY - 1}" width="4.8" height="1.2" rx=".4" fill="${C.bronzeD}"/>`);
  // pivot L M: post from lid up, then right to the ball
  add(`<path d="M${pivX},${lidY} L${pivX},${by + 2.5} Q${pivX},${by} ${pivX + 2.5},${by} L${bx - br - 1.6},${by}" fill="none" stroke="${C.ink}" stroke-width="${tw + .5}" stroke-linejoin="round"/>`);
  add(`<path d="M${pivX},${lidY} L${pivX},${by + 2.5} Q${pivX},${by} ${pivX + 2.5},${by} L${bx - br - 1.6},${by}" fill="none" stroke="${C.bronze}" stroke-width="${tw - .1}" stroke-linejoin="round"/>`);
  add(`<path d="M${bx - br - 1.8},${by - 1.1} L${bx - br + .4},${by} L${bx - br - 1.8},${by + 1.1} Z" fill="${C.bronzeD}" stroke="${C.ink}" stroke-width=".2"/>`);
  add(`<rect x="${pivX - 2.4}" y="${lidY - 1}" width="4.8" height="1.2" rx=".4" fill="${C.bronzeD}"/>`);
  // ball H K
  add(`<circle cx="${bx}" cy="${by}" r="${br}" fill="url(#${P}-ball)" stroke="${C.ink}" stroke-width=".3"/>`);
  // equator band hint of axis (horizontal), light
  add(`<path d="M${bx - br},${by} A${br} ${br * .28} 0 0 0 ${bx + br},${by}" fill="none" stroke="${C.bronzeD}" stroke-width=".25" opacity=".6"/>`);
  // nozzles: top one bends toward the viewer (we see its open mouth), bottom one bends away
  // top
  add(`<rect x="${bx - 1.2}" y="${by - br - 4.2}" width="2.4" height="4.6" fill="url(#${P}-pipeV)" stroke="${C.ink}" stroke-width=".22"/>`);
  add(`<ellipse cx="${bx}" cy="${by - br - 4.6}" rx="2.1" ry="2.1" fill="${C.bronze}" stroke="${C.ink}" stroke-width=".22"/>`);
  add(`<ellipse cx="${bx}" cy="${by - br - 4.6}" rx="1.25" ry="1.25" fill="${C.cut}"/>`);
  // steam from top mouth, coming toward the viewer: a burst
  add(`<g opacity=".95">${[[0, 0, 2.2], [-2.4, -1.8, 1.8], [2.3, -2, 1.9], [-.3, -3.6, 2], [2.8, .6, 1.4], [-2.8, .5, 1.3]].map(([dx, dy, r]) => `<circle cx="${f(bx + dx)}" cy="${f(by - br - 7 + dy)}" r="${r}" fill="#fff" stroke="${C.steamS}" stroke-width=".22"/>`).join('')}</g>`);
  // bottom: stub down then elbow going away (drawn as a short cap seen from behind)
  add(`<rect x="${bx - 1.2}" y="${by + br - .4}" width="2.4" height="4.4" fill="url(#${P}-pipeV)" stroke="${C.ink}" stroke-width=".22"/>`);
  add(`<ellipse cx="${bx}" cy="${by + br + 4.2}" rx="2.1" ry="2.1" fill="${C.bronzeD}" stroke="${C.ink}" stroke-width=".22"/>`);
  add(`<path d="M${bx - 1.4},${by + br + 3.6} A1.6 1.6 0 0 1 ${bx + 1.4},${by + br + 3.6}" fill="none" stroke="${C.bronzeL}" stroke-width=".35"/>`);
  // faint steam escaping behind
  add(`<g opacity=".55">${[[3.2, 5.6, 1.3], [5, 6.8, 1.1], [-3, 6.4, 1]].map(([dx, dy, r]) => `<circle cx="${f(bx + dx)}" cy="${f(by + br + dy)}" r="${r}" fill="#fff" stroke="${C.steamS}" stroke-width=".2"/>`).join('')}</g>`);
  // highlight
  add(`<ellipse cx="${bx - 4}" cy="${by - 4.5}" rx="3" ry="2" fill="#fff" opacity=".28"/>`);
  // turning arrow around the axis (seen from the front: an ellipse arc around the ball)
  // the axis is level (G to L), so the ball turns in an upright plane: its front face moves up (see end view)
  add(`<path d="M${bx + 5.2},${by + 11.6} A2.6 12.2 0 0 0 ${bx + 5.2},${by - 11.2}" fill="none" stroke="#fff" stroke-width="1.1" opacity=".55"/>`);
  add(`<path d="M${bx + 5.2},${by + 11.6} A2.6 12.2 0 0 0 ${bx + 5.2},${by - 11.2}" fill="none" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)"/>`);
  add(`<path d="M${bx - br - 2},${by + 3.2} L${bx + br + 2},${by + 3.2}" stroke="none"/>`);

  // --- labels (letters bold, then words)
  const lab = (x, y, letters, words, anchor = 'start') => {
    const lt = letters ? `<tspan class="${P}-lt">${letters}</tspan> ` : '';
    return T(x, y, lt + words[0], 'l', anchor) + words.slice(1).map((w, i) => T(x, y + 3.1 * (i + 1), w, 'l', anchor)).join('');
  };
  // H K ball (left, above pivot)
  add(lab(0, 33.5, 'H K', ['Hollow ball,', 'free to turn']));
  add(leader([[17.5, 36.4], [23, 36.4], [bx - 8.5, by - 7.4]]));
  // L M pivot
  add(lab(0, 66, 'L M', ['Pivot, standing', 'on the lid']));
  add(leader([[19.5, 68.9], [pivX - 1.6, 72]]));
  // bent pipes (top right)
  add(lab(W, 33.5, '', ['Two bent pipes,', 'bent opposite ways', '(see the end view)'], 'end'));
  add(leader([[W - 22.5, 39.5], [bx + 6.5, 39.5], [bx + 1.6, by - br - 3.2]]));
  add(leader([[W - 22.5, 39.5], [W - 22.5, 39.5]], false));
  // E F G tube
  add(lab(W, 66, 'E F G', ['Bent tube:', 'steam rises', 'into the ball'], 'end'));
  add(leader([[W - 15.5, 71.5], [tubeX + 1.6, 74]]));
  add(T(tubeX + 2.2, cTop + 4.8, 'E', 'lt'));
  add(T(tubeX + 2, by - 1.6, 'F', 'lt'));
  add(T(gx + .8, by - 1.8, 'G', 'lt'));
  // C D lid
  add(T(lidX0 - 1, lidY + 2, 'C', 'lt', 'end'));
  add(T(lidX1 + 1, lidY + 2, 'D', 'lt'));
  add(lab(W, 89.5, '', ['Lid'], 'end'));
  add(leader([[W - 5.5, 88.6], [lidX1 - 3.5, lidY + .4]]));
  // A B cauldron
  add(T(cx0 - 2.4, cTop + 3.4, 'A', 'lt', 'end'));
  add(T(cx1 + 2.4, cTop + 3.4, 'B', 'lt'));
  add(lab(0, 106, '', ['Cauldron', 'of water,', 'cut away']));
  add(leader([[12.5, 112.5], [16, 112.5], [cx0 + 6, 114.5]]));
  // steam label
  add(lab(W, 104, '', ['Steam'], 'end'));
  add(leader([[W - 9, 103.1], [70, 102.6]]));
  // fire
  add(lab(W, 131, '', ['Fire'], 'end'));
  add(leader([[W - 6, 130.1], [62, 132]]));

  add(`</g><g transform="translate(0 6)">`);
  // --- end view inset
  const ex = 19, ey = 164, er = 7.5;
  add(`<rect x="0" y="144" width="40" height="40" fill="${C.deep}" rx="1"/>`);
  add(T(2, 148.2, 'End view, along the pivot', 'sm'));
  // jets
  add(puff(ex + 6.6, ey - er - 3.6, .62, 1));
  add(puff(ex - 6.6, ey + er + 3.6, .62, -1));
  // ball
  add(`<circle cx="${ex}" cy="${ey}" r="${er}" fill="url(#${P}-ball)" stroke="${C.ink}" stroke-width=".3"/>`);
  add(`<circle cx="${ex}" cy="${ey}" r=".9" fill="${C.bronzeD}" stroke="${C.ink}" stroke-width=".2"/>`);
  // nozzles: top bends right, bottom bends left
  add(`<path d="M${ex},${ey - er + .3} L${ex},${ey - er - 3} L${ex + 3.6},${ey - er - 3}" fill="none" stroke="${C.ink}" stroke-width="2.1" stroke-linejoin="round"/>`);
  add(`<path d="M${ex},${ey - er + .3} L${ex},${ey - er - 3} L${ex + 3.6},${ey - er - 3}" fill="none" stroke="${C.bronzeL}" stroke-width="1.5" stroke-linejoin="round"/>`);
  add(`<path d="M${ex},${ey + er - .3} L${ex},${ey + er + 3} L${ex - 3.6},${ey + er + 3}" fill="none" stroke="${C.ink}" stroke-width="2.1" stroke-linejoin="round"/>`);
  add(`<path d="M${ex},${ey + er - .3} L${ex},${ey + er + 3} L${ex - 3.6},${ey + er + 3}" fill="none" stroke="${C.bronzeL}" stroke-width="1.5" stroke-linejoin="round"/>`);
  // push arrows (reaction) and turning arrow
  add(`<path d="M${ex - 1.8},${ey - er - 3} L${ex - 7.6},${ey - er - 3}" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)"/>`);
  add(`<path d="M${ex + 1.8},${ey + er + 3} L${ex + 7.6},${ey + er + 3}" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)"/>`);
  add(`<path d="M${ex - er - 2.6},${ey + 3.4} A${er + 2.8} ${er + 2.8} 0 0 0 ${ex - er - 2.2},${ey - 4.4}" transform="rotate(0)" fill="none" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)" opacity="0"/>`);
  add(`<path d="M${ex + er + 2.2},${ey - 4.6} A${er + 2.8} ${er + 2.8} 0 0 0 ${ex + er + 2.4},${ey + 4.2}" fill="none" stroke="${C.acc}" stroke-width=".6" opacity="0"/>`);
  // CCW arrow on the right side: from bottom-right up to top-right
  add(`<path d="M${f(ex + (er + 2.6) * Math.cos(0.75))},${f(ey + (er + 2.6) * Math.sin(0.75))} A${er + 2.6} ${er + 2.6} 0 0 0 ${f(ex + (er + 2.6) * Math.cos(-0.75))},${f(ey + (er + 2.6) * Math.sin(-0.75))}" fill="none" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)"/>`);
  add(`<path d="M${f(ex - (er + 2.6) * Math.cos(0.75))},${f(ey - (er + 2.6) * Math.sin(0.75))} A${er + 2.6} ${er + 2.6} 0 0 0 ${f(ex - (er + 2.6) * Math.cos(-0.75))},${f(ey - (er + 2.6) * Math.sin(-0.75))}" fill="none" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)"/>`);
  add(T(2, 181.6, 'Jets one way, push the other', 'sm'));

  // --- steps
  const sx = 45;
  const steps = [
    ['Heat.', ['The fire boils the water. The lid', 'traps the steam, so its only way', 'out is up the bent tube E F G.']],
    ['Fill.', ['Steam flows into the hollow ball', 'H K, which turns on the end of', 'the tube (G) and the pivot L M.']],
    ['Spin.', ['Steam rushes out of the two pipes.', 'Each jet pushes its pipe backward,', 'and the pushes turn the ball. It', 'does no other work.']],
  ];
  let y = 149.4;
  steps.forEach(([h, lines], i) => {
    add(num(sx + 2.3, y - .9, i + 1, 2.1));
    add(T(sx + 6, y, `<tspan class="${P}-sb">${h}</tspan> ${lines[0]}`, 'st'));
    lines.slice(1).forEach((l, j) => add(T(sx + 6, y + 3.2 * (j + 1), l, 'st')));
    y += 3.2 * lines.length + 2.4;
  });
  add(`</g></svg>`);
  return o.join('\n');
}

// =====================================================================
// (b) TEMPLE DOORS, 190 x 143 mm
// =====================================================================
function doors() {
  const W = 190, H = 143;
  const o = []; const add = s => o.push(s);
  add(`<svg class="${P}-dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" role="img" aria-labelledby="${P}-dt ${P}-dd">`);
  add(`<title id="${P}-dt">Heron's temple doors that open by fire: a reconstruction drawn from his text</title>`);
  add(`<desc id="${P}-dd">A model temple stands on a hollow pedestal, shown cut open. In front of it is a small hollow altar with a fire. A tube runs down from inside the altar into a closed globe half full of water. A bent siphon leads from the bottom of the globe up and over into a bucket hanging from a chain. The chain runs over a pulley to the two door posts, which reach down into the pedestal and turn on pivots. Other chains, wound the opposite way round the posts, run over a second pulley to a lead weight. Numbered steps: the fire heats the air in the altar; the air pushes water from the globe through the siphon into the bucket; the bucket sinks and pulls the chains, which turn the posts and open the doors; when the fire dies the water siphons back and the weight shuts the doors.</desc>`);
  add(`<defs>${arrowDefs}
<linearGradient id="${P}-glb" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#D8B07A"/><stop offset="1" stop-color="${C.bronzeD}"/></linearGradient>
<linearGradient id="${P}-wat2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.water}"/><stop offset="1" stop-color="${C.waterD}"/></linearGradient>
<linearGradient id="${P}-post" x1="0" x2="1"><stop offset="0" stop-color="${C.woodD}"/><stop offset=".45" stop-color="#B07A4A"/><stop offset="1" stop-color="${C.woodD}"/></linearGradient>
<linearGradient id="${P}-hot" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F6C9A4"/><stop offset="1" stop-color="#F2DCC4"/></linearGradient>
</defs>`);
  // title
  add(T(0, 6, 'Doors that open by fire', 'h'));
  add(T(0, 11.2, 'Heron, <tspan font-style="italic">Pneumatics</tspan> §37 · “a small temple” on a pedestal, so a model · reconstruction drawn from his text', 'sub'));

  // geometry
  const pX0 = 3, pX1 = 121, slabY = 76, slabH = 4, floorY = 137;
  const postA = 81, postB = 101;            // door posts (hinges extended downward)
  const gX = 28, gY = 110, gR = 14.5;       // globe H
  const altX0 = 13, altX1 = 35, altTop = 56; // altar E D (hollow)
  const vX0 = 46, vX1 = 62, vTop = 104, vBot = 124; // hanging vessel N X
  const pul1 = [56.5, 85.5], pr = 2.4;      // pulley for the vessel chain
  const pul2 = [113.5, 113], wY = 128;      // pulley + lead weight

  // pedestal interior (cut open)
  add(`<rect x="${pX0}" y="${slabY + slabH}" width="${pX1 - pX0}" height="${floorY - slabY - slabH}" fill="${C.inside}"/>`);
  // pedestal walls (section)
  add(`<rect x="${pX0}" y="${slabY}" width="${pX1 - pX0}" height="${slabH}" fill="${C.stone}" stroke="${C.ink}" stroke-width=".3"/>`);
  add(`<rect x="${pX0}" y="${floorY}" width="${pX1 - pX0}" height="3.4" fill="${C.stone}" stroke="${C.ink}" stroke-width=".3"/>`);
  add(`<rect x="${pX0}" y="${slabY}" width="2.4" height="${floorY - slabY + 3.4}" fill="${C.stone}" stroke="${C.ink}" stroke-width=".3"/>`);
  add(`<rect x="${pX1 - 2.4}" y="${slabY}" width="2.4" height="${floorY - slabY + 3.4}" fill="${C.stone}" stroke="${C.ink}" stroke-width=".3"/>`);
  // pedestal letters A B C D (as in Heron)
  add(T(pX0 - .2, slabY - 1.2, 'A', 'lt'));
  add(T(pX1 + .2, slabY - 1.2, 'C', 'lt', 'end'));
  add(T(pX0 + 3.6, floorY - 1.4, 'B', 'lt'));
  add(T(pX1 - 3.6, floorY - 1.4, 'D', 'lt', 'end'));

  // --- temple (model) on the slab: our reconstruction of its look
  const tX0 = 66, tX1 = 116, tBase = slabY;
  add(`<rect x="${tX0 - 2}" y="${tBase - 3}" width="${tX1 - tX0 + 4}" height="3" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<rect x="${tX0 - 1}" y="${tBase - 5.6}" width="${tX1 - tX0 + 2}" height="2.6" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
  const colTop = 41, colBot = tBase - 5.6;
  for (const x of [tX0 + 2.5, tX0 + 10, tX1 - 10, tX1 - 2.5]) {
    add(`<rect x="${x - 1.8}" y="${colTop}" width="3.6" height="${colBot - colTop}" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
    add(`<line x1="${x - .6}" y1="${colTop + 1}" x2="${x - .6}" y2="${colBot - 1}" stroke="${C.stoneS}" stroke-width=".3"/>`);
    add(`<line x1="${x + .6}" y1="${colTop + 1}" x2="${x + .6}" y2="${colBot - 1}" stroke="${C.stoneS}" stroke-width=".3"/>`);
    add(`<rect x="${x - 2.6}" y="${colTop - 1.4}" width="5.2" height="1.4" fill="${C.stone}" stroke="${C.ink}" stroke-width=".22"/>`);
  }
  // back wall and doorway
  add(`<rect x="${tX0 + 12}" y="${colTop}" width="${tX1 - tX0 - 24}" height="${colBot - colTop}" fill="${C.stoneS}" stroke="${C.ink}" stroke-width=".22"/>`);
  // door leaves (closed), hung on the posts at postA and postB
  add(`<rect x="${postA}" y="47" width="${(postB - postA) / 2}" height="${colBot - 47}" fill="#9C6A3E" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<rect x="${(postA + postB) / 2}" y="47" width="${(postB - postA) / 2}" height="${colBot - 47}" fill="#9C6A3E" stroke="${C.ink}" stroke-width=".25"/>`);
  for (const x0 of [postA, (postA + postB) / 2]) {
    add(`<rect x="${x0 + 1.6}" y="49.5" width="${(postB - postA) / 2 - 3.2}" height="9" fill="none" stroke="${C.woodD}" stroke-width=".3"/>`);
    add(`<rect x="${x0 + 1.6}" y="60.5" width="${(postB - postA) / 2 - 3.2}" height="9" fill="none" stroke="${C.woodD}" stroke-width=".3"/>`);
  }
  // entablature + pediment
  add(`<rect x="${tX0 - 1.5}" y="${colTop - 5.4}" width="${tX1 - tX0 + 3}" height="4" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<path d="M${tX0 - 2.5},${colTop - 5.4} L${(tX0 + tX1) / 2},${colTop - 15} L${tX1 + 2.5},${colTop - 5.4} Z" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<path d="M${tX0 + 3},${colTop - 6.6} L${(tX0 + tX1) / 2},${colTop - 13.2} L${tX1 - 3},${colTop - 6.6} Z" fill="none" stroke="${C.stoneS}" stroke-width=".3"/>`);

  // door posts: from the door down through the slab (dashed inside slab) to pivots on the floor
  for (const x of [postA, postB]) {
    add(`<rect x="${x - 1.5}" y="${slabY + slabH}" width="3" height="${floorY - slabY - slabH - 2.6}" fill="url(#${P}-post)" stroke="${C.ink}" stroke-width=".25"/>`);
    add(`<line x1="${x}" y1="${tBase - 5.6}" x2="${x}" y2="${slabY + slabH}" stroke="${C.woodD}" stroke-width=".5" stroke-dasharray=".9 .6"/>`);
    // pivot cone on the floor
    add(`<path d="M${x - 1.5},${floorY - 2.6} L${x},${floorY - .2} L${x + 1.5},${floorY - 2.6} Z" fill="${C.lead}" stroke="${C.ink}" stroke-width=".2"/>`);
    add(`<rect x="${x - 2.2}" y="${floorY - .6}" width="4.4" height=".6" fill="${C.stoneD}"/>`);
  }
  // upper chain wraps (vessel chains) on posts, y 86..92 ; lower wraps (weight chains), y 110..116, wound the other way
  const wrap = (x, y0, y1, dir) => {
    let s = ''; const n = 4; const h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const ya = y0 + i * h;
      s += `<path d="M${f(x - 1.6)},${f(ya + (dir > 0 ? 0 : h))} L${f(x + 1.6)},${f(ya + (dir > 0 ? h : 0))}" stroke="${C.lead}" stroke-width=".6"/>`;
    }
    return s;
  };
  add(wrap(postA, 87, 93, 1)); add(wrap(postB, 87, 93, 1));
  add(wrap(postA, 109, 115, -1)); add(wrap(postB, 109, 115, -1));

  // --- vessel chain: vessel bail -> up to pulley 1 -> over -> right to posts, two chains running into one
  const cy1 = pul1[1] - pr;
  add(`<circle cx="${pul1[0]}" cy="${pul1[1]}" r="${pr}" fill="${C.lead}" stroke="${C.ink}" stroke-width=".25"/><circle cx="${pul1[0]}" cy="${pul1[1]}" r=".6" fill="${C.leadL}"/>`);
  add(`<line x1="${pul1[0]}" y1="${slabY + slabH}" x2="${pul1[0]}" y2="${pul1[1]}" stroke="${C.ink}" stroke-width=".5"/>`);
  add(chainP(pul1[0] - pr, pul1[1], pul1[0] - pr, vTop - 4.4));
  add(`<path d="M${pul1[0] - pr},${pul1[1]} A${pr} ${pr} 0 0 1 ${pul1[0]},${cy1}" fill="none" stroke="${C.lead}" stroke-width=".7"/>`);
  add(chainP(pul1[0], cy1, 70, cy1));
  add(chainP(70, cy1, postA - 1.6, 88.4));
  add(chainP(70, cy1, postB - 1.6, 90.6));
  // vessel N X with bail
  const vMid = (vX0 + vX1) / 2;
  add(`<path d="M${vX0 + .4},${vTop + 1} Q${vMid},${vTop - 9} ${vX1 - .4},${vTop + 1}" fill="none" stroke="${C.ink}" stroke-width=".45"/>`);
  add(`<line x1="${pul1[0] - pr}" y1="${vTop - 4.4}" x2="${vMid}" y2="${vTop - 3.8}" stroke="${C.lead}" stroke-width=".5"/>`);
  add(`<path d="M${vX0},${vTop} L${vX0 + 1.4},${vBot} Q${vMid},${vBot + 2.2} ${vX1 - 1.4},${vBot} L${vX1},${vTop} Z" fill="${C.bronze}" stroke="${C.ink}" stroke-width=".3"/>`);
  // water in vessel (it is filling)
  add(`<path d="M${vX0 + 1.2},${vBot - 7} L${vX0 + 1.5},${vBot - .3} Q${vMid},${vBot + 1.5} ${vX1 - 1.5},${vBot - .3} L${vX1 - 1.2},${vBot - 7} Z" fill="url(#${P}-wat2)" opacity=".95"/>`);
  add(`<ellipse cx="${vMid}" cy="${vTop}" rx="${(vX1 - vX0) / 2}" ry="1.2" fill="#8F5F2E" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<path d="M${vX0 + .6},${vTop + 3} L${vX0 + 1.6},${vBot - 1}" stroke="${C.bronzeL}" stroke-width=".5"/>`);
  // sinking arrow
  add(`<path d="M${vX1 + 2.8},${vTop + 4} L${vX1 + 2.8},${vBot - 1}" stroke="${C.acc}" stroke-width=".6" marker-end="url(#${P}-ak)"/>`);

  // --- weight chain: posts (lower wraps) -> right to pulley 2 -> down to lead weight
  add(chainP(postA + 1.6, 111.2, 108, pul2[1] - pr));
  add(chainP(postB + 1.6, 113.4, 108, pul2[1] - pr));
  add(chainP(108, pul2[1] - pr, pul2[0], pul2[1] - pr));
  add(`<path d="M${pul2[0]},${pul2[1] - pr} A${pr} ${pr} 0 0 1 ${pul2[0] + pr},${pul2[1]}" fill="none" stroke="${C.lead}" stroke-width=".7"/>`);
  add(`<circle cx="${pul2[0]}" cy="${pul2[1]}" r="${pr}" fill="${C.lead}" stroke="${C.ink}" stroke-width=".25"/><circle cx="${pul2[0]}" cy="${pul2[1]}" r=".6" fill="${C.leadL}"/>`);
  add(`<line x1="${pul2[0]}" y1="${pul2[1]}" x2="${pX1 - 2.4}" y2="${pul2[1]}" stroke="${C.ink}" stroke-width=".5"/>`);
  add(chainP(pul2[0] + pr, pul2[1], pul2[0] + pr, wY - 3.2));
  add(`<circle cx="${pul2[0] + pr}" cy="${wY}" r="3.3" fill="${C.lead}" stroke="${C.ink}" stroke-width=".3"/><circle cx="${pul2[0] + pr - 1}" cy="${wY - 1}" r="1" fill="${C.leadL}" opacity=".7"/>`);

  // --- altar E D (hollow, cut open) with fire
  add(`<rect x="${altX0 - 1}" y="${altTop - 2}" width="${altX1 - altX0 + 2}" height="2.2" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<rect x="${altX0}" y="${altTop}" width="${altX1 - altX0}" height="${slabY - altTop}" fill="${C.stone}" stroke="${C.ink}" stroke-width=".25"/>`);
  add(`<rect x="${altX0 + 1.4}" y="${altTop + 1.2}" width="${altX1 - altX0 - 2.8}" height="${slabY - altTop - 1.2}" fill="url(#${P}-hot)" stroke="${C.ink}" stroke-width=".2"/>`);
  // air expanding arrows in altar
  for (const [x, y] of [[18, 66], [25, 62], [31, 67]])
    add(`<path d="M${x},${y} q1.5,-1.5 0,-3 q-1.5,-1.5 0,-3" fill="none" stroke="${C.air}" stroke-width=".45"/>`);
  add(flame((altX0 + altX1) / 2, altTop - 2, 17, 13));
  add(T(altX0 - 1.4, altTop + 1.4, 'E', 'lt', 'end'));
  add(T(altX1 + 1.2, slabY - 1, 'D', 'lt'));

  // --- tube F G: from inside altar (F) down through slab into globe to near its centre (G)
  const tbx = 24.5;
  const tubeFG = `<line x1="${tbx}" y1="${slabY - 6}" x2="${tbx}" y2="${gY - 2.4}" stroke="${C.ink}" stroke-width="2.2"/><line x1="${tbx}" y1="${slabY - 6}" x2="${tbx}" y2="${gY - 2.5}" stroke="${C.bronzeL}" stroke-width="1.4"/>`;
  add(T(tbx - 2, slabY - 6.6, 'F', 'lt', 'end'));
  // air arrows down the tube
  add(`<path d="M${tbx},${slabY + 6} L${tbx},${slabY + 11}" stroke="${C.air}" stroke-width=".55" marker-end="url(#${P}-aa)"/>`);

  // --- globe H, half full of water, on legs
  add(`<path d="M${gX - 9},${gY + gR - 2.4} L${gX - 12},${floorY} M${gX + 9},${gY + gR - 2.4} L${gX + 12},${floorY}" stroke="${C.ink}" stroke-width="1"/>`);
  add(`<clipPath id="${P}-gclip"><circle cx="${gX}" cy="${gY}" r="${gR - .7}"/></clipPath>`);
  add(`<circle cx="${gX}" cy="${gY}" r="${gR}" fill="${C.bronzeD}" stroke="${C.ink}" stroke-width=".3"/>`);
  add(`<circle cx="${gX}" cy="${gY}" r="${gR - .7}" fill="#F3DCC3"/>`);
  add(`<g clip-path="url(#${P}-gclip)"><rect x="${gX - gR}" y="${gY + 1.5}" width="${2 * gR}" height="${gR}" fill="url(#${P}-wat2)"/></g>`);
  add(`<line x1="${gX - gR + 1}" y1="${gY + 1.5}" x2="${gX + gR - 1}" y2="${gY + 1.5}" stroke="#fff" stroke-width=".3"/>`);
  // air pressing on the water
  add(tubeFG);
  add(`<path d="M${tbx},${slabY + 7} L${tbx},${slabY + 13}" stroke="${C.air}" stroke-width=".55" marker-end="url(#${P}-aa)"/>`);
  for (const x of [18.5, 38.2]) add(`<path d="M${x},${gY - 4.5} L${x},${gY + .6}" stroke="${C.air}" stroke-width=".5" marker-end="url(#${P}-aa)"/>`);
  add(T(tbx - 1.6, gY - 1.6, 'G', 'lt', 'end'));
  // filling hole P
  add(`<circle cx="${gX + 9.3}" cy="${gY - 10.7}" r=".9" fill="${C.ink}"/>`);
  add(T(gX + 10.8, gY - 11.6, 'P', 'lt'));

  // --- siphon K L M: inner leg from near the bottom of the globe, up out of the top, over, down into the vessel
  const sK = gX + 3.5, sTopY = 86.5, sM = vMid - 2;
  const siph = `M${sK},${gY + 10.5} L${sK},${sTopY + 4} Q${sK},${sTopY} ${sK + 4},${sTopY} L${sM - 4},${sTopY} Q${sM},${sTopY} ${sM},${sTopY + 4} L${sM},${vBot - 3}`;
  add(`<path d="${siph}" fill="none" stroke="${C.ink}" stroke-width="2"/>`);
  add(`<path d="${siph}" fill="none" stroke="${C.bronzeL}" stroke-width="1.3"/>`);
  add(`<path d="${siph}" fill="none" stroke="${C.waterD}" stroke-width=".55" stroke-dasharray="1.2 1"/>`);
  add(T(sK + 1.6, gY + 10.4, 'K', 'lt'));
  add(T(sM - 3.2, sTopY - 1.3, 'L', 'lt', 'middle'));
  add(T(sM + 1.5, vBot - 3.4, 'M', 'lt'));
  add(T(vX0 - 1.4, vTop + 1.2, 'N', 'lt', 'end'));
  add(T(vX1 - .8, vBot + 3.6, 'X', 'lt'));
  // water flow arrow along siphon
  add(`<path d="M${(sK + sM) / 2 - 4},${sTopY - 3.6} L${(sK + sM) / 2 + 4},${sTopY - 3.6}" stroke="${C.waterD}" stroke-width=".6" marker-end="url(#${P}-aw)" opacity="0"/>`);

  // --- labels (inside drawing)
  add(TB(37.5, 52, ['Hollow altar:', 'the fire heats', 'the air inside'], 'l', 3.1));
  add(leader([[37, 59.5], [33, 63]]));
  add(TB(6.6, 89.4, ['Globe H,', 'half full', 'of water'], 'l', 3.1));
  add(leader([[12.5, 96.6], [16.8, 101.6]]));
  add(TB(32, 84.6, ['Siphon'], 'l', 3.1));
  add(TB(67.4, 108.6, ['Hanging', 'vessel', 'on chains'], 'l', 3.1));
  add(TB(105, 97.4, ['Door posts', 'turn on', 'pivots'], 'l', 3.1));
  add(leader([[104.6, 99.6], [postB + 1.6, 100.6]]));
  add(TB(111.6, 120.2, ['Lead', 'weight'], 'l', 3.1, 'end'));
  add(leader([[111.9, 122.4], [pul2[0] + pr - 2.4, wY - 1.8]]));
  add(TB(84.6, 99.4, ['Chains'], 'l', 3.1));
  add(leader([[88.4, 96.9], [88.4, 88.9]]));

  // --- numbered markers on the drawing
  add(num(7.6, 50, 1));
  add(num(19.4, 85.2, 2));
  add(num(68.2, 98.5, 3));
  add(num(91.5, 84.3, 4));
  add(num(107.3, 131.4, 5));
  // little "open" hint on doors
  add(`<path d="M${postA + 3},45 Q${(postA + postB) / 2},42.4 ${postB - 3},45" fill="none" stroke="${C.acc}" stroke-width=".5" opacity="0"/>`);

  // --- steps column
  const sx = 128;
  add(`<line x1="${sx - 2.5}" y1="16" x2="${sx - 2.5}" y2="${H - 1}" stroke="${C.soft}" stroke-width=".2"/>`);
  add(T(sx, 19.6, 'How it works', 'k'));
  const steps = [
    ['Fire.', ['A fire is lit on the hollow altar.', 'It heats the air inside, which', 'expands.']],
    ['Air.', ['The hot air flows down tube F G', 'into globe H and pushes on the', 'water, driving it out through the', 'siphon K L M.']],
    ['Water.', ['The water runs into the hanging', 'vessel N X, which gets heavy', 'and sinks.']],
    ['Doors.', ['The vessel pulls the chains wound', 'round the door posts. The posts', 'turn, and the doors swing open.']],
    ['Fire out.', ['The air cools, the water siphons', 'back into the globe and the vessel', 'grows light. A lead weight, on', 'chains wound the other way, pulls', 'the doors shut.']],
  ];
  let y = 26.6;
  steps.forEach(([h, lines], i) => {
    add(num(sx + 2.3, y - .9, i + 1, 2.1));
    add(T(sx + 6, y, `<tspan class="${P}-sb">${h}</tspan> ${lines[0]}`, 'st'));
    lines.slice(1).forEach((l, j) => add(T(sx + 6, y + 3.35 * (j + 1), l, 'st')));
    y += 3.35 * lines.length + 3.1;
  });
  // quicksilver note
  y += .6;
  add(TB(sx, y, ['Heron adds: “Some in place of water use', 'quicksilver” (tr. Greenwood, 1851).'], 'nt', 3.15));
  y += 8.4;
  add(TB(sx, y, ['Letters and parts follow Heron’s text. The temple’s', 'look, sizes and colors are our reconstruction.'], 'tag', 3.05));
  // plan inset: doors from above, pinned to the foot
  const iy = H - 23;
  add(`<rect x="${sx}" y="${iy}" width="${W - sx}" height="${H - iy - 1}" rx="1" fill="${C.deep}"/>`);
  add(TB(sx + 2.4, iy + 5, ['Seen from above:', 'each door turns', 'with its post'], 'sm', 3.1));
  const px = sx + 43, py = iy + 15.6, half = 9;
  // walls
  add(`<rect x="${px - half - 9}" y="${py - .8}" width="9" height="1.6" fill="${C.stoneD}"/><rect x="${px + half}" y="${py - .8}" width="9" height="1.6" fill="${C.stoneD}"/>`);
  // closed leaves (solid)
  add(`<rect x="${px - half}" y="${py - .55}" width="${half}" height="1.1" fill="#9C6A3E" stroke="${C.ink}" stroke-width=".15" opacity=".45"/>`);
  add(`<rect x="${px}" y="${py - .55}" width="${half}" height="1.1" fill="#9C6A3E" stroke="${C.ink}" stroke-width=".15" opacity=".45"/>`);
  // open leaves (swung inward, up the page)
  const ang = 70 * Math.PI / 180;
  add(`<line x1="${px - half}" y1="${py}" x2="${f(px - half + half * Math.cos(ang))}" y2="${f(py - half * Math.sin(ang))}" stroke="#9C6A3E" stroke-width="1.1" stroke-linecap="round"/>`);
  add(`<line x1="${px + half}" y1="${py}" x2="${f(px + half - half * Math.cos(ang))}" y2="${f(py - half * Math.sin(ang))}" stroke="#9C6A3E" stroke-width="1.1" stroke-linecap="round"/>`);
  add(`<path d="M${px - .6},${py - 1.3} A${half - .6} ${half - .6} 0 0 0 ${f(px - half + (half - .6) * Math.cos(ang) + .3)},${f(py - (half - .6) * Math.sin(ang) + .1)}" fill="none" stroke="${C.acc}" stroke-width=".4" stroke-dasharray=".8 .5" marker-end="url(#${P}-ak)"/>`);
  add(`<path d="M${px + .6},${py - 1.3} A${half - .6} ${half - .6} 0 0 1 ${f(px + half - (half - .6) * Math.cos(ang) - .3)},${f(py - (half - .6) * Math.sin(ang) + .1)}" fill="none" stroke="${C.acc}" stroke-width=".4" stroke-dasharray=".8 .5" marker-end="url(#${P}-ak)"/>`);
  for (const x of [px - half, px + half]) add(`<circle cx="${x}" cy="${py}" r="1.3" fill="url(#${P}-post)" stroke="${C.ink}" stroke-width=".2"/>`);
  add(T(px - half - 1.4, py + 4.6, 'post', 'sm', 'middle'));
  add(T(px + half + 1.4, py + 4.6, 'post', 'sm', 'middle'));
  // tag key at foot of drawing
  add(`</svg>`);
  return o.join('\n');
}

const D = '/tmp/claude-0/s/569447175945/scratchpad/w40s3';
writeFileSync(`${D}/aeo.svg`, aeolipile());
writeFileSync(`${D}/doors.svg`, doors());
console.log('ok');

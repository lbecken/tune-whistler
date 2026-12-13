// Hand-finishing for the Chapter 25 spread 1 map: colours the city dots by side and
// replaces placeholder markers with a broken-chain (revolt) and a house (settlement) glyph.
// in: assets/maps/athenian-empire.svg  out: assets/maps/p5-c25-s1-athenian-empire.svg
import fs from 'node:fs';
const [inp, rolesFile, out] = process.argv.slice(2);
let svg = fs.readFileSync(inp, 'utf8');
const roles = JSON.parse(fs.readFileSync(rolesFile, 'utf8')).dots;
const B = '#1D5C85', R = '#A3232E', G = '#7D746B', P = '#7A5A70', PAPER = '#F7F2E5', INK = '#2E2620';
let i = 0;
svg = svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="1.75" fill="#2E2620" stroke="#F7F2E5" stroke-width=".7"\/>/g, (m, x, y) => {
  const role = roles[i++];
  if (role === 'ally') return `<circle cx="${x}" cy="${y}" r="1.85" fill="${PAPER}" stroke="${B}" stroke-width="1"/>`;
  const c = { member: B, red: R, grey: G, persia: P }[role] || INK;
  return `<circle cx="${x}" cy="${y}" r="1.9" fill="${c}" stroke="${PAPER}" stroke-width=".7"/>`;
});
if (i !== roles.length) throw new Error(`dots: found ${i}, expected ${roles.length}`);
// broken chain: two links with a gap, drawn at the placeholder's centre
const chain = (x, y) => `<g transform="translate(${x} ${y}) rotate(-35)"><g fill="none" stroke="${PAPER}" stroke-width="2.4"><rect x="-4.6" y="-1.35" width="3.9" height="2.7" rx="1.35"/><rect x=".7" y="-1.35" width="3.9" height="2.7" rx="1.35"/></g><g fill="none" stroke="${INK}" stroke-width=".85"><rect x="-4.6" y="-1.35" width="3.9" height="2.7" rx="1.35"/><rect x=".7" y="-1.35" width="3.9" height="2.7" rx="1.35"/></g><path d="M-.5 -2.4l1 -.9M-.5 2.4l1 .9" stroke="${INK}" stroke-width=".55"/></g>`;
let nc = 0;
svg = svg.replace(/<path transform="translate\(([\d.-]+) ([\d.-]+)\)" d="M0-2.7L2.9 2.1H-2.9Z"[^>]*\/>/g, (m, x, y) => { nc++; return chain(x, y); });
// house: square body and pitched roof
const house = (x, y) => `<path transform="translate(${x} ${y})" d="M-2.3 2.1V-.4L0-2.6 2.3-.4V2.1Z" fill="${B}" stroke="${PAPER}" stroke-width=".7" stroke-linejoin="round"/><rect x="${(+x - 0.55).toFixed(2)}" y="${(+y + 0.5).toFixed(2)}" width="1.1" height="1.6" fill="${PAPER}"/>`;
let nh = 0;
svg = svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="1.25" fill="#5A4A3C" stroke="#F7F2E5" stroke-width=".5"\/>/g, (m, x, y) => { nh++; return house(x, y); });
svg = svg.replace(/(<svg[^>]*\bid=")map-athenian-empire(")/, '$1map-athenian-empire$2');
fs.writeFileSync(out, svg);
console.log(`dots ${i}, chains ${nc}, houses ${nh} -> ${out}`);

// Hand-finishing for the Chapter 33 spread 1 map: colours the city dots by side (Thucydides 2.9).
// in: assets/maps/peloponnesian-war.svg  out: assets/maps/p6-c33-s1-peloponnesian-war.svg
import fs from 'node:fs';
const [inp, rolesFile, out] = process.argv.slice(2);
let svg = fs.readFileSync(inp, 'utf8');
const roles = JSON.parse(fs.readFileSync(rolesFile, 'utf8')).dots;
const PAPER = '#F7F2E5';
const C = { blue: '#1D5C85', red: '#A3232E', grey: '#7D746B', none: '#2E2620' };
let i = 0;
svg = svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="1.75" fill="#2E2620" stroke="#F7F2E5" stroke-width=".7"\/>/g, (m, x, y) => {
  const role = roles[i++];
  if (role === 'none') return `<circle cx="${x}" cy="${y}" r="1.5" fill="${PAPER}" stroke="#2E2620" stroke-width=".8"/>`;
  return `<circle cx="${x}" cy="${y}" r="2.1" fill="${C[role]}" stroke="${PAPER}" stroke-width=".7"/>`;
});
if (i !== roles.length) throw new Error(`dots: found ${i}, expected ${roles.length}`);
fs.writeFileSync(out, svg);
console.log(`dots ${i} -> ${out}`);

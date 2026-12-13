// Generates the inline-SVG map key for spreads/p6-c33-s1-war-and-plague.html and splices it in
// between <!-- KEY-START --> and <!-- KEY-END -->. Key wording: Chapter 33 Verification log §6, §8, §12.
import fs from 'node:fs';
const file = '/home/user/tune-whistler/greek-book/spreads/p6-c33-s1-war-and-plague.html';
const W = 150;                 // viewBox width; panel inner width ~54 mm -> 1 unit ~ 0.36 mm ~ 1.02 pt
const MM = W / 54;             // units per mm (approx; panel inner width measured in render)
const EV = [
  ['Plataea, 431', 'Theban night attack: war begins'],
  ['Potidaea, 432', 'The second open quarrel'],
  ['Corcyra, 435–433', 'The first open quarrel'],
  ['Megara, shortly before 431', 'Athenian decree shuts Megarians out'],
  ['Mytilene, 427', 'Death vote reversed next day'],
  ['Pylos and Sphacteria, 425', 'Spartans surrender on Sphacteria'],
  ['Amphipolis, 424 and 422', 'Brasidas takes it; he and Cleon die'],
  ['Melos, 416', 'Athens destroys neutral Melos'],
  ['Decelea, 413', 'Spartan fort in Attica, all year'],
  ['Cyzicus, 410', 'Athenian victory'],
  ['Notion, 406 (some say 407)', 'Athens loses 15 triremes'],
  ['Arginusae, 406', 'Victory; six generals executed after'],
  ['Aegospotami, 405', 'Only nine of 180 ships escape'],
  ['Phyle, 404/3', 'Thrasybulus seizes the fort'],
];
const star = (x, y, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.6 : 3.9; d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(2) + ' ' + (y + r * Math.sin(a)).toFixed(2); } return `<path d="${d}Z" fill="${c}"/>`; };
const badge = (x, y, n) => `<circle cx="${x}" cy="${y}" r="5" fill="#2E2620"/><text x="${x}" y="${y + 2.4}" text-anchor="middle" class="p6c33s1-n">${n}</text>`;
let s = '', y = 6;
const row = 11.5, c2 = 77;
// legend, two columns
s += star(4, y, '#1D5C85') + `<text x="12" y="${y + 2.6}">Athens</text>` + star(c2 + 4, y, '#A3232E') + `<text x="${c2 + 12}" y="${y + 2.6}">Sparta</text>`; y += row;
s += `<circle cx="4" cy="${y}" r="2.5" fill="#1D5C85"/><text x="12" y="${y + 2.6}">Athens’ side, 431</text><circle cx="${c2 + 4}" cy="${y}" r="2.5" fill="#A3232E"/><text x="${c2 + 12}" y="${y + 2.6}">Sparta’s side, 431</text>`; y += row;
s += `<circle cx="4" cy="${y}" r="2.5" fill="#7D746B"/><text x="12" y="${y + 2.6}">Neutral, 431</text><circle cx="${c2 + 4}" cy="${y}" r="1.9" fill="#F7F2E5" stroke="#2E2620" stroke-width=".8"/><text x="${c2 + 12}" y="${y + 2.6}">Not in his list</text>`; y += row;
s += badge(4, y, 1) + `<text x="12" y="${y + 2.6}">Event (list below)</text><path d="M${c2 + 4} ${y}H${c2 + 13}" stroke="#1D5C85" stroke-width="1.2" stroke-dasharray="2.6 1.6"/><path d="M${c2} ${y}l3.6-2.3v4.6z" fill="#1D5C85"/><text x="${c2 + 16}" y="${y + 2.6}">To Sicily</text>`; y += 8;
s += `<path d="M0 ${y}H${W}" stroke="#2E2620" stroke-opacity=".3" stroke-width=".4"/>`; y += 9.5;
for (let i = 0; i < EV.length; i++) {
  const [a, b] = EV[i];
  s += badge(5, y + 1.5, i + 1) + `<text x="14" y="${y + 0.2}" class="p6c33s1-b">${a}</text><text x="14" y="${y + 8.9}">${b}</text>`;
  y += 20.6;
}
y -= 6;
s += `<path d="M0 ${y}H${W}" stroke="#2E2620" stroke-opacity=".3" stroke-width=".4"/>`; y += 9;
s += `<text x="0" y="${y}" class="p6c33s1-it">Sides as Thucydides lists them (2.9).</text>`; y += 9;
s += `<text x="0" y="${y}" class="p6c33s1-it">No borders: alliances were networks of</text>`; y += 9;
s += `<text x="0" y="${y}" class="p6c33s1-it">cities. Modern coastline.</text>`; y += 8;
// scale bar: map drawn at 3.95 km per mm (map.mjs report, at the map's centre)
const km100 = (100 / 3.95) * MM, mi50 = (80.47 / 3.95) * MM;
const by = y + 9;
s += `<g>` + [0, 1, 2, 3].map((i) => `<rect x="${(km100 * i / 4).toFixed(2)}" y="${by}" width="${(km100 / 4).toFixed(2)}" height="2.6" fill="${i % 2 ? '#F7F2E5' : '#2E2620'}" stroke="#2E2620" stroke-width=".4"/>`).join('');
s += `<text x="0" y="${by - 2}" text-anchor="start">0</text><text x="${(km100 / 2).toFixed(1)}" y="${by - 2}" text-anchor="middle">50</text><text x="${km100.toFixed(1)}" y="${by - 2}" text-anchor="middle">100 km</text>`;
s += `<path d="M0 ${by + 8}H${mi50.toFixed(1)}M0 ${by + 6}V${by + 8}M${mi50.toFixed(1)} ${by + 6}V${by + 8}" stroke="#2E2620" stroke-width=".5" fill="none"/><text x="${(mi50 + 3).toFixed(1)}" y="${by + 10}">50 miles</text></g>`;
// north arrow
const nx = W - 10, ny = by + 2;
s += `<g transform="translate(${nx} ${ny})"><path d="M0 -9L4 5 0 2.4z" fill="#2E2620"/><path d="M0 -9L-4 5 0 2.4z" fill="#F7F2E5" stroke="#2E2620" stroke-width=".6" stroke-linejoin="round"/><text x="0" y="-11.5" text-anchor="middle" class="p6c33s1-b">N</text></g>`;
y = by + 14;
const H = Math.ceil(y);
const aria = 'Map key. Star: Athens, Sparta. Blue dot: Athens’ side in 431 BCE. Red dot: Sparta’s side. Grey dot: neutral. Open dot: a place not in Thucydides’ list. Dashed arrow: to Sicily. Numbered events: ' + EV.map(([a, b], i) => `${i + 1} ${a}: ${b}.`).join(' ') + ' Scale bar 100 kilometers, 50 miles; north arrow.';
const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">${s}</svg>`;
let html = fs.readFileSync(file, 'utf8');
html = html.replace(/<!-- KEY-START -->[\s\S]*<!-- KEY-END -->/, `<!-- KEY-START -->\n    ${svg}\n    <!-- KEY-END -->`);
fs.writeFileSync(file, html);
console.log('key svg', W, 'x', H);

// Generates maps/peloponnesian-war.json (Chapter 33 spread 1, war map).
// Coordinates: Chapter 33 dossier Map 1 table, verified against Pleiades in the Verification log §5.
// Sides: Thucydides 2.9 (log §6). Event markers 1–14: log §6 table.
import fs from 'node:fs';
const B = '#1D5C85', R = '#A3232E', G = '#7D746B', P = '#7A5A70', INK = '#2E2620', EV = '#2E2620';
const S = 7;
const L = [], DOT = [], M = [];
const lab = (o) => { L.push(o); return o; };
const dot = (o, role) => { lab({ kind: 'city', color: role === 'red' ? R : role === 'grey' ? G : role === 'none' ? INK : B, ...o }); DOT.push(role); };
// event badge on a place that has no side dot
const ev = (n, o) => lab({ kind: 'city', badge: String(n), badgeColor: EV, color: INK, weight: 600, ...o });
// event badge beside a side dot (dx, dy in mm)
const evm = (n, lon, lat, dx, dy) => M.push({ type: 'badge', n: String(n), lon, lat, dx, dy, color: EV });

// seas and regions
lab({ text: 'AEGEAN SEA', kind: 'sea', lon: 25.0, lat: 39.3 });
lab({ text: 'IONIAN SEA', kind: 'sea', lon: 19.55, lat: 38.35, rotate: -62 });
lab({ text: 'MEDITERRANEAN SEA', kind: 'sea', lon: 26.3, lat: 36.05 });
lab({ text: 'BLACK SEA', kind: 'sea', lon: 30.6, lat: 41.75 });
lab({ text: 'PERSIAN\nEMPIRE', kind: 'region', lon: 27.95, lat: 37.3, color: P, size: 8, spacing: 0.24 });
lab({ text: 'MACEDON', kind: 'region', lon: 22.1, lat: 40.75, size: 7.4 });
lab({ text: 'THESSALY', kind: 'region', lon: 22.15, lat: 39.5, size: 7.4 });
lab({ text: 'THRACE', kind: 'region', lon: 25.6, lat: 41.35, size: 7.4 });
lab({ text: 'IONIA', kind: 'region', lon: 27.75, lat: 38.45, color: B, size: 7.4, italic: true });
lab({ text: 'ACARNANIA', kind: 'region', lon: 21.25, lat: 38.78, color: B, size: 7, sub: 'mostly with Athens', subSize: S });
lab({ text: 'BOEOTIA', kind: 'region', lon: 23.05, lat: 38.48, color: R, size: 7 });
lab({ text: 'PHOCIS', kind: 'region', lon: 22.55, lat: 38.62, color: R, size: 7 });
lab({ text: 'LOCRIS', kind: 'region', lon: 22.95, lat: 38.78, color: R, size: 7 });
lab({ text: 'ACHAEA', kind: 'region', lon: 21.75, lat: 38.0, color: G, size: 7, sub: 'neutral', subSize: S });

// capitals
lab({ text: 'Athens', kind: 'capital', lon: 23.72, lat: 37.97, color: B, symbolColor: B, size: 9.5, pos: 'E' });
lab({ text: 'Sparta', kind: 'capital', lon: 22.42, lat: 37.08, color: R, symbolColor: R, size: 9.5 });

// Athens' side (2.9.4–5)
dot({ text: 'Piraeus', lon: 23.64, lat: 37.94, pos: 'SE', size: 7 }, 'blue');
dot({ text: 'Plataea', lon: 23.27, lat: 38.22, pos: 'S' }, 'blue');
dot({ text: 'Naupactus', lon: 21.83, lat: 38.40, sub: 'Messenians', subSize: S, pos: 'N' }, 'blue');
dot({ text: 'Corcyra', lon: 19.91, lat: 39.61, sub: 'sent ships', subSize: S, pos: 'W' }, 'blue');
dot({ text: 'Zacynthus', lon: 20.90, lat: 37.79, pos: 'W' }, 'blue');
dot({ text: 'Mytilene', lon: 26.55, lat: 39.11, sub: 'Lesbos sent ships', subSize: S, pos: 'NW' }, 'blue');
dot({ text: 'Chios', lon: 26.13, lat: 38.37, sub: 'sent ships', subSize: S, pos: 'W' }, 'blue');
dot({ text: 'Samos', lon: 26.94, lat: 37.69, pos: 'SW' }, 'blue');
dot({ text: 'Thasos', lon: 24.72, lat: 40.78, pos: 'S' }, 'blue');
dot({ text: 'Lampsacus', lon: 26.70, lat: 40.35, pos: 'E' }, 'blue');
// Sparta's side (2.9.2–3)
dot({ text: 'Corinth', lon: 22.88, lat: 37.91, pos: 'S' }, 'red');
dot({ text: 'Sicyon', lon: 22.71, lat: 37.98, pos: 'N' }, 'red');
dot({ text: 'Pellene', lon: 22.08, lat: 38.25, pos: 'N' }, 'red');
dot({ text: 'Elis', lon: 21.37, lat: 37.89, pos: 'S' }, 'red');
dot({ text: 'Megara', lon: 23.34, lat: 37.99, pos: 'S' }, 'red');
dot({ text: 'Thebes', lon: 23.32, lat: 38.32, pos: 'NE' }, 'red');
dot({ text: 'Ambracia', lon: 20.99, lat: 39.15, pos: 'E' }, 'red');
dot({ text: 'Anactorium', lon: 20.84, lat: 38.92, pos: 'E' }, 'red');
dot({ text: 'Leucas', lon: 20.65, lat: 38.70, pos: 'W' }, 'red');
// neutral
dot({ text: 'Argos', lon: 22.72, lat: 37.63, pos: 'E', sub: 'neutral', subSize: S }, 'grey');
dot({ text: 'Melos', lon: 24.49, lat: 36.73, pos: 'W', sub: 'neutral', subSize: S }, 'grey');
dot({ text: 'Thera', lon: 25.43, lat: 36.42, pos: 'E', sub: 'neutral', subSize: S }, 'grey');
// not in 2.9: plain ink
dot({ text: 'Epidamnus', lon: 19.45, lat: 41.32, pos: 'E' }, 'none');

// event markers on side dots
evm(1, 23.27, 38.22, -3.4, 0.4);   // Plataea
evm(3, 19.91, 39.61, 0, -3.6);      // Corcyra
evm(4, 23.34, 37.99, -3.4, 0);    // Megara
evm(5, 26.55, 39.11, 3.4, 0);       // Mytilene
evm(8, 24.49, 36.73, 0, -3.6);      // Melos
// events at places without a side dot
ev(2, { text: 'Potidaea', lon: 23.33, lat: 40.19, pos: 'W' });
ev(6, { text: 'Pylos', lon: 21.66, lat: 36.95, pos: 'W', sub: 'and Sphacteria', subSize: S });
ev(7, { text: 'Amphipolis', lon: 23.84, lat: 40.83, pos: 'N' });
ev(9, { text: 'Decelea', lon: 23.79, lat: 38.13, pos: 'E' });
ev(10, { text: 'Cyzicus', lon: 27.88, lat: 40.39, pos: 'N' });
ev(11, { text: 'Notion', lon: 27.20, lat: 38.00, pos: 'E' });
ev(12, { text: 'Arginusae', lon: 26.79, lat: 39.01, pos: 'E', sub: 'islands', subSize: S });
ev(13, { text: 'Aegospotami', lon: 26.60, lat: 40.33, pos: 'W' });
ev(14, { text: 'Phyle', lon: 23.64, lat: 38.14, pos: 'N' });

lab({ text: 'To Sicily: the expedition\nof 415–413 BCE', kind: 'note', size: 7, color: B, lon: 19.25, lat: 39.05, italic: true });

const spec = {
  title: 'Greece at war, 431–404 BCE',
  description: 'War map of the Peloponnesian War. City dots show the sides in 431 BCE as Thucydides lists them (2.9): Athens and its allies blue, Sparta and its allies red, neutrals grey. Numbered markers 1 to 14 show the main events of the war from 435 to 403 BCE. Modern coastline. Coordinates from Pleiades.',
  size: [306.9, 178.4],
  bbox: [18.9, 35.85, 32.5, 42.0],
  fit: 'cover',
  accent: '#6E3B3B',
  layers: { relief: true },
  gutter: { at: 216, width_mm: 24 },
  legend: false,
  scalebar: false,
  labels: L,
  markers: M,
  routes: [
    { points: [[19.75, 39.35], [18.95, 39.32]], color: B, width: 1.3, style: 'dashed', arrows: 'end', casing: false },
  ],
};
fs.writeFileSync(process.argv[2], JSON.stringify(spec, null, 1));
fs.writeFileSync(process.argv[3], JSON.stringify({ dots: DOT }, null, 1));
console.log('labels', L.length, 'dots', DOT.length, 'markers', M.length);

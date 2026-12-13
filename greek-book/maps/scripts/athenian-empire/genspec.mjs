// Generates maps/athenian-empire.json (Chapter 25 spread 1). Coordinates: dossier Verification log §4.
import fs from 'node:fs';
const B = '#1D5C85', B2 = '#4F86B0', R = '#A3232E', G = '#7D746B', P = '#7A5A70', INK = '#2E2620';
const S = 7; // minimum sub size
const L = [];
const lab = (o) => { L.push(o); return o; };
// seas
lab({ text: 'AEGEAN SEA', kind: 'sea', lon: 25.05, lat: 39.25 });
lab({ text: 'IONIAN SEA', kind: 'sea', lon: 19.75, lat: 37.9, rotate: -62 });
lab({ text: 'MEDITERRANEAN SEA', kind: 'sea', lon: 27.6, lat: 35.25 });
lab({ text: 'BLACK SEA', kind: 'sea', lon: 31.3, lat: 41.45 });
// tribute regions (soft labels)
const reg = { kind: 'region', color: B, size: 8.4, italic: true, spacing: 0.22 };
lab({ ...reg, text: 'THRACE', lon: 24.35, lat: 41.25 });
lab({ ...reg, text: 'HELLESPONT', lon: 27.0, lat: 41.3 });
lab({ ...reg, text: 'IONIA', lon: 27.75, lat: 38.05 });
lab({ ...reg, text: 'CARIA', lon: 28.55, lat: 37.35 });
lab({ ...reg, text: 'ISLANDS', lon: 24.95, lat: 37.62 });
// other regions
lab({ text: 'THESSALY', kind: 'region', lon: 22.3, lat: 39.44, color: B2, sub: 'ally of Athens', subSize: S });
lab({ text: 'ACARNANIA', kind: 'region', lon: 21.3, lat: 38.66, color: B2, size: 7.4 });
lab({ text: 'PHOCIS', kind: 'region', lon: 22.55, lat: 38.6, color: R, size: 7.4 });
lab({ text: 'BOEOTIA', kind: 'region', lon: 23.05, lat: 38.45, color: R, size: 7.4 });
lab({ text: 'ACHAEA', kind: 'region', lon: 21.82, lat: 38.08, color: G, size: 7.4, sub: 'neutral', subSize: S });
lab({ text: 'PELOPONNESIAN\nLEAGUE', kind: 'region', lon: 21.9, lat: 37.35, color: R, size: 8 });
lab({ text: 'PERSIAN\nEMPIRE', kind: 'region', lon: 28.35, lat: 39.55, color: P, size: 9, spacing: 0.3 });
lab({ text: 'CHERSONESE', kind: 'region', lon: 26.45, lat: 40.62, color: B, size: 7, spacing: 0.12, italic: true, rotate: 38 });
// Athens
lab({ text: 'Athens', kind: 'capital', lon: 23.72, lat: 37.97, color: B, symbolColor: B, size: 9.5, pos: 'NE' });
// dots: role -> colour (post-processed)
const DOT = [];
const dot = (o, role) => { const l = lab({ kind: 'city', color: role === 'red' ? R : role === 'grey' ? G : role === 'persia' ? P : B, ...o }); DOT.push(role); return l; };
dot({ text: 'Aegina', lon: 23.42, lat: 37.75 }, 'member');
dot({ text: 'Naxos', lon: 25.48, lat: 37.06, sub: 'revolt about 470;\ndate uncertain', subSize: S }, 'member');
dot({ text: 'Andros', lon: 24.83, lat: 37.82 }, 'member');
dot({ text: 'Chalcis', lon: 23.62, lat: 38.46, sub: 'Euboea revolts 446', subSize: S }, 'member');
dot({ text: 'Carystus', lon: 24.43, lat: 38.03 }, 'member');
dot({ text: 'Thasos', lon: 24.72, lat: 40.78, sub: 'revolt about 465–463', subSize: S }, 'member');
dot({ text: 'Abdera', lon: 24.97, lat: 40.93 }, 'member');
dot({ text: 'Potidaea', lon: 23.33, lat: 40.19 }, 'member');
dot({ text: 'Samothrace', lon: 25.53, lat: 40.50 }, 'member');
dot({ text: 'Byzantium', lon: 28.97, lat: 41.01, sub: 'revolt 440', subSize: S, pos: 'W' }, 'member');
dot({ text: 'Lampsacus', lon: 26.70, lat: 40.35 }, 'member');
dot({ text: 'Cyzicus', lon: 27.88, lat: 40.39 }, 'member');
dot({ text: 'Perinthus', lon: 27.95, lat: 40.97 }, 'member');
dot({ text: 'Abydos', lon: 26.41, lat: 40.19 }, 'member');
dot({ text: 'Tenedos', lon: 26.04, lat: 39.82 }, 'member');
dot({ text: 'Miletus', lon: 27.28, lat: 37.53 }, 'member');
dot({ text: 'Erythrae', lon: 26.48, lat: 38.38 }, 'member');
dot({ text: 'Halicarnassus', lon: 27.42, lat: 37.04 }, 'member');
dot({ text: 'Caunus', lon: 28.62, lat: 36.83 }, 'member');
dot({ text: 'Ialysos', lon: 28.14, lat: 36.40 }, 'member');
dot({ text: 'Lindos', lon: 28.09, lat: 36.09 }, 'member');
dot({ text: 'Phaselis', lon: 30.55, lat: 36.52 }, 'member');
// allies outside the League (open blue circle)
dot({ text: 'Plataea', lon: 23.27, lat: 38.22 }, 'ally');
dot({ text: 'Naupactus', lon: 21.83, lat: 38.40, sub: 'Messenians', subSize: S }, 'ally');
dot({ text: 'Zacynthus', lon: 20.78, lat: 37.78 }, 'ally');
// Spartan side
dot({ text: 'Corinth', lon: 22.88, lat: 37.91 }, 'red');
dot({ text: 'Pellene', lon: 22.55, lat: 38.04, pos: 'W' }, 'red');
dot({ text: 'Elis', lon: 21.37, lat: 37.89 }, 'red');
dot({ text: 'Megara', lon: 23.34, lat: 37.99, sub: 'revolt 446', subSize: S, pos: 'SW', dy: 1.4, dx: 0.9, leader: true }, 'red');
dot({ text: 'Thebes', lon: 23.32, lat: 38.32 }, 'red');
dot({ text: 'Ambracia', lon: 20.99, lat: 39.15 }, 'red');
dot({ text: 'Leucas', lon: 20.71, lat: 38.81 }, 'red');
dot({ text: 'Anactorium', lon: 20.84, lat: 38.92 }, 'red');
// neutral and outside
dot({ text: 'Argos', lon: 22.72, lat: 37.63, sub: 'neutral', subSize: S, pos: 'W' }, 'grey');
lab({ text: 'Melos', kind: 'island', font: 'sans', lon: 24.49, lat: 36.73, color: G, sub: 'not a member', subSize: S });
lab({ text: 'Thera', kind: 'island', font: 'sans', lon: 25.43, lat: 36.42, color: G, sub: 'not a member', subSize: S });
// Persia
dot({ text: 'Sardis', lon: 28.04, lat: 38.49, sub: 'Persian governor', subSize: S }, 'persia');
// Sparta (red star)
lab({ text: 'Sparta', kind: 'capital', lon: 22.42, lat: 37.08, color: R, symbolColor: R });
// ship-providers
const ship = { kind: 'city', symbol: 'ship', symbolColor: B, color: B, weight: 600 };
lab({ ...ship, text: 'Chios', lon: 26.13, lat: 38.37 });
lab({ ...ship, text: 'Lesbos', lon: 26.24, lat: 39.18 });
lab({ ...ship, text: 'Samos', lon: 26.94, lat: 37.69, sub: 'ships until 439;\nrevolt 440–439', subSize: S });
lab({ ...ship, text: 'Corcyra', lon: 19.91, lat: 39.61, sub: 'ally, not a member', subSize: S });
// treasury
lab({ text: 'Delos', kind: 'site', lon: 25.27, lat: 37.39, color: B, weight: 600, sub: 'League treasury\n478/7–454/3', subSize: S });
// settlements without a dot
lab({ text: 'Brea', kind: 'city', symbol: 'none', lon: 23.13, lat: 40.29, color: B, sub: 'site approximate', subSize: S, symbolDx: 0 });
lab({ text: 'Amphipolis', kind: 'city', lon: 23.84, lat: 40.83, color: B, sub: 'founded 437/6', subSize: S, symbol: 'none' });
// battles with Persia
const bt = { kind: 'battle', symbolColor: INK, color: INK };
lab({ ...bt, text: 'Eurymedon', lon: 31.17, lat: 36.94, sub: 'about 469–466;\nsite approximate', subSize: S, pos: 'N' });
lab({ ...bt, text: 'Salamis', lon: 33.90, lat: 35.18, sub: 'about 450', subSize: S, pos: 'NE' });
lab({ ...bt, text: 'Kition', lon: 33.63, lat: 34.92, sub: 'Cimon dies about 450', subSize: S, pos: 'W' });
lab({ text: 'CYPRUS', kind: 'region', lon: 32.95, lat: 35.27, size: 7.4 });
lab({ text: 'To Thurii in Italy,\nfounded about 444/3', kind: 'note', size: 7, color: B, lon: 19.95, lat: 39.07 });
lab({ text: 'Crete', kind: 'island', lon: 24.9, lat: 35.25, symbol: 'none', pos: 'C' });
lab({ text: 'To Memphis, Egypt: Athenian\nexpedition about 460–454', kind: 'note', size: 7, color: B, lon: 30.95, lat: 35.05 });
lab({ text: 'Rhodes', kind: 'island', lon: 27.95, lat: 36.2, symbol: 'none' });

// markers: placeholders. triangle = broken chain (revolt); smalldot = settlement (house)
const M = [];
const chain = (lon, lat, dx, dy) => M.push({ type: 'triangle', lon, lat, dx, dy });
const house = (lon, lat, dx, dy) => M.push({ type: 'smalldot', lon, lat, dx, dy });
chain(25.48, 37.06, 0, 2.6);     // Naxos
chain(24.72, 40.78, -2.8, 0.6);     // Thasos
chain(23.62, 38.46, 2.4, 0);     // Chalcis
chain(23.34, 37.99, 2.3, 0);  // Megara
chain(26.94, 37.69, 0, 2.8);     // Samos
chain(28.97, 41.01, 1.4, 2.6);     // Byzantium
house(25.48, 37.06, 2.4, 0);     // Naxos
house(24.83, 37.82, 2.4, 0);     // Andros
house(26.3, 40.27, 0, 0);       // Chersonese (on the peninsula, label nearby)
house(23.13, 40.29, 0, 0);       // Brea (approximate)
house(23.84, 40.83, 0, 0);       // Amphipolis

const spec = {
  title: 'The Athenian empire, about 450–431 BCE',
  description: 'Athens and its tribute-paying allies (blue), the ship-providing allies Chios, Lesbos, Samos (to 439) and Corcyra, Athens’ other allies, Sparta and the Peloponnesian League with its allies in 431 BCE (red), neutrals (grey), the League treasury on Delos, revolts, Athenian settlements and battles against Persia. Sides as in 431 BCE (Thucydides 2.9). Coordinates: Pleiades, as verified in the Chapter 25 dossier.',
  size: [432, 178.4],
  bbox: [19.2, 34.75, 40.4, 41.65],
  fit: 'cover',
  accent: B,
  layers: { relief: true },
  gutter: { at: 'center', width_mm: 24 },
  legend: false,
  scalebar: { position: [228, 142], km: 100, miles: true },
  labels: L,
  markers: M,
  routes: [
    { points: [[20.55, 39.28], [19.3, 39.36]], color: B, width: 1.2, style: 'dashed', arrows: 'end', casing: false },
    { points: [[32.35, 35.45], {via: [32.1, 35.12]}, [31.95, 34.82]], color: B, width: 1.2, style: 'dashed', arrows: 'end', casing: false },
  ],
};
fs.writeFileSync(process.argv[2], JSON.stringify(spec, null, 1));
fs.writeFileSync(process.argv[3], JSON.stringify({ dots: DOT }, null, 1));
console.log('labels', L.length, 'dots', DOT.length, 'markers', M.length);

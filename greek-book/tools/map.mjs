#!/usr/bin/env node
// Wine-Dark Sea map generator.
//   node tools/map.mjs maps/NAME.json [--png] [--debug]   -> assets/maps/NAME.svg (+ dist/preview/maps/NAME.png)
//   node tools/map.mjs --all [--png]                       -> every maps/*.json
// Spec format and style notes: tools/MAPS.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import * as d3 from 'd3-geo';
import * as d3p from 'd3-geo-projection';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'tools', 'cache');
const OUT_DIR = path.join(ROOT, 'assets', 'maps');
const PREVIEW_DIR = path.join(ROOT, 'dist', 'preview', 'maps');
const PT = 72 / 25.4; // points per millimetre; 1 SVG user unit = 1 pt at nominal size
const NE_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------
const PALETTE = {
  sea: '#D3E2E6',
  seaHalo: '#E6EFF1',      // lighter water along coasts
  seaLine: '#B4CCD4',      // fine water lines (coastStyle "lines")
  land: '#EFE6D0',
  coast: '#8A6A4A',
  lake: '#D3E2E6',
  river: '#7FA6BB',
  riverLabel: '#3F7192',
  graticule: '#A9C0C8',
  ink: '#2E2620',          // city names, symbols
  inkSoft: '#5A4A3C',
  region: '#7C6347',       // region small caps
  mountain: '#7A5C3E',
  island: '#3E4F58',
  seaLabel: '#1D5C85',
  route: '#B9502B',        // terracotta
  accent: '#B9502B',       // per-map part accent (badges, star, cartouche rule)
  battle: '#9E2A22',
  blue: '#1D5C85',
  paper: '#F7F2E5',        // legend / cartouche / halo
  haloLand: '#F6F0E1',     // label halo over shaded relief
  frame: '#5A4632',
};
const FONT = {
  sans: "'Source Sans 3','Source Sans Pro','Helvetica Neue',Arial,sans-serif",
  serif: "'Source Serif 4','Source Serif Pro',Georgia,serif",
  display: "'Cormorant Garamond','Cormorant',Garamond,Georgia,serif",
};
// Default label styles per kind. size in pt, spacing in em, upper = render capitals.
const KIND = {
  capital:   { font: 'sans', weight: 600, size: 8.5, color: 'ink', symbol: 'star', priority: 10 },
  city:      { font: 'sans', weight: 400, size: 7.6, color: 'ink', symbol: 'dot', priority: 7 },
  major:     { font: 'sans', weight: 600, size: 8.2, color: 'ink', symbol: 'dot', priority: 9 },
  town:      { font: 'sans', weight: 400, size: 6.8, color: 'inkSoft', symbol: 'smalldot', priority: 3 },
  site:      { font: 'sans', weight: 400, size: 7.4, color: 'ink', symbol: 'ring', priority: 6 },
  battle:    { font: 'sans', weight: 600, size: 7.2, color: 'battle', symbol: 'swords', priority: 8 },
  seabattle: { font: 'sans', weight: 600, size: 7.2, color: 'battle', symbol: 'ship', priority: 8 },
  mountain:  { font: 'serif', italic: true, size: 7, color: 'mountain', symbol: 'triangle', priority: 5 },
  island:    { font: 'serif', italic: true, size: 7, color: 'island', symbol: null, priority: 4, gap: 2.5 },
  region:    { font: 'serif', size: 8, color: 'region', upper: true, spacing: 0.24, symbol: null, pos: 'C', priority: 20 },
  sea:       { font: 'serif', italic: true, size: 9, color: 'seaLabel', upper: true, spacing: 0.3, symbol: null, pos: 'C', priority: 20 },
  range:     { font: 'serif', italic: true, size: 6.8, color: 'mountain', upper: true, spacing: 0.25, symbol: null, pos: 'C', priority: 15 },
  river:     { font: 'serif', italic: true, size: 7, spacing: 0.06, color: 'riverLabel', symbol: null, pos: 'C', priority: 15 },
  note:      { font: 'sans', italic: true, size: 6.8, color: 'inkSoft', symbol: null, pos: 'C', priority: 15 },
};
const SYMBOL_R = { star: 3.6, dot: 1.9, smalldot: 1.4, ring: 2.1, swords: 4.0, ship: 4.4, triangle: 2.8, badge: 4.7 };
const LEGEND_TEXT = { star: 'Capital', dot: 'City', smalldot: 'Town', ring: 'Sanctuary or site', swords: 'Battle', ship: 'Sea battle', triangle: 'Mountain' };
const METRIC_CHARS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~–—’·éōēáíúóüö";
const METRICS = {
  sans: [200,289,426,497,497,824,609,249,303,303,418,497,249,311,249,350,497,497,497,497,497,497,497,497,497,497,249,249,497,497,497,425,847,543,588,571,615,527,494,617,652,263,479,579,486,727,647,664,566,664,569,534,536,645,515,786,513,476,539,303,350,303,497,500,542,504,553,456,555,496,292,504,544,246,247,495,255,829,547,542,555,555,347,419,338,544,467,719,446,467,425,303,241,303,497,480,800,249,249,496,500,444,504,246,544,542,544,542],
  sansB: [200,315,482,513,513,841,639,275,324,324,438,513,275,322,275,344,513,513,513,513,513,513,513,513,513,513,275,275,513,513,513,444,875,558,597,576,625,538,510,628,663,282,494,597,502,745,657,674,582,674,592,545,546,655,536,800,541,501,540,324,344,324,513,500,549,516,563,462,564,507,317,520,558,262,263,522,271,843,560,549,564,564,373,431,361,556,495,748,481,495,443,324,255,324,513,480,800,275,275,507,500,444,516,262,556,549,556,549],
  sansI: [200,282,407,479,480,791,582,242,291,293,403,480,242,299,242,340,479,480,480,480,480,480,480,480,480,480,242,242,480,480,480,409,814,510,569,550,594,502,473,588,623,249,456,555,462,705,619,633,550,633,555,506,510,616,496,756,490,461,512,292,340,292,479,483,517,536,536,435,535,480,282,530,523,237,238,476,248,799,525,514,535,534,342,402,324,522,448,707,429,448,410,290,231,293,480,463,769,242,242,481,500,444,537,237,522,514,522,514],
  serif: [237,289,381,525,518,932,728,182,362,362,458,534,302,320,302,341,529,529,529,529,529,529,529,529,529,529,302,302,534,534,534,414,834,712,653,662,739,638,612,723,814,376,381,710,618,935,768,738,621,738,690,544,632,758,709,1005,672,667,586,335,341,335,534,514,400,541,619,520,614,533,369,557,641,329,303,594,329,955,643,579,622,601,456,465,359,628,579,836,569,586,490,359,290,359,534,514,814,225,302,533,500,444,541,329,628,579,628,579],
  serifI: [227,305,456,573,524,928,701,259,385,385,480,534,300,314,300,339,537,537,537,537,537,537,537,537,537,537,300,300,534,534,534,459,880,683,622,614,703,604,572,669,772,365,361,688,584,935,746,674,571,674,646,505,591,725,652,917,667,593,561,345,331,345,534,512,400,554,524,434,557,442,325,511,580,320,275,497,298,869,596,526,543,520,426,383,354,597,511,777,564,515,493,390,286,390,534,512,812,273,300,442,500,444,554,320,597,526,597,526],
  serifBI: [221,307,483,588,544,956,726,269,394,394,475,549,309,329,309,364,556,556,556,556,556,556,556,556,556,556,309,309,549,549,549,461,887,695,635,618,711,603,574,675,777,379,370,702,584,925,732,685,594,685,669,511,606,714,658,933,663,606,567,356,359,356,548,525,400,581,551,463,584,472,350,544,604,329,293,531,316,899,618,552,568,554,459,412,369,618,530,808,586,542,514,375,298,375,549,525,825,278,309,472,500,444,581,329,618,552,618,552],
  corm: [234,257,295,526,418,574,709,147,309,309,448,398,222,323,204,348,477,332,402,392,454,409,465,429,489,465,204,229,407,468,407,336,726,711,582,683,700,547,518,725,762,339,333,653,541,850,732,766,549,766,689,507,640,701,662,918,649,616,602,274,348,274,392,398,213,420,514,420,511,414,305,449,505,266,261,491,265,772,523,486,512,497,374,337,337,501,438,680,440,430,405,289,168,283,443,515,830,188,195,414,500,444,420,266,501,486,501,486],
  cormI: [234,219,325,438,384,522,755,132,283,283,448,398,227,305,200,305,441,291,366,346,426,374,422,389,440,422,200,222,407,468,407,295,722,602,534,586,620,519,484,631,672,317,292,604,499,735,652,652,512,652,620,465,553,619,595,826,579,531,550,250,305,249,353,363,166,437,439,346,446,347,264,382,448,247,242,415,240,679,468,401,406,417,345,306,297,468,437,621,424,446,344,261,152,262,443,515,830,186,203,347,500,444,437,247,468,401,468,401],
};

// ---------------------------------------------------------------------------
// Text measurement (advance widths measured in Chromium from the @fontsource
// files, em/1000). Kerning ignored; good to ~2%.
// ---------------------------------------------------------------------------
function metricKey(font, weight, italic) {
  if (font === 'display') return italic ? 'cormI' : 'corm';
  if (font === 'serif') return italic ? (weight >= 600 ? 'serifBI' : 'serifI') : 'serif';
  return weight >= 600 ? 'sansB' : italic ? 'sansI' : 'sans';
}
function textWidth(str, st) {
  const tbl = METRICS[metricKey(st.font, st.weight || 400, st.italic)];
  let w = 0;
  for (const ch of str) {
    const i = METRIC_CHARS.indexOf(ch);
    w += i >= 0 ? tbl[i] : 520;
  }
  const n = [...str].length;
  return (w / 1000) * st.size + (st.spacing || 0) * st.size * Math.max(0, n - 1);
}
function wrapText(str, st, maxW) {
  const words = str.split(/\s+/); const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && textWidth(t, st) > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const r1 = (v) => { const x = Math.round(v * 10) / 10; return Object.is(x, -0) ? 0 : x; };
const r2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const deg = Math.PI / 180;
function color(pal, key, fallback) {
  if (!key) return fallback;
  if (key.startsWith('#') || key.startsWith('rgb')) return key;
  return pal[key] || fallback || key;
}
function boxOverlap(a, b) {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}
const padBox = (b, p) => ({ x0: b.x0 - p, y0: b.y0 - p, x1: b.x1 + p, y1: b.y1 + p });

// ---------------------------------------------------------------------------
// Data (Natural Earth, public domain) — fetched once into tools/cache
// ---------------------------------------------------------------------------
const dataMemo = new Map();
async function loadNE(name) {
  if (dataMemo.has(name)) return dataMemo.get(name);
  fs.mkdirSync(CACHE, { recursive: true });
  const file = path.join(CACHE, name + '.geojson');
  if (!fs.existsSync(file)) {
    const url = NE_URL + name + '.geojson';
    process.stderr.write(`map: downloading ${url}\n`);
    let ok = false;
    try {
      const res = await fetch(url);
      if (res.ok) { fs.writeFileSync(file, Buffer.from(await res.arrayBuffer())); ok = true; }
    } catch { /* fall back to curl, which honours the proxy env */ }
    if (!ok) execFileSync('curl', ['-sSfL', '-o', file, url], { stdio: 'inherit' });
  }
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  dataMemo.set(name, json);
  return json;
}

// Split (Multi)Polygon features into single polygons with lon/lat bounds, fixing winding for d3.
function polygonsOf(fc, filter = () => true) {
  const out = [];
  for (const f of fc.features) {
    if (!f.geometry || !filter(f.properties || {})) continue;
    const g = f.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const rings of polys) {
      let w = 180, s = 90, e = -180, n = -90;
      for (const [x, y] of rings[0]) { if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y; }
      out.push({ rings, bounds: [w, s, e, n], props: f.properties || {} });
    }
  }
  return out;
}
function linesOf(fc, filter = () => true) {
  const out = [];
  for (const f of fc.features) {
    if (!f.geometry || !filter(f.properties || {})) continue;
    const g = f.geometry;
    const ls = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    for (const c of ls) {
      let w = 180, s = 90, e = -180, n = -90;
      for (const [x, y] of c) { if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y; }
      out.push({ coords: c, bounds: [w, s, e, n], props: f.properties || {} });
    }
  }
  return out;
}
const boundsHit = (b, gb) => !(b[2] < gb[0] || b[0] > gb[2] || b[3] < gb[1] || b[1] > gb[3]);
function fixPolygon(rings) {
  const geo = { type: 'Polygon', coordinates: rings };
  if (d3.geoArea(geo) > 2 * Math.PI) return { type: 'Polygon', coordinates: rings.map((r) => r.slice().reverse()) };
  return geo;
}

// ---------------------------------------------------------------------------
// Geometry → compact SVG path (projected, clipped, Douglas–Peucker simplified)
// ---------------------------------------------------------------------------
function recorder() {
  const rings = []; let cur = null;
  return {
    rings,
    moveTo(x, y) { cur = { pts: [[x, y]], closed: false }; rings.push(cur); },
    lineTo(x, y) { cur.pts.push([x, y]); },
    closePath() { if (cur) cur.closed = true; cur = null; },
    arc() {},
  };
}
function simplifyDP(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]]; const t2 = tol * tol;
  while (stack.length) {
    const [a, b] = stack.pop(); const [ax, ay] = pts[a]; const [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay; const L = dx * dx + dy * dy;
    let md = -1, mi = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i]; let d;
      if (L === 0) d = (px - ax) ** 2 + (py - ay) ** 2;
      else { const t = ((px - ax) * dx + (py - ay) * dy) / L; const qx = ax + t * dx - px, qy = ay + t * dy - py; d = t < 0 ? (px - ax) ** 2 + (py - ay) ** 2 : t > 1 ? (px - bx) ** 2 + (py - by) ** 2 : qx * qx + qy * qy; }
      if (d > md) { md = d; mi = i; }
    }
    if (md > t2) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function ringsToPath(rings, tol, minClosedSize = 0.6) {
  let d = '';
  for (const r of rings) {
    let pts = r.pts;
    if (r.closed) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (Math.max(x1 - x0, y1 - y0) < minClosedSize) continue; // speck
    }
    pts = simplifyDP(pts, tol);
    if (r.closed && pts.length < 3) continue;
    if (!r.closed && pts.length < 2) continue;
    let px = Math.round(pts[0][0] * 10), py = Math.round(pts[0][1] * 10);
    d += 'M' + px / 10 + ' ' + py / 10;
    let seg = '';
    for (let i = 1; i < pts.length; i++) {
      const x = Math.round(pts[i][0] * 10), y = Math.round(pts[i][1] * 10);
      if (x === px && y === py) continue;
      const dx = (x - px) / 10, dy = (y - py) / 10;
      seg += (dy < 0 ? dx + '' + dy : dx + ' ' + dy) + ' ';
      px = x; py = y;
    }
    if (seg) d += 'l' + seg.trim().replace(/ -/g, '-');
    if (r.closed) d += 'z';
  }
  return d;
}
function geoToPath(proj, geo, tol) {
  const rec = recorder();
  d3.geoPath(proj, rec)(geo);
  return ringsToPath(rec.rings, tol);
}
function geoToRings(proj, geo) {
  const rec = recorder(); d3.geoPath(proj, rec)(geo); return rec.rings;
}

// ---------------------------------------------------------------------------
// Projection
// ---------------------------------------------------------------------------
const PROJ = {
  conicConformal: d3.geoConicConformal, conicEqualArea: d3.geoConicEqualArea, albers: d3.geoConicEqualArea,
  conicEquidistant: d3.geoConicEquidistant, mercator: d3.geoMercator, transverseMercator: d3.geoTransverseMercator,
  azimuthalEqualArea: d3.geoAzimuthalEqualArea, equirectangular: d3.geoEquirectangular,
  naturalEarth: d3.geoNaturalEarth1, robinson: d3p.geoRobinson, miller: d3p.geoMiller, orthographic: d3.geoOrthographic,
};
function makeProjection(pspec, bbox, W, H, fit = 'contain') {
  if (typeof pspec === 'string') pspec = { type: pspec };
  pspec = pspec || {};
  const [w, s, e, n] = bbox;
  const lon0 = (w + e) / 2, lat0 = (s + n) / 2;
  let type = pspec.type;
  if (!type) {
    if (Math.max(Math.abs(s), Math.abs(n)) < 15) type = 'mercator';
    else type = (e - w > 25 || n - s > 18) ? 'conicEqualArea' : 'conicConformal';
  }
  const factory = PROJ[type];
  if (!factory) throw new Error(`unknown projection "${type}"`);
  const p = factory();
  const rot = pspec.rotate || [-lon0, 0];
  if (type.startsWith('conic') || type === 'albers') {
    p.parallels(pspec.parallels || [s + (n - s) / 6, n - (n - s) / 6]).rotate(rot).center([0, lat0]);
  } else if (type === 'mercator' || type === 'equirectangular' || type === 'miller') {
    p.rotate(pspec.rotate || [-lon0, 0]).center([0, lat0]);
  } else {
    p.rotate(pspec.rotate || [-lon0, -lat0]);
  }
  if (p.precision) p.precision(0.3);
  // fit the bbox outline (densified) to the frame
  const samples = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; samples.push([w + (e - w) * t, s], [w + (e - w) * t, n], [w, s + (n - s) * t], [e, s + (n - s) * t]); }
  p.scale(1).translate([0, 0]);
  const pts = samples.map((c) => p(c)).filter(Boolean);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
  let k = fit === 'cover' ? Math.max(W / bw, H / bh) : Math.min(W / bw, H / bh);
  if (pspec.zoom) k *= pspec.zoom;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const off = pspec.offset || [0, 0]; // mm shift of the map inside the frame
  p.scale(k).translate([W / 2 - cx * k + off[0] * PT, H / 2 - cy * k + off[1] * PT]);
  p.clipExtent([[0, 0], [W, H]]);
  p._type = type;
  return p;
}
// lon/lat bounds actually visible in the frame (sampled along the border)
function frameGeoBounds(p, W, H) {
  let w = 180, s = 90, e = -180, n = -90;
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    for (const q of [[W * t, 0], [W * t, H], [0, H * t], [W, H * t], [W * t, H / 2]]) {
      const c = p.invert(q); if (!c || !isFinite(c[0])) continue;
      if (c[0] < w) w = c[0]; if (c[0] > e) e = c[0]; if (c[1] < s) s = c[1]; if (c[1] > n) n = c[1];
    }
  }
  return [w - 0.5, s - 0.5, e + 0.5, n + 0.5];
}
function kmPerPt(p, W, H, at) {
  const c = at || [W / 2, H / 2];
  const a = p.invert([c[0] - 20, c[1]]), b = p.invert([c[0] + 20, c[1]]);
  return (d3.geoDistance(a, b) * 6371.0088) / 40;
}

// ---------------------------------------------------------------------------
// Curves
// ---------------------------------------------------------------------------
// Catmull–Rom (centripetal-ish, uniform tension) through points -> cubic Bézier segments
function catmullBeziers(P, tension = 0.5, closed = false) {
  const n = P.length; const segs = [];
  const get = (i) => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  const k = tension / 3 * 2; // 0.5 -> classic Catmull-Rom (1/6 * 2 per side)
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2];
    segs.push([p1, c1, c2, p2]);
  }
  return segs;
}
const bez = (s, t) => {
  const u = 1 - t;
  return [u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0],
    u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]];
};
function bezPath(segs, closed) {
  if (!segs.length) return '';
  let d = `M${r1(segs[0][0][0])} ${r1(segs[0][0][1])}`;
  for (const s of segs) d += `C${r1(s[1][0])} ${r1(s[1][1])} ${r1(s[2][0])} ${r1(s[2][1])} ${r1(s[3][0])} ${r1(s[3][1])}`;
  return d + (closed ? 'Z' : '');
}
function polyPath(pts, closed) {
  return pts.map((q, i) => (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1])).join('') + (closed ? 'Z' : '');
}
// Sample a list of bezier segments into a dense polyline, recording segment index per point.
function sampleBeziers(segs, per = 16) {
  const out = [];
  segs.forEach((s, si) => { for (let i = si ? 1 : 0; i <= per; i++) out.push({ p: bez(s, i / per), seg: si }); });
  return out;
}
function cumLengths(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return L;
}
function pointAt(pts, L, dist) {
  let i = 1; while (i < L.length - 1 && L[i] < dist) i++;
  const t = (dist - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
  const a = pts[i - 1], b = pts[i];
  return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

// ---------------------------------------------------------------------------
// Symbols (drawn centred on 0,0 then translated)
// ---------------------------------------------------------------------------
function symbolSVG(kind, x, y, pal, opts = {}) {
  const t = `transform="translate(${r1(x)} ${r1(y)})"`;
  const paper = pal.paper, ink = pal.ink;
  switch (kind) {
    case 'dot': return `<circle cx="${r1(x)}" cy="${r1(y)}" r="1.75" fill="${ink}" stroke="${paper}" stroke-width=".7"/>`;
    case 'smalldot': return `<circle cx="${r1(x)}" cy="${r1(y)}" r="1.25" fill="${pal.inkSoft}" stroke="${paper}" stroke-width=".5"/>`;
    case 'ring': return `<g ${t}><circle r="2.05" fill="${paper}" stroke="${ink}" stroke-width=".8"/><circle r=".75" fill="${ink}"/></g>`;
    case 'star': {
      const c = opts.color || pal.accent; let d = '';
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? 1.55 : 3.8; d += (i ? 'L' : 'M') + r2(rr * Math.cos(a)) + ' ' + r2(rr * Math.sin(a)); }
      return `<path ${t} d="${d}Z" fill="${c}" stroke="${paper}" stroke-width=".7" stroke-linejoin="round"/>`;
    }
    case 'triangle': return `<path ${t} d="M0-2.7L2.9 2.1H-2.9Z" fill="${pal.mountain}" stroke="${paper}" stroke-width=".6" stroke-linejoin="round"/>`;
    case 'swords': {
      const c = opts.color || pal.battle;
      // two crossed swords: blade, crossguard, grip/pommel
      const sword = 'M-3.4 3.4L3.1-3.1M-1.9 1.0L-1.0 1.9M-3.6 3.6l-.5.5';
      const g = `<path d="${sword}"/><path d="${sword}" transform="scale(-1 1)"/>`;
      return `<g ${t} fill="none" stroke-linecap="round"><g stroke="${paper}" stroke-width="2.4">${g}</g><g stroke="${c}" stroke-width="1.05">${g}</g></g>`;
    }
    case 'ship': {
      const c = opts.color || pal.battle;
      // a small war galley: curled stern (left), ram (right), mast, square sail, oars
      const hull = 'M-5.3-1.6C-5 .9-3.8 1.7-2.2 1.7H3.5L5.6 1.1 3.9.5H-3.3C-4.2.3-4.8-.4-5.3-1.6Z';
      const sail = 'M-2.4-4.3Q0-3.7 2.4-4.3Q2.8-2.5 2.4-.7Q0-.3-2.4-.7Q-2.8-2.5-2.4-4.3Z';
      const oars = 'M-2.3 1.7l-.9 1.5M-.5 1.7l-.9 1.5M1.3 1.7l-.9 1.5M-0 .5V-4.6';
      return `<g ${t} stroke-linejoin="round" stroke-linecap="round"><g stroke="${paper}" stroke-width="1.6" fill="${paper}"><path d="${hull}"/><path d="${sail}"/><path d="${oars}"/></g><path d="${oars}" stroke="${c}" stroke-width=".6"/><path d="${hull}" fill="${c}"/><path d="${sail}" fill="${paper}" stroke="${c}" stroke-width=".6"/></g>`;
    }
    case 'badge': {
      const c = opts.color || pal.accent; const n = String(opts.n ?? '');
      const fs = n.length > 1 ? 6.2 : 6.8;
      return `<g ${t}><circle r="${SYMBOL_R.badge}" fill="${c}" stroke="${paper}" stroke-width=".9"/><text y="${r2(fs * 0.35)}" text-anchor="middle" font-family="${esc(FONT.sans)}" font-weight="700" font-size="${fs}" fill="#fff">${esc(n)}</text></g>`;
    }
    default: return '';
  }
}
function arrowHead(x, y, ang, c, size = 1) {
  const L = 5.6 * size, Wd = 2.5 * size;
  const d = `M${r2(L * 0.55)} 0L${r2(-L * 0.45)} ${r2(Wd)}L${r2(-L * 0.2)} 0L${r2(-L * 0.45)} ${r2(-Wd)}Z`;
  return `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang / deg)})" d="${d}" fill="${c}" stroke-linejoin="round"/>`;
}

// ---------------------------------------------------------------------------
// Shaded relief from elevation tiles (Terrain Tiles on AWS Open Data, terrarium
// encoding: elevation = R*256 + G + B/256 - 32768 metres). The DEM is resampled
// onto the map's own projection, hill-shaded here and written as JPEG.
// ---------------------------------------------------------------------------
const TERRAIN_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
const RELIEF_VERSION = 3;
async function fetchBinary(url, file) {
  if (fs.existsSync(file)) return fs.readFileSync(file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try {
    const res = await fetch(url);
    if (res.ok) { const b = Buffer.from(await res.arrayBuffer()); fs.writeFileSync(file, b); return b; }
  } catch { /* fall through to curl */ }
  execFileSync('curl', ['-sSfL', '-o', file, url]);
  return fs.readFileSync(file);
}
const lon2tx = (lon, z) => ((lon + 180) / 360) * 2 ** z;
const lat2ty = (lat, z) => { const r = lat * deg; return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z; };
function boxBlur(src, w, h, r) {
  if (r < 1) return src;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  const n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0; const row = y * w;
    for (let i = -r; i <= r; i++) acc += src[row + Math.min(w - 1, Math.max(0, i))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc / n;
      acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let i = -r; i <= r; i++) acc += tmp[Math.min(h - 1, Math.max(0, i)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / n;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}
const hex2rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
async function buildRelief({ proj, W, H, gb, kmPt, pal, ro, key }) {
  const { default: sharp } = await import('sharp');
  const dpi = ro.dpi ?? 200;
  const s = dpi / 72;
  const w = Math.round(W * s), h = Math.round(H * s);
  const mPerPx = (kmPt * 1000) / s;
  const opts = {
    exaggeration: ro.exaggeration ?? Math.min(14, Math.max(2, 1.4 * Math.sqrt(mPerPx / 30))),
    shadow: ro.shadow ?? 0.62, highlight: ro.highlight ?? 0.55, tint: ro.tint ?? 0.3,
    blur: ro.blur ?? 1, quality: ro.quality ?? 72, sea: ro.sea ?? true, seaDpi: ro.seaDpi ?? 72,
    shadowColor: ro.shadowColor ?? '#6B563F', highlightColor: ro.highlightColor ?? '#FBF7EC', highColor: ro.highColor ?? '#DCC9A3',
    seaShallow: ro.seaShallow ?? '#DCE8EB', seaDeep: ro.seaDeep ?? '#C4D7DD',
  };
  const latC = (gb[1] + gb[3]) / 2;
  let z = ro.zoom ?? Math.round(Math.log2((156543 * Math.cos(latC * deg)) / mPerPx));
  z = Math.max(2, Math.min(11, z));
  let tx0, tx1, ty0, ty1;
  for (;;) {
    tx0 = Math.floor(lon2tx(gb[0], z)); tx1 = Math.floor(lon2tx(gb[2], z));
    ty0 = Math.floor(lat2ty(Math.min(84, gb[3]), z)); ty1 = Math.floor(lat2ty(Math.max(-84, gb[1]), z));
    if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) <= (ro.maxTiles ?? 360) || z <= 2) break;
    z--;
  }
  const hash = (await import('node:crypto')).createHash('sha1').update(JSON.stringify({ RELIEF_VERSION, key, opts, dpi, z, pal: [pal.land, pal.sea] })).digest('hex').slice(0, 12);
  const cdir = path.join(CACHE, 'relief');
  const fLand = path.join(cdir, hash + '-land.jpg'), fSea = path.join(cdir, hash + '-sea.jpg');
  if (fs.existsSync(fLand) && (!opts.sea || fs.existsSync(fSea))) {
    return { land: fs.readFileSync(fLand).toString('base64'), sea: opts.sea ? fs.readFileSync(fSea).toString('base64') : null };
  }
  // ---- mosaic of DEM tiles
  const nx = tx1 - tx0 + 1, ny = ty1 - ty0 + 1, MW = nx * 256, MH = ny * 256;
  process.stderr.write(`map: relief z${z}, ${nx * ny} terrain tiles, ${w}×${h} px, exaggeration ${opts.exaggeration.toFixed(1)}\n`);
  const dem = new Float32Array(MW * MH);
  const jobs = [];
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) jobs.push([tx, ty]);
  for (let i = 0; i < jobs.length; i += 12) {
    await Promise.all(jobs.slice(i, i + 12).map(async ([tx, ty]) => {
      const buf = await fetchBinary(`${TERRAIN_URL}${z}/${tx}/${ty}.png`, path.join(CACHE, 'terrarium', String(z), String(tx), ty + '.png'));
      const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
      const ch = info.channels, ox = (tx - tx0) * 256, oy = (ty - ty0) * 256;
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const k = (y * 256 + x) * ch;
        dem[(oy + y) * MW + ox + x] = data[k] * 256 + data[k + 1] + data[k + 2] / 256 - 32768;
      }
    }));
  }
  // ---- resample onto the map grid
  const E = new Float32Array(w * h);
  const sc = 2 ** z * 256;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const c = proj.invert([(px + 0.5) / s, (py + 0.5) / s]);
    if (!c) continue;
    const mx = ((c[0] + 180) / 360) * sc - tx0 * 256 - 0.5;
    const r = c[1] * deg;
    const my = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * sc - ty0 * 256 - 0.5;
    const x0 = Math.max(0, Math.min(MW - 2, Math.floor(mx))), y0 = Math.max(0, Math.min(MH - 2, Math.floor(my)));
    const fx = Math.max(0, Math.min(1, mx - x0)), fy = Math.max(0, Math.min(1, my - y0));
    const i0 = y0 * MW + x0;
    E[py * w + px] = (dem[i0] * (1 - fx) + dem[i0 + 1] * fx) * (1 - fy) + (dem[i0 + MW] * (1 - fx) + dem[i0 + MW + 1] * fx) * fy;
  }
  // ---- hillshade (Horn gradient, multidirectional light from the north-west)
  const land = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) land[i] = Math.max(0, E[i]);
  const Z = boxBlur(boxBlur(land, w, h, opts.blur), w, h, opts.blur);
  const lights = [[315, 0.55], [270, 0.2], [0, 0.15], [225, 0.1]].map(([az, wt]) => {
    const a = az * deg, alt = 45 * deg;
    return [Math.sin(a) * Math.cos(alt), Math.cos(a) * Math.cos(alt), Math.sin(alt), wt];
  });
  const flat = Math.sin(45 * deg);
  const k = opts.exaggeration / (8 * mPerPx);
  const out = Buffer.alloc(w * h * 3);
  const L = hex2rgb(pal.land), S = hex2rgb(opts.shadowColor), Hh = hex2rgb(opts.highlightColor), Hi = hex2rgb(opts.highColor);
  for (let y = 0; y < h; y++) {
    const ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);
      const a = Z[ym * w + xm], b = Z[ym * w + x], c = Z[ym * w + xp], d = Z[y * w + xm], f = Z[y * w + xp], g = Z[yp * w + xm], hh = Z[yp * w + x], ii = Z[yp * w + xp];
      const dzdx = ((c + 2 * f + ii) - (a + 2 * d + g)) * k;      // east
      const dzdn = ((a + 2 * b + c) - (g + 2 * hh + ii)) * k;     // north (rows run south)
      const nl = Math.hypot(dzdx, dzdn, 1);
      let shade = 0;
      for (const [lx, ly, lz, wt] of lights) shade += wt * Math.max(0, (-dzdx * lx - dzdn * ly + lz) / nl);
      const dv = shade - flat;
      const el = Z[y * w + x];
      let col = L.slice();
      const ht = Math.min(1, Math.pow(el / 2600, 0.8)) * opts.tint; // gentle tone for high ground
      col = col.map((v, j) => v + (Hi[j] - v) * ht);
      if (dv < 0) { const t = Math.min(1, -dv / flat) * opts.shadow; col = col.map((v, j) => v + (S[j] - v) * t); }
      else { const t = Math.min(1, dv / (1 - flat)) * opts.highlight; col = col.map((v, j) => v + (Hh[j] - v) * t); }
      const o = (y * w + x) * 3;
      out[o] = col[0]; out[o + 1] = col[1]; out[o + 2] = col[2];
    }
  }
  fs.mkdirSync(cdir, { recursive: true });
  const landJpg = await sharp(out, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: opts.quality, mozjpeg: true, chromaSubsampling: '4:2:0' }).toBuffer();
  fs.writeFileSync(fLand, landJpg);
  let seaJpg = null;
  if (opts.sea) {
    const A = hex2rgb(opts.seaShallow), B = hex2rgb(opts.seaDeep);
    const D = boxBlur(E, w, h, Math.max(2, Math.round(s * 2)));
    const sb = Buffer.alloc(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const depth = Math.max(0, -D[i]);
      const t = Math.min(1, Math.log1p(depth / 60) / Math.log1p(3500 / 60));
      sb[i * 3] = A[0] + (B[0] - A[0]) * t; sb[i * 3 + 1] = A[1] + (B[1] - A[1]) * t; sb[i * 3 + 2] = A[2] + (B[2] - A[2]) * t;
    }
    const sw = Math.round(W * opts.seaDpi / 72), sh = Math.round(H * opts.seaDpi / 72);
    seaJpg = await sharp(sb, { raw: { width: w, height: h, channels: 3 } }).resize(sw, sh).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
    fs.writeFileSync(fSea, seaJpg);
  }
  return { land: landJpg.toString('base64'), sea: seaJpg ? seaJpg.toString('base64') : null };
}

// ---------------------------------------------------------------------------
// Layout helpers
// ---------------------------------------------------------------------------
function placeBox(position, w, h, W, H, margin) {
  if (Array.isArray(position)) return { x: position[0] * PT, y: position[1] * PT };
  const m = margin;
  const pos = position || 'bottom-left';
  const x = pos.includes('left') ? m : pos.includes('right') ? W - m - w : (W - w) / 2;
  const y = pos.startsWith('top') ? m : pos.startsWith('bottom') ? H - m - h : (H - h) / 2;
  return { x, y };
}
// paper box with the double rule shared by cartouche, key and scale bar
function furnitureBox(w, h, pal) {
  return `<rect width="${r1(w)}" height="${r1(h)}" fill="${pal.paper}" stroke="${pal.frame}" stroke-width=".8"/><rect x="2.2" y="2.2" width="${r1(w - 4.4)}" height="${r1(h - 4.4)}" fill="none" stroke="${pal.frame}" stroke-width=".35"/>`;
}
function niceKm(target) {
  const nice = [1, 2, 4, 5, 10, 20, 40, 50, 100, 200, 300, 400, 500, 1000, 2000];
  let best = nice[0];
  for (const v of nice) if (v <= target) best = v;
  return best;
}

// ---------------------------------------------------------------------------
// Render one spec -> SVG string
// ---------------------------------------------------------------------------
async function renderMap(spec, name, opt = {}) {
  const warnings = [];
  const warn = (m) => warnings.push(m);
  const id = spec.id || 'map-' + name.replace(/[^a-zA-Z0-9-]+/g, '-');
  const cls = (s) => `${id}-${s}`;
  const size = Array.isArray(spec.size) ? spec.size : [spec.size?.width ?? 190, spec.size?.height ?? 240];
  const W = size[0] * PT, H = size[1] * PT;
  const margin = (spec.margin ?? 4) * PT;
  const pal = { ...PALETTE, ...(spec.palette || {}) };
  if (spec.accent) pal.accent = color(PALETTE, spec.accent, spec.accent);
  const layers = { land: true, lakes: true, rivers: false, graticule: false, minorIslands: true, coast: 'halo', frame: true, ...(spec.layers || {}) };
  const tol = spec.simplify ?? 0.22;

  if (!spec.bbox || spec.bbox.length !== 4) throw new Error('spec.bbox [west, south, east, north] is required');
  const proj = makeProjection(spec.projection, spec.bbox, W, H, spec.fit || 'contain');
  const gb = frameGeoBounds(proj, W, H);
  const kmPt = kmPerPt(proj, W, H);
  const kmPerMm = kmPt * PT;
  const detail = spec.detail || (kmPerMm < 8 ? '10m' : '50m');

  const defs = []; const body = [];
  const css = new Map(); // class -> css text

  // ---- land ---------------------------------------------------------------
  let landPolys = [];
  if (layers.land) {
    landPolys = polygonsOf(await loadNE(`ne_${detail}_land`)).filter((p) => boundsHit(p.bounds, gb));
    if (detail === '10m' && layers.minorIslands) landPolys.push(...polygonsOf(await loadNE('ne_10m_minor_islands')).filter((p) => boundsHit(p.bounds, gb)));
  }
  const landGeo = { type: 'GeometryCollection', geometries: landPolys.map((p) => fixPolygon(p.rings)) };
  const landD = geoToPath(proj, landGeo, tol);
  const isLand = (xy) => { const c = proj.invert(xy); return !!c && landGeo.geometries.some((g, i) => boundsHit(landPolys[i].bounds, [c[0], c[1], c[0], c[1]]) && d3.geoContains(g, c)); };
  defs.push(`<path id="${cls('land')}" d="${landD}"/>`);
  defs.push(`<clipPath id="${cls('landclip')}"><use href="#${cls('land')}"/></clipPath>`);
  body.push(`<rect width="${r1(W)}" height="${r1(H)}" fill="${pal.sea}"/>`);

  // ---- shaded relief & sea-depth tint (raster) -------------------------------
  let relief = null;
  if (layers.relief) {
    const ro = typeof layers.relief === 'object' ? layers.relief : {};
    relief = await buildRelief({ proj, W, H, gb, kmPt, pal, ro, key: { size, bbox: spec.bbox, projection: spec.projection, fit: spec.fit, detail } });
    if (relief.sea) body.push(`<image href="data:image/jpeg;base64,${relief.sea}" width="${r2(W)}" height="${r2(H)}" preserveAspectRatio="none"/>`);
  }

  if (layers.graticule) {
    const step = layers.graticule === true ? (kmPerMm < 8 ? 2 : 5) : layers.graticule;
    const gd = geoToPath(proj, d3.geoGraticule().step([step, step]).extentMajor([[-180, -80], [180, 80]]).extentMinor([[-180, -80], [180, 80]])(), 0.1);
    body.push(`<path d="${gd}" fill="none" stroke="${pal.graticule}" stroke-width=".35" opacity=".7"/>`);
  }
  if (layers.coast === 'halo') {
    body.push(`<use href="#${cls('land')}" fill="none" stroke="${pal.seaHalo}" stroke-width="7" stroke-linejoin="round" opacity="${relief?.sea ? 0.35 : 0.45}"/>`);
    body.push(`<use href="#${cls('land')}" fill="none" stroke="${pal.seaHalo}" stroke-width="3.4" stroke-linejoin="round" opacity="${relief?.sea ? 0.7 : 0.85}"/>`);
  } else if (layers.coast === 'lines') {
    for (const [w, c] of [[8.4, pal.seaLine], [7.6, pal.sea], [4.6, pal.seaLine], [3.9, pal.sea]]) body.push(`<use href="#${cls('land')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`);
  }
  if (relief?.land) {
    body.push(`<use href="#${cls('land')}" fill="${pal.land}"/>`);
    body.push(`<image href="data:image/jpeg;base64,${relief.land}" width="${r2(W)}" height="${r2(H)}" preserveAspectRatio="none" clip-path="url(#${cls('landclip')})"/>`);
    body.push(`<use href="#${cls('land')}" fill="none" stroke="${pal.coast}" stroke-width=".45" stroke-linejoin="round"/>`);
  } else body.push(`<use href="#${cls('land')}" fill="${pal.land}" stroke="${pal.coast}" stroke-width=".45" stroke-linejoin="round"/>`);

  // ---- lakes & rivers -------------------------------------------------------
  if (layers.lakes) {
    const maxRank = layers.lakesMaxRank ?? (detail === '10m' ? 9 : 6);
    const lakes = polygonsOf(await loadNE(`ne_${detail}_lakes`), (p) => p.featurecla !== 'Reservoir' && (p.scalerank ?? 0) <= maxRank).filter((p) => boundsHit(p.bounds, gb));
    const d = geoToPath(proj, { type: 'GeometryCollection', geometries: lakes.map((p) => fixPolygon(p.rings)) }, tol);
    if (d) body.push(`<path d="${d}" fill="${pal.lake}" stroke="${pal.coast}" stroke-width=".35"/>`);
  }
  if (layers.rivers) {
    const ro = typeof layers.rivers === 'object' ? layers.rivers : {};
    const maxRank = ro.maxRank ?? (ro.names ? 99 : detail === '10m' ? 9 : 7);
    const names = ro.names ? new Set(ro.names) : null;
    const rdet = ro.detail || detail;
    const rivers = linesOf(await loadNE(`ne_${rdet}_rivers_lake_centerlines`), (p) => (p.featurecla === 'River' || (names && p.featurecla === 'Lake Centerline')) && (p.scalerank ?? 0) <= maxRank && (!names || names.has(p.name) || names.has(p.name_en)))
      .filter((p) => boundsHit(p.bounds, gb));
    const byW = new Map();
    for (const r of rivers) {
      const w = r.props.scalerank <= 3 ? 0.9 : r.props.scalerank <= 6 ? 0.7 : 0.5;
      if (!byW.has(w)) byW.set(w, []);
      byW.get(w).push(r.coords);
    }
    for (const [w, ls] of byW) {
      const d = geoToPath(proj, { type: 'MultiLineString', coordinates: ls }, tol);
      if (d) body.push(`<path d="${d}" fill="none" stroke="${pal.river}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
  }

  // ---- ancient coastline overrides ----------------------------------------
  const geoRing = (coords) => fixPolygon([[...coords, coords[0]]]);
  const shapeD = (item) => {
    if (item.smooth) {
      const pts = item.coords.map((c) => proj(c)).filter(Boolean);
      return bezPath(catmullBeziers(pts, typeof item.smooth === 'number' ? item.smooth : 0.5, true), true);
    }
    return geoToPath(proj, geoRing(item.coords), 0.1);
  };
  for (const c of spec.coast || []) {
    const d = shapeD(c);
    const fill = c.type === 'sea' ? pal.sea : pal.land;
    body.push(`<path d="${d}" fill="${fill}"${c.stroke === false ? '' : ` stroke="${pal.coast}" stroke-width=".45"`} stroke-linejoin="round"/>`);
  }

  // ---- areas ------------------------------------------------------------------
  const areaSwatch = [];
  (spec.areas || []).forEach((a, i) => {
    const c = color(pal, a.color || a.fill || 'accent', pal.accent);
    const d = shapeD(a);
    let fill;
    if (a.hatch) {
      const ang = typeof a.hatch === 'number' ? a.hatch : 45;
      const pid = cls('hatch' + i);
      defs.push(`<pattern id="${pid}" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V3.4" stroke="${c}" stroke-width="${a.hatchWidth ?? 0.8}" opacity="${a.opacity ?? 0.7}"/></pattern>`);
      fill = `fill="url(#${pid})"`;
    } else fill = `fill="${c}" fill-opacity="${a.opacity ?? 0.22}"`;
    const toLand = a.clipToLand ?? (a.clip !== 'none');
    const clip = toLand ? ` clip-path="url(#${cls('landclip')})"` : '';
    const edge = a.edge ?? 'line'; // "line" | "band" | "both" | "none"
    let g = `<path d="${d}" ${fill}/>`;
    if (edge === 'band' || edge === 'both') {
      // soft inner band: wide strokes clipped to the inside of the area
      const aid = cls('area' + i);
      defs.push(`<clipPath id="${aid}"><path d="${d}"/></clipPath>`);
      const bw = a.band ?? 7;
      g += `<g clip-path="url(#${aid})" fill="none" stroke="${c}" stroke-linejoin="round"><path d="${d}" stroke-width="${r2(bw * 2)}" stroke-opacity=".16"/><path d="${d}" stroke-width="${r2(bw)}" stroke-opacity=".22"/><path d="${d}" stroke-width="${r2(bw * 0.4)}" stroke-opacity=".3"/></g>`;
    }
    if (a.stroke !== false && edge !== 'none' && edge !== 'band') {
      const sc = color(pal, a.stroke || a.color || 'accent', c);
      const dash = a.dash === false ? '' : ` stroke-dasharray="${a.dash || (edge === 'both' ? '1.6 1.4' : '3 1.6')}"`;
      g += `<path d="${d}" fill="none" stroke="${sc}" stroke-width="${a.strokeWidth ?? (edge === 'both' ? 0.5 : 0.8)}" stroke-opacity=".85"${dash}/>`;
    }
    body.push(`<g${clip}>${g}</g>`);
    areaSwatch[i] = { fill, stroke: a.stroke === false || edge === 'none' ? null : color(pal, a.stroke || a.color || 'accent', c), dash: edge === 'band' ? null : a.dash === false ? null : (a.dash || '3 1.6'), band: edge === 'band' || edge === 'both' ? c : null };
  });

  // ---- obstacles for label placement ----------------------------------------
  const obstacles = []; // {box, w}
  const symbolsSVG = [];
  const frameBox = { x0: 2, y0: 2, x1: W - 2, y1: H - 2 };
  // gutter: a vertical band (spread fold) that labels, markers and furniture keep clear of
  let gutter = null;
  if (spec.gutter) {
    const g = spec.gutter === true ? {} : spec.gutter;
    const gw = (g.width_mm ?? 20) * PT;
    const gc = g.at === undefined || g.at === 'center' ? W / 2 : g.at * PT;
    gutter = { x0: gc - gw / 2, y0: -1e6, x1: gc + gw / 2, y1: 1e6 };
  }
  const inGutter = (b) => gutter && b.x1 > gutter.x0 && b.x0 < gutter.x1;
  const gutterShift = (b) => { // horizontal shift that takes box b clear of the gutter, towards its nearer side
    if (!inGutter(b)) return 0;
    const cx = (b.x0 + b.x1) / 2, gc = (gutter.x0 + gutter.x1) / 2;
    return cx < gc ? gutter.x0 - 1.5 - b.x1 : gutter.x1 + 1.5 - b.x0;
  };
  const placeF = (what, position, w, h) => {
    let { x, y } = placeBox(position, w, h, W, H, margin);
    const dx = gutterShift({ x0: x, x1: x + w });
    if (dx) { x += dx; warn(`${what} moved ${r1(dx / PT)} mm out of the gutter`); }
    return { x, y };
  };

  // ---- routes -------------------------------------------------------------------
  const routeSVG = []; const routeLabelSVG = [];
  (spec.routes || []).forEach((rt, ri) => {
    const c = color(pal, rt.color || 'route', pal.route);
    const width = rt.width ?? 1.3;
    const raw = rt.points.map((q) => Array.isArray(q) ? { c: q, stop: true } : { c: q.via || q.at, stop: !q.via });
    const P = raw.map((q) => proj(q.c));
    if (P.some((q) => !q)) warn(`route ${ri}: point outside projection`);
    let poly, vertexDist, d;
    if (rt.smooth !== false) {
      const segs = catmullBeziers(P, rt.tension ?? 0.5);
      d = bezPath(segs);
      const sm = sampleBeziers(segs, 20);
      poly = sm.map((s) => s.p);
      const L = cumLengths(poly);
      vertexDist = P.map((_, i) => L[Math.min(L.length - 1, i * 20)]);
    } else {
      poly = []; vertexDist = [0];
      for (let i = 0; i < raw.length - 1; i++) {
        const rings = geoToRings(proj, { type: 'LineString', coordinates: rt.geodesic === false ? [raw[i].c, raw[i + 1].c] : [raw[i].c, raw[i + 1].c] });
        const pts = rings.flatMap((r) => r.pts);
        poly.push(...(i ? pts.slice(1) : pts));
        vertexDist.push(cumLengths(poly).at(-1));
      }
      d = polyPath(poly);
    }
    const L = cumLengths(poly); const total = L.at(-1);
    const dash = rt.style === 'dashed' ? (rt.dash || '4.5 2.6') : rt.style === 'dotted' ? '0.01 2.6' : null;
    const cap = rt.style === 'dotted' ? 'round' : 'butt';
    if (rt.casing !== false) routeSVG.push(`<path d="${d}" fill="none" stroke="${pal.paper}" stroke-width="${r2(width + 1.6)}" stroke-opacity=".55" stroke-linejoin="round" stroke-linecap="round"/>`);
    const op = rt.opacity != null ? ` opacity="${rt.opacity}"` : '';
    routeSVG.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="${cap}"${dash ? ` stroke-dasharray="${dash}"` : ''}${op}/>`);
    // arrows
    const asz = rt.arrowSize ?? Math.max(0.85, width / 1.3);
    const arrows = rt.arrows ?? 'legs';
    const at = [];
    if (arrows === 'legs' || arrows === 'both') {
      const stops = raw.map((q, i) => q.stop ? vertexDist[i] : null).filter((v) => v != null);
      for (let i = 0; i < stops.length - 1; i++) if (stops[i + 1] - stops[i] > 14) at.push((stops[i] + stops[i + 1]) / 2);
    }
    if (typeof arrows === 'number') for (let s = arrows * PT / 2; s < total - 6; s += arrows * PT) at.push(s);
    if (arrows === 'end' || arrows === 'both') at.push(total - (rt.endGap ?? 0) - 5.6 * asz * 0.55);
    for (const s of at) { const { p, ang } = pointAt(poly, L, s); routeSVG.push(rt.opacity != null ? `<g${op}>${arrowHead(p[0], p[1], ang, c, asz)}</g>` : arrowHead(p[0], p[1], ang, c, asz)); }
    // sea routes: warn where the line crosses land (ignoring the coastal stops themselves)
    if (rt.atSea) {
      const stopsXY = raw.map((q, i) => q.stop ? P[i] : null).filter(Boolean);
      let run = null; const runs = [];
      for (let s = 0; s <= total; s += 2.5) {
        const { p } = pointAt(poly, L, s);
        const nearStop = stopsXY.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 6);
        const bad = !nearStop && isLand(p);
        if (bad && !run) run = p; else if (!bad && run) { runs.push([run, p]); run = null; }
      }
      for (const [a, b] of runs) {
        const ga = proj.invert(a), gb2 = proj.invert(b);
        warn(`route ${ri} crosses land near [${ga.map((v) => v.toFixed(2))}] → [${gb2.map((v) => v.toFixed(2))}]`);
      }
    }
    // obstacles along route
    for (let s = 0; s < total; s += 4) { const { p } = pointAt(poly, L, s); obstacles.push({ box: { x0: p[0] - 1.4, y0: p[1] - 1.4, x1: p[0] + 1.4, y1: p[1] + 1.4 }, w: 0.4 }); }
    // label along route
    if (rt.label) {
      const lab = typeof rt.label === 'string' ? { text: rt.label } : rt.label;
      const st = { font: 'serif', italic: true, size: lab.size ?? 7, weight: 400, spacing: lab.spacing ?? 0.04 };
      const tw = textWidth(lab.text, st);
      const mid = (lab.at ?? 0.5) * total;
      const sub = [];
      for (let s = mid - tw * 0.6; s <= mid + tw * 0.6; s += 2) sub.push(pointAt(poly, L, Math.max(0, Math.min(total, s))).p);
      if (sub.at(-1)[0] < sub[0][0]) sub.reverse();
      const off = (lab.offset ?? 3.2) + (lab.side === 'below' ? -st.size * 0.72 : 0);
      const sign = lab.side === 'below' ? -1 : 1;
      const shifted = sub.map((q, i) => {
        const a = sub[Math.max(0, i - 1)], b = sub[Math.min(sub.length - 1, i + 1)];
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        return [q[0] + Math.sin(ang) * off * sign * 1 , q[1] - Math.cos(ang) * off * sign];
      });
      const pid = cls('rl' + ri);
      defs.push(`<path id="${pid}" d="${polyPath(shifted)}"/>`);
      const k = styleClass({ ...st, color: lab.color || c }, true);
      routeLabelSVG.push(`<text class="${k} ${haloClass('land')}"><textPath href="#${pid}" startOffset="50%" text-anchor="middle">${esc(lab.text)}</textPath></text>`);
      const xs = shifted.map((q) => q[0]), ys = shifted.map((q) => q[1]);
      obstacles.push({ box: { x0: Math.min(...xs), y0: Math.min(...ys) - st.size * 0.8, x1: Math.max(...xs), y1: Math.max(...ys) + st.size * 0.3 }, w: 1.5 });
    }
  });

  // ---- text style classes ----------------------------------------------------
  function styleClass(st, keepCase) {
    const key = [st.font, st.weight || 400, st.italic ? 'i' : 'n', st.size, st.spacing || 0, st.color].join('|');
    if (!css.has(key)) {
      const k = cls('t' + css.size);
      const fill = color(pal, st.color, pal.ink);
      css.set(key, { k, rule: `font-family:${FONT[st.font]};font-size:${st.size}px;font-weight:${st.weight || 400};font-style:${st.italic ? 'italic' : 'normal'};fill:${fill}${st.spacing ? `;letter-spacing:${r2(st.spacing * st.size)}px` : ''}` });
    }
    return css.get(key).k;
  }
  function haloClass(where) {
    const k = cls(where === 'sea' ? 'hs' : where === 'paper' ? 'hp' : 'hl');
    const c = where === 'sea' ? pal.sea : where === 'paper' ? pal.paper : relief ? pal.haloLand : pal.land;
    const soft = !!relief; // over shaded relief a full-strength flat halo shows as a patch
    if (!css.has(k)) css.set(k, { k, rule: `paint-order:stroke;stroke:${c};stroke-width:${where === 'sea' ? 2.6 : soft ? 2.2 : 2.4}px;stroke-linejoin:round;stroke-opacity:${soft ? (where === 'sea' ? 0.75 : 0.62) : 0.92}` });
    return k;
  }

  // ---- markers (standalone symbols & badges) ---------------------------------
  for (const m of spec.markers || []) {
    const p = proj([m.lon, m.lat]); if (!p) continue;
    const x = p[0] + (m.dx || 0) * PT, y = p[1] + (m.dy || 0) * PT;
    const type = m.type || (m.n != null ? 'badge' : 'dot');
    symbolsSVG.push(symbolSVG(type, x, y, pal, { n: m.n, color: color(pal, m.color, undefined) }));
    const r = SYMBOL_R[type] || 2;
    obstacles.push({ box: { x0: x - r, y0: y - r, x1: x + r, y1: y + r }, w: 3 });
  }

  // ---- labels: build -----------------------------------------------------------
  const labels = (spec.labels || []).map((l, idx) => {
    const kind = l.kind || 'city';
    const base = KIND[kind] || KIND.city;
    const st = { ...base };
    for (const k of ['font', 'weight', 'italic', 'size', 'color', 'upper', 'spacing']) if (l[k] != null) st[k] = l[k];
    const text = l.text ?? l.name;
    const p0 = proj([l.lon, l.lat]);
    if (!p0) { warn(`label "${text}" outside projection`); return null; }
    let sym = l.symbol === undefined ? (l.badge != null ? 'badge' : base.symbol) : (l.symbol === 'none' ? null : l.symbol);
    const sx = p0[0] + (l.symbolDx || 0) * PT, sy = p0[1] + (l.symbolDy || 0) * PT;
    const lines = String(text).split('\n').map((t) => ({ t: st.upper ? t.toUpperCase() : t, st }));
    if (l.sub) {
      const sst = { ...st, size: l.subSize ?? r2(st.size * 0.86), weight: 400, italic: st.font === 'serif' ? !st.italic : true, upper: false, spacing: 0, color: l.subColor || (st.color === 'ink' ? 'inkSoft' : st.color) };
      for (const t of String(l.sub).split('\n')) lines.push({ t, st: sst });
    }
    // block metrics
    let y = 0; const ls = [];
    lines.forEach((ln, i) => {
      const s = ln.st.size;
      y += i === 0 ? s * 0.72 : s * (l.leading ?? 1.12);
      ls.push({ ...ln, w: textWidth(ln.t, ln.st), base: y });
    });
    const bh = y + lines.at(-1).st.size * 0.22;
    const bw = Math.max(...ls.map((q) => q.w));
    return { l, idx, kind, st, sym, sx, sy, p0, lines: ls, bw, bh, priority: l.priority ?? base.priority, preferSea: l.preferSea ?? (kind === 'island'), pos: l.pos || base.pos, gap: (l.gap ?? base.gap ?? 1.4) };
  }).filter(Boolean);

  // symbols are obstacles for every label
  for (const L of labels) {
    if (!L.sym) continue;
    const r = SYMBOL_R[L.sym] || 2;
    const color_ = L.l.badgeColor ? color(pal, L.l.badgeColor) : L.sym === 'badge' && L.kind === 'battle' ? pal.battle : undefined;
    symbolsSVG.push(symbolSVG(L.sym, L.sx, L.sy, pal, { n: L.l.badge, color: color_ ?? (L.l.symbolColor ? color(pal, L.l.symbolColor) : undefined) }));
    obstacles.push({ box: { x0: L.sx - r, y0: L.sy - r, x1: L.sx + r, y1: L.sy + r }, w: 3, owner: L });
  }

  if (gutter) {
    for (const L of labels) if (L.sym) { const r = SYMBOL_R[L.sym] || 2; if (inGutter({ x0: L.sx - r, x1: L.sx + r })) warn(`symbol of "${L.lines[0].t}" sits in the gutter (fixed by its coordinates)`); }
    for (const m of spec.markers || []) { const q = proj([m.lon, m.lat]); if (q && inGutter({ x0: q[0] - 4, x1: q[0] + 4 })) warn(`marker ${m.n ?? m.type} sits in the gutter`); }
  }
  // furniture boxes (legend, scale bar, cartouche, inset) are computed first so labels avoid them
  const furniture = [];
  const furnitureSVG = [];

  // ---- cartouche ------------------------------------------------------------------
  if (spec.cartouche) {
    const ct = spec.cartouche;
    const tst = { font: 'display', weight: 600, size: ct.size ?? 18, spacing: 0.02 };
    const sst = { font: 'serif', italic: true, size: ct.subtitleSize ?? 7.6, weight: 400 };
    const titleLines = String(ct.title).split('\n');
    const subLines = ct.subtitle ? String(ct.subtitle).split('\n') : [];
    const pad = 9;
    const w = Math.max(...titleLines.map((t) => textWidth(t, tst)), ...subLines.map((t) => textWidth(t, sst))) + pad * 2;
    const h = pad + titleLines.length * tst.size * 0.95 + (subLines.length ? 7 + subLines.length * sst.size * 1.25 : 0) + pad * 0.8;
    const { x, y } = placeF('cartouche', ct.position || 'top-left', w, h);
    const tk = styleClass({ ...tst, color: 'ink' }), sk = styleClass({ ...sst, color: 'inkSoft' });
    let s = `<g transform="translate(${r1(x)} ${r1(y)})">${furnitureBox(w, h, pal)}`;
    let ty = pad + tst.size * 0.72;
    for (const t of titleLines) { s += `<text class="${tk}" x="${r1(w / 2 + tst.spacing * tst.size / 2)}" y="${r1(ty)}" text-anchor="middle">${esc(t)}</text>`; ty += tst.size * 0.95; }
    if (subLines.length) {
      const ry = ty - tst.size * 0.95 + tst.size * 0.22 + 3.5;
      s += `<path d="M${r1(w / 2 - 14)} ${r1(ry)}H${r1(w / 2 + 14)}" stroke="${pal.accent}" stroke-width="1"/>`;
      let sy = ry + 3.5 + sst.size * 0.9;
      for (const t of subLines) { s += `<text class="${sk}" x="${r1(w / 2)}" y="${r1(sy)}" text-anchor="middle">${esc(t)}</text>`; sy += sst.size * 1.25; }
    }
    furnitureSVG.push(s + '</g>');
    furniture.push({ x0: x, y0: y, x1: x + w, y1: y + h });
  }

  // ---- legend ---------------------------------------------------------------------
  if (spec.legend !== false) {
    const lg = spec.legend || {};
    let items = lg.items;
    if (!items) {
      items = [];
      (spec.routes || []).forEach((r, i) => { if (r.legend) items.push({ route: i }); });
      (spec.areas || []).forEach((a, i) => { if (a.legend) items.push({ area: i }); });
      const seen = new Set();
      for (const L of labels) if (L.sym && L.sym !== 'badge' && !seen.has(L.sym) && LEGEND_TEXT[L.sym]) { seen.add(L.sym); items.push({ symbol: L.sym }); }
    }
    if (items.length || lg.note) {
      const ist = { font: 'sans', size: lg.size ?? 7, weight: 400 };
      const tst = { font: 'sans', size: 6.8, weight: 600, spacing: 0.14 };
      const nst = { font: 'serif', italic: true, size: lg.noteSize ?? 6.6, weight: 400 };
      const sw = 20, gapX = 5, rowH = ist.size * 1.65, pad = 8;
      const rows = items.map((it) => {
        let text = it.text;
        if (it.route != null) text ??= spec.routes[it.route]?.legend;
        if (it.area != null) text ??= spec.areas[it.area]?.legend;
        if (it.symbol) text ??= LEGEND_TEXT[it.symbol];
        const tl = String(text ?? '').split('\n');
        return { it, tl, w: Math.max(...tl.map((t) => textWidth(t, ist))) };
      });
      const title = lg.title === undefined ? 'Key' : lg.title;
      let w = lg.width ? lg.width * PT : Math.max(title ? textWidth(title.toUpperCase(), tst) : 0, ...rows.map((r) => sw + gapX + r.w)) + pad * 2;
      const noteLines = lg.note ? wrapText(lg.note, nst, w - pad * 2) : [];
      let h = pad + (title ? tst.size + 5 : 0) + rows.reduce((a, r) => a + rowH + (r.tl.length - 1) * ist.size * 1.15, 0) + (noteLines.length ? 3 + noteLines.length * nst.size * 1.3 : 0) + pad * 0.55;
      const { x, y } = placeF('legend', lg.position || 'bottom-left', w, h);
      const ik = styleClass({ ...ist, color: 'ink' }), tk = styleClass({ ...tst, color: 'inkSoft' }), nk = styleClass({ ...nst, color: 'inkSoft' });
      let s = `<g transform="translate(${r1(x)} ${r1(y)})">${furnitureBox(w, h, pal)}`;
      let cy = pad;
      if (title) { s += `<text class="${tk}" x="${pad}" y="${r1(cy + tst.size * 0.72)}">${esc(title.toUpperCase())}</text>`; cy += tst.size + 5; }
      for (const r of rows) {
        const it = r.it; const mid = cy + rowH / 2 - 0.6; const sx = pad + sw / 2;
        if (it.route != null) {
          const rt = spec.routes[it.route]; const c = color(pal, rt.color || 'route', pal.route); const wd = rt.width ?? 1.3;
          const dash = rt.style === 'dashed' ? (rt.dash || '4.5 2.6') : rt.style === 'dotted' ? '0.01 2.6' : null;
          s += `<path d="M${pad} ${r1(mid)}H${pad + sw - 3}" stroke="${c}" stroke-width="${wd}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="${rt.style === 'dotted' ? 'round' : 'butt'}"/>` + arrowHead(pad + sw - 3, mid, 0, c, rt.arrowSize ?? Math.max(0.85, wd / 1.3));
        } else if (it.area != null) {
          const a = areaSwatch[it.area];
          s += `<rect x="${pad + 2}" y="${r1(mid - 4)}" width="${sw - 4}" height="8" ${a.fill}${a.stroke ? ` stroke="${a.stroke}" stroke-width="${a.band ? 0.5 : 0.8}"${a.dash ? ` stroke-dasharray="${a.dash}"` : ''}` : ''}/>`;
          if (a.band) s += `<rect x="${pad + 3.2}" y="${r1(mid - 2.8)}" width="${sw - 6.4}" height="5.6" fill="none" stroke="${a.band}" stroke-width="2.4" stroke-opacity=".3"/>`;
        } else if (it.badge != null) {
          s += symbolSVG('badge', sx, mid, pal, { n: it.badge, color: it.color ? color(pal, it.color) : undefined });
        } else if (it.line) {
          s += `<path d="M${pad} ${r1(mid)}H${pad + sw}" stroke="${color(pal, it.line.color || 'route')}" stroke-width="${it.line.width ?? 1.2}"${it.line.dash ? ` stroke-dasharray="${it.line.dash}"` : ''}/>`;
        } else if (it.symbol) {
          s += symbolSVG(it.symbol, sx, mid, pal, { n: it.n ?? '1', color: it.color ? color(pal, it.color) : undefined });
        }
        let ty = mid + ist.size * 0.33 - (r.tl.length - 1) * ist.size * 1.15 / 2;
        for (const t of r.tl) { s += `<text class="${ik}" x="${r1(pad + sw + gapX)}" y="${r1(ty)}">${esc(t)}</text>`; ty += ist.size * 1.15; }
        cy += rowH + (r.tl.length - 1) * ist.size * 1.15;
      }
      if (noteLines.length) {
        cy += 3;
        s += `<path d="M${pad} ${r1(cy - 2)}H${r1(w - pad)}" stroke="${pal.frame}" stroke-width=".3" opacity=".6"/>`;
        for (const t of noteLines) { cy += nst.size * 1.3; s += `<text class="${nk}" x="${pad}" y="${r1(cy - nst.size * 0.3)}">${esc(t)}</text>`; }
      }
      furnitureSVG.push(s + '</g>');
      furniture.push({ x0: x, y0: y, x1: x + w, y1: y + h });
    }
  }

  // ---- scale bar -----------------------------------------------------------------
  if (spec.scalebar !== false) {
    const sb = spec.scalebar || {};
    const km = sb.km || niceKm(Math.min(W * 0.13, 150) * kmPt);
    const len = km / kmPt;
    const st = { font: 'sans', size: 6.6, weight: 400 };
    const k = styleClass({ ...st, color: 'ink' });
    const h = 3, pad = 7;
    const tail = textWidth(' km', st);
    const miW = sb.miles ? (niceKm(km * 0.621371) / 0.621371) / kmPt + textWidth(' 0000 miles', st) : 0;
    const bw = Math.max(len + tail + 4, miW) + pad * 2, bh = 22 + (sb.miles ? 12 : 0);
    const { x, y } = placeF('scale bar', sb.position || 'bottom-right', bw, bh);
    let s = `<g transform="translate(${r1(x)} ${r1(y)})">${sb.box === false ? '' : furnitureBox(bw, bh, pal)}`;
    const by = 15;
    const n = 4;
    for (let i = 0; i < n; i++) s += `<rect x="${r1(pad + (len * i) / n)}" y="${by - h}" width="${r1(len / n)}" height="${h}" fill="${i % 2 ? pal.paper : pal.ink}" stroke="${pal.ink}" stroke-width=".4"/>`;
    const lab = (v, xx, anchor = 'middle') => `<text class="${k}" x="${r1(xx)}" y="${by - h - 2}" text-anchor="${anchor}">${v}</text>`;
    s += lab(0, pad) + lab(km / 2, pad + len / 2) + lab(km, pad + len) + `<text class="${k}" x="${r1(pad + len + textWidth(String(km), st) / 2 + 1.5)}" y="${by - h - 2}">km</text>`;
    if (sb.miles) {
      const mi = niceKm(km * 0.621371); const ml = (mi / 0.621371) / kmPt; const my = by + 10;
      s += `<path d="M${pad} ${my}H${r1(pad + ml)}M${pad} ${my - 2}V${my}M${r1(pad + ml)} ${my - 2}V${my}" stroke="${pal.ink}" stroke-width=".5" fill="none"/><text class="${k}" x="${r1(pad + ml + 3)}" y="${my + 1}">${mi} miles</text>`;
    }
    furnitureSVG.push(s + '</g>');
    furniture.push({ x0: x, y0: y, x1: x + bw, y1: y + bh });
  }

  // ---- inset locator ---------------------------------------------------------------
  if (spec.inset) {
    const ins = spec.inset;
    const iw = (ins.size?.[0] ?? 40) * PT, ih = (ins.size?.[1] ?? 30) * PT;
    const { x, y } = placeF('inset', ins.position || 'top-right', iw, ih);
    const ip = makeProjection(ins.projection || 'conicEqualArea', ins.bbox, iw, ih, 'cover');
    const ikm = kmPerPt(ip, iw, ih) * PT;
    const idet = ins.detail || (ikm > 25 ? '110m' : '50m');
    const igb = frameGeoBounds(ip, iw, ih);
    const ipolys = polygonsOf(await loadNE(`ne_${idet}_land`)).filter((p) => boundsHit(p.bounds, igb));
    const id_ = geoToPath(ip, { type: 'GeometryCollection', geometries: ipolys.map((p) => fixPolygon(p.rings)) }, 0.3);
    // main frame outline in the inset
    const outline = [];
    for (let i = 0; i <= 20; i++) outline.push([W * i / 20, 0]);
    for (let i = 0; i <= 20; i++) outline.push([W, H * i / 20]);
    for (let i = 20; i >= 0; i--) outline.push([W * i / 20, H]);
    for (let i = 20; i >= 0; i--) outline.push([0, H * i / 20]);
    const op = outline.map((q) => ip(proj.invert(q))).filter(Boolean);
    let s = `<g transform="translate(${r1(x)} ${r1(y)})"><rect width="${r1(iw)}" height="${r1(ih)}" fill="${pal.sea}"/><path d="${id_}" fill="${pal.land}" stroke="${pal.coast}" stroke-width=".3"/>`;
    s += `<path d="${polyPath(op, true)}" fill="${pal.accent}" fill-opacity=".15" stroke="${pal.accent}" stroke-width="1"/>`;
    for (const il of ins.labels || []) {
      const q = ip([il.lon, il.lat]); if (!q) continue;
      const st = { ...(KIND[il.kind || 'region']), size: il.size ?? 5.6 };
      const t = st.upper ? il.text.toUpperCase() : il.text;
      s += `<text class="${styleClass(st)}" x="${r1(q[0] + (st.spacing || 0) * st.size / 2)}" y="${r1(q[1])}" text-anchor="middle">${esc(t)}</text>`;
    }
    s += `<rect width="${r1(iw)}" height="${r1(ih)}" fill="none" stroke="${pal.frame}" stroke-width=".8"/></g>`;
    furnitureSVG.push(s);
    furniture.push({ x0: x, y0: y, x1: x + iw, y1: y + ih });
  }
  for (const f of furniture) obstacles.push({ box: padBox(f, 2), w: 5 });

  // ---- labels: place ----------------------------------------------------------------
  const placed = []; // boxes of placed labels
  const POS = ['E', 'W', 'NE', 'SE', 'NW', 'SW', 'N', 'S'];
  function candidate(L, pos) {
    const r = L.sym ? (SYMBOL_R[L.sym] || 2) : 0;
    const g = r + L.gap;
    const { sx: x, sy: y, bw, bh } = L;
    const single = L.lines.length === 1;
    const midTop = single ? y - L.lines[0].st.size * 0.39 : y - bh / 2;
    let x0, y0, anchor;
    switch (pos) {
      case 'E': x0 = x + g; y0 = midTop; anchor = 'start'; break;
      case 'W': x0 = x - g - bw; y0 = midTop; anchor = 'end'; break;
      case 'NE': x0 = x + g * 0.7; y0 = y - g * 0.7 - bh; anchor = 'start'; break;
      case 'SE': x0 = x + g * 0.7; y0 = y + g * 0.7; anchor = 'start'; break;
      case 'NW': x0 = x - g * 0.7 - bw; y0 = y - g * 0.7 - bh; anchor = 'end'; break;
      case 'SW': x0 = x - g * 0.7 - bw; y0 = y + g * 0.7; anchor = 'end'; break;
      case 'N': x0 = x - bw / 2; y0 = y - g - bh; anchor = 'middle'; break;
      case 'S': x0 = x - bw / 2; y0 = y + g; anchor = 'middle'; break;
      default: x0 = x - bw / 2; y0 = y - bh / 2; anchor = 'middle';
    }
    x0 += (L.l.dx || 0) * PT; y0 += (L.l.dy || 0) * PT;
    if (L.l.anchor) anchor = L.l.anchor;
    return { pos, x0, y0, anchor, box: { x0, y0, x1: x0 + bw, y1: y0 + bh } };
  }
  function cost(box, L, ord) {
    let c = ord * 0.6;
    const b = padBox(box, 0.8);
    for (const p of placed) c += boxOverlap(b, p.box) * 4;
    for (const o of obstacles) if (o.owner !== L) c += boxOverlap(b, o.box) * o.w;
    if (L.preferSea) { const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2; if (isLand([cx, cy])) c += 25; }
    const inside = boxOverlap(box, frameBox); c += ((box.x1 - box.x0) * (box.y1 - box.y0) - inside) * 8;
    if (gutter) c += boxOverlap(box, gutter) * 12;
    return c;
  }
  const order = labels.slice().sort((a, b) => ((b.pos === 'C') - (a.pos === 'C')) || (b.priority - a.priority) || (a.idx - b.idx));
  const textSVG = []; const leaderSVG = []; const debugSVG = [];
  let tpN = 0;
  for (const L of order) {
    const l = L.l;
    let ch;
    // curved / path / rotated labels (single line, centred)
    if (l.curve || l.path) {
      const ln = L.lines[0]; const st = ln.st; const s = st.size;
      let pts;
      if (l.path) {
        pts = l.path.map((c) => proj(c)).filter(Boolean);
        pts = sampleBeziers(catmullBeziers(pts, 0.5), 12).map((q) => q.p);
        if (pts.at(-1)[0] < pts[0][0]) pts.reverse();
      } else {
        const th = l.curve * deg; const Larc = ln.w + s * 3; const R = Larc / Math.abs(th);
        const cx = L.sx + (l.dx || 0) * PT, by = L.sy + (l.dy || 0) * PT + s * 0.33;
        pts = [];
        for (let i = 0; i <= 24; i++) {
          const a = -Math.abs(th) / 2 + Math.abs(th) * i / 24;
          pts.push(th > 0 ? [cx + R * Math.sin(a), by + R - R * Math.cos(a)] : [cx + R * Math.sin(a), by - R + R * Math.cos(a)]);
        }
        if (l.rotate) {
          const ra = l.rotate * deg, ox = cx, oy = by - s * 0.33;
          pts = pts.map(([px, py]) => [ox + (px - ox) * Math.cos(ra) - (py - oy) * Math.sin(ra), oy + (px - ox) * Math.sin(ra) + (py - oy) * Math.cos(ra)]);
        }
      }
      const pid = cls('tp' + tpN++);
      defs.push(`<path id="${pid}" d="${polyPath(pts)}"/>`);
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const box = { x0: Math.min(...xs), y0: Math.min(...ys) - s * 0.75, x1: Math.max(...xs), y1: Math.max(...ys) + s * 0.25 };
      const halo = L.kind === 'sea' || l.halo === 'sea' ? 'sea' : l.halo || (isLand([(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2]) ? 'land' : 'sea');
      const k = styleClass(st);
      const off = l.path ? ` dy="${r2(s * 0.33)}"` : '';
      textSVG.push(`<text class="${k}${l.halo === false ? '' : ' ' + haloClass(halo)}"${off}><textPath href="#${pid}" startOffset="50%" text-anchor="middle">${esc(ln.t)}</textPath></text>`);
      if (inGutter(box)) warn(`label "${ln.t}" (curved/path) lies in the gutter; move its path`);
      placed.push({ box, L });
      if (opt.debug) debugSVG.push(`<rect x="${r1(box.x0)}" y="${r1(box.y0)}" width="${r1(box.x1 - box.x0)}" height="${r1(box.y1 - box.y0)}" fill="none" stroke="red" stroke-width=".3"/>`);
      continue;
    }
    const cands = L.pos ? [L.pos] : POS;
    let best = null;
    cands.forEach((pos, ord) => {
      const c = candidate(L, pos);
      let box = c.box;
      if (l.rotate) {
        const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, a = Math.abs(l.rotate * deg);
        const hw = (L.bw * Math.cos(a) + L.bh * Math.sin(a)) / 2, hh = (L.bw * Math.sin(a) + L.bh * Math.cos(a)) / 2;
        box = { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh };
      }
      const sc = cost(box, L, ord);
      if (!best || sc < best.sc) best = { ...c, box, sc };
    });
    if (inGutter(best.box) && l.gutter !== false) {
      // fixed or crowded labels: slide sideways out of the fold
      const dx = gutterShift(best.box);
      const nb = { ...best.box, x0: best.box.x0 + dx, x1: best.box.x1 + dx };
      if (!L.sym || L.pos === 'C' || Math.abs(dx) < 30) best = { ...best, x0: best.x0 + dx, box: nb };
    }
    if (inGutter(best.box)) warn(`label "${L.lines.map((q) => q.t).join(' ')}" could not be moved clear of the gutter`);
    ch = best;
    const hard = placed.reduce((a, p) => a + boxOverlap(best.box, p.box), 0) + obstacles.reduce((a, o) => a + (o.w >= 3 && o.owner !== L ? boxOverlap(best.box, o.box) : 0), 0);
    if (hard > 3 && !L.l.allowOverlap) warn(`label "${L.lines.map((q) => q.t).join(' ')}" overlaps another label or symbol (${hard.toFixed(0)} pt², pos ${best.pos})`);
    placed.push({ box: best.box, L });
    // render
    const bx = ch.x0, by = ch.y0;
    const ax = ch.anchor === 'start' ? bx : ch.anchor === 'end' ? bx + L.bw : bx + L.bw / 2;
    const center = [(ch.box.x0 + ch.box.x1) / 2, (ch.box.y0 + ch.box.y1) / 2];
    const halo = l.halo || (L.kind === 'sea' ? 'sea' : isLand(center) ? 'land' : 'sea');
    const rot = l.rotate ? ` transform="rotate(${l.rotate} ${r1(center[0])} ${r1(center[1])})"` : '';
    const groups = [];
    for (const ln of L.lines) {
      const sp = (ln.st.spacing || 0) * ln.st.size;
      const xx = ch.anchor === 'middle' ? ax + sp / 2 : ch.anchor === 'end' ? ax + sp : ax;
      groups.push(`<text class="${styleClass(ln.st)}${l.halo === false ? '' : ' ' + haloClass(halo)}" x="${r1(xx)}" y="${r1(by + ln.base)}"${ch.anchor !== 'start' ? ` text-anchor="${ch.anchor}"` : ''}${rot}>${esc(ln.t)}</text>`);
    }
    textSVG.push(groups.join(''));
    if (l.leader) {
      const r = L.sym ? (SYMBOL_R[L.sym] || 2) + 0.6 : 0;
      const tx = Math.max(ch.box.x0, Math.min(L.sx, ch.box.x1)), ty = Math.max(ch.box.y0 - 0.5, Math.min(L.sy, ch.box.y1));
      const dd = Math.hypot(tx - L.sx, ty - L.sy);
      if (dd > r + 1) {
        const ux = (tx - L.sx) / dd, uy = (ty - L.sy) / dd;
        leaderSVG.push(`<path d="M${r1(L.sx + ux * r)} ${r1(L.sy + uy * r)}L${r1(tx - ux * 0.8)} ${r1(ty - uy * 0.8)}" stroke="${pal.inkSoft}" stroke-width=".45"/>`);
      }
    }
    if (opt.debug) debugSVG.push(`<rect x="${r1(ch.box.x0)}" y="${r1(ch.box.y0)}" width="${r1(L.bw)}" height="${r1(L.bh)}" fill="none" stroke="red" stroke-width=".3"/>`);
  }

  // ---- assemble ---------------------------------------------------------------------
  const title = spec.title || spec.cartouche?.title?.replace(/\n/g, ' ') || name;
  const styleText = [...css.values()].map((c) => `#${id} .${c.k}{${c.rule}}`).join('\n');
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" id="${id}" class="wds-map" viewBox="0 0 ${r2(W)} ${r2(H)}" width="${size[0]}mm" height="${size[1]}mm" role="img" aria-labelledby="${cls('title')}">`,
    `<title id="${cls('title')}">${esc(title)}</title>`,
    spec.description ? `<desc>${esc(spec.description)}</desc>` : '',
    `<style>\n${styleText}\n</style>`,
    `<defs><clipPath id="${cls('frame')}"><rect width="${r2(W)}" height="${r2(H)}"/></clipPath>${defs.join('')}</defs>`,
    `<g clip-path="url(#${cls('frame')})">`,
    body.join('\n'),
    `<g>${routeSVG.join('')}</g>`,
    `<g>${routeLabelSVG.join('')}</g>`,
    `<g>${leaderSVG.join('')}</g>`,
    `<g>${symbolsSVG.join('')}</g>`,
    `<g>${textSVG.join('\n')}</g>`,
    debugSVG.join('') + (opt.debug && gutter ? `<rect x="${r1(gutter.x0)}" y="0" width="${r1(gutter.x1 - gutter.x0)}" height="${r1(H)}" fill="red" fill-opacity=".08"/>` : ''),
    `<g>${furnitureSVG.join('\n')}</g>`,
    `</g>`,
    layers.frame ? `<rect x=".4" y=".4" width="${r2(W - 0.8)}" height="${r2(H - 0.8)}" fill="none" stroke="${pal.frame}" stroke-width=".8"/>` : '',
    `</svg>`,
  ].filter(Boolean).join('\n');
  return { svg, warnings, info: { detail, projection: proj._type, kmPerMm: r2(kmPerMm), W, H } };
}

// ---------------------------------------------------------------------------
// PNG preview through Chromium with the book's fonts
// ---------------------------------------------------------------------------
async function loadPlaywright() {
  try { return await import('playwright'); } catch { /* not resolvable from here */ }
  const dirs = [...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)];
  try { dirs.push(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim()); } catch { /* ignore */ }
  for (const d of dirs) {
    const f = path.join(d, 'playwright', 'index.mjs');
    if (fs.existsSync(f)) return import(pathToFileURL(f).href);
  }
  throw new Error('playwright not found (needed only for --png)');
}
const FONT_CSS = ['source-sans-3/400.css', 'source-sans-3/400-italic.css', 'source-sans-3/600.css', 'source-sans-3/700.css',
  'source-serif-4/400.css', 'source-serif-4/400-italic.css', 'source-serif-4/600-italic.css',
  'cormorant-garamond/500-italic.css', 'cormorant-garamond/600.css'];
async function renderPNGs(jobs, scale = 2) {
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  try {
    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
    for (const { name, svgFile } of jobs) {
      const links = FONT_CSS.map((c) => `<link rel="stylesheet" href="${pathToFileURL(path.join(ROOT, 'node_modules', '@fontsource', c)).href}">`).join('');
      const html = `<!doctype html><html><head><meta charset="utf-8">${links}<style>body{margin:0;background:#fff}svg{display:block}</style></head><body>${fs.readFileSync(svgFile, 'utf8')}</body></html>`;
      const htmlFile = path.join(PREVIEW_DIR, name + '.html');
      fs.writeFileSync(htmlFile, html);
      const page = await browser.newPage({ deviceScaleFactor: scale });
      await page.goto(pathToFileURL(htmlFile).href);
      await page.evaluate(async () => {
        const fams = ["400 10px 'Source Sans 3'", "italic 400 10px 'Source Sans 3'", "600 10px 'Source Sans 3'", "700 10px 'Source Sans 3'", "400 10px 'Source Serif 4'", "italic 400 10px 'Source Serif 4'", "600 10px 'Cormorant Garamond'"];
        await Promise.all(fams.map((f) => document.fonts.load(f)));
        await document.fonts.ready;
      });
      const out = path.join(PREVIEW_DIR, name + '.png');
      await page.locator('svg').first().screenshot({ path: out });
      await page.close();
      fs.unlinkSync(htmlFile);
      console.log(`  preview ${path.relative(ROOT, out)}`);
    }
  } finally { await browser.close(); }
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')).map((a) => a.split('=')[0]));
  let files = args.filter((a) => !a.startsWith('--'));
  if (flags.has('--all')) files = fs.readdirSync(path.join(ROOT, 'maps')).filter((f) => f.endsWith('.json')).map((f) => path.join(ROOT, 'maps', f));
  if (!files.length) { console.error('usage: node tools/map.mjs maps/NAME.json [--png [--scale=N]] [--debug] | --all [--png]'); process.exit(1); }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const jobs = [];
  for (const f of files) {
    const file = path.resolve(f);
    const name = path.basename(file, '.json');
    const spec = JSON.parse(fs.readFileSync(file, 'utf8'));
    const t0 = Date.now();
    const { svg, warnings, info } = await renderMap(spec, name, { debug: flags.has('--debug') });
    const out = path.join(OUT_DIR, name + '.svg');
    fs.writeFileSync(out, svg);
    console.log(`map ${name}: ${path.relative(ROOT, out)} ${(svg.length / 1024).toFixed(0)} KB, ${info.projection}, NE ${info.detail}, ${info.kmPerMm} km/mm, ${Date.now() - t0} ms`);
    for (const w of warnings) console.log(`  warning: ${w}`);
    jobs.push({ name, svgFile: out });
  }
  if (flags.has('--png')) {
    const sc = args.find((a) => a.startsWith('--scale='));
    await renderPNGs(jobs, sc ? +sc.split('=')[1] : 2);
  }
}
main().catch((e) => { console.error(e.stack || String(e)); process.exit(1); });

#!/usr/bin/env node
// Image-sourcing tool for "Wine-Dark Sea".
// Find openly licensed images (Wikimedia Commons, The Met, Cleveland Museum of Art),
// look at candidates on contact sheets, download the chosen ones and record licence/credit
// data in assets/images.json. See tools/IMAGES.md for the workflow.
//
//   node tools/img.mjs search <commons|met|cma> "<query>" [--limit 20] [--sheet] [--min 1200] [--dept 13] [--type Ceramic]
//   node tools/img.mjs add <id> --commons "File:Name.jpg" | --met <objectID> | --cma <id> | --url <url> --title .. --author .. --license .. --license-url .. --source ..
//        [--crop x,y,w,h] [--max 2600] [--replace] [--force] [--note ".."]
//   node tools/img.mjs fetch [--all]        re-download manifest entries whose file is missing
//   node tools/img.mjs show <id> | list | remove <id> | credits [--ids] [--urls]
//   node tools/img.mjs view <id | N | commons:File:X.jpg | met:123 | cma:123>
//   node tools/img.mjs info commons "File:A.jpg" "File:B.jpg" ...   (batched metadata lookup)

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'assets/images.json');
const IMG_DIR = path.join(ROOT, 'assets/img');
const CACHE = path.join(ROOT, 'tools/cache');
const UA = 'WineDarkSeaBook/0.1 (personal educational book project)';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const MET_API = 'https://collectionapi.metmuseum.org/public/collection';
const CMA_API = 'https://openaccess-api.clevelandart.org/api/artworks';
const DAY = 24 * 3600 * 1000;
const DEFAULT_MAX = 2600;

class UserError extends Error {}
const die = (msg) => { throw new UserError(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.error(...a);

// ---------------------------------------------------------------------------
// argument parsing
function parseArgs(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) { opt[a.slice(2, eq)] = a.slice(eq + 1); continue; }
      const k = a.slice(2), next = argv[i + 1];
      if (!BOOL_FLAGS.has(k) && next !== undefined && !next.startsWith('--')) { opt[k] = next; i++; } else opt[k] = true;
    } else pos.push(a);
  }
  return { pos, opt };
}
const BOOL_FLAGS = new Set(['sheet', 'replace', 'force', 'all', 'ids', 'urls', 'highlight', 'no-cache']);

// ---------------------------------------------------------------------------
// HTTP: global fetch first; if it cannot connect (e.g. proxy not honoured), fall back to curl,
// which reads HTTPS_PROXY and the CA bundle itself. Throttling per host (also across processes,
// via a timestamp file), Retry-After, exponential backoff, on-disk cache for API JSON.
let useCurl = process.env.IMG_HTTP === 'curl';
const hostGap = (host) => (/wikimedia\.org$|wikipedia\.org$/.test(host) ? 1100 : 120);
const hostChains = new Map();

async function throttle(host) {
  const prev = hostChains.get(host) || Promise.resolve();
  let release;
  const mine = new Promise((r) => (release = r));
  hostChains.set(host, prev.then(() => mine));
  await prev;
  try {
    const gap = hostGap(host);
    const f = path.join(CACHE, 'throttle', host);
    await fsp.mkdir(path.dirname(f), { recursive: true });
    let last = 0;
    try { last = Number(await fsp.readFile(f, 'utf8')) || 0; } catch {}
    const now = Date.now();
    const at = Math.max(now, last + gap);
    await fsp.writeFile(f, String(at));
    if (at > now) await sleep(at - now);
  } finally {
    setTimeout(release, 0);
  }
}

function curlGet(url) {
  return new Promise((resolve, reject) => {
    const tmp = path.join(os.tmpdir(), 'imgtool-' + crypto.randomBytes(6).toString('hex'));
    const args = ['-sS', '-L', '--max-time', '180', '-A', UA, '-D', tmp + '.h', '-o', tmp + '.b', '-w', '%{http_code}', url];
    execFile('curl', args, { maxBuffer: 1 << 20 }, async (err, stdout, stderr) => {
      try {
        if (err) return reject(new Error('curl: ' + (stderr || err.message).trim().split('\n').pop()));
        const status = Number(stdout.trim());
        const hdrText = await fsp.readFile(tmp + '.h', 'utf8').catch(() => '');
        const blocks = hdrText.split(/\r?\n\r?\n/).filter((b) => /^HTTP\//.test(b));
        const headers = new Map();
        for (const line of (blocks.pop() || '').split(/\r?\n/).slice(1)) {
          const i = line.indexOf(':');
          if (i > 0) headers.set(line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim());
        }
        const body = await fsp.readFile(tmp + '.b').catch(() => Buffer.alloc(0));
        resolve({ status, headers: { get: (k) => headers.get(k.toLowerCase()) ?? null }, body });
      } finally {
        fsp.rm(tmp + '.h', { force: true }); fsp.rm(tmp + '.b', { force: true });
      }
    });
  });
}

async function rawGet(url) {
  if (!useCurl) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(120000) });
      const body = Buffer.from(await r.arrayBuffer());
      return { status: r.status, headers: r.headers, body };
    } catch (e) {
      // Network-level failure (not an HTTP status): switch to curl for the rest of the run.
      if (e.name === 'TimeoutError' || e.name === 'AbortError' || /fetch failed|ECONN|ENOTFOUND|EAI_AGAIN|certificate|UND_ERR/i.test(String(e) + String(e.cause))) {
        log(`  (fetch failed: ${e.cause?.code || e.cause?.message || e.message}; using curl)`);
        useCurl = true;
      } else throw e;
    }
  }
  return curlGet(url);
}

async function httpGet(url, { tries = 5 } = {}) {
  const host = new URL(url).host;
  let lastErr;
  for (let attempt = 1; attempt <= tries; attempt++) {
    await throttle(host);
    let r;
    try { r = await rawGet(url); } catch (e) { lastErr = e; r = null; }
    if (r && r.status >= 200 && r.status < 300) return r;
    if (r && ![408, 425, 429, 500, 502, 503, 504].includes(r.status)) {
      const snippet = r.body.toString('utf8', 0, 200).replace(/\s+/g, ' ').trim();
      throw new Error(`HTTP ${r.status} for ${url}${snippet && !/^</.test(snippet) ? ' — ' + snippet : ''}`);
    }
    if (r) lastErr = new Error(`HTTP ${r.status} for ${url}`);
    if (attempt === tries) break;
    let wait = 2000 * 2 ** (attempt - 1);
    const ra = r?.headers.get('retry-after');
    if (ra) {
      const s = Number(ra);
      wait = Number.isFinite(s) ? s * 1000 + 500 : Math.max(1000, Date.parse(ra) - Date.now());
    }
    wait = Math.min(wait, 120000);
    log(`  ${r ? 'HTTP ' + r.status : 'network error'} from ${host}; retry ${attempt}/${tries - 1} in ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
  throw lastErr || new Error('request failed: ' + url);
}

async function getJSON(url, { ttl = DAY } = {}) {
  const key = crypto.createHash('sha1').update(url).digest('hex');
  const f = path.join(CACHE, 'api', key + '.json');
  if (ttl > 0 && !OPT['no-cache']) {
    try {
      const st = await fsp.stat(f);
      if (Date.now() - st.mtimeMs < ttl) return JSON.parse(await fsp.readFile(f, 'utf8'));
    } catch {}
  }
  const r = await httpGet(url);
  let data;
  try { data = JSON.parse(r.body.toString('utf8')); } catch { throw new Error(`non-JSON response from ${new URL(url).host}`); }
  if (data?.error?.info) throw new Error(`API error: ${data.error.info}`);
  if (ttl > 0) {
    await fsp.mkdir(path.dirname(f), { recursive: true });
    await fsp.writeFile(f, JSON.stringify(data));
  }
  return data;
}

const qs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');

// ---------------------------------------------------------------------------
// text and licence helpers
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', copy: '©', hellip: '…' };
function stripHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/&(quot|amp|nbsp)(?![a-z;])/gi, (m, n) => ENT[n.toLowerCase()])
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:)])/g, '$1')
    .replace(/\(\s+/g, '(')
    .trim();
}
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

const PD_URL = 'https://creativecommons.org/publicdomain/mark/1.0/';
const CC0_URL = 'https://creativecommons.org/publicdomain/zero/1.0/';

// Returns { ok, kind: 'pd'|'cc0'|'by'|'by-sa', reason }
function checkLicense(name, { nonFree = false } = {}) {
  const s = String(name || '').trim();
  if (nonFree) return { ok: false, reason: 'marked NonFree' };
  if (!s) return { ok: false, reason: 'unknown licence' };
  const l = s.toLowerCase();
  if (/\b(nc|nd)\b|noncommercial|non-commercial|noderiv|fair use|all rights reserved|copyrighted/.test(l)) return { ok: false, reason: `not allowed: ${s}` };
  if (/^(public domain|pd\b|pd[- ]|cc-?pd|pdm|no restrictions|no known copyright)/.test(l)) return { ok: true, kind: 'pd' };
  if (/^(cc0|cc[- ]zero|cc-zero)/.test(l)) return { ok: true, kind: 'cc0' };
  if (/^cc[- ]by[- ]sa\b/.test(l)) return { ok: true, kind: 'by-sa' };
  if (/^cc[- ]by\b/.test(l)) return { ok: true, kind: 'by' };
  return { ok: false, reason: `not an accepted licence: ${s}` };
}

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'x';
}

// ---------------------------------------------------------------------------
// manifest (read-modify-write, sorted keys, never drop others' entries)
async function readManifest() {
  try { return JSON.parse(await fsp.readFile(MANIFEST, 'utf8')); }
  catch (e) {
    if (e.code === 'ENOENT') return {};
    throw new Error(`cannot parse ${path.relative(ROOT, MANIFEST)}: ${e.message}`);
  }
}
async function updateManifest(mutate) {
  const m = await readManifest(); // re-read just before writing
  mutate(m);
  const sorted = Object.fromEntries(Object.keys(m).sort().map((k) => [k, m[k]]));
  await fsp.mkdir(path.dirname(MANIFEST), { recursive: true });
  const tmp = MANIFEST + '.tmp-' + process.pid;
  await fsp.writeFile(tmp, JSON.stringify(sorted, null, 2) + '\n');
  await fsp.rename(tmp, MANIFEST);
}

// ---------------------------------------------------------------------------
// providers: Wikimedia Commons
const ASSESS = {
  'Category:Featured pictures on Wikimedia Commons': 'FP',
  'Category:Quality images': 'QI',
  'Category:Valued images': 'VI',
};
const ASSESS_RANK = { FP: 0, QI: 1, VI: 2 };
const EXT_FIELDS = 'LicenseShortName|LicenseUrl|Artist|Credit|ImageDescription|ObjectName|AttributionRequired|NonFree|UsageTerms|Copyrighted|DateTimeOriginal';

async function commonsQuery(params) {
  // merges prop continuation (imageinfo/categories) for the same page set
  const base = { action: 'query', format: 'json', formatversion: 2, maxlag: 5, ...params };
  let cont = {}, pages = new Map(), rounds = 0;
  for (;;) {
    const d = await getJSON(`${COMMONS_API}?${qs({ ...base, ...cont })}`);
    for (const p of d.query?.pages || []) {
      const prev = pages.get(p.title);
      if (!prev) pages.set(p.title, p);
      else {
        if (p.imageinfo && !prev.imageinfo) prev.imageinfo = p.imageinfo;
        if (p.categories) prev.categories = [...(prev.categories || []), ...p.categories];
      }
    }
    const c = d.continue;
    if (!c || ++rounds > 5) break;
    const keys = Object.keys(c).filter((k) => k !== 'continue');
    if (keys.every((k) => k.startsWith('gsr'))) break; // only the next search page remains
    cont = c;
  }
  return [...pages.values()];
}

function commonsRecord(p) {
  const ii = p.imageinfo?.[0];
  if (!ii) return null;
  const em = ii.extmetadata || {};
  const v = (k) => em[k]?.value ?? '';
  const assess = (p.categories || []).map((c) => ASSESS[c.title]).filter(Boolean).sort((a, b) => ASSESS_RANK[a] - ASSESS_RANK[b]);
  const license = stripHtml(v('LicenseShortName')) || (String(v('Copyrighted')).toLowerCase() === 'false' ? 'Public domain' : '');
  const nonFree = /^true$/i.test(String(v('NonFree')));
  const lic = checkLicense(license, { nonFree });
  const fileTitle = p.title;
  const bare = fileTitle.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
  const objName = stripHtml(v('ObjectName'));
  return {
    provider: 'commons',
    ref: fileTitle,
    title: objName && objName.length < 140 ? objName : bare,
    author: clip(stripHtml(v('Artist')) || 'Unknown', 200),
    credit: clip(stripHtml(v('Credit')), 200),
    description: stripHtml(v('ImageDescription')),
    license: lic.kind === 'pd' && !/^public domain/i.test(license) ? license : license,
    licenseUrl: v('LicenseUrl') || (lic.kind === 'pd' ? PD_URL : lic.kind === 'cc0' ? CC0_URL : ''),
    licOk: lic.ok, licReason: lic.reason,
    attributionRequired: String(v('AttributionRequired')).toLowerCase() === 'true',
    width: ii.width, height: ii.height, mime: ii.mime,
    source: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/ /g, '_'))}`,
    url: ii.url, thumb: ii.thumburl, thumbW: ii.thumbwidth, thumbH: ii.thumbheight,
    assessment: assess.join(' '),
  };
}

async function commonsInfo(titles, { width, height } = {}) {
  const out = new Map();
  const norm = (t) => {
    t = String(t).trim().replace(/_/g, ' ');
    if (/^https?:/.test(t)) t = decodeURIComponent(t.split('/wiki/').pop().split('?')[0]).replace(/_/g, ' ');
    if (!/^(File|Image):/i.test(t)) t = 'File:' + t;
    return t.replace(/^Image:/i, 'File:');
  };
  const list = titles.map(norm);
  for (let i = 0; i < list.length; i += 50) {
    const chunk = list.slice(i, i + 50);
    const pages = await commonsQuery({
      titles: chunk.join('|'), prop: 'imageinfo|categories',
      iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: EXT_FIELDS, iiextmetadatalanguage: 'en',
      iiurlwidth: width, iiurlheight: height,
      clcategories: Object.keys(ASSESS).join('|'), cllimit: 'max', redirects: 1,
    });
    for (const p of pages) {
      if (p.missing) continue;
      const rec = commonsRecord(p);
      if (rec) out.set(p.title, rec);
    }
  }
  return list.map((t) => out.get(t) || [...out.values()].find((r) => r.ref.toLowerCase() === t.toLowerCase()) || null);
}

async function searchCommons(query, { limit, min, all }) {
  const pages = await commonsQuery({
    generator: 'search', gsrsearch: query, gsrnamespace: 6, gsrlimit: Math.min(50, Math.max(limit * 2, 30)),
    prop: 'imageinfo|categories', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: EXT_FIELDS,
    iiextmetadatalanguage: 'en', iiurlwidth: 330,
    clcategories: Object.keys(ASSESS).join('|'), cllimit: 'max',
  });
  pages.sort((a, b) => (a.index ?? 999) - (b.index ?? 999));
  let recs = pages.map(commonsRecord).filter(Boolean);
  const before = recs.length;
  if (!all) {
    recs = recs.filter((r) => r.licOk && /^image\/(jpeg|png|tiff|webp|gif)$/.test(r.mime) && Math.max(r.width, r.height) >= min);
  }
  // Featured/Quality/Valued images move up the list, but relevance still counts: a boost of
  // a fixed number of places (FP 12, QI 8, VI 4) rather than a hard sort, so an off-topic
  // Quality image does not outrank exact matches.
  const BOOST = { FP: 12, QI: 8, VI: 4 };
  const score = (r, i) => i - (r.assessment ? BOOST[r.assessment.split(' ')[0]] : 0);
  recs = recs.map((r, i) => ({ r, s: score(r, i), i })).sort((a, b) => a.s - b.s || a.i - b.i).map((x) => x.r);
  return { results: recs.slice(0, limit), skipped: before - recs.length };
}

// ---------------------------------------------------------------------------
// providers: The Met
function metRecord(o) {
  const artist = [o.artistPrefix, o.artistDisplayName].filter(Boolean).join(' ').trim();
  const author = artist || [o.culture, o.period].filter(Boolean).join(', ') || 'Unknown';
  const date = o.objectDate ? `, ${o.objectDate}` : '';
  return {
    provider: 'met', ref: String(o.objectID),
    title: stripHtml(o.title || o.objectName) + date,
    author: stripHtml(author),
    credit: `The Metropolitan Museum of Art, ${o.creditLine || ''}`.replace(/, $/, '') + (o.accessionNumber ? ` (${o.accessionNumber})` : ''),
    description: [o.objectName, o.culture, o.medium, (o.tags || []).map((t) => t.term).join(', ')].filter(Boolean).join(' · '),
    license: 'Public domain (CC0)', licenseUrl: CC0_URL,
    licOk: !!o.isPublicDomain && !!o.primaryImage, licReason: o.isPublicDomain ? 'no primary image' : 'not public domain',
    width: null, height: null,
    source: o.objectURL || `https://www.metmuseum.org/art/collection/search/${o.objectID}`,
    url: o.primaryImage, thumb: o.primaryImageSmall, preview: o.primaryImageSmall,
    assessment: o.isHighlight ? 'highlight' : '',
  };
}
async function metObject(id) {
  const o = await getJSON(`${MET_API}/v1/objects/${encodeURIComponent(id)}`, { ttl: 7 * DAY });
  if (!o || !o.objectID) die(`Met object ${id} not found`);
  return o;
}
async function searchMet(query, { limit, dept, highlight }) {
  const res = [];
  let offset = 0, checked = 0, total = 0;
  while (res.length < limit && checked < Math.max(60, limit * 4)) {
    const d = await getJSON(`${MET_API}/v1.1/search?${qs({ q: query, hasImages: 'true', departmentId: dept, isHighlight: highlight ? 'true' : undefined, offset, limit: 50 })}`);
    total = d.total || 0;
    const ids = d.objectIDs || [];
    if (!ids.length) break;
    for (const id of ids) {
      if (res.length >= limit) break;
      checked++;
      let o;
      try { o = await metObject(id); } catch (e) { log(`  skip Met ${id}: ${e.message}`); continue; }
      const r = metRecord(o);
      if (r.licOk) res.push(r);
    }
    offset += ids.length;
    if (offset >= total) break;
  }
  return { results: res, skipped: checked - res.length, total };
}

// ---------------------------------------------------------------------------
// providers: Cleveland Museum of Art
function cmaRecord(a) {
  const img = a.images || {};
  const best = img.print || img.web;
  const creators = (a.creators || []).map((c) => [c.qualifier, c.description].filter(Boolean).join(' ')).join('; ');
  return {
    provider: 'cma', ref: String(a.id),
    title: stripHtml(a.title) + (a.creation_date ? `, ${a.creation_date}` : ''),
    author: stripHtml(creators || (a.culture || []).join(', ') || 'Unknown'),
    credit: `Cleveland Museum of Art, ${a.creditline || ''}`.replace(/, $/, '') + (a.accession_number ? ` (${a.accession_number})` : ''),
    description: [a.type, (a.culture || []).join(', '), a.technique].filter(Boolean).join(' · '),
    license: 'CC0 1.0', licenseUrl: CC0_URL,
    licOk: a.share_license_status === 'CC0' && !!best, licReason: a.share_license_status !== 'CC0' ? `licence ${a.share_license_status}` : 'no image',
    width: best ? Number(best.width) : null, height: best ? Number(best.height) : null,
    source: a.url || `https://clevelandart.org/art/${a.accession_number}`,
    url: best?.url, thumb: img.web?.url, preview: img.web?.url,
    assessment: '',
  };
}
async function cmaObject(id) {
  const d = await getJSON(`${CMA_API}/${encodeURIComponent(id)}`, { ttl: 7 * DAY });
  if (!d?.data) die(`CMA artwork ${id} not found`);
  return d.data;
}
async function searchCma(query, { limit, type, min }) {
  const d = await getJSON(`${CMA_API}/?${qs({ q: query, has_image: 1, cc0: 1, limit: Math.min(100, limit * 2), type })}`);
  const all = (d.data || []).map(cmaRecord);
  const ok = all.filter((r) => r.licOk && Math.max(r.width || 0, r.height || 0) >= min);
  return { results: ok.slice(0, limit), skipped: all.length - ok.length, total: d.info?.total };
}

// ---------------------------------------------------------------------------
// images
const isWikimediaThumbFailure = (e) => /HTTP (400|404|429)/.test(e.message);

async function downloadBuffer(url) {
  const r = await httpGet(url);
  if (!r.body.length) throw new Error(`empty download: ${url}`);
  return r.body;
}

// crop: [x,y,w,h] fractions; max: long-side cap. Returns { buf, ext, width, height }
async function processImage(input, { crop, max = DEFAULT_MAX } = {}) {
  let img = sharp(input, { limitInputPixels: 1e9, failOn: 'none' }).rotate();
  const meta = await sharp(input, { limitInputPixels: 1e9 }).metadata();
  let W = meta.width, H = meta.height;
  if (meta.orientation && meta.orientation >= 5) [W, H] = [H, W];
  if (crop) {
    const [x, y, w, h] = crop;
    const left = Math.round(x * W), top = Math.round(y * H);
    const width = Math.min(W - left, Math.round(w * W)), height = Math.min(H - top, Math.round(h * H));
    if (width < 10 || height < 10) die('crop is too small');
    // materialise the rotation first so the crop uses the displayed orientation
    img = sharp(await img.toBuffer(), { limitInputPixels: 1e9 }).extract({ left, top, width, height });
  }
  img = img.resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true });
  let transparent = false;
  if (meta.hasAlpha) {
    const st = await sharp(input, { limitInputPixels: 1e9 }).stats();
    transparent = !st.isOpaque;
  }
  let out;
  if (transparent) out = await img.toColourspace('srgb').png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer({ resolveWithObject: true });
  else out = await img.flatten({ background: '#ffffff' }).toColourspace('srgb').jpeg({ quality: 84, progressive: true, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer({ resolveWithObject: true });
  return { buf: out.data, ext: transparent ? 'png' : 'jpg', width: out.info.width, height: out.info.height };
}

function parseCrop(s) {
  if (!s) return null;
  const c = String(s).split(',').map(Number);
  if (c.length !== 4 || c.some((n) => !Number.isFinite(n) || n < 0 || n > 1) || c[0] + c[2] > 1.0001 || c[1] + c[3] > 1.0001) die('--crop must be x,y,w,h as fractions 0..1');
  return c;
}

// ---------------------------------------------------------------------------
// commands
let OPT = {};

function printResults(provider, results) {
  results.forEach((r, i) => {
    const n = String(i + 1).padStart(2);
    const dims = r.width ? `${r.width}×${r.height}` : '?×?';
    const tag = r.assessment ? `[${r.assessment}] ` : '';
    const desc = r.description ? ' | ' + clip(r.description, 90) : '';
    console.log(`${n}. ${tag}${clip(r.title, 80)}  ${dims}  ${r.license}  — ${clip(r.author, 50)}${desc}`);
    const flag = provider === 'commons' ? `--commons "${r.ref}"` : `--${provider} ${r.ref}`;
    console.log(`    add <id> ${flag}`);
  });
}

async function makeSheet(slug, results) {
  const CELL = 360, CAP = 46, PAD = 8, COLS = Math.min(5, Math.max(1, results.length));
  const rows = Math.ceil(results.length / COLS);
  const W = COLS * (CELL + PAD) + PAD, H = rows * (CELL + CAP + PAD) + PAD;
  const thumbDir = path.join(CACHE, 'thumbs');
  await fsp.mkdir(thumbDir, { recursive: true });
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // download thumbnails a few at a time (per-host throttling still spaces Wikimedia requests)
  const thumbs = new Array(results.length).fill(null);
  const queue = results.map((r, k) => k);
  log(`  building contact sheet (${results.length} thumbnails)…`);
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let k; (k = queue.shift()) !== undefined;) {
      const r = results[k];
      if (!r.thumb) continue;
      const tf = path.join(thumbDir, crypto.createHash('sha1').update(r.thumb).digest('hex') + '.jpg');
      try {
        if (!fs.existsSync(tf)) {
          const raw = await downloadBuffer(r.thumb);
          await sharp(raw, { failOn: 'none' }).rotate().resize(CELL, CELL, { fit: 'inside' }).flatten({ background: '#ffffff' }).jpeg({ quality: 80 }).toFile(tf);
        }
        thumbs[k] = await sharp(tf).toBuffer({ resolveWithObject: true });
      } catch (e) { log(`  thumbnail ${k + 1} failed: ${e.message}`); }
    }
  }));
  const comps = [];
  let i = 0;
  for (const r of results) {
    const col = i % COLS, row = Math.floor(i / COLS);
    const x = PAD + col * (CELL + PAD), y = PAD + row * (CELL + CAP + PAD);
    const thumb = thumbs[i];
    i++;
    if (thumb) comps.push({ input: thumb.data, left: x + Math.round((CELL - thumb.info.width) / 2), top: y + Math.round((CELL - thumb.info.height) / 2) });
    const dims = r.width ? `${r.width}×${r.height}` : '';
    const tag = r.assessment && r.assessment !== 'highlight' ? ` ★${r.assessment}` : '';
    const svg = `<svg width="${CELL}" height="${CAP}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f4f1ea"/>
      <text x="6" y="19" font-family="DejaVu Sans" font-size="17" font-weight="bold" fill="#8b1a1a">${i}${esc(tag)}</text>
      <text x="${CELL - 6}" y="19" text-anchor="end" font-family="DejaVu Sans" font-size="13" fill="#555">${esc(dims)} ${esc(clip(r.license.replace(/^Public domain/i, 'PD'), 18))}</text>
      <text x="6" y="38" font-family="DejaVu Sans" font-size="13" fill="#222">${esc(clip(r.title, 48))}</text></svg>`;
    comps.push({ input: Buffer.from(svg), left: x, top: y + CELL });
  }
  const out = path.join(CACHE, 'sheets', slug + '.png');
  await fsp.mkdir(path.dirname(out), { recursive: true });
  await sharp({ create: { width: W, height: H, channels: 3, background: '#d9d4c7' } }).composite(comps).png().toFile(out);
  return out;
}

async function cmdSearch(pos) {
  const [provider, query] = pos;
  if (!provider || !query) die('usage: search <commons|met|cma> "<query>" [--limit 20] [--sheet]');
  const limit = Number(OPT.limit || 20), min = Number(OPT.min ?? 1200);
  let r;
  if (provider === 'commons') r = await searchCommons(query, { limit, min, all: OPT.all });
  else if (provider === 'met') r = await searchMet(query, { limit, dept: OPT.dept, highlight: OPT.highlight });
  else if (provider === 'cma') r = await searchCma(query, { limit, type: OPT.type, min });
  else die(`unknown provider "${provider}" (commons, met, cma)`);
  const { results } = r;
  const slug = slugify(`${provider}-${query}`);
  await fsp.mkdir(path.join(CACHE, 'search'), { recursive: true });
  const saved = JSON.stringify({ provider, query, results }, null, 1);
  await fsp.writeFile(path.join(CACHE, 'search', slug + '.json'), saved);
  await fsp.writeFile(path.join(CACHE, 'search', 'last.json'), saved);
  console.log(`${provider}: "${query}" — ${results.length} result(s)${r.total != null ? ` of ${r.total}` : ''}${r.skipped ? `, ${r.skipped} skipped (licence/size/no image)` : ''}`);
  printResults(provider, results);
  if (OPT.sheet && results.length) console.log(`sheet: ${await makeSheet(slug, results)}`);
  if (results.length) console.log(`(view one: node tools/img.mjs view <N>   — N refers to this search)`);
}

async function resolveSource() {
  if (OPT.commons) {
    const max = Number(OPT.max || DEFAULT_MAX);
    const [rec] = await commonsInfo([OPT.commons], { width: max, height: max });
    if (!rec) die(`Commons file not found: ${OPT.commons}`);
    // thumburl is fitted inside max×max; for smaller originals MediaWiki returns the original
    const big = Math.max(rec.width, rec.height) > max && !/svg|tiff/.test(rec.mime) ? rec.thumb : (/tiff|svg/.test(rec.mime) ? rec.thumb : rec.url);
    const clean = (u) => u && u.replace(/\?utm_[^#]*$/, '');
    return { ...rec, origin: 'commons', download: clean(big || rec.url), fallback: rec.url };
  }
  if (OPT.met) {
    const rec = metRecord(await metObject(OPT.met));
    return { ...rec, origin: 'met', download: rec.url };
  }
  if (OPT.cma) {
    const rec = cmaRecord(await cmaObject(OPT.cma));
    return { ...rec, origin: 'cma', download: rec.url };
  }
  if (OPT.url) {
    for (const k of ['title', 'author', 'license', 'license-url', 'source']) if (!OPT[k] || OPT[k] === true) die(`--url needs --${k}`);
    const lic = checkLicense(OPT.license);
    return { provider: 'url', origin: 'url', ref: OPT.url, title: OPT.title, author: OPT.author, license: OPT.license, licenseUrl: OPT['license-url'], source: OPT.source, licOk: lic.ok, licReason: lic.reason, url: OPT.url, download: OPT.url, credit: '' };
  }
  die('add needs one of --commons "File:..", --met <id>, --cma <id>, --url <url>');
}

async function writeImage(id, buf, ext) {
  await fsp.mkdir(IMG_DIR, { recursive: true });
  for (const e of ['jpg', 'png']) if (e !== ext) await fsp.rm(path.join(IMG_DIR, `${id}.${e}`), { force: true });
  const f = path.join(IMG_DIR, `${id}.${ext}`);
  await fsp.writeFile(f, buf);
  return path.relative(ROOT, f).split(path.sep).join('/');
}

async function cmdAdd(pos) {
  const id = pos[0];
  if (!id) die('usage: add <id> --commons "File:.." | --met <id> | --cma <id> | --url <url> ...');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) die(`id must be a kebab-case slug: ${id}`);
  const existing = (await readManifest())[id];
  if (existing && !OPT.replace) die(`"${id}" already in manifest (use --replace to overwrite)`);
  const crop = parseCrop(OPT.crop);
  const max = Number(OPT.max || DEFAULT_MAX);
  const src = await resolveSource();
  let license = src.license, licenseUrl = src.licenseUrl, note = OPT.note && OPT.note !== true ? OPT.note : '';
  if (!src.licOk) {
    if (!(OPT.force && OPT.license && OPT.license !== true)) die(`licence rejected for ${src.ref}: ${src.licReason} (override only with --force --license "..." --license-url "...")`);
    note = [note, `licence override; source said: ${src.license || 'unknown'} (${src.licReason})`].filter(Boolean).join(' ');
    license = OPT.license; licenseUrl = OPT['license-url'] && OPT['license-url'] !== true ? OPT['license-url'] : licenseUrl;
  }
  log(`downloading ${src.download}`);
  let raw, usedUrl = src.download;
  try { raw = await downloadBuffer(src.download); }
  catch (e) {
    if (src.origin === 'commons' && src.fallback && src.fallback !== src.download && isWikimediaThumbFailure(e)) {
      log(`  thumbnail failed (${e.message}); downloading original`);
      usedUrl = src.fallback; raw = await downloadBuffer(src.fallback);
    } else throw e;
  }
  const { buf, ext, width, height } = await processImage(raw, { crop, max });
  const file = await writeImage(id, buf, ext);
  const entry = {
    file, title: OPT.title && OPT.title !== true && src.origin !== 'url' ? OPT.title : src.title,
    author: OPT.author && OPT.author !== true && src.origin !== 'url' ? OPT.author : src.author,
    license, licenseUrl, source: src.source, origin: src.origin, originalUrl: usedUrl,
    width, height, note,
    ref: src.ref,
  };
  if (src.credit) entry.credit = src.credit;
  if (src.assessment) entry.assessment = src.assessment;
  if (crop) entry.crop = crop;
  if (max !== DEFAULT_MAX) entry.max = max;
  if (src.width) entry.sourceSize = [src.width, src.height];
  await updateManifest((m) => { m[id] = entry; });
  console.log(`added ${id}: ${file}  ${width}×${height}  ${license}  — ${clip(entry.author, 60)}`);
  if (Math.max(width, height) < 2000) console.log(`  note: long side ${Math.max(width, height)} px (< 2000) — fine for small use only`);
}

async function cmdFetch() {
  const m = await readManifest();
  const todo = Object.entries(m).filter(([, e]) => OPT.all || !e.file || !fs.existsSync(path.join(ROOT, e.file)));
  if (!todo.length) { console.log(`all ${Object.keys(m).length} image(s) present`); return; }
  console.log(`fetching ${todo.length} of ${Object.keys(m).length} image(s)`);
  let fail = 0;
  const queue = [...todo];
  async function worker() {
    for (let item; (item = queue.shift());) {
      const [id, e] = item;
      try {
        let url = e.originalUrl;
        if (!url && /commons\.wikimedia\.org\/wiki\//.test(e.source || '')) {
          // hand-written entry without originalUrl: resolve it from the Commons page
          const max = e.max || DEFAULT_MAX;
          const [rec] = await commonsInfo([e.source], { width: max, height: max });
          url = rec && (Math.max(rec.width, rec.height) > max ? rec.thumb : rec.url);
        }
        if (!url) throw new Error('no originalUrl (and source is not a Commons file page)');
        const raw = await downloadBuffer(url);
        const { buf, ext, width, height } = await processImage(raw, { crop: e.crop, max: e.max || DEFAULT_MAX });
        const want = e.file ? path.extname(e.file).slice(1) : ext;
        const target = path.join(ROOT, e.file || `assets/img/${id}.${ext}`);
        await fsp.mkdir(path.dirname(target), { recursive: true });
        await fsp.writeFile(target, buf);
        if (want !== ext) log(`  warning: ${id} produced .${ext} but manifest says ${e.file}`);
        if (e.width && (Math.abs(e.width - width) > 2 || Math.abs(e.height - height) > 2)) log(`  warning: ${id} is ${width}×${height}, manifest says ${e.width}×${e.height}`);
        console.log(`  ok ${id}  ${width}×${height}`);
      } catch (err) { fail++; console.log(`  FAILED ${id}: ${err.message}`); }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  if (fail) die(`${fail} image(s) failed to fetch`);
}

async function cmdShow(pos) {
  const m = await readManifest();
  const e = m[pos[0]];
  if (!e) die(`no manifest entry "${pos[0]}"`);
  const present = e.file && fs.existsSync(path.join(ROOT, e.file));
  console.log(JSON.stringify({ [pos[0]]: e }, null, 2));
  console.log(present ? `file present: ${e.file}` : `file missing (run: node tools/img.mjs fetch)`);
}

async function cmdList() {
  const m = await readManifest();
  for (const [id, e] of Object.entries(m)) {
    const present = e.file && fs.existsSync(path.join(ROOT, e.file)) ? ' ' : '!';
    console.log(`${present} ${id.padEnd(30)} ${String(e.width || '?').padStart(4)}×${String(e.height || '?').padEnd(4)} ${(e.license || '').padEnd(16)} ${e.origin || ''}  ${clip(e.title || '', 60)}`);
  }
  console.log(`${Object.keys(m).length} image(s)${Object.values(m).some((e) => !(e.file && fs.existsSync(path.join(ROOT, e.file)))) ? '  (! = file missing; run fetch)' : ''}`);
}

async function cmdRemove(pos) {
  const id = pos[0];
  const m = await readManifest();
  if (!m[id]) die(`no manifest entry "${id}"`);
  const file = m[id].file;
  await updateManifest((mm) => { delete mm[id]; });
  if (file) await fsp.rm(path.join(ROOT, file), { force: true });
  console.log(`removed ${id}`);
}

const VIA = { commons: 'Wikimedia Commons', met: 'The Metropolitan Museum of Art', cma: 'Cleveland Museum of Art' };
function creditLine(e) {
  let via = VIA[e.origin] || '';
  if (!via && e.source) {
    try {
      const host = new URL(e.source).host.replace(/^www\./, '');
      via = /wikimedia\.org$/.test(host) ? VIA.commons : /metmuseum\.org$/.test(host) ? VIA.met : /clevelandart\.org$/.test(host) ? VIA.cma : e.origin || host;
    } catch { via = e.origin || ''; }
  }
  return `${e.title} — ${e.author}, ${e.license}${via ? `, via ${via}` : ''}`;
}
async function cmdCredits() {
  const m = await readManifest();
  for (const [id, e] of Object.entries(m)) {
    console.log(`${OPT.ids ? id + ': ' : ''}${creditLine(e)}${OPT.urls ? ` <${e.source}>` : ''}`);
  }
}

async function cmdView(pos) {
  const ref = pos[0];
  if (!ref) die('usage: view <id | N (from last search) | commons:File:X.jpg | met:ID | cma:ID>');
  let url, name;
  const m = await readManifest();
  if (m[ref]) {
    const f = m[ref].file && path.join(ROOT, m[ref].file);
    name = ref;
    if (f && fs.existsSync(f)) {
      const out = path.join(CACHE, 'view', name + '.jpg');
      await fsp.mkdir(path.dirname(out), { recursive: true });
      await sharp(f).resize(1000, 1000, { fit: 'inside' }).flatten({ background: '#fff' }).jpeg({ quality: 82 }).toFile(out);
      console.log(out); return;
    }
    url = m[ref].originalUrl;
  } else {
    let provider, id;
    if (/^\d+$/.test(ref)) {
      let last;
      try { last = JSON.parse(await fsp.readFile(path.join(CACHE, 'search', 'last.json'), 'utf8')); } catch { die('no previous search to pick from'); }
      const r = last.results[Number(ref) - 1];
      if (!r) die(`no result ${ref} in last search`);
      provider = r.provider; id = r.ref;
    } else {
      const i = ref.indexOf(':');
      if (i < 0) die(`unknown id "${ref}"`);
      provider = ref.slice(0, i); id = ref.slice(i + 1);
    }
    name = slugify(`${provider}-${id}`);
    if (provider === 'commons') { const [rec] = await commonsInfo([id], { width: 1000, height: 1000 }); if (!rec) die(`Commons file not found: ${id}`); url = rec.thumb || rec.url; printResults('commons', [rec]); }
    else if (provider === 'met') { const rec = metRecord(await metObject(id)); url = rec.preview || rec.url; printResults('met', [rec]); }
    else if (provider === 'cma') { const rec = cmaRecord(await cmaObject(id)); url = rec.preview || rec.url; printResults('cma', [rec]); }
    else die(`unknown provider "${provider}"`);
  }
  if (!url) die('no image URL');
  const raw = await downloadBuffer(url);
  const out = path.join(CACHE, 'view', name + '.jpg');
  await fsp.mkdir(path.dirname(out), { recursive: true });
  await sharp(raw, { failOn: 'none', limitInputPixels: 1e9 }).rotate().resize(1000, 1000, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 82 }).toFile(out);
  console.log(out);
}

async function cmdInfo(pos) {
  const [provider, ...refs] = pos;
  if (!refs.length) die('usage: info <commons|met|cma> <ref...>');
  let recs;
  if (provider === 'commons') recs = await commonsInfo(refs, { width: 330 });
  else if (provider === 'met') recs = await Promise.all(refs.map(async (r) => metRecord(await metObject(r))));
  else if (provider === 'cma') recs = await Promise.all(refs.map(async (r) => cmaRecord(await cmaObject(r))));
  else die(`unknown provider "${provider}"`);
  recs.forEach((r, i) => {
    if (!r) { console.log(`   ${refs[i]}: not found`); return; }
    printResults(provider, [r]);
    console.log(`    licence ${r.licOk ? 'OK' : 'REJECTED (' + r.licReason + ')'}; source ${r.source}`);
  });
}

const HELP = `usage: node tools/img.mjs <command>
  search <commons|met|cma> "<query>" [--limit 20] [--sheet] [--min 1200] [--all] [--dept 13] [--highlight] [--type Ceramic]
  add <id> --commons "File:X.jpg" | --met <objectID> | --cma <id> | --url <url> --title .. --author .. --license .. --license-url .. --source ..
           [--crop x,y,w,h] [--max 2600] [--replace] [--force --license ..] [--note ..] [--title ..] [--author ..]
  fetch [--all]          re-download entries whose file is missing
  show <id> | list | remove <id> | credits [--ids] [--urls]
  view <id | N | commons:File:X.jpg | met:ID | cma:ID>   writes a ~1000px preview to tools/cache/view/
  info <commons|met|cma> <ref...>                       metadata + licence check (Commons batched 50/call)
See tools/IMAGES.md.`;

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, opt } = parseArgs(rest);
  OPT = opt;
  switch (cmd) {
    case 'search': return cmdSearch(pos);
    case 'add': return cmdAdd(pos);
    case 'fetch': return cmdFetch();
    case 'show': return cmdShow(pos);
    case 'list': return cmdList();
    case 'remove': case 'rm': return cmdRemove(pos);
    case 'credits': return cmdCredits();
    case 'view': return cmdView(pos);
    case 'info': return cmdInfo(pos);
    case undefined: case 'help': case '--help': case '-h': console.log(HELP); return;
    default: die(`unknown command "${cmd}" (try: node tools/img.mjs help)`);
  }
}

main().catch((e) => {
  console.error(`img: ${e instanceof UserError ? '' : 'error: '}${e.message}`);
  process.exit(1);
});

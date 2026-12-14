#!/usr/bin/env node
// Licence re-verification for "Wine-Dark Sea" (read-only).
//
// For every image registered in assets/images.json that is USED in a spread
// (data-img="ID" in spreads/*.html, demo-* ignored), re-reads the licence from the
// holder's own machine-readable metadata and compares it with the registry.
//
//   node tools/licence-check.mjs [--cache DIR] [--out FILE.json] [--md FILE.md] [--only id1,id2] [--refresh]
//
// Never writes to assets/images.json, spreads or other tools. HTTP answers are cached on disk
// (default: $LICENCE_CACHE or /tmp/claude-0/s/569447175945/scratchpad/licence), so a rerun after
// an interruption only fetches what is missing (resumable). --refresh ignores the cache.
//
// Holders handled: Wikimedia Commons (MediaWiki API: extmetadata, wikitext licence templates,
// EXIF, deletion/move logs), The Met (isPublicDomain), Cleveland (share_license_status), Art
// Institute of Chicago (is_public_domain), Minneapolis (rights_type / image_copyright),
// Rijksmuseum (linked-data rights), museum-digital (image rights), Getty, Walters, LoC, NASA,
// Crossref (DOI licences), Internet Archive (licenseurl), Project Gutenberg, OPenn, and a
// generic page scan for any other host (reported UNVERIFIED unless the page states an open licence).
//
// Output: JSON with one record per used image + a Markdown summary/table.
// Status per image: OK | DIFFERS_ALLOWED | FAIL | UNVERIFIED ; plus flags: lowres, heritage,
// restrictions, author, doubtful, renamed.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const CACHE = path.resolve(opt('cache', process.env.LICENCE_CACHE || '/tmp/claude-0/s/569447175945/scratchpad/licence'));
const OUT = path.resolve(opt('out', path.join(CACHE, 'results.json')));
const MD = path.resolve(opt('md', path.join(CACHE, 'results.md')));
const ONLY = opt('only', '') ? String(opt('only')).split(',') : null;
const REFRESH = !!opt('refresh', false);
// --verdicts FILE: JSON {id: {status: 'FAIL'|'OK'|..., note: '...'}} recording a human review of flagged files
// (e.g. a photo of a printed photograph); applied after the automatic checks and shown as "manual".
const VERDICTS = opt('verdicts', '') ? JSON.parse(fs.readFileSync(path.resolve(String(opt('verdicts'))), 'utf8')) : {};
const UA = 'BookImageLicenceCheck/1.0 (open-licence re-verification script for an illustrated book; Node.js)';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const LOWRES = 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.error(...a);

// ---------------------------------------------------------------------------
// HTTP with on-disk cache, per-host politeness gap, retry, host-blocked detection
const lastHit = new Map();
const gapFor = (h) => (/wikimedia|wikipedia/.test(h) ? 1100 : /metmuseum/.test(h) ? 350 : 400);
const blockedHosts = new Set();
class HostBlocked extends Error {}

async function get(url, { json = true, accept } = {}) {
  const key = crypto.createHash('sha1').update(url + '|' + (accept || '')).digest('hex');
  const f = path.join(CACHE, 'http', key.slice(0, 2), key + '.json');
  if (!REFRESH) {
    try { const c = JSON.parse(await fsp.readFile(f, 'utf8')); if (c.url === url) return json ? c.json : c; } catch {}
  }
  const host = new URL(url).host;
  if (blockedHosts.has(host)) throw new HostBlocked(host);
  let lastErr;
  for (let attempt = 0; attempt < 5; attempt++) {
    const wait = (lastHit.get(host) || 0) + gapFor(host) - Date.now();
    if (wait > 0) await sleep(wait);
    lastHit.set(host, Date.now());
    let res, body;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: accept || (json ? 'application/json' : 'text/html,*/*') }, redirect: 'follow', signal: AbortSignal.timeout(45000) });
      body = await res.text();
    } catch (e) {
      lastErr = e;
      const code = e.cause?.code || '';
      if (/ECONNREFUSED|ENOTFOUND|EAI_AGAIN|UND_ERR_CONNECT|ECONNRESET/.test(code) && attempt >= 1) { blockedHosts.add(host); throw new HostBlocked(host + ' (' + code + ')'); }
      await sleep(1000 * 2 ** attempt); continue;
    }
    if ((res.status === 403 || res.status === 407) && /blocked|not allowed|policy|proxy/i.test(body.slice(0, 2000)) && !/<html[\s\S]*livius/i.test(body)) {
      blockedHosts.add(host); throw new HostBlocked(host + ' (proxy ' + res.status + ')');
    }
    if (res.status === 429 || res.status >= 500 || (res.status === 403 && attempt < 4)) {
      const ra = Number(res.headers.get('retry-after')) || 2 ** attempt * 2;
      await sleep(Math.min(ra, 60) * 1000); lastErr = new Error('HTTP ' + res.status); continue;
    }
    if (!res.ok && res.status !== 404 && res.status !== 410 && json) throw new Error('HTTP ' + res.status + ' for ' + url);
    const rec = { url, status: res.status, finalUrl: res.url, at: new Date().toISOString(), body: json ? undefined : body, json: undefined };
    if (json) { try { rec.json = JSON.parse(body); } catch { rec.json = null; rec.body = body.slice(0, 5000); } }
    if (res.status === 404 || res.ok) { // cache definitive answers only
      await fsp.mkdir(path.dirname(f), { recursive: true });
      await fsp.writeFile(f, JSON.stringify(rec));
    }
    return json ? rec.json : rec;
  }
  throw lastErr || new Error('fetch failed ' + url);
}
const qs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');

// ---------------------------------------------------------------------------
// text / licence helpers
function strip(s) {
  if (s == null) return '';
  return String(s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&apos;|&#039;/g, "'")
    .replace(/\s+/g, ' ').trim();
}
// canonical licence key: 'pd' | 'cc0' | 'by-X' | 'by-sa-X' | 'bad:...' | 'other:...'
function canon(s) {
  const l = String(s || '').toLowerCase().replace(/_/g, ' ').trim();
  if (!l) return '';
  if (/\bnc\b|non-?commercial|\bnd\b|no ?deriv|all rights reserved|permission|fair use|non-free|nonfree/.test(l)) return 'bad:' + l;
  let u;
  if ((u = l.match(/licenses\/by-sa\/(\d\.\d)/))) return 'by-sa-' + u[1];
  if ((u = l.match(/licenses\/by\/(\d\.\d)/))) return 'by-' + u[1];
  if (/cc0|cc-zero|cc zero|publicdomain\/zero|zero 1\.0/.test(l)) return 'cc0';
  if (/^(public domain|pd\b|pd-|pdm|cc-pd|cc pd|no known copyright|no restrictions)|publicdomain\/mark|public domain mark/.test(l)) return 'pd';
  let m = l.match(/(?:cc[- ]?)?by[- ]sa[- ]?(\d(?:\.\d)?)?/);
  if (m && /cc|creative|by-sa|licenses\/by-sa/.test(l)) return 'by-sa-' + (m[1] || '?');
  m = l.match(/(?:cc[- ]?)?by[- ]?(\d(?:\.\d)?)?/);
  if (m && /cc[- ]by|creative commons attribution|licenses\/by\//.test(l)) return 'by-' + (m[1] || '?');
  if (/licenses\/by-sa\/(\d\.\d)/.test(l)) return 'by-sa-' + l.match(/licenses\/by-sa\/(\d\.\d)/)[1];
  if (/licenses\/by\/(\d\.\d)/.test(l)) return 'by-' + l.match(/licenses\/by\/(\d\.\d)/)[1];
  if (/^attribution$/.test(l)) return 'other:attribution';
  if (/gfdl|gnu free/.test(l)) return 'other:gfdl';
  if (/free art|^fal\b/.test(l)) return 'other:fal';
  return 'other:' + l;
}
const allowedKey = (k) => k === 'pd' || k === 'cc0' || /^by(-sa)?-/.test(k);
const pretty = (k) => k === 'pd' ? 'Public domain' : k === 'cc0' ? 'CC0' : /^by-sa-/.test(k) ? 'CC BY-SA ' + k.slice(6) : /^by-/.test(k) ? 'CC BY ' + k.slice(3) : k;

// Commons wikitext licence templates -> canonical keys
function wikitextLicences(wt) {
  const out = new Set();
  const text = String(wt || '');
  const toks = [];
  for (const m of text.matchAll(/\{\{\s*([^{}|]+?)\s*(\|[^{}]*)?\}\}/g)) {
    const name = m[1].trim().toLowerCase();
    const params = (m[2] || '').split('|').map((x) => x.trim().toLowerCase()).filter(Boolean);
    toks.push([name, params]);
  }
  for (const [name, params] of toks) {
    const cands = [name];
    if (/^(self|licensed-pd-art|licensed-pd-art-two|art photo|pd-art|pd-scan|multi-license|flickrreview)$/.test(name) || /license/.test(name)) cands.push(...params.map((p) => p.replace(/^[a-z ]*=\s*/, '')));
    for (const c of cands) {
      const k = templateKey(c);
      if (k) out.add(k);
    }
  }
  // token scan catches licences inside nested templates, e.g. {{self|cc-by-sa-4.0|attribution={{...}}}}
  const lic = text.replace(/<!--[\s\S]*?-->/g, '');
  for (const m of lic.matchAll(/[{|]\s*(cc-by-sa-\d\.\d|cc-by-\d\.\d|cc-by-n[cd][\w.-]*|cc-zero|cc0|cc-by-sa-all|cc-by-sa \d\.\d)\s*[|}]/gi)) {
    const k = templateKey(m[1].replace(' ', '-'));
    if (k) out.add(k);
  }
  return [...out];
}
function templateKey(t) {
  t = t.trim().toLowerCase();
  let m;
  if ((m = t.match(/^cc-by-sa-(\d\.\d)/))) return 'by-sa-' + m[1];
  if ((m = t.match(/^cc-by-(\d\.\d)/))) return 'by-' + m[1];
  if (/^cc-by-sa-all|^cc-by-sa$/.test(t)) return 'by-sa-?';
  if (/^cc-by-nc|^cc-by-nd|^cc-nc/.test(t)) return 'bad:' + t;
  if (/^(cc-zero|cc0|cc-0)$/.test(t)) return 'cc0';
  if (/^(pd-|pd$|cc-pd|pdmark|pd-mark|public domain|pd-self|pd-user)/.test(t) && !/^pd-art$|^pd-scan$/.test(t)) return 'pd';
  if (/^pd-art$|^pd-scan$/.test(t)) return 'pd';
  if (/^gfdl/.test(t)) return 'other:gfdl';
  if (/^fal$|^free art license/.test(t)) return 'other:fal';
  if (/^attribution$/.test(t)) return 'other:attribution';
  if (/^copyrighted free use/.test(t)) return 'other:copyrighted-free-use';
  if (/^flickr-no known copyright restrictions|^no known copyright restrictions/.test(t)) return 'pd';
  return '';
}

function normName(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/\b(user|own work|photo|photograph|by|the|of|and|via|wikimedia|commons|talk|contribs?)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
function authorMatches(reg, meta) {
  const a = normName(reg), b = normName(meta);
  if (!a || !b) return !a && !b;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const ta = a.split(' ').filter((w) => w.length > 2), tb = new Set(b.split(' ').filter((w) => w.length > 2));
  return ta.some((w) => tb.has(w));
}

const HERITAGE_RE = /mibac|soprintendenz|beni (e attivit[aà] )?culturali|codice dei beni|d\.?\s?lgs\.?\s?42\/2004|cultural heritage|italy[- ]?cultural|beni-culturali|law 3028|3028\/2002|hellenic ministry|ministry of culture|greek law|tap fund|copyright ?greece|greece-|\bypp?o\b|ephorate|monumento nazionale/i;
const RESTRICT_TPL_RE = /\{\{\s*(personality rights|personality|trademark(ed)?|insignia|consent|wiki ?loves|non-copyright restrictions|cultural heritage|soprintendenza|italy-mibac[^|}]*|mibac[^|}]*|beni culturali[^|}]*|greek law[^|}]*|copyright greece[^|}]*)\s*[|}]/gi;
const DOUBT_RE = /\b(scan(ned)?|photocopy|reproduction of|photo of (a|an|the) (photo|photograph|print|poster|postcard|page|book|map|aerial)|from (the|a) book|book (cover|page)|postcard|poster|magazine|newspaper|brochure|leaflet|information (board|panel|sign)|display (panel|board)|museum (panel|label|board)|reprinted|printed in|aerial (view|photo)|from (a|an) (exhibition|display) panel)\b/i;

// ---------------------------------------------------------------------------
// usage
function usedImages() {
  const dir = path.join(ROOT, 'spreads');
  const used = new Map();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort()) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of t.matchAll(/data-img\s*=\s*"([^"]+)"/g)) {
      const id = m[1];
      if (id.startsWith('demo-')) continue;
      if (!used.has(id)) used.set(id, new Set());
      used.get(id).add(f.replace(/\.html$/, ''));
    }
  }
  return used;
}

function holderOf(e) {
  const src = e.source || '';
  let host = '';
  try { host = new URL(src).host; } catch {}
  if (e.origin === 'commons' || /commons\.wikimedia\.org/.test(host) || /^Wikimedia Commons$/i.test(e.origin)) {
    let t = /^https?:/.test(e.ref || '') ? '' : (e.ref || '');
    if (!t && src) t = decodeURIComponent(src.split('/wiki/').pop().split('?')[0]).replace(/^Special:FilePath\//, '');
    t = t.replace(/_/g, ' ');
    if (!/^File:/i.test(t)) t = 'File:' + t;
    return { holder: 'commons', key: t };
  }
  if (/metmuseum\.org/.test(host)) return { holder: 'met', key: (src.match(/search\/(\d+)/) || [])[1] };
  if (/clevelandart\.org/.test(host)) return { holder: 'cma', key: src.split('/art/')[1] };
  if (/artic\.edu/.test(host)) return { holder: 'aic', key: (src.match(/artworks\/(\d+)/) || [])[1] };
  if (/artsmia\.org/.test(host)) return { holder: 'mia', key: (src.match(/art\/(\d+)/) || [])[1] };
  if (/rijksmuseum\.nl/.test(host)) return { holder: 'rijks', key: src };
  if (/museum-digital/.test(host)) return { holder: 'museumdigital', key: (src.match(/object\/(\d+)/) || [])[1], host };
  if (/doi\.org/.test(host)) return { holder: 'doi', key: src.split('doi.org/')[1] };
  if (/archive\.org/.test(host)) return { holder: 'ia', key: (src.match(/details\/([^/?#]+)/) || [])[1] };
  if (/gutenberg\.org/.test(host)) return { holder: 'gutenberg', key: (src.match(/ebooks\/(\d+)/) || [])[1] };
  if (/openn\.library\.upenn\.edu/.test(host)) return { holder: 'openn', key: src };
  if (/getty\.edu/.test(host)) return { holder: 'getty', key: src };
  if (/thewalters\.org|art\.thewalters/.test(host)) return { holder: 'walters', key: src };
  if (/loc\.gov/.test(host)) return { holder: 'loc', key: src };
  if (/nasa\.gov/.test(host)) return { holder: 'nasa', key: src };
  return { holder: 'page', key: src, host };
}

// ---------------------------------------------------------------------------
// Commons
async function commonsQueryAll(params) {
  const base = { action: 'query', format: 'json', formatversion: 2, maxlag: 5, ...params };
  const pages = new Map(); let cont = {}; let rounds = 0; let extra = {};
  for (;;) {
    const d = await get(`${COMMONS_API}?${qs({ ...base, ...cont })}`);
    if (!d) throw new Error('Commons API returned no JSON');
    if (d.error) throw new Error('Commons API: ' + d.error.info);
    for (const k of ['normalized', 'redirects']) if (d.query?.[k]) extra[k] = [...(extra[k] || []), ...d.query[k]];
    for (const p of d.query?.pages || []) {
      const prev = pages.get(p.title);
      if (!prev) pages.set(p.title, p);
      else for (const k of ['imageinfo', 'revisions', 'categories']) if (p[k] && !prev[k]) prev[k] = p[k]; else if (k === 'categories' && p[k]) prev[k] = [...prev[k], ...p[k]];
    }
    if (!d.continue || ++rounds > 20) break;
    cont = d.continue;
  }
  return { pages, extra };
}
function resolveTitle(t, extra) {
  let cur = t;
  for (const n of extra.normalized || []) if (n.from === cur) cur = n.to;
  let renamed = null;
  for (const r of extra.redirects || []) if (r.from === cur) { renamed = r.to; cur = r.to; }
  return { title: cur, renamed };
}
function exifOf(meta) {
  const o = {};
  for (const m of meta || []) if (typeof m.value !== 'object') o[m.name] = m.value;
  return o;
}

async function checkCommons(items) {
  const titles = [...new Set(items.map((x) => x.h.key))];
  const info = new Map();
  for (let i = 0; i < titles.length; i += 50) {
    const chunk = titles.slice(i, i + 50);
    log(`commons: batch ${i / 50 + 1}/${Math.ceil(titles.length / 50)} (${chunk.length} titles)`);
    const a = await commonsQueryAll({ titles: chunk.join('|'), redirects: 1, prop: 'imageinfo', iiprop: 'extmetadata|url|size|user|timestamp|mime|commonmetadata', iiextmetadatalanguage: 'en', iiextmetadatafilter: 'LicenseShortName|License|LicenseUrl|UsageTerms|Artist|Credit|Restrictions|AttributionRequired|Copyrighted|NonFree|ImageDescription|DateTimeOriginal|ObjectName' });
    const b = await commonsQueryAll({ titles: chunk.join('|'), redirects: 1, prop: 'revisions|categories', rvprop: 'content|user|timestamp', rvslots: 'main', cllimit: 'max', clshow: 'hidden' });
    for (const t of chunk) {
      const r1 = resolveTitle(t, a.extra);
      const p = a.pages.get(r1.title) || {};
      const q = b.pages.get(r1.title) || {};
      info.set(t, { title: r1.title, renamed: r1.renamed, page: p, wt: q.revisions?.[0]?.slots?.main?.content || '', cats: (q.categories || []).map((c) => c.title) });
    }
  }
  // deletion / move logs for missing files
  for (const [t, v] of info) {
    if (v.page.missing || !v.page.imageinfo) {
      const d = await get(`${COMMONS_API}?${qs({ action: 'query', format: 'json', formatversion: 2, list: 'logevents', letitle: t, lelimit: 20 })}`);
      v.log = (d?.query?.logevents || []).map((e) => `${e.timestamp} ${e.type}/${e.action} by ${e.user}: ${e.comment || ''}${e.params?.target_title ? ' -> ' + e.params.target_title : ''}`);
    }
  }
  for (const it of items) {
    const v = info.get(it.h.key);
    const r = it.r;
    r.metaTitle = v.title;
    if (v.renamed) r.flags.push(`renamed: registry title redirects to "${v.renamed}"`);
    const ii = v.page.imageinfo?.[0];
    if (!ii) {
      r.status = 'FAIL';
      r.problems.push('file missing or deleted on Commons' + (v.log?.length ? ': ' + v.log.join(' | ') : ''));
      continue;
    }
    const em = ii.extmetadata || {};
    const val = (k) => strip(em[k]?.value ?? '');
    const m = r.meta = {
      LicenseShortName: val('LicenseShortName'), License: val('License'), LicenseUrl: val('LicenseUrl'), UsageTerms: val('UsageTerms'),
      Artist: val('Artist'), Credit: val('Credit'), Restrictions: val('Restrictions'), AttributionRequired: val('AttributionRequired'),
      Copyrighted: val('Copyrighted'), NonFree: val('NonFree'), DateTimeOriginal: val('DateTimeOriginal'),
      ImageDescription: val('ImageDescription').slice(0, 600), uploader: ii.user, uploaded: ii.timestamp, width: ii.width, height: ii.height,
      wikitextLicences: wikitextLicences(v.wt),
    };
    const exif = exifOf(ii.commonmetadata);
    m.exif = Object.fromEntries(Object.entries(exif).filter(([k]) => /^(Make|Model|DateTimeOriginal|DateTime|Software|Artist|Copyright|ImageDescription|LensModel|ExposureTime|FNumber|ISOSpeedRatings|FocalLength|UserComment)$/.test(k)));
    r.sourcePx = [ii.width, ii.height];

    // licence comparison
    const metaKeys = new Set([canon(m.LicenseShortName), canon(m.License), canon(m.LicenseUrl), ...m.wikitextLicences].filter(Boolean));
    if (!m.LicenseShortName && /^false$/i.test(m.Copyrighted)) metaKeys.add('pd');
    const regKey = canon(r.registryLicence);
    const primary = canon(m.LicenseShortName) || canon(m.License) || [...metaKeys][0] || '';
    r.metaLicence = `LicenseShortName="${m.LicenseShortName}"; License="${m.License}"; UsageTerms="${m.UsageTerms}"; wikitext templates=[${m.wikitextLicences.join(', ')}]`;
    const bad = [...metaKeys].filter((k) => k.startsWith('bad:'));
    const allowedFound = [...metaKeys].filter(allowedKey);
    if (/^true$/i.test(m.NonFree)) { r.status = 'FAIL'; r.problems.push('NonFree=true'); }
    else if (!allowedFound.length) { r.status = 'FAIL'; r.problems.push('no allowed licence in metadata (' + [...metaKeys].join(', ') + ')'); }
    else if (bad.length && !allowedFound.length) { r.status = 'FAIL'; r.problems.push('restrictive licence ' + bad.join(', ')); }
    else {
      // photo-licence-vs-artwork: wikitext has both PD and a CC BY(-SA) template
      const ccFound = allowedFound.filter((k) => /^by/.test(k));
      const pdFound = allowedFound.some((k) => k === 'pd' || k === 'cc0');
      const isPdArt2D = /\{\{\s*(licensed-)?pd-art|\{\{\s*pd-scan/i.test(v.wt);
      if (metaKeys.has(regKey) || (regKey === 'pd' && primary === 'pd' && !ccFound.length)) {
        if ((regKey === 'pd' || regKey === 'cc0') && ccFound.length && !isPdArt2D) {
          r.status = 'DIFFERS_ALLOWED';
          r.problems.push(`registry gives only the artwork/PD status, but the file page also carries a photo licence ${ccFound.map(pretty).join(' / ')} (3-D object or photographer's own licence): credit the photographer's licence`);
          r.correction = { license: pretty(ccFound[0]), author: m.Artist };
        } else r.status = 'OK';
        if (regKey === 'pd' && allowedFound.includes('cc0') && r.status === 'OK') r.flags.push('photo is dedicated CC0 (artwork PD): registry "Public domain" is acceptable; "CC0" would be more exact');
        if (regKey !== primary && primary && allowedKey(primary) && r.status === 'OK' && !(primary === 'pd' && /^by/.test(regKey))) r.flags.push(`multi-licensed: registry uses ${pretty(regKey)}, primary metadata licence ${pretty(primary)} (both valid)`);
      } else if (regKey === 'pd' && metaKeys.has('cc0') || regKey === 'cc0' && metaKeys.has('pd')) {
        r.status = 'DIFFERS_ALLOWED'; r.problems.push(`registry ${r.registryLicence} vs metadata ${pretty(primary)}`); r.correction = { license: m.LicenseShortName || pretty(primary) };
      } else {
        r.status = 'DIFFERS_ALLOWED'; r.problems.push(`registry "${r.registryLicence}" not found in metadata; metadata gives ${allowedFound.map(pretty).join(' / ')}`);
        r.correction = { license: m.LicenseShortName && allowedKey(canon(m.LicenseShortName)) ? m.LicenseShortName : pretty(allowedFound[0]), licenseUrl: m.LicenseUrl };
      }
      if (bad.length) r.flags.push('also carries restrictive template(s): ' + bad.join(', '));
    }
    // restrictions & heritage
    if (m.Restrictions) r.restrictions.push('Restrictions field: ' + m.Restrictions);
    for (const mm of v.wt.matchAll(RESTRICT_TPL_RE)) {
      const t = mm[1];
      if (HERITAGE_RE.test(t) || /cultural heritage|soprintendenza|mibac|beni|greek|greece/i.test(t)) r.heritage.push('template {{' + t + '}}');
      else r.restrictions.push('template {{' + t + '}}');
    }
    const heritageText = (v.wt.match(new RegExp('.{0,80}(' + HERITAGE_RE.source + ').{0,80}', 'i')) || [])[0];
    if (heritageText && !r.heritage.length) r.heritage.push('text: …' + heritageText.replace(/\s+/g, ' ').trim() + '…');
    const heritageCats = v.cats.filter((c) => /cultural heritage|soprintendenz|mibac|beni culturali|greek law|copyright greece|monuments of italy/i.test(c));
    if (heritageCats.length) r.heritage.push('categories: ' + heritageCats.join('; '));
    if (/^true$/i.test(m.AttributionRequired) && !r.registryAuthor) r.flags.push('AttributionRequired=true but registry author empty');
    // author
    const artistTxt = m.Artist || '';
    if (!authorMatches(r.registryAuthor, artistTxt) && !authorMatches(r.registryAuthor, m.Credit) && !authorMatches(r.registryAuthor, ii.user)) {
      r.authorIssue = `registry author "${r.registryAuthor}" vs Artist "${artistTxt.slice(0, 160)}" (uploader ${ii.user})`;
    }
    // doubtful own-work / scan of modern print
    const own = /own work|selbst|eigenes werk|travail personnel|opera propria|trabajo propio|\{\{\s*own\s*\}\}/i.test(m.Credit + ' ' + v.wt);
    const descTxt = (m.ImageDescription + ' ' + (v.wt.match(/\|\s*description\s*=([\s\S]{0,800})/i) || [])[1]).replace(/\s+/g, ' ');
    const dm = descTxt.match(DOUBT_RE);
    const noCamera = own && !m.exif.Make && !m.exif.Model;
    const filmScan = /scanned with|coolscan|film scan|slide scan|own (slide|negative)/i.test(v.wt);
    if (dm && own && !(filmScan && /scan/i.test(dm[0]))) r.doubts.push(`own-work claim, description mentions "${dm[0]}"`);
    if (noCamera && dm) r.doubts.push('no camera EXIF (Make/Model) on an own-work file');
    if (/\{\{\s*(delete|copyvio|no permission|no license|no source|npd|nld|nsd|speedy|deletion request|dr)\b/i.test(v.wt)) r.doubts.push('file page carries a deletion / copyright-problem tag');
    const panelCats = v.cats.concat((v.wt.match(/\[\[Category:[^\]]+\]\]/g) || [])).filter((c) => /(?<!pitsa )panels? and|\bpanels at|posters?|information (boards?|signs?)|display boards?|models at|reproductions? of|photographs? of photographs|book (pages|covers)|scans? of|postcards/i.test(c));
    if (panelCats.length) r.doubts.push('file is categorised as a panel/print/reproduction: ' + panelCats.join('; '));
    if (v.cats.length === 0 && /\[\[Category:[^\]]*(Panels|Posters|models at)/i.test(v.wt)) r.doubts.push('panel category in wikitext');
    r.ownWork = own; r.noCameraExif = noCamera;
    // cross-check with the originating museum's own rights statement, when the file came from one
    const walters = v.wt.match(/Walters Art Museum (artwork|license)[\s\S]*?accession number\s*=\s*([\w.]+)/i) || (/walters/i.test(v.wt) && v.wt.match(/accession number\s*=\s*([\d.]+)/i));
    const getty = v.wt.match(/getty\.edu\/art\/collection\/objects?\/(\w+)/i);
    it.museumCheck = walters ? { kind: 'walters', url: `https://art.thewalters.org/object/${walters[walters.length - 1]}/` } : getty ? { kind: 'getty', url: `https://www.getty.edu/art/collection/${/^\d+$/.test(getty[1]) ? 'objects' : 'object'}/${getty[1]}/` } : null;
  }
}

// ---------------------------------------------------------------------------
// museums and other holders
async function museumCrossCheck(items) {
  for (const it of items) {
    if (!it.museumCheck) continue;
    const r = it.r;
    try {
      const rec = await get(it.museumCheck.url, { json: false });
      const html = rec.body || '';
      const ccs = [...new Set([...html.matchAll(/creativecommons\.org\/(?:licenses|publicdomain)\/[a-z0-9.\/-]+/gi)].map((m) => m[0]))];
      const licField = (html.match(/"license":\s*"([^"]+)"/) || [])[1];
      const keys = (licField ? [licField] : ccs).map(canon);
      r.museumRights = `${it.museumCheck.kind} page ${it.museumCheck.url}: ${licField ? 'license="' + licField + '"' : 'CC links [' + ccs.join(', ') + ']'}`;
      if (rec.status >= 400 || !keys.length) r.flags.push('museum cross-check inconclusive: ' + r.museumRights + ' (HTTP ' + rec.status + ')');
      else if (keys.some((k) => k.startsWith('bad:')) && !keys.some((k) => k === 'cc0' || k === 'pd')) { r.status = 'FAIL'; r.problems.push('originating museum states a restrictive licence: ' + r.museumRights); }
      else if (keys.includes('cc0') && canon(r.registryLicence) !== 'cc0') r.flags.push('museum confirms CC0 (' + r.museumRights + '); registry could read "CC0"');
    } catch (e) { r.flags.push(`museum cross-check failed (${e instanceof HostBlocked ? 'host blocked' : e.message})`); }
  }
}
async function checkMet(it) {
  const o = await get(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${it.h.key}`);
  const r = it.r;
  if (!o || !o.objectID) { r.status = 'FAIL'; r.problems.push('Met object not found via API'); return; }
  r.meta = { isPublicDomain: o.isPublicDomain, accessionNumber: o.accessionNumber, title: o.title, primaryImage: o.primaryImage, additionalImages: (o.additionalImages || []).length, rightsAndReproduction: o.rightsAndReproduction };
  r.metaLicence = `isPublicDomain=${o.isPublicDomain}${o.rightsAndReproduction ? '; rightsAndReproduction="' + o.rightsAndReproduction + '"' : ''}`;
  if (o.isPublicDomain === true) {
    r.status = canon(r.registryLicence) === 'cc0' || canon(r.registryLicence) === 'pd' ? 'OK' : 'DIFFERS_ALLOWED';
    const imgs = [o.primaryImage, ...(o.additionalImages || [])].filter(Boolean);
    const base = (u) => String(u || '').split('/').pop().toLowerCase();
    if (r.originalUrl && !imgs.some((u) => base(u) === base(r.originalUrl))) r.flags.push(`registry image ${base(r.originalUrl)} not among the object's current open-access images (${imgs.map(base).join(', ') || 'none'})`);
  } else { r.status = 'FAIL'; r.problems.push('Met isPublicDomain is not true'); }
}
async function checkCma(it) {
  const d = await get(`https://openaccess-api.clevelandart.org/api/artworks/${encodeURIComponent(it.h.key)}`);
  const a = d?.data, r = it.r;
  if (!a) { r.status = 'FAIL'; r.problems.push('CMA artwork not found via API'); return; }
  r.meta = { share_license_status: a.share_license_status, copyright: a.copyright, accession_number: a.accession_number, print: a.images?.print ? [a.images.print.width, a.images.print.height] : null };
  r.metaLicence = `share_license_status="${a.share_license_status}"${a.copyright ? '; copyright="' + a.copyright + '"' : ''}`;
  if (a.share_license_status === 'CC0') r.status = canon(r.registryLicence) === 'cc0' ? 'OK' : 'DIFFERS_ALLOWED';
  else { r.status = 'FAIL'; r.problems.push('CMA share_license_status is not CC0'); }
}
async function checkAic(it) {
  const d = await get(`https://api.artic.edu/api/v1/artworks/${it.h.key}?fields=id,title,is_public_domain,copyright_notice,image_id,main_reference_number,credit_line`);
  const a = d?.data, r = it.r;
  if (!a) { r.status = 'FAIL'; r.problems.push('AIC artwork not found via API'); return; }
  r.meta = a;
  r.metaLicence = `is_public_domain=${a.is_public_domain}${a.copyright_notice ? '; copyright_notice="' + a.copyright_notice + '"' : ''}`;
  if (a.is_public_domain === true) {
    r.status = canon(r.registryLicence) === 'cc0' ? 'OK' : 'DIFFERS_ALLOWED';
    if (r.originalUrl && a.image_id && !r.originalUrl.includes(a.image_id)) r.flags.push(`registry image id differs from current primary image_id ${a.image_id} (may be an alternate view)`);
  } else { r.status = 'FAIL'; r.problems.push('AIC is_public_domain is not true'); }
}
async function checkMia(it) {
  const a = await get(`https://search.artsmia.org/id/${it.h.key}`), r = it.r;
  if (!a) { r.status = 'UNVERIFIED'; r.problems.push('Mia record not readable'); return; }
  r.meta = { rights_type: a.rights_type, image_copyright: a.image_copyright, restricted: a.restricted, public_access: a.public_access, image_width: a.image_width, image_height: a.image_height, accession_number: a.accession_number };
  r.metaLicence = `rights_type="${a.rights_type}"; image_copyright="${strip(a.image_copyright)}"; restricted=${a.restricted}`;
  if (/public domain/i.test(a.rights_type || '') && !Number(a.restricted)) r.status = canon(r.registryLicence) === 'pd' ? 'OK' : 'DIFFERS_ALLOWED';
  else { r.status = 'FAIL'; r.problems.push('Mia rights not public domain / restricted'); }
}
async function checkRijks(it) {
  const r = it.r;
  const rec = await get(it.h.key, { json: false, accept: 'application/ld+json' });
  let txt = rec.body || '';
  // follow to the visual item / digital object that carries the image rights
  const ids = [...new Set([...txt.matchAll(/https:\/\/id\.rijksmuseum\.nl\/\d+/g)].map((m) => m[0]))].filter((u) => u !== it.h.key).slice(0, 8);
  let rights = [...txt.matchAll(/creativecommons\.org\/[a-z]+\/[a-z0-9.\/-]+|rightsstatements\.org\/[a-z0-9.\/-]+/gi)].map((m) => m[0]);
  for (const u of ids) {
    if (rights.length) break;
    try { const s = await get(u, { json: false, accept: 'application/ld+json' }); const t2 = s.body || ''; rights.push(...[...t2.matchAll(/creativecommons\.org\/[a-z]+\/[a-z0-9.\/-]+|rightsstatements\.org\/[a-z0-9.\/-]+/gi)].map((m) => m[0])); txt += '\n' + t2.slice(0, 2000); } catch {}
  }
  rights = [...new Set(rights)];
  r.meta = { rights };
  r.metaLicence = rights.length ? 'linked-data rights: ' + rights.join(', ') : 'no rights URI found in linked data';
  const ks = rights.map(canon);
  if (ks.some((k) => k === 'pd' || k === 'cc0')) r.status = ks.includes(canon(r.registryLicence)) ? 'OK' : 'DIFFERS_ALLOWED';
  else if (ks.some((k) => k.startsWith('bad:'))) { r.status = 'FAIL'; r.problems.push('restrictive rights'); }
  else { r.status = 'UNVERIFIED'; r.problems.push('rights not found in linked data'); }
  if (r.status === 'DIFFERS_ALLOWED') r.correction = { license: ks.includes('pd') ? 'Public Domain Mark 1.0' : 'CC0 1.0' };
}
async function checkMuseumDigital(it) {
  const r = it.r;
  const d = await get(`https://${it.h.host}/json/object/${it.h.key}`);
  if (!d) { r.status = 'UNVERIFIED'; r.problems.push('museum-digital JSON not readable'); return; }
  const imgs = d.object_images || d.images || [];
  const rights = imgs.map((i) => [i.image_rights || i.rights || i.licence || '', i.image_owner || i.owner || ''].join(' | '));
  r.meta = { images: imgs.map((i) => ({ rights: i.image_rights || i.rights, owner: i.image_owner || i.owner, name: i.image_name || i.filename })) };
  r.metaLicence = 'image_rights: ' + [...new Set(rights)].join(' ; ');
  const ks = rights.map((x) => canon(x.split('|')[0]));
  if (ks.length && ks.every((k) => allowedKey(k))) r.status = ks.includes(canon(r.registryLicence)) ? 'OK' : 'DIFFERS_ALLOWED';
  else if (ks.some((k) => allowedKey(k))) { r.status = 'OK'; r.flags.push('mixed image rights on the object; check the obverse/reverse files used: ' + r.metaLicence); }
  else { r.status = 'FAIL'; r.problems.push('image rights not open'); }
}
async function checkDoi(it) {
  const r = it.r;
  const d = await get(`https://api.crossref.org/works/${it.h.key}`);
  const lic = (d?.message?.license || []).map((l) => l.URL);
  r.meta = { crossrefLicence: lic, publisher: d?.message?.publisher };
  r.metaLicence = 'Crossref license: ' + (lic.join(', ') || 'none');
  const ks = lic.map(canon);
  if (ks.some(allowedKey)) r.status = ks.includes(canon(r.registryLicence)) ? 'OK' : 'DIFFERS_ALLOWED';
  else if (!lic.length) { r.status = 'UNVERIFIED'; r.problems.push('no licence in Crossref'); }
  else { r.status = 'FAIL'; r.problems.push('licence not open'); }
}
async function checkIa(it) {
  const r = it.r;
  const d = await get(`https://archive.org/metadata/${it.h.key}`);
  const m = d?.metadata || {};
  r.meta = { licenseurl: m.licenseurl, rights: m.rights, possibleCopyrightStatus: m['possible-copyright-status'], date: m.date, year: m.year, publisher: m.publisher, scanner: m.scanner, sponsor: m.sponsor, contributor: m.contributor };
  r.metaLicence = `licenseurl="${m.licenseurl || ''}"; possible-copyright-status="${m['possible-copyright-status'] || ''}"; rights="${m.rights || ''}"; date="${m.date || m.year || ''}"`;
  const k = canon(m.licenseurl || m.rights || m['possible-copyright-status'] || '');
  const yr = Number(String(m.date || m.year || '').match(/\d{4}/)?.[0]);
  if (allowedKey(k)) r.status = k === canon(r.registryLicence) ? 'OK' : 'DIFFERS_ALLOWED';
  else if (yr && yr < 1900) { r.status = 'OK'; r.flags.push(`no licence field, but the work dates from ${yr} (public domain by age)`); }
  else { r.status = 'UNVERIFIED'; r.problems.push('no open licence in IA metadata'); }
}
async function checkOpenn(it) {
  // OPenn publishes an XMP sidecar next to every image: read dc:rights / xapRights:WebStatement
  const r = it.r;
  const img = String(r.originalUrl || '');
  if (!/\.(tif|jpg)$/i.test(img)) return checkPage(it, 'openn');
  const rec = await get(img.replace(/\.(tif|jpg)$/i, '.xmp'), { json: false });
  const x = rec.body || '';
  const ws = (x.match(/<xapRights:WebStatement>([^<]+)</) || [])[1] || '';
  const dc = strip((x.match(/<dc:rights>([\s\S]*?)<\/dc:rights>/) || [])[1] || '');
  r.meta = { xmpWebStatement: ws, xmpDcRights: dc };
  r.metaLicence = `XMP xapRights:WebStatement="${ws}"; dc:rights="${dc}"`;
  const k = canon(ws || dc);
  if (allowedKey(k)) r.status = k === canon(r.registryLicence) ? 'OK' : 'DIFFERS_ALLOWED';
  else if (!ws && !dc) { r.status = 'UNVERIFIED'; r.problems.push('no XMP rights'); }
  else { r.status = 'FAIL'; r.problems.push('XMP rights not open'); }
}
async function checkPage(it, kind) {
  const r = it.r;
  const url = kind === 'gutenberg' ? `https://www.gutenberg.org/ebooks/${it.h.key}` : it.h.key;
  const rec = await get(url, { json: false });
  const html = rec.body || '';
  const text = strip(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' '));
  const ccLinks = [...new Set([...html.matchAll(/creativecommons\.org\/(?:licenses|publicdomain)\/[a-z0-9.\/-]+/gi)].map((m) => m[0].replace(/\/$/, '')))];
  const arr = (text.match(/.{0,100}(all rights reserved|©|copyright).{0,100}/gi) || []).slice(0, 4);
  const pdStmt = (text.match(/.{0,80}(public domain|copyright status:?\s*[a-z ]+).{0,80}/gi) || []).slice(0, 3);
  r.meta = { httpStatus: rec.status, finalUrl: rec.finalUrl, ccLinks, rightsSnippets: arr, pdSnippets: pdStmt };
  r.metaLicence = `page: CC links [${ccLinks.join(', ')}]; ${pdStmt.length ? 'PD text "' + pdStmt[0].trim() + '"; ' : ''}${arr.length ? 'rights text "' + arr.map((s) => s.trim()).join(' / ') + '"' : ''}`;
  const ks = ccLinks.map(canon);
  const arrHit = arr.some((s) => /all rights reserved/i.test(s));
  if (rec.status >= 400) { r.status = 'UNVERIFIED'; r.problems.push('rights page HTTP ' + rec.status); return; }
  if (kind === 'gutenberg') {
    if (/copyright( status)?:?\s*public domain/i.test(text)) { r.status = 'OK'; } else { r.status = 'UNVERIFIED'; r.problems.push('Gutenberg copyright status not found'); }
    return;
  }
  if (ks.some(allowedKey) && !arrHit) r.status = ks.includes(canon(r.registryLicence)) ? 'OK' : 'DIFFERS_ALLOWED';
  else if (ks.some(allowedKey) && arrHit) { r.status = 'FAIL'; r.problems.push('conflicting rights statements on the holder\'s pages: an open licence link AND "all rights reserved" (no machine-readable licence to resolve it) — treat as not confirmed open'); }
  else { r.status = 'UNVERIFIED'; r.problems.push('no machine-readable open licence found on the holder page'); }
}

// ---------------------------------------------------------------------------
async function main() {
  await fsp.mkdir(CACHE, { recursive: true });
  const reg = JSON.parse(await fsp.readFile(path.join(ROOT, 'assets/images.json'), 'utf8'));
  const used = usedImages();
  const items = [];
  for (const [id, spreads] of [...used].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (ONLY && !ONLY.includes(id)) continue;
    const e = reg[id];
    const r = { id, spreads: [...spreads].sort(), status: 'UNVERIFIED', problems: [], flags: [], restrictions: [], heritage: [], doubts: [], authorIssue: null };
    if (!e) { r.status = 'FAIL'; r.problems.push('used in a spread but not in the registry'); items.push({ r, h: { holder: 'none' } }); continue; }
    const h = holderOf(e);
    Object.assign(r, { holder: h.holder, ref: h.key, registryLicence: e.license, registryLicenceUrl: e.licenseUrl, registryAuthor: e.author, source: e.source, originalUrl: e.originalUrl, filePx: [e.width, e.height], registrySourceSize: e.sourceSize || null, registryNote: e.note || '' });
    const long = Math.max(e.width || 0, e.height || 0);
    if (long && long < LOWRES) r.lowres = `${e.width}×${e.height} px (long side ${long} < ${LOWRES})`;
    if (!allowedKey(canon(e.license))) r.flags.push(`registry licence text "${e.license}" is not itself in the allowed set`);
    items.push({ r, h });
  }
  const commons = items.filter((x) => x.h.holder === 'commons');
  try { if (commons.length) await checkCommons(commons); }
  catch (e) { if (e instanceof HostBlocked) for (const x of commons) { x.r.status = 'UNVERIFIED'; x.r.problems.push('UNVERIFIED (host blocked: ' + e.message + ')'); } else throw e; }
  await museumCrossCheck(commons);
  const others = items.filter((x) => x.h.holder !== 'commons' && x.h.holder !== 'none');
  let n = 0;
  for (const it of others) {
    n++;
    if (n % 20 === 0) log(`museums/other: ${n}/${others.length}`);
    try {
      switch (it.h.holder) {
        case 'met': await checkMet(it); break;
        case 'cma': await checkCma(it); break;
        case 'aic': await checkAic(it); break;
        case 'mia': await checkMia(it); break;
        case 'rijks': await checkRijks(it); break;
        case 'museumdigital': await checkMuseumDigital(it); break;
        case 'doi': await checkDoi(it); break;
        case 'ia': await checkIa(it); break;
        case 'gutenberg': await checkPage(it, 'gutenberg'); break;
        case 'openn': await checkOpenn(it); break;
        default: await checkPage(it, it.h.holder); break;
      }
    } catch (e) {
      it.r.status = 'UNVERIFIED';
      it.r.problems.push(e instanceof HostBlocked ? `UNVERIFIED (host blocked: ${e.message})` : `error: ${e.message}`);
    }
    if (it.r.status === 'DIFFERS_ALLOWED' && !it.r.problems.length) it.r.problems.push(`registry "${it.r.registryLicence}" differs in wording from the holder's statement (${it.r.metaLicence})`);
  }
  for (const x of items) {
    const v = VERDICTS[x.r.id];
    if (!v) continue;
    x.r.autoStatus = x.r.status;
    if (v.status) x.r.status = v.status;
    x.r.problems.push('manual review: ' + v.note);
    if (v.correction) x.r.correction = v.correction;
  }
  const res = items.map((x) => x.r);
  await fsp.writeFile(OUT, JSON.stringify(res, null, 2));
  // summary
  const count = (f) => res.filter(f).length;
  const S = {
    used: res.length,
    OK: count((r) => r.status === 'OK'), DIFFERS_ALLOWED: count((r) => r.status === 'DIFFERS_ALLOWED'),
    FAIL: count((r) => r.status === 'FAIL'), UNVERIFIED: count((r) => r.status === 'UNVERIFIED'),
    lowres: count((r) => r.lowres), heritage: count((r) => r.heritage.length), restrictions: count((r) => r.restrictions.length),
    authorMismatch: count((r) => r.authorIssue), doubtful: count((r) => r.doubts.length), renamed: count((r) => r.flags.some((f) => f.startsWith('renamed'))),
  };
  const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const lines = ['# Licence check results', '', '```', JSON.stringify(S, null, 1), '```', '', '| id | status | spreads | registry licence | metadata | problems / flags |', '|---|---|---|---|---|---|'];
  for (const r of res) {
    const notes = [...r.problems, ...r.flags, ...r.restrictions.map((x) => 'RESTRICTION ' + x), ...r.heritage.map((x) => 'HERITAGE ' + x), ...r.doubts.map((x) => 'DOUBT ' + x), r.authorIssue && 'AUTHOR ' + r.authorIssue, r.lowres && 'LOWRES ' + r.lowres].filter(Boolean);
    if (r.status === 'OK' && !notes.length) continue;
    lines.push(`| ${r.id} | ${r.status} | ${r.spreads.join(', ')} | ${esc(r.registryLicence)} | ${esc((r.metaLicence || '').slice(0, 300))} | ${esc(notes.join('; ').slice(0, 900))} |`);
  }
  await fsp.writeFile(MD, lines.join('\n') + '\n');
  console.log(JSON.stringify(S, null, 1));
  console.log(`results: ${OUT}\ntable:   ${MD}`);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });

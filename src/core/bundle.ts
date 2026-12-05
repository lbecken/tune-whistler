// Benchmark bundles (DECISIONS.md D15): a real recording plus the owner's corrected score, as a
// ground-truth clip for measuring transcription accuracy. A bundle is a store-only ZIP holding
// `bundle.json` (manifest) and `audio.wav` per clip. Pure and Node-compatible: the benchmark
// harness reads bundles with parseBundle outside the browser.
import { type BenchmarkLabel, type TuneRecord, safeName } from './tune';
import type { Settings } from './settings';
import { type ZipEntry, unzipStored, zipStore } from './zip';

export type { BenchmarkLabel } from './tune';

export const BUNDLE_FORMAT = 'tune-whistler-benchmark';

export interface BundleManifest {
  format: typeof BUNDLE_FORMAT;
  formatVersion: 1;
  /** ISO time. */
  exportedAt: string;
  appVersion: string;
  label: BenchmarkLabel;
  /** The complete record: detection, rhythm settings, octave shift, corrected score, capture info. */
  tune: TuneRecord;
  /** App settings at export time. */
  settings: Settings;
}

export interface BenchmarkClip {
  manifest: BundleManifest;
  wav: Uint8Array;
}

export function makeManifest(tune: TuneRecord, label: BenchmarkLabel, settings: Settings, appVersion: string, exportedAt = new Date()): BundleManifest {
  return {
    format: BUNDLE_FORMAT,
    formatVersion: 1,
    exportedAt: exportedAt.toISOString(),
    appVersion,
    label,
    tune: { ...tune, benchmark: label },
    settings,
  };
}

/** A first guess for the form: whistles sit about an octave above hummed melodies. */
export function guessInputType(tune: TuneRecord): BenchmarkLabel['inputType'] {
  const m = tune.detection.notes.map((n) => n.midi).sort((a, b) => a - b);
  if (m.length === 0) return 'whistle';
  return m[Math.floor(m.length / 2)] >= 72 ? 'whistle' : 'hum';
}

export function buildBundleEntries(clip: BenchmarkClip, dir = ''): ZipEntry[] {
  // Pretty-printed, so changes are readable in a git diff.
  const json = new TextEncoder().encode(JSON.stringify(clip.manifest, null, 2) + '\n');
  return [
    { name: `${dir}bundle.json`, data: json },
    { name: `${dir}audio.wav`, data: clip.wav },
  ];
}

function clipDir(clip: BenchmarkClip): string {
  return `${safeName(clip.manifest.tune.title)}-${clip.manifest.tune.id}/`;
}

/** One clip: files at the root of the ZIP. Several: one folder per clip. */
export function buildBundle(clips: BenchmarkClip[], date = new Date()): Uint8Array {
  if (clips.length === 0) throw new Error('No clips to bundle');
  const entries = clips.length === 1 ? buildBundleEntries(clips[0]) : clips.flatMap((c) => buildBundleEntries(c, clipDir(c)));
  return zipStore(entries, date);
}

/** Approximate size of a clip inside a bundle (data plus ZIP headers). */
export function clipBytes(clip: BenchmarkClip): number {
  const dirLen = new TextEncoder().encode(clipDir(clip)).length;
  return buildBundleEntries(clip).reduce((n, e) => n + e.data.length + 2 * (dirLen + e.name.length) + 76, 0) + 22;
}

/**
 * Packs clips greedily, in order, into bundles of at most `maxBytes` (GitHub's web upload takes
 * 25 MB per file). A clip larger than the limit gets a bundle of its own.
 */
export function buildBundleParts(clips: BenchmarkClip[], maxBytes = 20e6, date = new Date()): Uint8Array[] {
  const parts: BenchmarkClip[][] = [];
  let size = 0;
  for (const c of clips) {
    const n = clipBytes(c);
    const last = parts[parts.length - 1];
    if (last && size + n <= maxBytes) {
      last.push(c);
      size += n;
    } else {
      parts.push([c]);
      size = n;
    }
  }
  // Even a part with a single clip uses a folder, so all parts of one export look alike.
  return parts.map((p) => zipStore(p.flatMap((c) => buildBundleEntries(c, clipDir(c))), date));
}

/** Reads every clip (a `bundle.json` with its sibling `audio.wav`, at the root or in any folder). */
export function parseBundle(zipBytes: Uint8Array): BenchmarkClip[] {
  const entries = unzipStored(zipBytes);
  const byName = new Map(entries.map((e) => [e.name, e.data]));
  const dec = new TextDecoder();
  const clips: BenchmarkClip[] = [];
  for (const e of entries) {
    if (e.name.startsWith('__MACOSX/')) continue; // Finder's resource-fork copies
    const slash = e.name.lastIndexOf('/');
    if (e.name.slice(slash + 1) !== 'bundle.json') continue;
    const dir = e.name.slice(0, slash + 1);
    let manifest: BundleManifest;
    try {
      manifest = JSON.parse(dec.decode(e.data)) as BundleManifest;
    } catch (err) {
      throw new Error(`${e.name} is not valid JSON: ${(err as Error).message}`);
    }
    if (manifest?.format !== BUNDLE_FORMAT) throw new Error(`${e.name}: format is ${JSON.stringify(manifest?.format)}, expected "${BUNDLE_FORMAT}"`);
    if (manifest.formatVersion !== 1) throw new Error(`${e.name}: unsupported formatVersion ${JSON.stringify(manifest.formatVersion)} (this reader knows 1)`);
    if (!manifest.tune || !manifest.label) throw new Error(`${e.name}: missing tune or label`);
    const wav = byName.get(`${dir}audio.wav`);
    if (!wav) throw new Error(`${e.name} has no audio.wav next to it`);
    clips.push({ manifest, wav });
  }
  if (clips.length === 0) throw new Error('No bundle.json found: this is not a Tune Whistler benchmark bundle');
  return clips;
}

// App side of benchmark clips (DECISIONS.md D15): loading labelled tunes and their recordings.
// The bundle format itself is in src/core/bundle.ts.
import { getAudio, listTunes } from '../core/db';
import { type BenchmarkClip, type BenchmarkLabel, buildBundleParts, makeManifest } from '../core/bundle';
import type { TuneRecord } from '../core/tune';
import { getSettings } from '../core/settings';

export const APP_VERSION = `${__APP_VERSION__}+${__APP_COMMIT__}`;

/** GitHub's web upload accepts 25 MB per file; stay well below. */
export const PART_BYTES = 20e6;

export function benchmarkClip(tune: TuneRecord, label: BenchmarkLabel, wav: Uint8Array): BenchmarkClip {
  return { manifest: makeManifest(tune, label, getSettings(), APP_VERSION), wav };
}

export async function benchmarkTunes(): Promise<TuneRecord[]> {
  return (await listTunes()).filter((t) => t.benchmark);
}

export interface PreparedParts {
  files: File[];
  clips: number;
  /** Labelled tunes without a recording (skipped). */
  missing: number;
}

/** Loads every labelled tune's recording and packs them into ZIP parts of at most PART_BYTES. */
export async function prepareAllClips(onProgress?: (done: number, total: number) => void): Promise<PreparedParts> {
  const tunes = (await benchmarkTunes()).sort((a, b) => a.createdAt - b.createdAt);
  const clips: BenchmarkClip[] = [];
  let missing = 0;
  for (const [i, t] of tunes.entries()) {
    onProgress?.(i, tunes.length);
    const audio = await getAudio(t.id);
    if (audio) clips.push(benchmarkClip(t, t.benchmark!, new Uint8Array(await audio.arrayBuffer())));
    else missing++;
  }
  onProgress?.(tunes.length, tunes.length);
  const parts = clips.length ? buildBundleParts(clips, PART_BYTES) : [];
  const files = parts.map(
    (p, i) => new File([p as Uint8Array<ArrayBuffer>], `benchmark-clips-${i + 1}.bench.zip`, { type: 'application/zip' }),
  );
  return { files, clips: clips.length, missing };
}

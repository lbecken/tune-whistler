// The benchmark runner (DECISIONS.md D16): loads the owner's clips from benchmark/clips, adds the
// synthetic groups, runs each selected pipeline, scores it and formats the report. Everything
// here is a plain function so tests can run it on a temporary folder; the `npm run bench` entry
// point is benchmark.bench.ts.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type BenchmarkClip, parseBundle } from '../src/core/bundle';
import { decodeWav } from '../src/audio/wav';
import { type Score, meterLabel } from '../src/music/score';
import { keyName, midiName } from '../src/music/theory';
import { type ClipMetrics, type GroupMetrics, type NoteOp, aggregate, noteErrors, scoreClip } from './metrics';
import type { RoutingEvidence } from '../src/dsp/analyze';
import { type Pipeline, type PipelineInput, selectPipelines } from './pipelines';
import { HARD_COUNT, SYNTH_COUNT, hardItems, syntheticItems } from './synthetic';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const BENCH_DIR = join(ROOT, 'benchmark');

export type Split = 'dev' | 'test';
export type InputType = 'whistle' | 'hum' | 'sing';

/** One clip ready to run: real (from a bundle) or synthetic. */
export interface BenchItem {
  id: string;
  name: string;
  source: 'real' | 'synthetic';
  /** Synthetic items: the report group (default `synthetic`). */
  group?: string;
  inputType: InputType;
  split?: Split;
  /** Bundle file, relative to the clips folder. */
  file?: string;
  /** The owner's notes from the export form. */
  labelNotes?: string;
  truth: Score;
  input: PipelineInput;
  /** false when the truth's barlines mean nothing (random synthetic rhythms). */
  judgeBarPosition?: boolean;
}

export interface SkippedClip {
  file: string;
  id: string;
  name: string;
  reason: string;
}

export interface LoadedClips {
  items: BenchItem[];
  skipped: SkippedClip[];
  warnings: string[];
}

// ---------------------------------------------------------------------------------------------
// Loading

/** All `.zip` files under `dir`, sorted. */
function findZips(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.zip'))
    .map((e) => join(e.parentPath, e.name))
    .sort();
}

/**
 * Deterministic split: the first byte of SHA-256 of the clip id, even → dev, odd → test, unless
 * `overrides` (benchmark/splits.json) says otherwise.
 */
export function splitFor(id: string, overrides: Record<string, Split> = {}): Split {
  if (overrides[id]) return overrides[id];
  return createHash('sha256').update(id, 'utf8').digest()[0] % 2 === 0 ? 'dev' : 'test';
}

export function readSplits(file: string): Record<string, Split> {
  if (!existsSync(file)) return {};
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${(e as Error).message}`);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(`${file} must be an object like { "<clip id>": "dev" | "test" }`);
  for (const [id, v] of Object.entries(data)) {
    if (v !== 'dev' && v !== 'test') throw new Error(`${file}: "${id}" must be "dev" or "test", not ${JSON.stringify(v)}`);
  }
  return data as Record<string, Split>;
}

function explainZipError(message: string): string {
  if (/Compressed ZIP entries/.test(message)) {
    return `${message}\n  Hint: this file was re-compressed (e.g. unzipped and zipped again, or by an upload tool). Upload the .zip exactly as the app exported it.`;
  }
  if (/Not a ZIP file|Corrupt ZIP|CRC mismatch|truncated/.test(message)) {
    return `${message}\n  Hint: the file is damaged or incomplete. Export it again from the app and upload it unchanged.`;
  }
  return message;
}

/**
 * Reads every bundle under `clipsDir`. Unverified clips are skipped (listed, not scored). A file
 * that cannot be read is a hard error: all of them are collected and thrown together.
 */
export function loadClips(clipsDir: string, splits: Record<string, Split> = {}): LoadedClips {
  const items: BenchItem[] = [];
  const skipped: SkippedClip[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];
  // Pass 1: read every file. The same tune may be exported more than once (a single export and
  // "export all", or again after a correction): the most recent export wins.
  const latest = new Map<string, { file: string; clip: BenchmarkClip }>();
  for (const path of findZips(clipsDir)) {
    const file = relative(clipsDir, path);
    let clips: BenchmarkClip[];
    try {
      const bytes = readFileSync(path);
      clips = parseBundle(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    } catch (e) {
      errors.push(`${file}: ${explainZipError((e as Error).message)}`);
      continue;
    }
    for (const clip of clips) {
      const id = clip.manifest.tune.id;
      const prev = latest.get(id);
      if (prev) {
        const newer = clip.manifest.exportedAt > prev.clip.manifest.exportedAt;
        const [keep, drop] = newer ? [file, prev.file] : [prev.file, file];
        warnings.push(`Clip "${clip.manifest.tune.title}" (${id}) is in both ${prev.file} and ${file}; using the newer export in ${keep}, ignoring ${drop}.`);
        if (!newer) continue;
      }
      latest.set(id, { file, clip });
    }
  }
  // Pass 2: turn them into benchmark items.
  for (const { file, clip } of latest.values()) {
    const { manifest, wav } = clip;
    const tune = manifest.tune;
    const id = tune.id;
    const name = tune.title;
    if (manifest.label.verified !== true) {
      skipped.push({ file, id, name, reason: 'unverified — skipped' });
      continue;
    }
    if (!tune.score?.notes?.length) {
      skipped.push({ file, id, name, reason: 'score has no notes — skipped' });
      continue;
    }
    let audio;
    try {
      audio = decodeWav(wav.slice().buffer);
    } catch (e) {
      errors.push(`${file}: audio of "${name}": ${(e as Error).message}`);
      continue;
    }
    const truth = tune.score;
    const metronome = tune.rhythm.mode === 'metronome';
    items.push({
      id,
      name,
      source: 'real',
      inputType: manifest.label.inputType,
      split: splitFor(id, splits),
      file,
      labelNotes: manifest.label.notes,
      truth,
      input: {
        samples: audio.samples,
        sampleRate: audio.sampleRate,
        detection: tune.detection.options,
        rhythm: {
          grid: tune.rhythm.grid,
          meter: truth.meter,
          mode: metronome ? 'metronome' : 'free',
          ...(metronome ? { qpm: tune.rhythm.qpm, downbeatSec: tune.rhythm.downbeatSec } : {}),
        },
      },
    });
  }
  for (const id of Object.keys(splits)) {
    if (!latest.has(id)) warnings.push(`benchmark/splits.json names clip ${id}, which is not in the clips folder.`);
  }
  if (errors.length > 0) throw new Error(`Could not read ${errors.length} benchmark file(s):\n${errors.map((e) => `- ${e}`).join('\n')}`);
  return { items, skipped, warnings };
}

// ---------------------------------------------------------------------------------------------
// Running

export interface ClipResult {
  id: string;
  name: string;
  source: 'real' | 'synthetic';
  group?: string;
  inputType: InputType;
  split?: Split;
  file?: string;
  labelNotes?: string;
  truthMidi: number[];
  predMidi: number[];
  truthInfo: ScoreInfo;
  predInfo: ScoreInfo;
  metrics: ClipMetrics;
  ms: number;
  /** Pipelines with whistle/voice routing: the path this clip was routed to, and the evidence. */
  routing?: { source: 'whistle' | 'voice'; evidence: RoutingEvidence };
}

export interface ScoreInfo {
  qpm: number;
  meter: string;
  key: string;
  pickup: number;
  notes: number;
}

export interface GroupResult {
  name: string;
  metrics: GroupMetrics;
}

export interface PipelineResult {
  pipeline: string;
  description: string;
  clips: ClipResult[];
  groups: GroupResult[];
}

export interface BenchResult {
  date: string;
  commit: string;
  clipsDir: string;
  pipelines: PipelineResult[];
  skipped: SkippedClip[];
  warnings: string[];
}

function info(s: Score): ScoreInfo {
  return { qpm: s.qpm, meter: meterLabel(s.meter), key: keyName(s.key), pickup: s.pickup, notes: s.notes.length };
}

export function evaluateItem(pipeline: Pipeline, item: BenchItem): ClipResult {
  const t0 = performance.now();
  const { score, routing } = pipeline.run(item.input);
  const ms = performance.now() - t0;
  return {
    id: item.id,
    name: item.name,
    source: item.source,
    ...(item.group ? { group: item.group } : {}),
    inputType: item.inputType,
    ...(item.split ? { split: item.split } : {}),
    ...(item.file ? { file: item.file } : {}),
    ...(item.labelNotes !== undefined ? { labelNotes: item.labelNotes } : {}),
    truthMidi: item.truth.notes.map((n) => n.midi),
    predMidi: score.notes.map((n) => n.midi),
    truthInfo: info(item.truth),
    predInfo: info(score),
    metrics: scoreClip(item.truth, score, { barPosition: item.judgeBarPosition !== false }),
    ms: Math.round(ms),
    ...(routing ? { routing } : {}),
  };
}

/** Synthetic groups, in report order (bench/synthetic.ts). */
export const SYNTH_GROUPS = ['synthetic', 'synth-whistle-hard', 'synth-hum-hard'];

/** The reported groups, in order; groups without clips are left out. */
export function groupResults(clips: readonly ClipResult[]): GroupResult[] {
  const synth = (name: string) => (c: ClipResult) => c.source === 'synthetic' && (c.group ?? 'synthetic') === name;
  const groups: Array<[string, (c: ClipResult) => boolean]> = SYNTH_GROUPS.map((name) => [name, synth(name)]);
  for (const split of ['dev', 'test'] as const) {
    const real = (c: ClipResult) => c.source === 'real' && c.split === split;
    groups.push([`${split}/whistle`, (c) => real(c) && c.inputType === 'whistle']);
    groups.push([`${split}/hum+sing`, (c) => real(c) && c.inputType !== 'whistle']);
    groups.push([`${split}/all`, real]);
  }
  return groups
    .map(([name, f]) => ({ name, members: clips.filter(f) }))
    .filter((g) => g.members.length > 0)
    .map(({ name, members }) => ({ name, metrics: aggregate(members.map((m) => m.metrics)) }));
}

export interface RunOptions {
  clipsDir: string;
  splitsFile?: string;
  pipelines: Pipeline[];
  /** Number of melodies in the `synthetic` group (0: none). */
  synthetic: number;
  /** Number of melodies in each of the hard synthetic groups (default 0: none). */
  hard?: number;
  /** First seed of the hard groups (default 1, the development set; see hardItems). */
  hardFirstSeed?: number;
  commit?: string;
  date?: Date;
}

export function runBenchmark(o: RunOptions): BenchResult {
  const loaded = loadClips(o.clipsDir, o.splitsFile ? readSplits(o.splitsFile) : {});
  const items = [...syntheticItems(o.synthetic), ...hardItems(o.hard ?? 0, o.hardFirstSeed ?? 1), ...loaded.items];
  const pipelines = o.pipelines.map((p) => {
    const clips = items.filter((item) => !p.oracle || item.input.oracleNotes).map((item) => evaluateItem(p, item));
    return { pipeline: p.name, description: p.description, clips, groups: groupResults(clips) };
  });
  return {
    date: (o.date ?? new Date()).toISOString(),
    commit: o.commit ?? gitCommit(),
    clipsDir: relative(ROOT, o.clipsDir).startsWith('..') ? o.clipsDir : relative(ROOT, o.clipsDir) || '.',
    pipelines,
    skipped: loaded.skipped,
    warnings: loaded.warnings,
  };
}

export function gitCommit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    const sha = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    const dirty = execSync('git status --porcelain --untracked-files=no', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return dirty ? `${sha}+dirty` : sha;
  } catch {
    return 'unknown';
  }
}

// ---------------------------------------------------------------------------------------------
// Baseline

export interface BaselineGroup {
  clips: number;
  notes: number;
  noteErrorRate: number | null;
  f1: number | null;
  exact: number;
  ioiErrorRate: number | null;
  durationErrorRate: number | null;
  barPositionErrorRate: number | null;
  rhythmExact: number;
}

export interface Baseline {
  pipeline: string;
  commit: string;
  date: string;
  groups: Record<string, BaselineGroup>;
}

const round4 = (x: number | null) => (x === null ? null : Math.round(x * 1e4) / 1e4);

export function baselineFrom(result: BenchResult, p: PipelineResult = result.pipelines[0]): Baseline {
  return {
    pipeline: p.pipeline,
    commit: result.commit,
    date: result.date,
    groups: Object.fromEntries(
      p.groups.map(({ name, metrics: m }) => [
        name,
        {
          clips: m.clips,
          notes: m.truthCount,
          noteErrorRate: round4(m.noteErrorRate),
          f1: round4(m.f1),
          exact: m.exact,
          ioiErrorRate: round4(m.ioiErrorRate),
          durationErrorRate: round4(m.durationErrorRate),
          barPositionErrorRate: round4(m.barPositionErrorRate),
          rhythmExact: m.rhythmExact,
        },
      ]),
    ),
  };
}

export function readBaseline(file: string): Baseline | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as Baseline;
}

const DELTA_METRICS: Array<[keyof BaselineGroup, string, 'lower' | 'higher']> = [
  ['noteErrorRate', 'noteErr', 'lower'],
  ['f1', 'F1', 'higher'],
  ['ioiErrorRate', 'IOI', 'lower'],
  ['durationErrorRate', 'dur', 'lower'],
  ['barPositionErrorRate', 'bar', 'lower'],
];

/** One line per group: the change of each headline rate against the baseline, in points. */
export function baselineDeltas(p: PipelineResult, base: Baseline): string[] {
  const now = baselineFrom({ pipelines: [p] } as BenchResult, p).groups;
  return p.groups.map(({ name }) => {
    const b = base.groups[name];
    const g = now[name];
    if (!b) return `${name}: not in the baseline`;
    const parts = DELTA_METRICS.map(([key, label, better]) => {
      const x = g[key] as number | null;
      const y = b[key] as number | null;
      if (x === null || y === null) return `${label} –`;
      const d = (x - y) * 100;
      if (Math.abs(d) < 0.005) return `${label} =`;
      const good = better === 'lower' ? d < 0 : d > 0;
      return `${label} ${d > 0 ? '↑' : '↓'}${Math.abs(d).toFixed(2)}pp (${good ? 'better' : 'worse'})`;
    });
    for (const key of ['exact', 'rhythmExact'] as const) {
      parts.push(`${key} ${b[key] === g[key] ? '=' : `${b[key]}→${g[key]}`}`);
    }
    const changed = b.clips !== g.clips || b.notes !== g.notes ? ` [clip set changed: ${b.clips} → ${g.clips} clips, ${b.notes} → ${g.notes} notes]` : '';
    return `${name}: ${parts.join(', ')}${changed}`;
  });
}

// ---------------------------------------------------------------------------------------------
// Formatting

const pct = (x: number | null) => (x === null ? '–' : `${(100 * x).toFixed(1)}%`);

function table(head: string[], rows: string[][], markdown: boolean): string {
  if (markdown) {
    const line = (r: string[]) => `| ${r.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`;
    return [line(head), `|${head.map((_, i) => (i === 0 ? ' --- ' : ' ---: ')).join('|')}|`, ...rows.map(line)].join('\n');
  }
  const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => (i === 0 ? c.padEnd(widths[i]) : c.padStart(widths[i]))).join('  ');
  return [line(head), widths.map((w) => '-'.repeat(w)).join('  '), ...rows.map(line)].join('\n');
}

const GROUP_HEAD = ['group', 'clips', 'notes', 'noteErr', 'wrongP', 'merged', 'missed', 'split', 'extra', 'F1', 'exact', 'IOI err', 'dur err', 'bar err', 'rhythm exact'];

function groupRow({ name, metrics: m }: GroupResult): string[] {
  return [
    name,
    String(m.clips),
    String(m.truthCount),
    pct(m.noteErrorRate),
    String(m.wrongPitch),
    String(m.merged),
    String(m.missed),
    String(m.split),
    String(m.extra),
    pct(m.f1),
    `${m.exact}/${m.clips}`,
    pct(m.ioiErrorRate),
    pct(m.durationErrorRate),
    pct(m.barPositionErrorRate),
    `${m.rhythmExact}/${m.clips}`,
  ];
}

const CLIP_HEAD = ['clip', 'split', 'type', 'notes', 'shift', 'noteErr', 'P/Mg/Ms/S/X', 'IOI err', 'dur err', 'bar err', 'scale', 'tempo', 'exact', 'rhythm'];

function clipRow(c: ClipResult): string[] {
  const n = c.metrics.notes;
  const r = c.metrics.rhythm;
  const name = c.name.length > 32 ? `${c.name.slice(0, 31)}…` : c.name;
  return [
    name,
    c.split ?? '',
    c.inputType,
    `${n.truthCount}→${n.predCount}`,
    n.shift > 0 ? `+${n.shift}` : String(n.shift),
    pct(n.noteErrorRate),
    `${n.wrongPitch}/${n.merged}/${n.missed}/${n.split}/${n.extra}`,
    pct(r.ioiErrorRate),
    pct(r.durationErrorRate),
    pct(r.barPositionErrorRate),
    r.scale === 1 ? '1' : r.scale === 2 ? '×2' : '×½',
    r.tempoRatio === null ? '–' : r.tempoRatio.toFixed(2),
    n.exact ? 'yes' : 'no',
    r.rhythmExact ? 'yes' : 'no',
  ];
}

const OP_TAG: Record<NoteOp['kind'], string> = { correct: '.', wrongPitch: 'PITCH', merged: 'MERGE', missed: 'MISS', split: 'SPLIT', extra: 'EXTRA' };

export const DIFF_LEGEND =
  'Alignment rows: truth, predicted (transposed by the shift), note error, rhythm error (I = interval to the previous note, D = written length). Only stretches with errors are shown.';

/** A few lines per clip: truth vs predicted note names, with the error class at each position. */
export function alignmentDiff(c: ClipResult, chunk = 16, maxChunks = 3): string[] {
  const { ops, shift } = c.metrics.notes;
  const r = c.metrics.rhythm;
  const ioi = new Set(r.ioiErrorAt);
  const dur = new Set(r.durationErrorAt);
  const cols = ops.map((o) => {
    const rhythm = o.t === null ? '' : `${ioi.has(o.t) ? 'I' : ''}${dur.has(o.t) ? 'D' : ''}`;
    return {
      truth: o.t === null ? '--' : midiName(c.truthMidi[o.t]),
      pred: o.p === null ? '--' : midiName(c.predMidi[o.p] + shift),
      tag: OP_TAG[o.kind],
      rhythm: rhythm || '.',
      bad: o.kind !== 'correct' || rhythm !== '',
    };
  });
  const out: string[] = [];
  const chunks: number[] = [];
  for (let s = 0; s < cols.length; s += chunk) if (cols.slice(s, s + chunk).some((x) => x.bad)) chunks.push(s);
  for (const s of chunks.slice(0, maxChunks)) {
    const part = cols.slice(s, s + chunk);
    const w = part.map((x) => Math.max(x.truth.length, x.pred.length, x.tag.length, x.rhythm.length));
    const row = (label: string, get: (x: (typeof part)[number]) => string) => `  ${label.padEnd(7)}${part.map((x, i) => get(x).padEnd(w[i])).join(' ')}`.trimEnd();
    out.push(`  @${s + 1}`);
    out.push(row('truth', (x) => x.truth), row('pred', (x) => x.pred), row('notes', (x) => x.tag), row('rhythm', (x) => x.rhythm));
  }
  if (chunks.length > maxChunks) out.push(`  … and ${chunks.length - maxChunks} more stretch(es) with errors`);
  if (r.barErrors > 0) out.push(`  bar position wrong for ${r.barErrors}/${r.barCompared} notes (pickup: truth ${c.truthInfo.pickup}, predicted ${c.predInfo.pickup} ticks)`);
  if (r.scale !== 1) out.push(`  read at ${r.scale === 2 ? 'half' : 'double'} time (predicted ticks × ${r.scale})`);
  return out;
}

/**
 * Routing accuracy of a pipeline that routes takes (null otherwise): whistled clips should go to
 * the whistle path, hummed and sung ones to the voice path.
 */
export function routingSummary(clips: readonly ClipResult[]): string | null {
  const routed = clips.filter((c) => c.routing);
  if (routed.length === 0) return null;
  const expected = (c: ClipResult) => (c.inputType === 'whistle' ? 'whistle' : 'voice');
  const ok = routed.filter((c) => c.routing!.source === expected(c)).length;
  const part = (type: 'whistle' | 'voice') => {
    const g = routed.filter((c) => expected(c) === type);
    return `${type === 'whistle' ? 'whistled' : 'hummed/sung'} → ${type} ${g.filter((c) => c.routing!.source === type).length}/${g.length}`;
  };
  const wrong = routed.filter((c) => c.routing!.source !== expected(c)).map((c) => `${c.id} (${c.inputType} → ${c.routing!.source}: ${c.routing!.evidence.reason})`);
  return `routing: ${ok}/${routed.length} correct (${part('whistle')}, ${part('voice')})${wrong.length ? `; wrong: ${wrong.join('; ')}` : ''}`;
}

export interface Report {
  console: string;
  markdown: string;
}

export function formatReport(result: BenchResult, baseline: Baseline | null): Report {
  const con: string[] = [];
  const md: string[] = [];
  const both = (s: string) => {
    con.push(s);
    md.push(s);
  };
  md.push('# Tune Whistler accuracy benchmark', '');
  const realCount = result.pipelines[0]?.clips.filter((c) => c.source === 'real').length ?? 0;
  const header = `${result.date.slice(0, 19).replace('T', ' ')} UTC · commit ${result.commit} · ${realCount} real clip(s) from ${result.clipsDir}`;
  con.push(`Tune Whistler accuracy benchmark — ${header}`);
  md.push(header, '');
  if (realCount === 0) both('No verified real clips yet: only the synthetic groups are scored (see benchmark/README.md).');
  for (const w of result.warnings) both(`Warning: ${w}`);
  if (result.skipped.length) {
    both(`Not scored (${result.skipped.length}):`);
    for (const s of result.skipped) both(`- ${s.name} (${s.id}, ${s.file}): ${s.reason}`);
  }

  for (const p of result.pipelines) {
    con.push('', `== Pipeline "${p.pipeline}": ${p.description}`);
    md.push('', `## Pipeline \`${p.pipeline}\``, '', p.description, '');
    const rows = p.groups.map(groupRow);
    con.push(table(GROUP_HEAD, rows, false));
    md.push(table(GROUP_HEAD, rows, true), '');
    if (p.groups.some((g) => g.name.startsWith('test/'))) both('test/* is held out: tune algorithms on dev/* only.');
    const routingLine = routingSummary(p.clips);
    if (routingLine) {
      con.push('', routingLine);
      md.push('', routingLine, '');
    }
    if (baseline) {
      con.push('', `vs baseline (${baseline.pipeline} @ ${baseline.commit}):`);
      md.push('', `**vs baseline** (\`${baseline.pipeline}\` @ ${baseline.commit}):`, '');
      for (const line of baselineDeltas(p, baseline)) {
        con.push(`  ${line}`);
        md.push(`- ${line}`);
      }
    } else both('No baseline yet: run `npm run bench:update` to create benchmark/baseline.json.');

    const real = p.clips.filter((c) => c.source === 'real').sort((a, b) => (a.split ?? '').localeCompare(b.split ?? '') || a.name.localeCompare(b.name));
    if (real.length) {
      const crow = real.map(clipRow);
      con.push('', 'Real clips (P/Mg/Ms/S/X = wrong pitch / merged / missed / split / extra):', table(CLIP_HEAD, crow, false));
      md.push('', '### Real clips', '', 'P/Mg/Ms/S/X = wrong pitch / merged / missed / split / extra', '', table(CLIP_HEAD, crow, true));
      const bad = real.filter((c) => !c.metrics.notes.exact || !c.metrics.rhythm.rhythmExact || c.metrics.rhythm.barErrors > 0);
      if (bad.length) {
        con.push('', DIFF_LEGEND);
        md.push('', '### Where the errors are', '', DIFF_LEGEND, '', '```');
        for (const c of bad) {
          const title = `${c.name} [${c.split}, ${c.inputType}] — ${noteErrors(c.metrics.notes)} note error(s), shift ${c.metrics.notes.shift}`;
          con.push(title, ...alignmentDiff(c));
          md.push(title, ...alignmentDiff(c));
        }
        md.push('```');
      }
    }
  }
  return { console: con.join('\n'), markdown: md.join('\n') + '\n' };
}

// ---------------------------------------------------------------------------------------------
// Entry point

export interface MainOptions {
  env?: Record<string, string | undefined>;
  log?: (s: string) => void;
}

/** What `npm run bench` does. Returns the result; throws on a hard error. */
export function main({ env = process.env, log = console.log }: MainOptions = {}): BenchResult {
  const pipelines = selectPipelines(env.BENCH_PIPELINE);
  const clipsDir = resolve(ROOT, env.BENCH_CLIPS ?? join(BENCH_DIR, 'clips'));
  const synthetic = env.BENCH_SYNTHETIC !== undefined ? Number(env.BENCH_SYNTHETIC) : SYNTH_COUNT;
  if (!Number.isInteger(synthetic) || synthetic < 0) throw new Error(`BENCH_SYNTHETIC must be a whole number, not "${env.BENCH_SYNTHETIC}"`);
  const hard = env.BENCH_SYNTH_HARD !== undefined ? Number(env.BENCH_SYNTH_HARD) : HARD_COUNT;
  if (!Number.isInteger(hard) || hard < 0) throw new Error(`BENCH_SYNTH_HARD must be a whole number, not "${env.BENCH_SYNTH_HARD}"`);
  const hardFirstSeed = env.BENCH_HARD_FIRST_SEED !== undefined ? Number(env.BENCH_HARD_FIRST_SEED) : 1;
  if (!Number.isInteger(hardFirstSeed) || hardFirstSeed < 1) throw new Error(`BENCH_HARD_FIRST_SEED must be a whole number ≥ 1, not "${env.BENCH_HARD_FIRST_SEED}"`);
  const result = runBenchmark({ clipsDir, splitsFile: join(BENCH_DIR, 'splits.json'), pipelines, synthetic, hard, hardFirstSeed });

  const baselineFile = join(BENCH_DIR, 'baseline.json');
  const baseline = readBaseline(baselineFile);
  const report = formatReport(result, baseline);
  log(report.console);

  const outDir = join(BENCH_DIR, 'results');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'latest.json'), JSON.stringify(result, null, 1) + '\n');
  writeFileSync(join(outDir, 'latest.md'), report.markdown);
  log(`\nWrote ${relative(ROOT, join(outDir, 'latest.json'))} and latest.md`);
  if (env.BENCH_UPDATE === '1') {
    writeFileSync(baselineFile, JSON.stringify(baselineFrom(result), null, 2) + '\n');
    log(`Updated ${relative(ROOT, baselineFile)} from pipeline "${result.pipelines[0].pipeline}"`);
  }
  return result;
}

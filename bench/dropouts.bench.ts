// Robustness to capture dropouts (DECISIONS.md D21): the hard development takes with short
// blocks of zeros injected at random (seeded) places inside their notes, transcribed with and
// without the analysis bridging them. Off unless asked for (it is not part of the accuracy
// benchmark, whose numbers it must not touch):
//
//   BENCH_DROPOUTS=1 npx vitest run --config vitest.bench.config.ts bench/dropouts.bench.ts
//
// BENCH_DROPOUTS_PER_TAKE (default 3) dropouts per take, each 10 or 20 ms (BENCH_DROPOUT_MS, e.g.
// "10,20"), at a uniformly random time inside a random note (attacks and releases included).
import { it } from 'vitest';
import { ENGINE_DEFS, type Engine, detectWithEngine } from '../src/core/engine';
import { analyzeTake } from '../src/dsp/analyze';
import { transcribe } from '../src/music/quantize';
import { rng } from '../scripts/whistle-synth.mjs';
import { type GroupMetrics, aggregate, scoreClip } from './metrics';
import type { BenchItem } from './run';
import { HARD_COUNT, type HardVoice, hardItem, hardTake } from './synthetic';

const env = process.env;

/** The engine's pipeline (as enginePipeline in bench/pipelines.ts), with bridging on or off. */
function run(engine: Engine, item: BenchItem, samples: Float32Array, bridgeDropouts: boolean) {
  const { sampleRate, detection, rhythm } = item.input;
  const a = analyzeTake(samples, sampleRate, { onsets: engine === 'v3', bridgeDropouts });
  const { notes } = detectWithEngine(engine, a.frames, detection);
  const { score } = transcribe(notes, { ...ENGINE_DEFS[engine].transcribe, grid: rhythm.grid, meter: rhythm.meter, octaveShift: 'auto' });
  return { score, notes, found: a.dropouts.length };
}

function withDropouts(voice: HardVoice, seed: number, samples: Float32Array, sr: number, perTake: number, lengthsMs: number[]): Float32Array {
  const take = hardTake(voice, seed);
  const r = rng(90001 + seed * 7 + (voice === 'hum' ? 3 : 0));
  const x = samples.slice();
  for (let k = 0; k < perTake; k++) {
    const n = take.notes[Math.floor(r() * take.notes.length)];
    const ms = lengthsMs[Math.floor(r() * lengthsMs.length)];
    const s = Math.round((n.start + r() * Math.max(0, n.dur - ms / 1000)) * sr);
    x.fill(0, s, s + Math.round((ms / 1000) * sr));
  }
  return x;
}

const pct = (v: number | null) => (v === null ? '–' : `${(100 * v).toFixed(1)}%`);
const row = (name: string, m: GroupMetrics) =>
  `${name.padEnd(34)} ${pct(m.noteErrorRate).padStart(7)}  ${String(m.split).padStart(5)} ${String(m.extra).padStart(5)} ${String(m.merged).padStart(6)} ${String(m.missed).padStart(6)}  ${String(m.exact).padStart(2)}/${m.clips}`;

it.skipIf(env.BENCH_DROPOUTS !== '1')(
  'transcription with injected capture dropouts',
  () => {
    const perTake = Number(env.BENCH_DROPOUTS_PER_TAKE ?? 3);
    const lengthsMs = (env.BENCH_DROPOUT_MS ?? '10,20').split(',').map(Number);
    const count = Number(env.BENCH_SYNTH_HARD ?? HARD_COUNT);
    console.log(`\nCapture dropouts: ${perTake} per take, ${lengthsMs.join('/')} ms, hard development takes 1–${count}`);
    console.log(`${'group / engine / condition'.padEnd(34)} noteErr  split extra merged missed  exact`);
    for (const voice of ['whistle', 'hum'] as const) {
      const items = Array.from({ length: count }, (_, i) => hardItem(voice, i + 1));
      for (const engine of ['v3', 'v2'] as const) {
        const clean: ReturnType<typeof scoreClip>[] = [];
        const bridged: ReturnType<typeof scoreClip>[] = [];
        const raw: ReturnType<typeof scoreClip>[] = [];
        let found = 0;
        let same = 0;
        items.forEach((item, i) => {
          const opts = { barPosition: item.judgeBarPosition !== false };
          const x = withDropouts(voice, i + 1, item.input.samples, item.input.sampleRate, perTake, lengthsMs);
          const c = run(engine, item, item.input.samples, true);
          const b = run(engine, item, x, true);
          clean.push(scoreClip(item.truth, c.score, opts));
          bridged.push(scoreClip(item.truth, b.score, opts));
          raw.push(scoreClip(item.truth, run(engine, item, x, false).score, opts));
          found += b.found;
          const eq = c.notes.length === b.notes.length && c.notes.every((n, k) => n.midi === b.notes[k].midi && Math.abs(n.start - b.notes[k].start) <= 0.0105);
          if (eq) same++;
        });
        const g = `${voice} ${engine}`;
        console.log(row(`${g} clean`, aggregate(clean)));
        console.log(row(`${g} dropouts, bridged`, aggregate(bridged)));
        console.log(row(`${g} dropouts, not bridged`, aggregate(raw)));
        console.log(`  ${found}/${perTake * items.length} dropouts found; notes identical to the clean take (pitches, onsets ±1 frame) in ${same}/${items.length} takes`);
      }
    }
  },
  30 * 60_000,
);

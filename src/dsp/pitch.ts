// Frame-by-frame pitch tracking with the McLeod Pitch Method (MPM).
//
// Whistling is close to a pure sine between roughly 500 Hz and 4 kHz, which is the easiest
// possible input for autocorrelation-type detectors: no missing fundamental and very weak
// harmonics, so octave errors are rare. We still allow 70 Hz–5 kHz so that humming and singing
// work too. The autocorrelation itself comes from the `pitchy` library (FFT based); the peak
// picking is ours, so that we can restrict the lag range and avoid the unreliable large lags
// (see DECISIONS.md D3).
import { Autocorrelator } from 'pitchy';

export const F0_MIN = 70;
export const F0_MAX = 5000;

/** Pitch-track of a recording: one analysis frame every `hop` samples. */
export interface FrameTrack {
  sampleRate: number;
  /** Samples between consecutive frames. */
  hop: number;
  /** Analysis window, in samples. Frame i covers samples [i*hop, i*hop + window). */
  window: number;
  /** Number of valid frames in the arrays below (they may be longer). */
  length: number;
  /** Fundamental frequency in Hz, or 0 when no candidate was found. */
  f0: Float32Array;
  /** MPM clarity in [0, 1]: how periodic the frame is. */
  clarity: Float32Array;
  /**
   * RMS level in dBFS over a short (one hop) window at the frame centre. Shorter than the pitch
   * window so that the brief gaps between re-articulated notes stay visible.
   */
  db: Float32Array;
  /**
   * Optional onset strength per frame (onset units, src/dsp/onset.ts), computed from the audio by
   * analyses that ask for it (DECISIONS.md D18). Absent in older stored tracks.
   */
  onset?: Float32Array;
}

export interface AnalysisParams {
  window: number;
  hop: number;
}

/** About 40 ms windows (power of two for the FFT) and a 10 ms hop. */
export function analysisParams(sampleRate: number): AnalysisParams {
  let window = 512;
  while (window < sampleRate * 0.04) window *= 2;
  return { window, hop: Math.max(1, Math.round(sampleRate * 0.01)) };
}

/** Time in seconds of the centre of frame `i`. */
export function frameTime(track: Pick<FrameTrack, 'hop' | 'window' | 'sampleRate'>, i: number): number {
  return (i * track.hop + track.window / 2) / track.sampleRate;
}

export interface PitchResult {
  f0: number;
  clarity: number;
  db: number;
}

/** MPM pitch detector for one fixed window size. Allocation-free after construction. */
export class PitchDetector {
  readonly window: number;
  readonly sampleRate: number;
  private readonly ac: Autocorrelator<Float32Array>;
  private readonly frame: Float32Array;
  private readonly nsdf: Float32Array;
  private readonly lagMin: number;
  private readonly lagMax: number;
  /** MPM's k: pick the first key maximum within this fraction of the highest one. */
  private readonly k = 0.9;
  private readonly shortWindow: number;

  constructor(window: number, sampleRate: number, fMin = F0_MIN, fMax = F0_MAX) {
    this.window = window;
    this.shortWindow = Math.min(window, Math.max(16, Math.round(sampleRate * 0.01)));
    this.sampleRate = sampleRate;
    this.ac = Autocorrelator.forFloat32Array(window);
    this.frame = new Float32Array(window);
    this.nsdf = new Float32Array(window);
    this.lagMin = Math.max(2, Math.floor(sampleRate / fMax));
    // Lags beyond half the window overlap too few samples to be trusted.
    this.lagMax = Math.min(Math.ceil(sampleRate / fMin), Math.floor(window / 2));
  }

  /** Analyses `window` samples of `input` starting at `offset`. */
  detect(input: Float32Array, offset = 0): PitchResult {
    const n = this.window;
    const x = this.frame;
    let mean = 0;
    for (let i = 0; i < n; i++) mean += input[offset + i];
    mean /= n;
    let energy = 0;
    for (let i = 0; i < n; i++) {
      const v = input[offset + i] - mean; // remove DC offset (some microphones have one)
      x[i] = v;
      energy += v * v;
    }
    const short = this.shortWindow;
    const from = (n - short) >> 1;
    let shortEnergy = 0;
    for (let i = from; i < from + short; i++) shortEnergy += x[i] * x[i];
    const shortRms = Math.sqrt(shortEnergy / short);
    const db = shortRms > 0 ? 20 * Math.log10(shortRms) : -200;
    if (energy / n < 1e-9) return { f0: 0, clarity: 0, db };

    // NSDF n'(τ) = 2 r'(τ) / m'(τ)  (McLeod & Wyvill 2005, eq. 9)
    const r = this.ac.autocorrelate(x, this.nsdf);
    let m = 2 * r[0];
    const last = this.lagMax + 2;
    for (let tau = 0; tau < last; tau++) {
      r[tau] = m > 0 ? (2 * r[tau]) / m : 0;
      m -= x[tau] * x[tau] + x[n - 1 - tau] * x[n - 1 - tau];
    }
    const nsdf = r;

    // Key maxima: the highest peak between each positive-going zero crossing and the next
    // negative-going one, skipping the lobe around lag 0.
    let tau = 1;
    while (tau < last && nsdf[tau] > 0) tau++;
    let bestOverall = 0;
    let keyCount = 0;
    const keys = keyBuf;
    let inLobe = false;
    let peakIdx = -1;
    let peakVal = -Infinity;
    for (; tau < last - 1; tau++) {
      const prev = nsdf[tau - 1];
      const cur = nsdf[tau];
      if (prev <= 0 && cur > 0) {
        inLobe = true;
        peakIdx = tau;
        peakVal = cur;
      } else if (prev > 0 && cur <= 0) {
        if (inLobe && peakIdx >= this.lagMin && peakIdx <= this.lagMax && keyCount < keys.length) {
          keys[keyCount++] = peakIdx;
          if (peakVal > bestOverall) bestOverall = peakVal;
        }
        inLobe = false;
      } else if (inLobe && cur > peakVal) {
        peakVal = cur;
        peakIdx = tau;
      }
    }
    if (keyCount === 0 || bestOverall <= 0) return { f0: 0, clarity: 0, db };

    let chosen = keys[0];
    for (let i = 0; i < keyCount; i++) {
      if (nsdf[keys[i]] >= this.k * bestOverall) {
        chosen = keys[i];
        break;
      }
    }
    // Parabolic interpolation around the chosen peak.
    const y0 = nsdf[chosen - 1];
    const y1 = nsdf[chosen];
    const y2 = nsdf[chosen + 1];
    const denom = y0 - 2 * y1 + y2;
    let delta = 0;
    let peak = y1;
    if (denom < 0) {
      delta = (0.5 * (y0 - y2)) / denom;
      if (delta > 0.5) delta = 0.5;
      else if (delta < -0.5) delta = -0.5;
      peak = y1 - 0.25 * (y0 - y2) * delta;
    }
    const period = chosen + delta;
    const f0 = this.sampleRate / period;
    return { f0, clarity: Math.max(0, Math.min(1, peak)), db };
  }
}

const keyBuf = new Int32Array(512);

/**
 * Incremental analyser: push audio as it arrives, read the growing frame track.
 * Also keeps every sample, because the recording is stored with the tune.
 */
export class StreamAnalyzer {
  readonly sampleRate: number;
  readonly params: AnalysisParams;
  private readonly detector: PitchDetector;
  private samples: Float32Array;
  private sampleCount = 0;
  private track: FrameTrack;
  /** The sample buffer never grows beyond this many samples unless more arrive (recording cap). */
  private readonly maxSamples: number;

  /**
   * `maxSeconds`: the longest audio expected (the recording cap). The sample buffer doubles as it
   * fills, but not beyond this, so a capped take ends in a buffer of about its own size.
   */
  constructor(sampleRate: number, initialSeconds = 30, maxSeconds = Infinity) {
    this.sampleRate = sampleRate;
    this.maxSamples = Math.ceil(sampleRate * maxSeconds);
    this.params = analysisParams(sampleRate);
    this.detector = new PitchDetector(this.params.window, sampleRate);
    this.samples = new Float32Array(Math.ceil(sampleRate * initialSeconds));
    const frames = Math.ceil(this.samples.length / this.params.hop);
    this.track = {
      sampleRate,
      hop: this.params.hop,
      window: this.params.window,
      length: 0,
      f0: new Float32Array(frames),
      clarity: new Float32Array(frames),
      db: new Float32Array(frames),
    };
  }

  get durationSec(): number {
    return this.sampleCount / this.sampleRate;
  }

  get frames(): FrameTrack {
    return this.track;
  }

  /** Appends samples and analyses every frame that is now complete. Returns new frame count. */
  push(chunk: Float32Array): number {
    this.ensureSamples(this.sampleCount + chunk.length);
    this.samples.set(chunk, this.sampleCount);
    this.sampleCount += chunk.length;
    const { hop, window } = this.params;
    let added = 0;
    while (this.track.length * hop + window <= this.sampleCount) {
      const i = this.track.length;
      this.ensureFrames(i + 1);
      const res = this.detector.detect(this.samples, i * hop);
      this.track.f0[i] = res.f0;
      this.track.clarity[i] = res.clarity;
      this.track.db[i] = res.db;
      this.track.length = i + 1;
      added++;
    }
    return added;
  }

  /** A copy of all samples received so far. */
  audio(): Float32Array {
    return this.samples.slice(0, this.sampleCount);
  }

  /**
   * All samples received so far WITHOUT a copy: a view of the analyser's own buffer, which the
   * analyser gives up (it cannot take more audio afterwards). The view's buffer may be longer
   * than the view, so it can be transferred to a worker as is.
   */
  takeAudio(): Float32Array {
    const out = this.samples.subarray(0, this.sampleCount);
    this.samples = new Float32Array(0);
    this.sampleCount = 0;
    return out;
  }

  /** The frame track trimmed to its valid length. */
  finish(): FrameTrack {
    const t = this.track;
    return { ...t, f0: t.f0.slice(0, t.length), clarity: t.clarity.slice(0, t.length), db: t.db.slice(0, t.length) };
  }

  private ensureSamples(n: number): void {
    if (n <= this.samples.length) return;
    let size = Math.max(1, this.samples.length * 2);
    while (size < n) size *= 2;
    if (n <= this.maxSamples) size = Math.min(size, this.maxSamples);
    const next = new Float32Array(size);
    next.set(this.samples.subarray(0, this.sampleCount));
    this.samples = next;
  }

  private ensureFrames(n: number): void {
    const t = this.track;
    if (n <= t.f0.length) return;
    const size = Math.max(n, t.f0.length * 2);
    const grow = (a: Float32Array) => {
      const b = new Float32Array(size);
      b.set(a.subarray(0, t.length));
      return b;
    };
    t.f0 = grow(t.f0);
    t.clarity = grow(t.clarity);
    t.db = grow(t.db);
  }
}

/**
 * Analyses a whole buffer in place (no copy of the audio), in steps of up to `maxFrames` frames.
 * The same frames, bit for bit, as pushing the buffer through a StreamAnalyzer.
 */
export function analyzeBufferChunks(audio: Float32Array, sampleRate: number) {
  const params = analysisParams(sampleRate);
  const { window, hop } = params;
  const detector = new PitchDetector(window, sampleRate);
  const total = audio.length >= window ? Math.floor((audio.length - window) / hop) + 1 : 0;
  const track: FrameTrack = {
    sampleRate,
    hop,
    window,
    length: total,
    f0: new Float32Array(total),
    clarity: new Float32Array(total),
    db: new Float32Array(total),
  };
  let i = 0;
  return {
    track,
    total,
    get done() {
      return i;
    },
    /** Analyses up to `maxFrames` more frames; true when finished. */
    step(maxFrames: number): boolean {
      const end = Math.min(total, i + maxFrames);
      for (; i < end; i++) {
        const res = detector.detect(audio, i * hop);
        track.f0[i] = res.f0;
        track.clarity[i] = res.clarity;
        track.db[i] = res.db;
      }
      return i >= total;
    },
  };
}

/**
 * Analyses a whole buffer, yielding to the event loop now and then so the UI stays responsive.
 */
export async function analyzeBuffer(
  audio: Float32Array,
  sampleRate: number,
  onProgress?: (fraction: number) => void,
): Promise<FrameTrack> {
  const run = analyzeBufferChunks(audio, sampleRate);
  const chunk = Math.max(1, Math.round(sampleRate / run.track.hop)); // one second at a time
  for (let k = 0; !run.step(chunk); k++) {
    if (onProgress) onProgress(run.done / run.total);
    if (k % 4 === 3) await new Promise((r) => setTimeout(r, 0));
  }
  onProgress?.(1);
  return run.track;
}

/** Synchronous variant for tests and workers. */
export function analyzeBufferSync(audio: Float32Array, sampleRate: number): FrameTrack {
  const run = analyzeBufferChunks(audio, sampleRate);
  run.step(Infinity);
  return run.track;
}

export function hzToMidi(hz: number, a4 = 440): number {
  return 69 + 12 * Math.log2(hz / a4);
}

export function midiToHz(midi: number, a4 = 440): number {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

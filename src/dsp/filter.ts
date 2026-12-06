// Zero-phase Butterworth filtering for the offline analysis (DECISIONS.md D17).
//
// The take is analysed after recording stops, so filters can run forward and then backward
// (filtfilt): the phase responses cancel, nothing is delayed and onsets stay where they are.
// The magnitude response is squared, so the designs below place the −3 dB point of the WHOLE
// forward-backward filter at the requested frequency.

/** One second-order section, normalised (a0 = 1). */
export interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

export type FilterKind = 'highpass' | 'lowpass';

/**
 * Butterworth filter of even `order` as second-order sections, designed so that applied with
 * `filtfilt` its magnitude is −3 dB at `f3` Hz (bilinear transform with prewarping, so this holds
 * exactly in the digital domain).
 */
export function butterworth(kind: FilterKind, order: number, f3: number, sampleRate: number): Biquad[] {
  if (order < 2 || order % 2 !== 0) throw new Error(`Butterworth order must be even, not ${order}`);
  // Forward-backward: |H|² must be 1/√2, i.e. a single-pass |H|² of 1/√2 … Butterworth:
  // |H|² = 1/(1 + r^(2N)) with r = Ω/Ωc (low-pass) or Ωc/Ω (high-pass), Ω = tan(πf/fs).
  // We need 1/(1 + r^(2N)) = 2^(−1/2)  ⇒  r = (√2 − 1)^(1/(2N)).
  const r = Math.pow(Math.SQRT2 - 1, 1 / (2 * order));
  const omega3 = Math.tan((Math.PI * Math.min(f3, 0.49 * sampleRate)) / sampleRate);
  const omegaC = kind === 'lowpass' ? omega3 / r : omega3 * r;
  const sections: Biquad[] = [];
  for (let k = 1; k <= order / 2; k++) {
    const q = 1 / (2 * Math.sin(((2 * k - 1) * Math.PI) / (2 * order)));
    sections.push(bilinearSection(kind, omegaC, q));
  }
  return sections;
}

/** Second-order analog prototype s² + (Ωc/Q)s + Ωc², mapped with s = (1 − z⁻¹)/(1 + z⁻¹). */
function bilinearSection(kind: FilterKind, k: number, q: number): Biquad {
  const k2 = k * k;
  const a0 = 1 + k / q + k2;
  const a1 = (2 * (k2 - 1)) / a0;
  const a2 = (1 - k / q + k2) / a0;
  if (kind === 'lowpass') return { b0: k2 / a0, b1: (2 * k2) / a0, b2: k2 / a0, a1, a2 };
  return { b0: 1 / a0, b1: -2 / a0, b2: 1 / a0, a1, a2 };
}

/** Runs the sections forward over `x` in place (direct form II transposed, float64 state). */
function forward(x: Float64Array, sections: readonly Biquad[]): void {
  for (const s of sections) {
    let z1 = 0;
    let z2 = 0;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      const y = s.b0 * v + z1;
      z1 = s.b1 * v - s.a1 * y + z2;
      z2 = s.b2 * v - s.a2 * y;
      x[i] = y;
    }
  }
}

/**
 * Zero-phase filtering: forward, then backward over the reversed result. The ends are extended
 * by odd reflection (as scipy's filtfilt does) over `padSamples` samples so that the filter's
 * start-up transient falls outside the returned signal.
 */
export function filtfilt(input: Float32Array, sections: readonly Biquad[], padSamples: number): Float32Array {
  const n = input.length;
  if (n === 0 || sections.length === 0) return input.slice();
  const pad = Math.max(0, Math.min(n - 1, Math.round(padSamples)));
  const x = new Float64Array(n + 2 * pad);
  const first = input[0];
  const last = input[n - 1];
  for (let i = 0; i < pad; i++) x[i] = 2 * first - input[pad - i];
  for (let i = 0; i < n; i++) x[pad + i] = input[i];
  for (let i = 0; i < pad; i++) x[pad + n + i] = 2 * last - input[n - 2 - i];
  forward(x, sections);
  x.reverse();
  forward(x, sections);
  x.reverse();
  return Float32Array.from(x.subarray(pad, pad + n));
}

/** Magnitude response (linear) of the sections at `f` Hz, single pass. Squared for filtfilt. */
export function magnitudeAt(sections: readonly Biquad[], f: number, sampleRate: number): number {
  const w = (2 * Math.PI * f) / sampleRate;
  const c1 = Math.cos(w);
  const s1 = Math.sin(w);
  const c2 = Math.cos(2 * w);
  const s2 = Math.sin(2 * w);
  let mag = 1;
  for (const s of sections) {
    const nr = s.b0 + s.b1 * c1 + s.b2 * c2;
    const ni = -(s.b1 * s1 + s.b2 * s2);
    const dr = 1 + s.a1 * c1 + s.a2 * c2;
    const di = -(s.a1 * s1 + s.a2 * s2);
    mag *= Math.hypot(nr, ni) / Math.hypot(dr, di);
  }
  return mag;
}

/**
 * Zero-phase high-pass (and optional low-pass) of a take. Returns a new array; the input is
 * untouched. The reflection pad covers ≈ 4 periods of the lowest cutoff, enough for the start-up
 * transient of a 4th-order Butterworth section pair to decay.
 */
export function zeroPhaseBand(input: Float32Array, sampleRate: number, o: { highPassHz?: number; lowPassHz?: number; order?: number }): Float32Array {
  const order = o.order ?? 4;
  const sections: Biquad[] = [];
  let lowest = Infinity;
  if (o.highPassHz && o.highPassHz > 0) {
    sections.push(...butterworth('highpass', order, o.highPassHz, sampleRate));
    lowest = Math.min(lowest, o.highPassHz);
  }
  if (o.lowPassHz && o.lowPassHz > 0 && o.lowPassHz < 0.49 * sampleRate) {
    sections.push(...butterworth('lowpass', order, o.lowPassHz, sampleRate));
    lowest = Math.min(lowest, o.lowPassHz);
  }
  if (sections.length === 0) return input.slice();
  return filtfilt(input, sections, (4 * sampleRate) / lowest);
}

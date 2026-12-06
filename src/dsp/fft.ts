// A small real-input FFT (radix-2, iterative), for the spectral whistle tracker (D17). Written
// here rather than importing fft.js (which `pitchy` uses internally) to keep the dependency list
// as it is; it only needs power-of-two sizes and the power spectrum.

/** Power spectrum |X[k]|², k = 0 … n/2, of a real signal of power-of-two length n. */
export class RealFFT {
  readonly size: number;
  private readonly half: number;
  private readonly re: Float64Array;
  private readonly im: Float64Array;
  private readonly rev: Uint32Array;
  /** cos/sin of −2πk/half, k < half/2 (complex FFT twiddles). */
  private readonly cosT: Float64Array;
  private readonly sinT: Float64Array;
  /** cos/sin of −2πk/size, k ≤ half (real-split twiddles). */
  private readonly cosS: Float64Array;
  private readonly sinS: Float64Array;

  constructor(size: number) {
    if (size < 4 || (size & (size - 1)) !== 0) throw new Error(`FFT size must be a power of two ≥ 4, not ${size}`);
    this.size = size;
    const m = size >> 1;
    this.half = m;
    this.re = new Float64Array(m);
    this.im = new Float64Array(m);
    this.rev = new Uint32Array(m);
    const bits = Math.log2(m);
    for (let i = 0; i < m; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
      this.rev[i] = r;
    }
    this.cosT = new Float64Array(Math.max(1, m >> 1));
    this.sinT = new Float64Array(Math.max(1, m >> 1));
    for (let k = 0; k < m >> 1; k++) {
      this.cosT[k] = Math.cos((-2 * Math.PI * k) / m);
      this.sinT[k] = Math.sin((-2 * Math.PI * k) / m);
    }
    this.cosS = new Float64Array(m + 1);
    this.sinS = new Float64Array(m + 1);
    for (let k = 0; k <= m; k++) {
      this.cosS[k] = Math.cos((-2 * Math.PI * k) / size);
      this.sinS[k] = Math.sin((-2 * Math.PI * k) / size);
    }
  }

  /**
   * Writes |X[k]|² for k = 0 … size/2 into `power` (length ≥ size/2 + 1). `input` holds `size`
   * samples, or fewer: the rest are taken as zeros (zero padding).
   */
  powerSpectrum(input: ArrayLike<number>, power: Float64Array): void {
    this.transform(input, power, null);
  }

  /**
   * Writes the complex spectrum X[k] = re[k] + i·im[k], k = 0 … size/2 (arrays of length
   * ≥ size/2 + 1). Same input convention as powerSpectrum.
   */
  spectrum(input: ArrayLike<number>, outRe: Float64Array, outIm: Float64Array): void {
    this.transform(input, outRe, outIm);
  }

  /** The FFT; writes |X|² into `a` (b null) or X into a + i·b. */
  private transform(input: ArrayLike<number>, a: Float64Array, b: Float64Array | null): void {
    const m = this.half;
    const re = this.re;
    const im = this.im;
    const rev = this.rev;
    const len = input.length;
    // Pack x[2j] + i·x[2j+1] in bit-reversed order.
    for (let j = 0; j < m; j++) {
      const r = rev[j];
      const a = 2 * j;
      re[r] = a < len ? input[a] : 0;
      im[r] = a + 1 < len ? input[a + 1] : 0;
    }
    // Complex FFT of size m.
    for (let span = 1, step = m >> 1; span < m; span <<= 1, step >>= 1) {
      for (let start = 0; start < m; start += span << 1) {
        for (let k = 0; k < span; k++) {
          const wr = this.cosT[k * step];
          const wi = this.sinT[k * step];
          const i = start + k;
          const j = i + span;
          const tr = re[j] * wr - im[j] * wi;
          const ti = re[j] * wi + im[j] * wr;
          re[j] = re[i] - tr;
          im[j] = im[i] - ti;
          re[i] += tr;
          im[i] += ti;
        }
      }
    }
    // Split: X[k] = E[k] + W^k O[k], E = (Z[k] + conj Z[m−k]) / 2, O = (Z[k] − conj Z[m−k]) / 2i.
    for (let k = 0; k <= m; k++) {
      const k1 = k === m ? 0 : k;
      const k2 = k === 0 ? 0 : m - k;
      const zr = re[k1];
      const zi = im[k1];
      const cr = re[k2];
      const ci = -im[k2];
      const er = 0.5 * (zr + cr);
      const ei = 0.5 * (zi + ci);
      // (Z − conj Z') / 2i = (dr + i·di) / 2i = (di − i·dr) / 2
      const dr = zr - cr;
      const di = zi - ci;
      const or = 0.5 * di;
      const oi = -0.5 * dr;
      const wr = this.cosS[k];
      const wi = this.sinS[k];
      const xr = er + or * wr - oi * wi;
      const xi = ei + or * wi + oi * wr;
      if (b) {
        a[k] = xr;
        b[k] = xi;
      } else a[k] = xr * xr + xi * xi;
    }
  }
}

// Synthetic whistling (and humming) for tests, the browser smoke test and the benchmark.
//
// Real whistles are close to a sine wave with weak harmonics, a little breath noise, vibrato,
// scoops into notes, glides between legato notes, and a tuning that is rarely A440. With its
// default options this generator models exactly these, in the same way it always has (tests and
// the benchmark's `synthetic` group depend on its output bit for bit).
//
// The `realism` option (all of it off by default) adds what real phone recordings have on top:
// a less regular pitch, varied articulation, a hummed voice, a room and a noisy phone channel.
// Each feature is a separate key; leave it out to switch it off. Each feature draws from its own
// seeded random stream, so switching one on or off does not change what the others do. See
// REALISM below for the options and what each one models. Synthetic audio is a development aid:
// published work found that trackers tuned on synthetic whistles do not transfer well to real
// ones, so only real recordings decide.

/** Deterministic PRNG (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal deviate from a uniform generator (Box–Muller). */
function gauss(r) {
  const u = Math.max(1e-12, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

/** Uniform in [lo, hi]; a plain number means that value. */
function pick(r, range) {
  return Array.isArray(range) ? range[0] + (range[1] - range[0]) * r() : range;
}

const dbToAmp = (db) => Math.pow(10, db / 20);

/** A separate random stream per realism feature, so features do not disturb each other. */
function stream(seed, feature) {
  let h = (seed >>> 0) ^ 0x9e3779b9;
  for (let i = 0; i < feature.length; i++) h = Math.imul(h ^ feature.charCodeAt(i), 0x01000193) >>> 0;
  return rng(h);
}

/** RBJ biquad (band-pass, constant 0 dB peak gain, or low-pass) as a per-sample function. */
function biquad(type, fc, q, sr) {
  const w = (2 * Math.PI * Math.min(fc, 0.45 * sr)) / sr;
  const alpha = Math.sin(w) / (2 * q);
  const cw = Math.cos(w);
  let b0, b1, b2;
  if (type === 'bandpass') [b0, b1, b2] = [alpha, 0, -alpha];
  else [b0, b1, b2] = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2];
  const a0 = 1 + alpha;
  const a1 = -2 * cw;
  const a2 = 1 - alpha;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  return (x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}

/**
 * REALISM — every key is optional and off when absent. Ranges are [lo, hi] and are drawn per note
 * (or per event) from the feature's own seeded stream; a plain number is used as is.
 *
 * Pitch (both voices)
 * - wander: { cents = 8, sec = 0.15 }  slow random pitch wander (smoothed random walk with this
 *     standard deviation and time constant): nobody holds a pitch perfectly still.
 * - vibrato: { rateHz = [4.5, 7], depthCents = [5, 35], delaySec = [0.15, 0.25], minNoteSec = 0.35 }
 *     per-note vibrato that starts after a delay and fades in; none on notes shorter than
 *     minNoteSec. Replaces the fixed vibratoCents/vibratoHz.
 * - scoop: { cents = [0, 200], sec = [0.02, 0.12], fromAbove = 0.15 }  the pitch slides into a
 *     detached note, mostly from below; depth skewed towards small values. Replaces scoopCents.
 * - overshoot: { cents = [10, 50], sec = [0.05, 0.12], minLeap = 3, prob = 0.7 }  after a leap of
 *     at least minLeap semitones the pitch overshoots the target and settles back.
 * - falloff: { prob = 0.4, cents = [30, 150], sec = [0.04, 0.1] }  at the end of a note before a
 *     silence the pitch falls while the level fades (running out of breath / relaxing the lips).
 * - glide: { sec = [0.02, 0.12] }  glide length between slurred notes, per transition. Replaces
 *     glideSec.
 * - onsetWobble: { cents = 20, sec = [0.03, 0.08] }  unstable pitch right after an attack that
 *     settles exponentially (hummed onsets especially).
 *
 * Articulation
 * - dips: { db = [6, 25], sec = [0.02, 0.07], minRepeatDb = 10, minRepeatSec = 0.03, burstProb = 0.4,
 *     burstDb = [-20, -8] }  a tongued note (a note with `tongued: true`, or any note directly
 *     following an equal pitch without a gap) is re-articulated by a dip in level, not by
 *     silence; repeats always dip at least minRepeatDb for minRepeatSec, so they stay audible as
 *     two notes. Sometimes a short noise burst ("t", or "d" when humming) marks the re-attack.
 * - attack: { sec = [0.005, 0.06], releaseSec = [0.02, 0.08] }  per-note attack and release times
 *     (fixed 25/30 ms otherwise).
 * - breaths: { prob = 0.5, sec = [0.15, 0.4], db = [-32, -20], minRestSec = 0.35 }  audible
 *     breath intake (band-limited noise) in some rests long enough for one.
 * - loudness: { db = 6, tremoloDepth = 0.1, tremoloHz = [0.5, 3] }  per-note level within ±db and
 *     a slow tremolo.
 *
 * Voice timbre (the top-level `voice` option picks the voice)
 * - timbre (whistle): { h2Db = -30.5, h3Db = -40, airDb = -30, airHz = [2500, 5000] }  harmonic
 *     levels (published median 2nd harmonic ≈ −45 dB) and band-limited "air" noise that follows
 *     the level.
 * - timbre (hum): { vowel = 'mm', aspirationDb = -35, weakH1 = 0, weakH1Db = [-18, -6] }
 *     glottal source (−12 dB/octave, harmonics below 5 kHz and Nyquist) through formant
 *     resonators: 'mm' closed-mouth hum, 'oo' ("doo"), 'da'. weakH1 is the probability that a
 *     note's fundamental is weakened relative to its 2nd harmonic (what causes octave errors).
 *
 * Room and phone channel (applied to the final signal, in this order)
 * - reverb: { rt60 = 0.5, wet = 0.4, preDelaySec = 0.01 }  room reverberation (convolution with a
 *     noise impulse response that decays 60 dB in rt60 s); wet is the RMS of the reverberant
 *     part relative to the dry signal (≈ 1/direct-to-reverberant ratio).
 * - background: { snrDb = 30, mainsDb, mainsHz = 50, toneDb, toneHz = 1000 }  stationary pink-ish
 *     background noise at this SNR (re the tone's RMS while sounding), optional mains hum
 *     (with harmonics) and an optional interfering steady tone (fridge, monitor whine), in dB re
 *     the tone's RMS.
 * - rumble: { db = -20, thumpsPerMin = 4 }  low-frequency handling noise/rumble (brown noise
 *     below ~120 Hz) and occasional thumps, in dB re the tone's RMS.
 * - agc: { maxGainDb = 12, attackSec = 0.03, releaseSec = 0.35 }  phone automatic gain control:
 *     the gain rises in quiet parts (pumping the noise up in rests) and drops at loud attacks.
 * - clip: { drive = 2 }  soft clipping (tanh) of an overdriven input; drive 1 is nearly clean.
 */
export const REALISM_FEATURES = [
  'wander', 'vibrato', 'scoop', 'overshoot', 'falloff', 'glide', 'onsetWobble',
  'dips', 'attack', 'breaths', 'loudness', 'timbre',
  'reverb', 'background', 'rumble', 'agc', 'clip',
];

// Formants (Hz, bandwidth Hz, relative gain) for hummed / sung syllables: a strong low resonance
// and weak highs. 'mm' is the nasal murmur of a closed-mouth hum.
const VOWELS = {
  mm: [[250, 70, 1], [1100, 150, 0.1], [2300, 200, 0.04]],
  oo: [[320, 80, 1], [850, 100, 0.3], [2250, 150, 0.06]],
  da: [[650, 90, 1], [1100, 110, 0.45], [2550, 160, 0.08]],
};

/**
 * @param {object} o
 * @param {{midi:number,start:number,dur:number,tongued?:boolean}[]} o.notes  times in seconds
 * @param {number} [o.sampleRate]
 * @param {number} [o.detuneCents]   constant tuning offset of the whistler
 * @param {number} [o.driftCents]    linear drift over the whole recording
 * @param {number} [o.vibratoCents]
 * @param {number} [o.vibratoHz]
 * @param {number} [o.glideSec]      pitch glide length between legato notes
 * @param {number} [o.scoopCents]    start each detached note this much flat
 * @param {number} [o.noiseDb]       breath noise relative to the tone
 * @param {number} [o.floorDb]       background noise, dBFS
 * @param {number} [o.level]         peak amplitude of the tone
 * @param {number} [o.seed]
 * @param {number} [o.tail]          seconds of silence after the last note
 * @param {'whistle'|'hum'} [o.voice]
 * @param {object} [o.realism]       see REALISM above
 * @param {object} [o.inspect]       with realism: receives `per` (the parameters drawn per note,
 *                                   in start order) and `events` (bursts and breaths)
 * @returns {Float32Array}
 */
export function synthWhistle(o) {
  const sr = o.sampleRate ?? 48000;
  const detune = o.detuneCents ?? 0;
  const drift = o.driftCents ?? 0;
  const vibC = o.vibratoCents ?? 18;
  const vibHz = o.vibratoHz ?? 5.5;
  const glide = o.glideSec ?? 0.035;
  const scoop = o.scoopCents ?? 50;
  const noiseAmp = Math.pow(10, (o.noiseDb ?? -28) / 20);
  const floorAmp = Math.pow(10, (o.floorDb ?? -62) / 20);
  const level = o.level ?? 0.3;
  const seed = o.seed ?? 1;
  const rand = rng(seed);
  const hum = o.voice === 'hum';
  const R = o.realism ?? null;
  const notes = [...o.notes].sort((a, b) => a.start - b.start);
  const total = notes.length ? notes[notes.length - 1].start + notes[notes.length - 1].dur + (o.tail ?? 0.5) : 1;
  const len = Math.ceil(total * sr);
  const out = new Float32Array(len);
  const attack = 0.025;
  const release = 0.03;

  // Per-note realism parameters (null when realism is off: the original code path).
  const fx = R ? planRealism(notes, R, seed, hum) : null;
  // For checks and reports: what was drawn per note (dips, vibrato, …) and the noise events.
  if (fx && o.inspect) Object.assign(o.inspect, { per: fx.per, events: fx.events });

  // Per-sample target pitch (MIDI float) and amplitude envelope.
  const pitch = new Float32Array(len).fill(NaN);
  const env = new Float32Array(len);
  notes.forEach((n, i) => {
    const prev = notes[i - 1];
    const next = notes[i + 1];
    const legatoIn = prev && n.start - (prev.start + prev.dur) < 0.012;
    const legatoOut = next && next.start - (n.start + n.dur) < 0.012;
    const s0 = Math.floor(n.start * sr);
    const s1 = Math.min(len, Math.floor((n.start + n.dur) * sr));
    if (fx) {
      notePlan(n, prev, next, !!legatoIn, !!legatoOut, fx, i, s0, s1, sr, pitch, env, { glide, scoop, attack, release });
      return;
    }
    for (let s = s0; s < s1; s++) {
      const t = s / sr - n.start;
      let p = n.midi;
      if (!legatoIn && t < 0.04) p -= (scoop / 100) * (1 - t / 0.04);
      if (legatoIn && t < glide / 2) {
        // second half of the glide from the previous note
        const f = 0.5 + t / glide;
        p = prev.midi + (n.midi - prev.midi) * f;
      }
      if (legatoOut && n.dur - t < glide / 2) {
        const f = (glide / 2 - (n.dur - t)) / glide;
        p = n.midi + (next.midi - n.midi) * f;
      }
      pitch[s] = p;
      let e = 1;
      if (!legatoIn) e = Math.min(e, t / attack);
      if (!legatoOut) e = Math.min(e, (n.dur - t) / release);
      env[s] = Math.max(0, Math.min(1, e));
    }
  });

  // Realism: level dips at re-articulations, per-note loudness, pitch wander, per-note vibrato.
  let gain = null;
  let vib = null;
  let wander = null;
  let h1 = null;
  if (fx) {
    applyDips(fx, notes, sr, env, pitch);
    gain = fx.loudness ? loudnessCurve(fx, notes, sr, len, seed) : null;
    vib = R.vibrato ? vibratoCurve(fx, notes, sr, len) : null;
    wander = R.wander ? wanderCurve(R.wander, sr, len, seed) : null;
    h1 = hum ? h1Curve(fx, notes, sr, len) : null;
  }

  // Hum: harmonic amplitudes, recomputed every block from the current f0.
  const humT = hum ? { vowel: 'mm', aspirationDb: -35, ...(R?.timbre ?? {}) } : null;
  const formants = humT ? VOWELS[humT.vowel] ?? VOWELS.mm : null;
  const maxH = 64;
  const amps = new Float64Array(maxH + 1);
  let nh = 0;
  const aspAmp = humT ? dbToAmp(humT.aspirationDb) : 0;
  // Whistle timbre (realism): harmonic levels and band-limited air noise.
  const wT = !hum && R?.timbre ? { h2Db: -30.5, h3Db: -40, airDb: -30, airHz: [2500, 5000], ...R.timbre } : null;
  const h2 = wT ? dbToAmp(wT.h2Db) : 0;
  const h3 = wT ? dbToAmp(wT.h3Db) : 0;
  const airR = wT ? stream(seed, 'air') : null;
  const airBp = wT ? biquad('bandpass', pick(airR, wT.airHz), 0.8, sr) : null;
  const airAmp = wT ? dbToAmp(wT.airDb) * 2.5 : 0; // ×2.5: the band-pass keeps ~1/6 of white noise power
  let toneSq = 0;
  let toneN = 0;

  let phase = 0;
  let hp = 0;
  let lastNoise = 0;
  let trem = 0;
  for (let s = 0; s < len; s++) {
    const t = s / sr;
    const white = rand() * 2 - 1;
    // first-order high-pass, so breath noise is hissy rather than rumbling
    hp = 0.7 * (hp + white - lastNoise);
    lastNoise = white;
    trem += ((rand() - 0.5) * 0.02 - trem * 0.001);
    let v = floorAmp * white;
    if (!Number.isNaN(pitch[s])) {
      let cents = vib
        ? detune + (drift * t) / total + vib[s]
        : detune + (drift * t) / total + vibC * Math.sin(2 * Math.PI * vibHz * t);
      if (wander) cents += wander[s];
      const f = 440 * Math.pow(2, (pitch[s] + cents / 100 - 69) / 12);
      phase += (2 * Math.PI * f) / sr;
      if (phase > 1e6) phase -= 2 * Math.PI * Math.floor(phase / (2 * Math.PI));
      let a = level * env[s] * (1 + 0.1 * trem);
      if (gain) a *= gain[s];
      let tone;
      if (humT) {
        if (s % 32 === 0 || nh === 0) nh = humAmplitudes(f, sr, formants, h1 ? h1[s] : 1, amps, maxH);
        // sin(kθ) by the Chebyshev recurrence: one sin and one cos per sample for all harmonics.
        const s1 = Math.sin(phase);
        const c2 = 2 * Math.cos(phase);
        let sPrev = 0;
        let sCur = s1;
        tone = amps[1] * s1;
        for (let k = 2; k <= nh; k++) {
          const sNext = c2 * sCur - sPrev;
          sPrev = sCur;
          sCur = sNext;
          tone += amps[k] * sCur;
        }
        v += a * tone;
        v += a * aspAmp * hp;
      } else if (wT) {
        tone = Math.sin(phase) + h2 * Math.sin(2 * phase + 0.4) + h3 * Math.sin(3 * phase + 1.1);
        v += a * tone;
        v += a * airAmp * airBp(airR() * 2 - 1);
      } else {
        tone = Math.sin(phase) + 0.03 * Math.sin(2 * phase + 0.4) + 0.01 * Math.sin(3 * phase + 1.1);
        v += a * tone;
      }
      v += a * noiseAmp * hp;
      if (fx && env[s] > 0.5) {
        toneSq += (a * tone) ** 2;
        toneN++;
      }
    }
    out[s] = v;
  }
  if (!fx) return out;

  // Noise events (re-attack bursts, breath intake), then the room and the phone channel.
  addEvents(out, fx.events, sr, seed, level);
  const toneRms = toneN ? Math.sqrt(toneSq / toneN) : level / Math.SQRT2;
  let y = out;
  if (R.reverb) y = addReverb(y, sr, { seed: stream(seed, 'reverb')() * 2 ** 32, ...R.reverb });
  if (R.background) addBackground(y, sr, toneRms, R.background, stream(seed, 'background'));
  if (R.rumble) addRumble(y, sr, toneRms, R.rumble, stream(seed, 'rumble'));
  if (R.agc) applyAgc(y, sr, toneRms, R.agc);
  if (R.clip) softClip(y, R.clip.drive ?? 2);
  // Keep the result a valid recording: scale down if anything went past ±0.99.
  let peak = 0;
  for (let s = 0; s < y.length; s++) peak = Math.max(peak, Math.abs(y[s]));
  if (peak > 0.99) for (let s = 0; s < y.length; s++) y[s] *= 0.99 / peak;
  return y;
}

// ---------------------------------------------------------------------------------------------
// Realism: per-note planning

/** Draws every per-note / per-boundary parameter up front, each feature from its own stream. */
function planRealism(notes, R, seed, hum) {
  const def = (o, d) => (o ? { ...d, ...(o === true ? {} : o) } : null);
  const cfg = {
    scoop: def(R.scoop, { cents: [0, 200], sec: [0.02, 0.12], fromAbove: 0.15 }),
    overshoot: def(R.overshoot, { cents: [10, 50], sec: [0.05, 0.12], minLeap: 3, prob: 0.7 }),
    falloff: def(R.falloff, { prob: 0.4, cents: [30, 150], sec: [0.04, 0.1] }),
    glide: def(R.glide, { sec: [0.02, 0.12] }),
    onsetWobble: def(R.onsetWobble, { cents: 20, sec: [0.03, 0.08] }),
    vibrato: def(R.vibrato, { rateHz: [4.5, 7], depthCents: [5, 35], delaySec: [0.15, 0.25], minNoteSec: 0.35 }),
    dips: def(R.dips, { db: [6, 25], sec: [0.02, 0.07], minRepeatDb: 10, minRepeatSec: 0.03, burstProb: 0.4, burstDb: [-20, -8] }),
    attack: def(R.attack, { sec: [0.005, 0.06], releaseSec: [0.02, 0.08] }),
    breaths: def(R.breaths, { prob: 0.5, sec: [0.15, 0.4], db: [-32, -20], minRestSec: 0.35 }),
    loudness: def(R.loudness, { db: 6, tremoloDepth: 0.1, tremoloHz: [0.5, 3] }),
    weakH1: hum && R.timbre ? { prob: R.timbre.weakH1 ?? 0, db: R.timbre.weakH1Db ?? [-18, -6] } : null,
  };
  const S = Object.fromEntries(Object.keys(cfg).map((k) => [k, stream(seed, k)]));
  const per = notes.map((n, i) => {
    const prev = notes[i - 1];
    const gapIn = prev ? n.start - (prev.start + prev.dur) : Infinity;
    const legatoIn = gapIn < 0.012;
    const p = {};
    // Every draw happens for every note (whether used or not) so the streams stay aligned.
    if (cfg.scoop) {
      const c = cfg.scoop;
      const depth = (Array.isArray(c.cents) ? c.cents[0] + (c.cents[1] - c.cents[0]) * S.scoop() ** 1.7 : c.cents);
      const above = S.scoop() < c.fromAbove;
      p.scoopCents = above ? -depth : depth;
      p.scoopSec = Math.min(pick(S.scoop, c.sec), 0.35 * n.dur);
    }
    if (cfg.glide) p.glideSec = pick(S.glide, cfg.glide.sec);
    if (cfg.overshoot) {
      const c = cfg.overshoot;
      const go = S.overshoot() < c.prob;
      const cents = pick(S.overshoot, c.cents);
      const sec = Math.min(pick(S.overshoot, c.sec), 0.4 * n.dur);
      const leap = prev ? n.midi - prev.midi : 0;
      if (go && prev && Math.abs(leap) >= c.minLeap && gapIn < 0.3) p.overshoot = { cents: Math.sign(leap) * cents, sec };
    }
    if (cfg.falloff) {
      const c = cfg.falloff;
      const go = S.falloff() < c.prob;
      const cents = pick(S.falloff, c.cents);
      const sec = Math.min(pick(S.falloff, c.sec), 0.3 * n.dur);
      if (go) p.falloff = { cents, sec };
    }
    if (cfg.onsetWobble) {
      const c = cfg.onsetWobble;
      p.wobble = { cents: gauss(S.onsetWobble) * pick(S.onsetWobble, c.cents), sec: pick(S.onsetWobble, c.sec) };
    }
    if (cfg.vibrato) {
      const c = cfg.vibrato;
      p.vib = {
        rate: pick(S.vibrato, c.rateHz),
        depth: pick(S.vibrato, c.depthCents),
        delay: pick(S.vibrato, c.delaySec),
        phase: S.vibrato() * 2 * Math.PI,
        on: n.dur >= c.minNoteSec,
      };
    }
    if (cfg.dips) {
      const c = cfg.dips;
      const repeat = !!prev && prev.midi === n.midi;
      let db = pick(S.dips, c.db);
      let sec = pick(S.dips, c.sec);
      const burst = S.dips() < c.burstProb;
      const burstDb = pick(S.dips, c.burstDb);
      const burstSec = 0.005 + 0.01 * S.dips();
      if (repeat) {
        db = Math.max(db, c.minRepeatDb);
        sec = Math.max(sec, c.minRepeatSec);
      }
      if (legatoIn && (repeat || n.tongued)) p.dip = { db, sec: Math.min(sec, 0.6 * n.dur, 0.6 * prev.dur), burst, burstDb, burstSec };
    }
    if (cfg.attack) {
      p.attackSec = Math.min(pick(S.attack, cfg.attack.sec), 0.4 * n.dur);
      p.releaseSec = Math.min(pick(S.attack, cfg.attack.releaseSec), 0.4 * n.dur);
    }
    if (cfg.loudness) p.gainDb = (S.loudness() * 2 - 1) * cfg.loudness.db;
    if (cfg.weakH1) {
      const go = S.weakH1() < cfg.weakH1.prob;
      const db = pick(S.weakH1, cfg.weakH1.db);
      p.h1Db = go ? db : 0;
    }
    return p;
  });
  // Noise events: breath intakes in rests.
  const events = [];
  if (cfg.breaths) {
    const c = cfg.breaths;
    notes.forEach((n, i) => {
      const prevEnd = i > 0 ? notes[i - 1].start + notes[i - 1].dur : 0;
      const rest = n.start - prevEnd;
      const go = S.breaths() < c.prob;
      const dur = pick(S.breaths, c.sec);
      const db = pick(S.breaths, c.db);
      const lead = 0.03 + 0.07 * S.breaths();
      const fc = 700 + 1300 * S.breaths();
      if (!go || rest < c.minRestSec) return;
      const d = Math.min(dur, rest - lead - 0.05);
      if (d < 0.08) return;
      events.push({ kind: 'breath', start: n.start - lead - d, dur: d, db, fc, q: 0.7 });
    });
  }
  return { cfg, per, events, hum, loudness: cfg.loudness };
}

/** Pitch and envelope of one note with the realism features. */
function notePlan(n, prev, next, legatoIn, legatoOut, fx, i, s0, s1, sr, pitch, env, legacy) {
  const p = fx.per[i];
  const pn = next ? fx.per[i + 1] : null;
  const dipIn = !!p.dip;
  const dipOut = !!pn?.dip && legatoOut;
  const slurIn = legatoIn && !dipIn;
  const slurOut = legatoOut && !dipOut;
  // Glide length is a property of the transition: the later note's draw.
  const gIn = Math.min(p.glideSec ?? legacy.glide, 0.8 * n.dur, prev ? 0.8 * prev.dur : Infinity);
  const gOut = next ? Math.min(pn.glideSec ?? legacy.glide, 0.8 * n.dur, 0.8 * next.dur) : 0;
  const attackSec = p.attackSec ?? legacy.attack;
  let releaseSec = p.releaseSec ?? legacy.release;
  const fall = !legatoOut ? p.falloff : null;
  if (fall) releaseSec = Math.max(releaseSec, fall.sec);
  // Where the pitch has arrived at the note (overshoot starts there).
  const arrive = slurIn ? gIn / 2 : (p.scoopSec ?? 0.04);
  for (let s = s0; s < s1; s++) {
    const t = s / sr - n.start;
    let x = n.midi;
    if (!slurIn) {
      if (p.scoopCents !== undefined) {
        if (t < p.scoopSec) x -= (p.scoopCents / 100) * (1 - t / p.scoopSec) ** 2;
      } else if (!legatoIn && t < 0.04) x -= (legacy.scoop / 100) * (1 - t / 0.04);
      if (p.wobble) x += (p.wobble.cents / 100) * Math.exp(-t / p.wobble.sec);
    }
    if (slurIn && t < gIn / 2) x = prev.midi + (n.midi - prev.midi) * (0.5 + t / gIn);
    if (slurOut && n.dur - t < gOut / 2) x = n.midi + (next.midi - n.midi) * ((gOut / 2 - (n.dur - t)) / gOut);
    if (p.overshoot && t >= arrive && t < arrive + p.overshoot.sec) x += (p.overshoot.cents / 100) * Math.sin((Math.PI * (t - arrive)) / p.overshoot.sec);
    if (fall && t > n.dur - fall.sec) x -= (fall.cents / 100) * ((t - (n.dur - fall.sec)) / fall.sec) ** 2;
    pitch[s] = x;
    let e = 1;
    if (!legatoIn) e = Math.min(e, t / attackSec);
    if (!legatoOut) e = Math.min(e, (n.dur - t) / releaseSec);
    env[s] = Math.max(0, Math.min(1, e));
  }
  // Fill a tiny gap before a legato next note so the tone does not click off for a few samples.
  if (legatoOut) {
    const g1 = Math.min(pitch.length, Math.floor(next.start * sr));
    for (let s = s1; s < g1; s++) {
      pitch[s] = pitch[s1 - 1];
      env[s] = env[s1 - 1];
    }
  }
}

/** Raised-cosine level dips at tongued re-articulations, plus their noise bursts. */
function applyDips(fx, notes, sr, env, pitch) {
  notes.forEach((n, i) => {
    const d = fx.per[i].dip;
    if (!d) return;
    const floor = dbToAmp(-d.db);
    const a = Math.max(0, Math.floor((n.start - d.sec / 2) * sr));
    const b = Math.min(env.length, Math.floor((n.start + d.sec / 2) * sr));
    for (let s = a; s < b; s++) {
      if (Number.isNaN(pitch[s])) continue;
      const u = (s - a) / Math.max(1, b - a); // 0 → 1 across the dip
      const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * u); // 0 at the edges, 1 in the middle
      env[s] *= 1 - (1 - floor) * w;
    }
    if (d.burst) fx.events.push({ kind: 'burst', start: n.start, dur: d.burstSec, db: d.burstDb, fc: fx.hum ? 900 : 4000, q: 0.7 });
  });
}

/** Per-note gain (±db, smoothed over ~20 ms) times a slow tremolo. */
function loudnessCurve(fx, notes, sr, len, seed) {
  const c = fx.loudness;
  const r = stream(seed, 'tremolo');
  const hz = pick(r, c.tremoloHz);
  const ph = r() * 2 * Math.PI;
  const g = new Float32Array(len).fill(1);
  notes.forEach((n, i) => {
    const amp = dbToAmp(fx.per[i].gainDb);
    const s0 = Math.floor(n.start * sr);
    const s1 = Math.min(len, Math.floor((notes[i + 1]?.start ?? Infinity) * sr));
    for (let s = s0; s < s1; s++) g[s] = amp;
  });
  const k = 1 - Math.exp(-1 / (0.02 * sr));
  let y = g[0];
  for (let s = 0; s < len; s++) {
    y += (g[s] - y) * k;
    g[s] = y * (1 + c.tremoloDepth * Math.sin((2 * Math.PI * hz * s) / sr + ph));
  }
  return g;
}

/** Per-note vibrato in cents: starts after a delay, fades in over 150 ms. */
function vibratoCurve(fx, notes, sr, len) {
  const v = new Float32Array(len);
  notes.forEach((n, i) => {
    const p = fx.per[i].vib;
    if (!p.on) return;
    const s0 = Math.floor(n.start * sr);
    const s1 = Math.min(len, Math.floor((n.start + n.dur) * sr));
    for (let s = s0; s < s1; s++) {
      const t = s / sr - n.start - p.delay;
      if (t <= 0) continue;
      const ramp = Math.min(1, t / 0.15);
      v[s] = p.depth * ramp * Math.sin(2 * Math.PI * p.rate * t + p.phase);
    }
  });
  return v;
}

/** Ornstein–Uhlenbeck pitch wander in cents (σ = cents, time constant sec). */
function wanderCurve(o, sr, len, seed) {
  const c = { cents: 8, sec: 0.15, ...(o === true ? {} : o) };
  const r = stream(seed, 'wander');
  const w = new Float32Array(len);
  // Updated every 16 samples and held: far smoother than any pitch tracker's frame.
  const dt = 16 / sr;
  const a = Math.exp(-dt / c.sec);
  const b = c.cents * Math.sqrt(1 - a * a);
  let x = gauss(r) * c.cents;
  for (let s = 0; s < len; s += 16) {
    x = a * x + b * gauss(r);
    w.fill(x, s, Math.min(len, s + 16));
  }
  return w;
}

/** Gain of the hum's fundamental per sample (weak-fundamental notes), smoothed. */
function h1Curve(fx, notes, sr, len) {
  const g = new Float32Array(len).fill(1);
  notes.forEach((n, i) => {
    const db = fx.per[i].h1Db ?? 0;
    if (!db) return;
    const s0 = Math.floor(n.start * sr);
    const s1 = Math.min(len, Math.floor((n.start + n.dur) * sr));
    g.fill(dbToAmp(db), s0, s1);
  });
  const k = 1 - Math.exp(-1 / (0.03 * sr));
  let y = 1;
  for (let s = 0; s < len; s++) {
    y += (g[s] - y) * k;
    g[s] = y;
  }
  return g;
}

/**
 * Harmonic amplitudes of the hummed voice at f0: a −12 dB/octave glottal source shaped by the
 * formants, harmonics below 5 kHz and 0.4 × sample rate (no aliasing), normalised to the power of
 * a unit sine (Σ a² = 1, so the hum is as loud as a whistle of the same level). Returns the
 * number of harmonics.
 */
function humAmplitudes(f0, sr, formants, h1Gain, amps, maxH) {
  const cap = Math.min(5000, 0.4 * sr);
  const n = Math.max(1, Math.min(maxH, Math.floor(cap / f0)));
  let sum = 0;
  for (let k = 1; k <= n; k++) {
    const f = k * f0;
    let res = 0;
    for (const [F, bw, g] of formants) {
      const r = f / F;
      const q = F / bw;
      res += g / Math.sqrt((1 - r * r) ** 2 + (r / q) ** 2);
    }
    let a = res / (k * k);
    if (k === 1) a *= h1Gain;
    amps[k] = a;
    sum += a * a;
  }
  const norm = 1 / Math.sqrt(sum);
  for (let k = 1; k <= n; k++) amps[k] *= norm;
  return n;
}

/** Short band-limited noise events: re-attack bursts ("t"/"d") and breath intakes. */
function addEvents(out, events, sr, seed, level) {
  const r = stream(seed, 'events');
  for (const e of events) {
    const bp = biquad('bandpass', e.fc, e.q, sr);
    const amp = level * dbToAmp(e.db) * 2.5;
    const s0 = Math.max(0, Math.floor(e.start * sr));
    const n = Math.floor(e.dur * sr);
    for (let k = 0; k < n && s0 + k < out.length; k++) {
      const u = k / n;
      // bursts: fast decay; breaths: smooth swell and fade
      const w = e.kind === 'burst' ? Math.exp(-4 * u) : Math.sin(Math.PI * u) ** 2;
      out[s0 + k] += amp * w * bp(r() * 2 - 1);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Room and channel (exported for tests)

/** In-place iterative radix-2 complex FFT (inverse without the 1/N scaling). */
function fft(re, im, inverse) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k;
        const b = a + half;
        const tr = re[b] * cr - im[b] * ci;
        const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}

/**
 * Room reverberation by FFT convolution with a synthetic impulse response: Gaussian noise under an
 * exponential envelope that falls 60 dB in rt60 seconds (with a 5 ms fade-in after the
 * pre-delay), normalised to unit energy. Like a real room, its response to a steady tone varies
 * randomly with frequency, so vibrato through it becomes amplitude modulation. Returns
 * dry + wet × reverb. Deterministic for a given `seed`.
 */
export function addReverb(x, sr, o = {}) {
  const rt60 = o.rt60 ?? 0.5;
  const wet = o.wet ?? 0.4;
  const pre = Math.round((o.preDelaySec ?? 0.01) * sr);
  const r = rng(o.seed ?? 1);
  const irLen = pre + Math.ceil(Math.min(1.2 * rt60, 3) * sr);
  const ir = new Float64Array(irLen);
  let e = 0;
  for (let i = pre; i < irLen; i++) {
    const t = (i - pre) / sr;
    const v = gauss(r) * Math.pow(10, (-3 * t) / rt60) * Math.min(1, t / 0.005);
    ir[i] = v;
    e += v * v;
  }
  let n = 1;
  while (n < x.length + irLen) n <<= 1;
  // Both real signals in one complex FFT: z = x + i·ir.
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  re.set(x);
  const k = 1 / Math.sqrt(e);
  for (let i = 0; i < irLen; i++) im[i] = ir[i] * k;
  fft(re, im, false);
  // X = (Z[k] + conj Z[n−k]) / 2, H = (Z[k] − conj Z[n−k]) / 2i; Y = X·H.
  const yr = new Float64Array(n);
  const yi = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const j = (n - i) & (n - 1);
    const xr = (re[i] + re[j]) / 2;
    const xi = (im[i] - im[j]) / 2;
    const hr = (im[i] + im[j]) / 2;
    const hi = (re[j] - re[i]) / 2;
    yr[i] = xr * hr - xi * hi;
    yi[i] = xr * hi + xi * hr;
  }
  fft(yr, yi, true);
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = x[i] + (wet * yr[i]) / n;
  return y;
}

/** Pink-ish background noise at snrDb below the tone, mains hum and an interfering tone. */
function addBackground(y, sr, toneRms, o, r) {
  const snr = o.snrDb ?? 30;
  // Paul Kellet's pink noise filter, then scaled to the wanted RMS.
  const pink = new Float32Array(y.length);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  let sq = 0;
  for (let s = 0; s < y.length; s++) {
    const w = r() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    const v = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
    b6 = w * 0.115926;
    pink[s] = v;
    sq += v * v;
  }
  const k = (toneRms * dbToAmp(-snr)) / Math.sqrt(sq / Math.max(1, y.length));
  const mains = o.mainsDb !== undefined ? toneRms * Math.SQRT2 * dbToAmp(o.mainsDb) : 0;
  const mHz = o.mainsHz ?? 50;
  const tone = o.toneDb !== undefined ? toneRms * Math.SQRT2 * dbToAmp(o.toneDb) : 0;
  const tHz = o.toneHz ?? 1000;
  for (let s = 0; s < y.length; s++) {
    const t = s / sr;
    let v = k * pink[s];
    if (mains) v += mains * (Math.sin(2 * Math.PI * mHz * t) + 0.5 * Math.sin(4 * Math.PI * mHz * t + 1) + 0.25 * Math.sin(6 * Math.PI * mHz * t + 2));
    if (tone) v += tone * Math.sin(2 * Math.PI * tHz * t);
    y[s] += v;
  }
}

/** Handling rumble: brown noise low-passed at 120 Hz, plus occasional low thumps. */
function addRumble(y, sr, toneRms, o, r) {
  const lp = biquad('lowpass', 120, 0.7, sr);
  const lp2 = biquad('lowpass', 120, 0.7, sr);
  const v = new Float32Array(y.length);
  let b = 0;
  let sq = 0;
  for (let s = 0; s < y.length; s++) {
    b = 0.998 * b + (r() * 2 - 1);
    v[s] = lp2(lp(b));
    sq += v[s] * v[s];
  }
  const rms = toneRms * dbToAmp(o.db ?? -20);
  const k = rms / Math.sqrt(sq / Math.max(1, y.length) || 1);
  for (let s = 0; s < y.length; s++) y[s] += k * v[s];
  // Thumps: a Poisson process of decaying low sines.
  const rate = (o.thumpsPerMin ?? 4) / 60;
  let t = rate > 0 ? -Math.log(Math.max(1e-9, r())) / rate : Infinity;
  while (t * sr < y.length) {
    const f = 12 + 28 * r();
    const tau = 0.03 + 0.05 * r();
    const a = rms * (3 + 7 * r());
    const s0 = Math.floor(t * sr);
    for (let k2 = 0; k2 < 0.3 * sr && s0 + k2 < y.length; k2++) {
      const u = k2 / sr;
      y[s0 + k2] += a * Math.exp(-u / tau) * Math.sin(2 * Math.PI * f * u);
    }
    t += -Math.log(Math.max(1e-9, r())) / rate;
  }
}

/** Phone AGC: aims the short-term RMS at the tone's RMS, gain limited to maxGainDb. */
function applyAgc(y, sr, toneRms, o) {
  const maxG = dbToAmp(o.maxGainDb ?? 12);
  const ka = 1 - Math.exp(-1 / ((o.attackSec ?? 0.03) * sr));
  const kr = 1 - Math.exp(-1 / ((o.releaseSec ?? 0.35) * sr));
  const ke = 1 - Math.exp(-1 / (0.05 * sr));
  let ms = toneRms * toneRms;
  let g = 1;
  for (let s = 0; s < y.length; s++) {
    ms += (y[s] * y[s] - ms) * ke;
    const want = Math.max(0.5, Math.min(maxG, toneRms / Math.sqrt(ms + 1e-12)));
    g += (want - g) * (want < g ? ka : kr);
    y[s] *= g;
  }
}

/** tanh soft clipping relative to the peak: drive 1 ≈ clean, 3 = clearly distorted. */
function softClip(y, drive) {
  let peak = 1e-9;
  for (let s = 0; s < y.length; s++) peak = Math.max(peak, Math.abs(y[s]));
  const k = Math.tanh(drive);
  for (let s = 0; s < y.length; s++) y[s] = (Math.tanh((drive * y[s]) / peak) / k) * peak;
}

/**
 * Builds note timings from a rhythm in beats.
 * @param {[number, number][]} melody  [midi, beats] pairs; midi <= 0 means a rest
 * @param {object} o
 * @param {number} o.qpm
 * @param {number} [o.start]
 * @param {number} [o.legato]       fraction of each note that sounds (1 = fully legato)
 * @param {number} [o.jitterSec]    random timing error
 * @param {number} [o.seed]
 */
export function timeMelody(melody, o) {
  const beat = 60 / o.qpm;
  const rand = rng(o.seed ?? 7);
  const legato = o.legato ?? 0.9;
  const jitter = o.jitterSec ?? 0;
  let t = o.start ?? 0.3;
  const notes = [];
  for (const [midi, beats] of melody) {
    const dur = beats * beat;
    if (midi > 0) {
      const j = jitter ? (rand() * 2 - 1) * jitter : 0;
      notes.push({ midi, start: t + j, dur: dur * legato });
    }
    t += dur;
  }
  return notes;
}

/** 16-bit PCM mono WAV. */
export function encodeWav(samples, sampleRate) {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const w = (o, s) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + samples.length * 2, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  return new Uint8Array(buf);
}

/** Melodies used by tests (public-domain tunes). [midi, beats] */
export const MELODIES = {
  // Ode to Joy (Beethoven), G major, whistled around G5
  odeToJoy: [
    [83, 1], [83, 1], [84, 1], [86, 1], [86, 1], [84, 1], [83, 1], [81, 1],
    [79, 1], [79, 1], [81, 1], [83, 1], [83, 1.5], [81, 0.5], [81, 2],
    [83, 1], [83, 1], [84, 1], [86, 1], [86, 1], [84, 1], [83, 1], [81, 1],
    [79, 1], [79, 1], [81, 1], [83, 1], [81, 1.5], [79, 0.5], [79, 2],
  ],
  // Twinkle Twinkle Little Star, C major, whistled around C6
  twinkle: [
    [84, 1], [84, 1], [91, 1], [91, 1], [93, 1], [93, 1], [91, 2],
    [89, 1], [89, 1], [88, 1], [88, 1], [86, 1], [86, 1], [84, 2],
  ],
  // Frère Jacques with eighth notes, F major, around F5
  jacques: [
    [77, 1], [79, 1], [81, 1], [77, 1], [77, 1], [79, 1], [81, 1], [77, 1],
    [81, 1], [82, 1], [84, 2], [81, 1], [82, 1], [84, 2],
    [84, 0.5], [86, 0.5], [84, 0.5], [82, 0.5], [81, 1], [77, 1],
    [84, 0.5], [86, 0.5], [84, 0.5], [82, 0.5], [81, 1], [77, 1],
  ],
  // Happy Birthday starts with a pickup (3/4), D major-ish around A5
  birthday: [
    [81, 0.75], [81, 0.25], [83, 1], [81, 1], [86, 1], [85, 2],
    [81, 0.75], [81, 0.25], [83, 1], [81, 1], [88, 1], [86, 2],
  ],
};

/**
 * A take from pitch curves, for notes synthWhistle cannot make: ones that slide or drift inside.
 * Each part is a rest (seconds) or one sounding note: [seconds, MIDI pitch] points, joined by
 * straight lines, the first at 0 s. Detached notes, a quiet noise floor, no other realism.
 */
export function synthCurves(parts, sampleRate = 48000) {
  const r = rng(7);
  const out = [];
  let phase = 0;
  for (const part of parts) {
    const rest = typeof part === 'number';
    const n = Math.round((rest ? part : part[part.length - 1][0]) * sampleRate);
    for (let i = 0, k = 0; i < n; i++) {
      let x = 0.0004 * (r() - 0.5);
      if (!rest) {
        const t = i / sampleRate;
        while (k < part.length - 2 && t >= part[k + 1][0]) k++;
        const [[t0, m0], [t1, m1]] = [part[k], part[k + 1]];
        phase += (2 * Math.PI * 440 * 2 ** ((m0 + ((m1 - m0) * (t - t0)) / (t1 - t0) - 69) / 12)) / sampleRate;
        const edge = Math.min(1, i / (0.02 * sampleRate), (n - i) / (0.03 * sampleRate));
        x += 0.3 * edge * Math.sin(phase);
      }
      out.push(x);
    }
  }
  return Float32Array.from(out);
}

/**
 * Six whistled notes: C6, a D6 that starts a semitone low and slides up, E6, an F6 that sags to
 * its end, a D6 half-way to D♯6, C6. The note search alone hears eight.
 */
export const SLIDING_TAKE = [
  0.4,
  [[0, 84], [0.5, 84]], 0.2,
  [[0, 85], [0.3, 86], [0.75, 86]], 0.2,
  [[0, 88], [0.5, 88]], 0.2,
  [[0, 89], [0.45, 89], [0.75, 87.9]], 0.2,
  [[0, 86.45], [0.5, 86.45]], 0.2,
  [[0, 84], [0.7, 84]], 0.4,
];

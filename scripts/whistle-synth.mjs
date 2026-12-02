// Synthetic whistling for tests and the browser smoke test.
//
// Real whistles are close to a sine wave with weak harmonics, a little breath noise, vibrato,
// scoops into notes, glides between legato notes, and a tuning that is rarely A440. This
// generator models all of these so the detector is tested on something harder than pure sines.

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

/**
 * @param {object} o
 * @param {{midi:number,start:number,dur:number}[]} o.notes  times in seconds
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
  const rand = rng(o.seed ?? 1);
  const notes = [...o.notes].sort((a, b) => a.start - b.start);
  const total = notes.length ? notes[notes.length - 1].start + notes[notes.length - 1].dur + (o.tail ?? 0.5) : 1;
  const len = Math.ceil(total * sr);
  const out = new Float32Array(len);
  const attack = 0.025;
  const release = 0.03;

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
      const cents = detune + (drift * t) / total + vibC * Math.sin(2 * Math.PI * vibHz * t);
      const f = 440 * Math.pow(2, (pitch[s] + cents / 100 - 69) / 12);
      phase += (2 * Math.PI * f) / sr;
      if (phase > 1e6) phase -= 2 * Math.PI * Math.floor(phase / (2 * Math.PI));
      const a = level * env[s] * (1 + 0.1 * trem);
      v += a * (Math.sin(phase) + 0.03 * Math.sin(2 * phase + 0.4) + 0.01 * Math.sin(3 * phase + 1.1));
      v += a * noiseAmp * hp;
    }
    out[s] = v;
  }
  return out;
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

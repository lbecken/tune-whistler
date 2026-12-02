// Pitch spelling, keys and note names.

export type Mode = 'major' | 'minor';

export interface Spelling {
  /** Letter name, C … B. */
  letter: string;
  /** −2 … +2 (double flat … double sharp). */
  alter: number;
  /** Scientific octave: C4 is middle C. */
  octave: number;
}

const FIFTHS_LETTERS = 'FCGDAEB';
export const LETTERS = 'CDEFGAB';

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Letter and alteration of a position on the line of fifths (0 = C, 1 = G, −1 = F …). */
export function fifthsToName(q: number): { letter: string; alter: number } {
  return { letter: FIFTHS_LETTERS[mod(q + 1, 7)], alter: Math.floor((q + 1) / 7) };
}

/**
 * Spells a MIDI note in a key. Diatonic notes take the key's spelling; chromatic notes take the
 * spelling closest to the key on the line of fifths (in A minor: G♯, not A♭; in F major: B♭ and
 * E♭, not A♯ and D♯).
 */
export function spell(midi: number, keyFifths: number, mode: Mode = 'major'): Spelling {
  const pc = mod(midi, 12);
  const lo = mode === 'major' ? keyFifths - 4 : keyFifths - 2;
  let q = mod(pc * 7, 12);
  while (q < lo) q += 12;
  while (q >= lo + 12) q -= 12;
  const { letter, alter } = fifthsToName(q);
  const natural = midi - alter;
  return { letter, alter, octave: Math.floor(natural / 12) - 1 };
}

/** Alteration that the key signature applies to a letter. */
export function keySignatureAlter(letter: string, keyFifths: number): number {
  const sharps = 'FCGDAEB';
  const flats = 'BEADGCF';
  if (keyFifths > 0) return sharps.slice(0, keyFifths).includes(letter) ? 1 : 0;
  if (keyFifths < 0) return flats.slice(0, -keyFifths).includes(letter) ? -1 : 0;
  return 0;
}

export function accidentalSymbol(alter: number): string {
  return ['𝄫', '♭', '', '♯', '𝄪'][alter + 2] ?? '';
}

const SOLFEGE: Record<string, string> = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };

export type NoteNaming = 'letters' | 'solfege';

/** "F♯5", "B♭4", or "Fa♯5" with solfège. */
export function noteName(s: Spelling, naming: NoteNaming = 'letters', withOctave = true): string {
  const base = naming === 'solfege' ? SOLFEGE[s.letter] : s.letter;
  return `${base}${accidentalSymbol(s.alter)}${withOctave ? s.octave : ''}`;
}

/** Plain name for a MIDI note when no key is known (sharps). */
export function midiName(midi: number, naming: NoteNaming = 'letters'): string {
  return noteName(spell(Math.round(midi), 0), naming);
}

export interface Key {
  fifths: number;
  mode: Mode;
}

/** Tonic pitch class of a key. */
export function keyTonic(key: Key): number {
  const q = key.mode === 'major' ? key.fifths : key.fifths + 3;
  return mod(q * 7, 12);
}

export function keyName(key: Key, naming: NoteNaming = 'letters'): string {
  const q = key.mode === 'major' ? key.fifths : key.fifths + 3;
  const { letter, alter } = fifthsToName(q);
  const base = naming === 'solfege' ? SOLFEGE[letter] : letter;
  return `${base}${accidentalSymbol(alter)} ${key.mode}`;
}

/** Key signature (−6 … +6) for a tonic pitch class, preferring the fewest accidentals. */
export function keyFromTonic(pc: number, mode: Mode): Key {
  const major = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
  const rel = mode === 'major' ? pc : mod(pc + 3, 12);
  return { fifths: major[rel], mode };
}

// Krumhansl–Kessler key profiles.
const KK_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KK_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function correlate(a: number[], b: number[]): number {
  const n = a.length;
  const ma = a.reduce((x, y) => x + y, 0) / n;
  const mb = b.reduce((x, y) => x + y, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return da && db ? num / Math.sqrt(da * db) : 0;
}

/**
 * Krumhansl–Schmuckler key finding on a duration-weighted pitch-class histogram, with a small
 * bonus for keys whose tonic is the last note (melodies usually end on the tonic; they often
 * start on the fifth, so the first note gets no bonus).
 */
export function detectKey(notes: Array<{ midi: number; weight: number }>): Key {
  if (notes.length === 0) return { fifths: 0, mode: 'major' };
  const hist = new Array(12).fill(0);
  for (const n of notes) hist[mod(n.midi, 12)] += Math.max(0.05, n.weight);
  const last = notes[notes.length - 1];
  const lastPc = mod(last.midi, 12);
  const weights = notes.map((n) => n.weight).sort((a, b) => a - b);
  // A held final note is a strong sign of the tonic; a short one less so.
  const lastBonus = last.weight >= weights[weights.length >> 1] ? 0.15 : 0.08;
  let best: { key: Key; score: number } = { key: { fifths: 0, mode: 'major' }, score: -Infinity };
  for (let tonic = 0; tonic < 12; tonic++) {
    for (const mode of ['major', 'minor'] as const) {
      const profile = mode === 'major' ? KK_MAJOR : KK_MINOR;
      const rotated = hist.map((_, i) => profile[mod(i - tonic, 12)]);
      let score = correlate(hist, rotated);
      if (lastPc === tonic) score += lastBonus;
      if (mode === 'minor') score -= 0.02; // ties go to major
      const key = keyFromTonic(tonic, mode);
      score -= 0.004 * Math.abs(key.fifths); // and to simpler signatures
      if (score > best.score) best = { key, score };
    }
  }
  return best.key;
}

/** Moves a key signature by a number of semitones, keeping it within six accidentals. */
export function transposeKey(key: Key, semitones: number): Key {
  return keyFromTonic(mod(keyTonic(key) + semitones, 12), key.mode);
}

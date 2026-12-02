import { describe, expect, it } from 'vitest';
import { detectKey, keyName, noteName, spell, transposeKey } from '../src/music/theory';

describe('spell', () => {
  it('uses the key signature spelling for diatonic notes', () => {
    expect(noteName(spell(66, 1))).toBe('F♯4'); // G major
    expect(noteName(spell(70, -1))).toBe('B♭4'); // F major
    expect(noteName(spell(61, 0))).toBe('C♯4'); // C major: C♯ rather than D♭
  });
  it('spells the raised seventh in minor keys with a sharp', () => {
    expect(noteName(spell(68, 0, 'minor'))).toBe('G♯4'); // A minor
    expect(noteName(spell(63, 0, 'minor'))).toBe('D♯4'); // A minor: D♯ leading to E
  });
  it('prefers flats in flat keys', () => {
    expect(noteName(spell(63, -3))).toBe('E♭4');
    expect(noteName(spell(61, -4))).toBe('D♭4');
  });
  it('handles C♭ and B♯ octaves', () => {
    expect(spell(59, -7 + 1)).toEqual({ letter: 'C', alter: -1, octave: 4 }); // G♭ major: C♭4 = B3
    expect(noteName(spell(60, 0))).toBe('C4');
  });
  it('names solfège', () => {
    expect(noteName(spell(67, 0), 'solfege')).toBe('Sol4');
  });
});

describe('keys', () => {
  const tune = (midis: number[]) => midis.map((midi) => ({ midi, weight: 1 }));
  it('detects G major', () => {
    expect(detectKey(tune([67, 71, 74, 72, 71, 69, 67, 66, 67, 69, 71, 72, 74, 79, 78, 76, 74, 67]))).toEqual({ fifths: 1, mode: 'major' });
  });
  it('detects A minor', () => {
    expect(detectKey(tune([69, 72, 76, 74, 72, 71, 72, 68, 69, 71, 72, 74, 76, 74, 72, 71, 69]))).toEqual({ fifths: 0, mode: 'minor' });
  });
  it('detects F major', () => {
    expect(detectKey(tune([65, 67, 69, 65, 65, 67, 69, 65, 69, 70, 72, 69, 70, 72, 65]))).toEqual({ fifths: -1, mode: 'major' });
  });
  it('names keys and transposes them', () => {
    expect(keyName({ fifths: -3, mode: 'major' })).toBe('E♭ major');
    expect(keyName({ fifths: 3, mode: 'minor' })).toBe('F♯ minor');
    expect(transposeKey({ fifths: 0, mode: 'major' }, 2)).toEqual({ fifths: 2, mode: 'major' });
    expect(transposeKey({ fifths: 0, mode: 'major' }, 1)).toEqual({ fifths: -5, mode: 'major' });
  });
});

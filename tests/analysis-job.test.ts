// The analysis worker's message handler (src/core/analysisJob.ts), run directly in Node.
import { describe, expect, it } from 'vitest';
import { type AnalysisResponse, frameBuffers, handleAnalysisRequest } from '../src/core/analysisJob';
import { analyzeWithEngine, detectWithEngine, userDetectionOptions } from '../src/core/engine';
import { frameTrack, storedFrames } from '../src/core/tune';
import { decodeWav } from '../src/audio/wav';
import { MELODIES, encodeWav, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;
const melody = timeMelody(MELODIES.odeToJoy.slice(0, 8), { qpm: 120, legato: 0.85, seed: 3 });
const audio = synthWhistle({ notes: melody, sampleRate: SR, detuneCents: 10, vibratoCents: 15, seed: 3 });
const user = userDetectionOptions({ sensitivity: 0.6 });

/** Runs a request and returns what it posted, each message passed through a real transfer. */
function run(req: Parameters<typeof handleAnalysisRequest>[0], transfer: Transferable[] = []) {
  const sent = structuredClone(req, { transfer: transfer as never });
  const posted: Array<{ message: AnalysisResponse; transfer: Transferable[] }> = [];
  handleAnalysisRequest(sent, (message, t) => posted.push({ message: structuredClone(message, { transfer: t as never }), transfer: t }));
  return posted;
}

describe('analysis worker protocol', () => {
  it('analyses samples with the engine and its note stage, progress first, arrays transferred', () => {
    const samples = audio.slice();
    const posted = run({ type: 'analyse', id: 7, audio: { samples, sampleRate: SR }, engine: 'v3', user }, [samples.buffer]);
    expect(samples.length).toBe(0); // transferred away
    const progress = posted.filter((p) => p.message.type === 'progress').map((p) => (p.message as { fraction: number }).fraction);
    expect(progress.length).toBeGreaterThan(2);
    expect(progress.every((f, i) => f > 0 && f <= 0.9 && (i === 0 || f > progress[i - 1]))).toBe(true);
    const last = posted.at(-1)!;
    expect(last.message.type).toBe('analysed');
    if (last.message.type !== 'analysed') return;
    const want = analyzeWithEngine('v3', audio, SR);
    expect(last.message.id).toBe(7);
    expect(last.message.engine).toBe('v3');
    expect(last.message.analysis).toEqual(want.analysis);
    expect(last.message.frames).toEqual(storedFrames(want.frames));
    expect(last.message.frames.onset).toBeDefined();
    expect(last.message.detected).toEqual(detectWithEngine('v3', want.frames, user));
    expect(last.message.samples).toBe(audio.length);
    expect(last.transfer.length).toBe(4); // f0, clarity, db, onset
    expect(new Set(last.transfer).size).toBe(4);
    // What the page builds from it is the same frame track.
    expect(frameTrack(last.message.frames).length).toBe(want.frames.length);
  });

  it('decodes a WAV in the worker', () => {
    const wav = encodeWav(audio, SR);
    const buf = wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength) as ArrayBuffer;
    const posted = run({ type: 'analyse', id: 1, audio: { wav: buf }, engine: 'classic', user }, [buf]);
    const last = posted.at(-1)!.message;
    expect(last.type).toBe('analysed');
    if (last.type !== 'analysed') return;
    const decoded = decodeWav(wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength) as ArrayBuffer);
    const want = analyzeWithEngine('classic', decoded.samples, decoded.sampleRate);
    expect(last.frames).toEqual(storedFrames(want.frames));
    expect(last.analysis).toEqual({ engine: 'classic' });
    expect(last.detected).toEqual(detectWithEngine('classic', want.frames, user));
  });

  it('re-detects on a stored track (with or without the onset curve)', () => {
    const frames = storedFrames(analyzeWithEngine('v3', audio, SR).frames);
    for (const f of [frames, { ...frames, onset: undefined }]) {
      const posted = run({ type: 'detect', id: 3, frames: f, engine: 'v3', user });
      expect(posted).toHaveLength(1);
      const m = posted[0].message;
      expect(m.type).toBe('detected');
      if (m.type === 'detected') expect(m.detected).toEqual(detectWithEngine('v3', frameTrack(f), user));
    }
  });

  it('reports errors and hands transferred samples back', () => {
    const samples = audio.slice(0, 1000);
    const posted = run({ type: 'analyse', id: 9, audio: { samples, sampleRate: SR }, engine: 'nope' as never, user }, [samples.buffer]);
    expect(posted).toHaveLength(1);
    const m = posted[0].message;
    expect(m.type).toBe('error');
    if (m.type !== 'error') return;
    expect(m.id).toBe(9);
    expect(m.message).toBeTruthy();
    expect(Array.from(m.samples!)).toEqual(Array.from(audio.slice(0, 1000)));
    expect(posted[0].transfer).toHaveLength(1);

    const bad = run({ type: 'analyse', id: 10, audio: { wav: new ArrayBuffer(8) }, engine: 'v3', user });
    expect(bad[0].message).toMatchObject({ type: 'error', id: 10, message: 'Not a WAV file' });
  });

  it('lists each buffer once', () => {
    const shared = new Float32Array(6);
    const f = { sampleRate: SR, hop: 480, window: 1024, f0: shared.subarray(0, 2), clarity: shared.subarray(2, 4), db: shared.subarray(4, 6) };
    expect(frameBuffers(f)).toEqual([shared.buffer]);
  });
});

// 16-bit PCM WAV encoding/decoding for stored recordings and the "export recording" action.

export function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const { buf, v } = wavHeader(samples.length, sampleRate);
  writePcm16(v, samples, 0, samples.length);
  return new Blob([buf], { type: 'audio/wav' });
}

/**
 * The same bytes as encodeWav, converting about 10 s of audio at a time and yielding to the event
 * loop in between, so a 5-minute take does not block the main thread for long.
 */
export async function encodeWavAsync(samples: Float32Array, sampleRate: number, chunk = 1 << 19): Promise<Blob> {
  const { buf, v } = wavHeader(samples.length, sampleRate);
  for (let from = 0; from < samples.length; from += chunk) {
    writePcm16(v, samples, from, Math.min(samples.length, from + chunk));
    if (from + chunk < samples.length) await new Promise((r) => setTimeout(r, 0));
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function wavHeader(n: number, sampleRate: number): { buf: ArrayBuffer; v: DataView } {
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  return { buf, v };
}

function writePcm16(v: DataView, samples: Float32Array, from: number, to: number): void {
  for (let i = from; i < to; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
}

/** Decodes PCM WAV (8/16/24/32-bit integer or 32-bit float), mixing to mono. */
export function decodeWav(data: ArrayBuffer): { samples: Float32Array; sampleRate: number } {
  const v = new DataView(data);
  const tag = (o: number) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('Not a WAV file');
  let o = 12;
  let format = 1;
  let channels = 1;
  let sampleRate = 44100;
  let bits = 16;
  while (o + 8 <= v.byteLength) {
    const id = tag(o);
    const size = v.getUint32(o + 4, true);
    const body = o + 8;
    if (id === 'fmt ') {
      format = v.getUint16(body, true);
      channels = v.getUint16(body + 2, true);
      sampleRate = v.getUint32(body + 4, true);
      bits = v.getUint16(body + 14, true);
      if (format === 0xfffe) format = v.getUint16(body + 24, true); // WAVE_FORMAT_EXTENSIBLE
    } else if (id === 'data') {
      const bytes = bits / 8;
      const frames = Math.floor(Math.min(size, v.byteLength - body) / (bytes * channels));
      const out = new Float32Array(frames);
      for (let i = 0; i < frames; i++) {
        let sum = 0;
        for (let c = 0; c < channels; c++) {
          const p = body + (i * channels + c) * bytes;
          if (format === 3 && bits === 32) sum += v.getFloat32(p, true);
          else if (bits === 16) sum += v.getInt16(p, true) / 32768;
          else if (bits === 24) sum += ((v.getUint8(p) | (v.getUint8(p + 1) << 8) | (v.getInt8(p + 2) << 16)) / 8388608);
          else if (bits === 32) sum += v.getInt32(p, true) / 2147483648;
          else if (bits === 8) sum += (v.getUint8(p) - 128) / 128;
        }
        out[i] = sum / channels;
      }
      return { samples: out, sampleRate };
    }
    o = body + size + (size & 1);
  }
  throw new Error('WAV file has no audio data');
}

/** Decodes any audio file the browser understands (m4a voice memos, mp3, wav …) to mono. */
export async function decodeAudioFile(file: Blob): Promise<{ samples: Float32Array; sampleRate: number }> {
  const data = await file.arrayBuffer();
  try {
    return decodeWav(data); // reads `data` without changing it: no copy needed
  } catch {
    // not WAV: let the browser decode it
  }
  const sampleRate = 48000;
  const ctx = new OfflineAudioContext(1, 1, sampleRate);
  const buffer = await ctx.decodeAudioData(data);
  const out = new Float32Array(buffer.length);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < out.length; i++) out[i] += ch[i] / buffer.numberOfChannels;
  }
  return { samples: out, sampleRate: buffer.sampleRate };
}

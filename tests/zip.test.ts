import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, unzipStored, zipStore } from '../src/core/zip';
import { rng } from '../scripts/whistle-synth.mjs';

const enc = new TextEncoder();

function sample() {
  const r = rng(11);
  const big = new Uint8Array(1_000_003);
  for (let i = 0; i < big.length; i++) big[i] = Math.floor(r() * 256);
  return [
    { name: 'empty.txt', data: new Uint8Array(0) },
    { name: 'Frère Jacques ♪.json', data: enc.encode('{"ok":true}') },
    { name: 'a/b/c/nested.txt', data: enc.encode('deep') },
    { name: 'random.bin', data: big },
  ];
}

function hasUnzip(): boolean {
  try {
    execFileSync('unzip', ['-v'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

describe('zip', () => {
  it('computes the standard CRC-32', () => {
    expect(crc32(enc.encode('123456789'))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array(0))).toBe(0);
  });

  it('round-trips files', () => {
    const files = sample();
    const back = unzipStored(zipStore(files));
    expect(back.map((f) => f.name)).toEqual(files.map((f) => f.name));
    back.forEach((f, i) => expect(Buffer.from(f.data).equals(Buffer.from(files[i].data))).toBe(true));
  });

  it('detects corruption', () => {
    const z = zipStore([{ name: 'x.txt', data: enc.encode('hello world') }]);
    z[30 + 5 + 2] ^= 1; // a byte of the file data
    expect(() => unzipStored(z)).toThrow(/CRC/);
    expect(() => unzipStored(enc.encode('not a zip at all, sorry'))).toThrow(/Not a ZIP/);
  });

  it('rejects compressed entries clearly', () => {
    const z = zipStore([{ name: 'x.txt', data: enc.encode('hello') }]);
    const v = new DataView(z.buffer);
    const cd = v.getUint32(z.length - 22 + 16, true);
    v.setUint16(cd + 10, 8, true); // claim deflate
    expect(() => unzipStored(z)).toThrow(/Compressed/);
  });

  it.runIf(hasUnzip())('is accepted by the unzip tool', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tw-zip-'));
    try {
      const path = join(dir, 'test.zip');
      writeFileSync(path, zipStore(sample()));
      const out = execFileSync('unzip', ['-t', path]).toString();
      expect(out).toMatch(/No errors detected/);
      const list = execFileSync('unzip', ['-Z1', path]).toString();
      expect(list).toContain('a/b/c/nested.txt');
      expect(list).toContain('Frère Jacques ♪.json');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

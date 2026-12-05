// A minimal ZIP writer/reader for "stored" (uncompressed) entries. Enough for benchmark bundles
// (D15): WAV barely compresses anyway, and writing it ourselves avoids a dependency. Pure
// TypeScript on Uint8Array/DataView, so it runs in the browser and in Node.

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** MS-DOS date and time (local time, 2-second resolution, years 1980–2107). */
function dosDateTime(date: Date): { time: number; date: number } {
  const year = Math.min(2107, Math.max(1980, date.getFullYear()));
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

const UTF8_FLAG = 0x0800; // general purpose bit 11: names are UTF-8
const LOCAL_SIG = 0x04034b50;
const CENTRAL_SIG = 0x02014b50;
const END_SIG = 0x06054b50;

/** Builds a ZIP archive with every entry stored uncompressed. */
export function zipStore(files: ZipEntry[], date = new Date()): Uint8Array {
  const enc = new TextEncoder();
  const dt = dosDateTime(date);
  const items = files.map((f) => ({ name: enc.encode(f.name), data: f.data, crc: crc32(f.data), offset: 0 }));
  const localSize = items.reduce((n, it) => n + 30 + it.name.length + it.data.length, 0);
  const centralSize = items.reduce((n, it) => n + 46 + it.name.length, 0);
  const total = localSize + centralSize + 22;
  if (items.length > 0xffff || total > 0xffffffff) throw new Error('Archive too large for a plain (non-zip64) ZIP');
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  let o = 0;
  for (const it of items) {
    it.offset = o;
    v.setUint32(o, LOCAL_SIG, true);
    v.setUint16(o + 4, 20, true); // version needed: 2.0
    v.setUint16(o + 6, UTF8_FLAG, true);
    v.setUint16(o + 8, 0, true); // method: stored
    v.setUint16(o + 10, dt.time, true);
    v.setUint16(o + 12, dt.date, true);
    v.setUint32(o + 14, it.crc, true);
    v.setUint32(o + 18, it.data.length, true);
    v.setUint32(o + 22, it.data.length, true);
    v.setUint16(o + 26, it.name.length, true);
    v.setUint16(o + 28, 0, true);
    out.set(it.name, o + 30);
    out.set(it.data, o + 30 + it.name.length);
    o += 30 + it.name.length + it.data.length;
  }
  const centralStart = o;
  for (const it of items) {
    v.setUint32(o, CENTRAL_SIG, true);
    v.setUint16(o + 4, 0x0314, true); // made by: Unix, 2.0 (so the attributes below apply)
    v.setUint16(o + 6, 20, true);
    v.setUint16(o + 8, UTF8_FLAG, true);
    v.setUint16(o + 10, 0, true);
    v.setUint16(o + 12, dt.time, true);
    v.setUint16(o + 14, dt.date, true);
    v.setUint32(o + 16, it.crc, true);
    v.setUint32(o + 20, it.data.length, true);
    v.setUint32(o + 24, it.data.length, true);
    v.setUint16(o + 28, it.name.length, true);
    // extra, comment, disk number start, internal attributes: 0
    v.setUint32(o + 38, (0o100644 << 16) >>> 0, true); // regular file, rw-r--r--
    v.setUint32(o + 42, it.offset, true);
    out.set(it.name, o + 46);
    o += 46 + it.name.length;
  }
  v.setUint32(o, END_SIG, true);
  v.setUint16(o + 8, items.length, true);
  v.setUint16(o + 10, items.length, true);
  v.setUint32(o + 12, o - centralStart, true);
  v.setUint32(o + 16, centralStart, true);
  return out;
}

/** Reads a ZIP archive of stored entries through its central directory, checking every CRC. */
export function unzipStored(bytes: Uint8Array): ZipEntry[] {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // The end record is in the last 22 + 65535 (maximum comment) bytes.
  let end = -1;
  for (let o = bytes.length - 22; o >= Math.max(0, bytes.length - 22 - 0xffff); o--) {
    if (v.getUint32(o, true) === END_SIG) {
      end = o;
      break;
    }
  }
  if (end < 0) throw new Error('Not a ZIP file (no end of central directory record)');
  const count = v.getUint16(end + 10, true);
  const cdSize = v.getUint32(end + 12, true);
  let o = v.getUint32(end + 16, true);
  if (count === 0xffff || cdSize === 0xffffffff || o === 0xffffffff) throw new Error('ZIP64 archives are not supported');
  if (o + cdSize > end) throw new Error('Corrupt ZIP: central directory out of range');
  const dec = new TextDecoder();
  const files: ZipEntry[] = [];
  for (let i = 0; i < count; i++) {
    if (v.getUint32(o, true) !== CENTRAL_SIG) throw new Error('Corrupt ZIP: bad central directory entry');
    const method = v.getUint16(o + 10, true);
    const crc = v.getUint32(o + 16, true);
    const compSize = v.getUint32(o + 20, true);
    const size = v.getUint32(o + 24, true);
    const nameLen = v.getUint16(o + 28, true);
    const extraLen = v.getUint16(o + 30, true);
    const commentLen = v.getUint16(o + 32, true);
    const local = v.getUint32(o + 42, true);
    const name = dec.decode(bytes.subarray(o + 46, o + 46 + nameLen));
    o += 46 + nameLen + extraLen + commentLen;
    if (compSize === 0xffffffff || size === 0xffffffff || local === 0xffffffff) throw new Error(`ZIP64 entry not supported: ${name}`);
    if (method !== 0) throw new Error(`Compressed ZIP entries are not supported (${name} uses method ${method}); re-create the archive without compression`);
    if (compSize !== size) throw new Error(`Corrupt ZIP: stored entry ${name} has different sizes`);
    if (v.getUint32(local, true) !== LOCAL_SIG) throw new Error(`Corrupt ZIP: bad local header for ${name}`);
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    if (start + size > bytes.length) throw new Error(`Corrupt ZIP: ${name} is truncated`);
    const data = bytes.slice(start, start + size);
    if (crc32(data) !== crc) throw new Error(`CRC mismatch in ${name}`);
    files.push({ name, data });
  }
  return files;
}

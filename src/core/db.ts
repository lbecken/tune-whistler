// IndexedDB storage. Three stores, so the library list loads only small records:
//   tunes  – TuneRecord (title, detected notes, score, settings)
//   frames – the pitch track (for the pitch view and re-detection; with engines v3 and v4 also its onset
//            curve, which re-detection needs; tracks stored before it lack it)
//   audio  – the original recording as a 16-bit WAV Blob
// See DECISIONS.md D10.
import type { StoredFrames, TuneRecord } from './tune';

const DB_NAME = 'tune-whistler';
const DB_VERSION = 1;
let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('tunes')) db.createObjectStore('tunes', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('frames')) db.createObjectStore('frames');
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio');
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('The database is open in another tab.'));
    }).catch((e: unknown) => {
      dbPromise = null;
      throw e;
    });
  }
  return dbPromise;
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listTunes(): Promise<TuneRecord[]> {
  const db = await open();
  const tx = db.transaction('tunes', 'readonly');
  const all = await request(tx.objectStore('tunes').getAll() as IDBRequest<TuneRecord[]>);
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getTune(id: string): Promise<TuneRecord | undefined> {
  const db = await open();
  return request(db.transaction('tunes', 'readonly').objectStore('tunes').get(id) as IDBRequest<TuneRecord | undefined>);
}

export async function putTune(tune: TuneRecord): Promise<void> {
  const db = await open();
  const tx = db.transaction('tunes', 'readwrite');
  tx.objectStore('tunes').put(tune);
  await done(tx);
}

/** Saves a new tune together with its recording and pitch track, atomically. */
export async function addTune(tune: TuneRecord, audio: Blob | null, frames: StoredFrames | null): Promise<void> {
  const db = await open();
  const tx = db.transaction(['tunes', 'frames', 'audio'], 'readwrite');
  tx.objectStore('tunes').put(tune);
  if (frames) tx.objectStore('frames').put(frames, tune.id);
  if (audio) tx.objectStore('audio').put(audio, tune.id);
  await done(tx);
  void navigator.storage?.persist?.().catch(() => false);
}

/** Replaces a tune's record and its pitch track together, atomically (re-analysis and its undo). */
export async function putTuneAndFrames(tune: TuneRecord, frames: StoredFrames): Promise<void> {
  const db = await open();
  const tx = db.transaction(['tunes', 'frames'], 'readwrite');
  tx.objectStore('tunes').put(tune);
  tx.objectStore('frames').put(frames, tune.id);
  await done(tx);
}

export async function getFrames(id: string): Promise<StoredFrames | undefined> {
  const db = await open();
  return request(db.transaction('frames', 'readonly').objectStore('frames').get(id) as IDBRequest<StoredFrames | undefined>);
}

export async function getAudio(id: string): Promise<Blob | undefined> {
  const db = await open();
  return request(db.transaction('audio', 'readonly').objectStore('audio').get(id) as IDBRequest<Blob | undefined>);
}

export async function deleteTune(id: string): Promise<void> {
  const db = await open();
  const tx = db.transaction(['tunes', 'frames', 'audio'], 'readwrite');
  tx.objectStore('tunes').delete(id);
  tx.objectStore('frames').delete(id);
  tx.objectStore('audio').delete(id);
  await done(tx);
}

export async function deleteAll(): Promise<void> {
  const db = await open();
  const tx = db.transaction(['tunes', 'frames', 'audio'], 'readwrite');
  tx.objectStore('tunes').clear();
  tx.objectStore('frames').clear();
  tx.objectStore('audio').clear();
  await done(tx);
}

// iOS audio session handling (Safari 16.4+ `navigator.audioSession`).
//
// - Before recording: "play-and-record", so the metronome click and the microphone work together.
// - After recording: "playback". Without it, iOS keeps the voice-call route after the microphone
//   was used, and playback stays quiet (WebKit bugs 218012, 236219), and the ring/silent switch
//   mutes Web Audio. See DECISIONS.md D6.

type SessionType = 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';

interface AudioSessionLike {
  type: SessionType;
}

function session(): AudioSessionLike | null {
  const nav = navigator as Navigator & { audioSession?: AudioSessionLike };
  return nav.audioSession ?? null;
}

export function setAudioSession(type: SessionType): void {
  const s = session();
  if (!s) return;
  try {
    if (s.type !== type) s.type = type;
  } catch {
    // Older WebKit throws for unsupported types; nothing to do.
  }
}

/** True on iPhone/iPad (including iPadOS that reports itself as a Mac). */
export function isIOS(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/** Keeps the screen awake while recording, where supported (Safari 16.4+). */
export async function keepAwake(): Promise<() => void> {
  const nav = navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> } };
  if (!nav.wakeLock) return () => {};
  try {
    const lock = await nav.wakeLock.request('screen');
    return () => void lock.release().catch(() => {});
  } catch {
    return () => {};
  }
}

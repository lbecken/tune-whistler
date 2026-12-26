// User preferences, kept in localStorage and shared through a tiny external store.
import { useSyncExternalStore } from 'react';
import type { Meter } from '../music/score';
import type { NoteNaming } from '../music/theory';
import { DEFAULT_ENGINE, ENGINES, type Engine } from './engine';

export interface Settings {
  /** Reference pitch of A4 in Hz. */
  a4: number;
  naming: NoteNaming;
  /** Print note names under the staff. */
  showNoteNames: boolean;
  /** Note detection sensitivity, 0 … 1. */
  sensitivity: number;
  /** Recognition engine for new recordings and imports (DECISIONS.md D17, D18): one of ENGINES. */
  engine: Engine;
  /** Rhythm grid in ticks: 3 = sixteenths, 6 = eighths. */
  grid: 3 | 6;
  meter: Meter;
  /** Place the melody on the treble staff (whistles sound an octave or two higher). */
  autoOctave: boolean;
  /** Record with a click track. */
  metronome: boolean;
  metronomeQpm: number;
  countInBars: number;
  metronomeVolume: number;
  playbackSpeed: number;
  playMetronome: boolean;
  /** Seen the first-run tips. */
  onboarded: boolean;
  /** Which default engine these settings were saved under (see mergeSettings). */
  engineGeneration: number;
}

/** Goes up when a new engine becomes the default. 4: v4 (D22). */
const ENGINE_GENERATION = 4;

export const DEFAULT_SETTINGS: Settings = {
  a4: 440,
  naming: 'letters',
  showNoteNames: false,
  sensitivity: 0.5,
  engine: DEFAULT_ENGINE,
  grid: 3,
  meter: { num: 4, den: 4 },
  autoOctave: true,
  metronome: false,
  metronomeQpm: 90,
  countInBars: 1,
  metronomeVolume: 0.6,
  playbackSpeed: 1,
  playMetronome: false,
  onboarded: false,
  engineGeneration: ENGINE_GENERATION,
};

const KEY = 'tune-whistler.settings.v1';
const listeners = new Set<() => void>();

/**
 * Stored settings over the defaults: keys added since they were saved get their default. An
 * engine that is no longer offered becomes the default ('v2', never released). So does 'v3' in
 * settings from before v4: it was the default then, saved along with everything else. Picked
 * again afterwards, it stays. 'classic' was always the user's choice.
 */
export function mergeSettings(raw: string | null): Settings {
  const stored = raw ? (JSON.parse(raw) as Partial<Settings>) : {};
  const s: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const before = (stored.engineGeneration ?? 0) < ENGINE_GENERATION;
  if (!ENGINES.includes(s.engine) || (before && s.engine === 'v3')) s.engine = DEFAULT_ENGINE;
  s.engineGeneration = ENGINE_GENERATION;
  return s;
}

function load(): Settings {
  try {
    return mergeSettings(localStorage.getItem(KEY));
  } catch {
    // private mode or corrupt value: use defaults
  }
  return { ...DEFAULT_SETTINGS };
}

let current: Settings = typeof localStorage === 'undefined' ? { ...DEFAULT_SETTINGS } : load();

export function getSettings(): Settings {
  return current;
}

export function updateSettings(patch: Partial<Settings>): void {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // storage full or unavailable: keep the in-memory value
  }
  for (const fn of listeners) fn();
}

export function resetSettings(): void {
  updateSettings({ ...DEFAULT_SETTINGS, onboarded: true });
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, getSettings);
}

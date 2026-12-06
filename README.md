# Tune Whistler

Whistle a melody into your phone and get it back as **sheet music**, a **piano playback** and a
**MIDI file**. For catching a tune you just heard (study) or one that is in your head (creation).

**App: https://lbecken.github.io/tune-whistler/**

Everything runs on your device: pitch detection, notation and the piano. Recordings never leave
the phone, and after the first visit the app works offline. On iPhone, open it in Safari and use
**Share → Add to Home Screen** for a full-screen app. Do this to keep your tunes: Safari may clear
the storage of websites you have not visited for a few weeks, but not of Home Screen apps. Export
anything you want to keep long term.

## What it does

- **Record** with free tempo, or with a metronome and count-in. While you whistle you see your
  pitch live, with the notes appearing as they are recognised.
- **Transcribe:** notes, rhythm, tempo, time signature, pickup bar and key are worked out for you.
  Whistlers are rarely in tune with A440; your offset (and slow drift) is measured and corrected,
  and shown as "tuning +25¢".
- **Read and fix** the score: tap a note to move it up/down, change its length (later notes move
  along), move its start, split it, join it to the previous note, or delete it. Undo/redo.
  Notes that sat between two pitches are shown in orange so you know where to look.
- **Tune settings:** key, transpose, time signature, tempo, half/double note values, move the
  barlines, re-detect rhythm (8th or 16th grid) or notes (sensitivity), or re-analyse the
  recording with the other recognition engine to compare.
- **Play** on a sampled grand piano at 0.5×–1.25× speed, with loop and metronome, from the
  selected note; or play your original recording with the notes highlighted. The **Pitch** view
  shows the measured pitch curve against the detected notes.
- **Export:** MIDI (GarageBand, Logic, any DAW), MusicXML (MuseScore, Sibelius, Finale, Dorico),
  ABC, the original WAV, or print/save as PDF. **Import** a voice memo or any audio file.
- Optional note names under the staff (C D E or Do Re Mi), light and dark mode.

## Tips

- Hold the phone 20–40 cm from your mouth, in a quiet room.
- Start repeated notes with a light "tu" so they don't merge into one long note.
- If notes are missed, raise **Sensitivity** (Settings, or Tune → Detect notes again).
- Settings → **Recognition engine**: *New* (default) handles repeated notes, background noise and
  fast tunes better; *Classic* is the original method. Tune → Re-analyse tries the other one.
- If the rhythm reads twice too fast or slow, use Tune → Note values → Halve/Double.
- Humming and singing work too; whistling is the most accurate.

## How it works

Pitch detection is classic signal processing (the McLeod Pitch Method), which is near perfect for
whistling (an almost pure tone up to ~4 kHz) and costs well under 1% CPU on an iPhone 11. Neural
pitch trackers such as CREPE stop at 1975 Hz and would add megabytes of model for no gain; language
models do not do pitch at all. Notes are found by one search over the whole take (repeated notes,
vibrato, glides, tuning drift); rhythm comes from one joint search over tempo and position in the
bar that writes what was performed when the timing is clear and follows natural speeding up and
slowing down (the Classic engine keeps the earlier tempo search). The analysis of a recording runs in a background thread (a Web Worker), so the
app stays responsive. The full reasoning, alternatives and measurements are in **[DECISIONS.md](DECISIONS.md)**.

| Part | Library |
| --- | --- |
| UI | React 19, Vite 8, TypeScript 7 |
| Autocorrelation (FFT) | [pitchy](https://github.com/ianprime0509/pitchy) |
| Sheet music | [abcjs](https://www.abcjs.net/) (engraving rules and pitch spelling are ours) |
| Piano playback | [Tone.js](https://tonejs.github.io/) Sampler + Salamander Grand Piano |
| MIDI / MusicXML / ABC | our own writers in `src/music/` |
| Icons | [Lucide](https://lucide.dev/) |

## Project layout

```
src/dsp/        pitch tracking (pitch.ts, analyze.ts), onset strength, note detection (segment.ts, notes.ts)
src/music/      score model and edits, quantization, key/spelling, engraving, ABC/MusicXML/MIDI
src/audio/      microphone recorder, iOS audio session, piano player, WAV
src/core/       tune records, recognition engines, IndexedDB storage, settings
src/app/        React screens and components, the analysis worker
public/         AudioWorklet, piano samples, icons, manifest
scripts/        synthetic whistle generator, browser smoke test, icon renderer
tests/          unit tests (Vitest)
```

## Development

Requires Node 22.

```bash
npm ci
```

```bash
npm run dev        # http://localhost:5173/
```

```bash
npm test           # unit tests (Vitest)
```

```bash
npm run build      # typecheck + production build into dist/
```

Accuracy survey on 60 random synthetic melodies (prints the note error rate):

```bash
STRESS=1 npx vitest run tests/stress.test.ts --silent=false
```

Browser smoke test: headless Chromium at iPhone 11 size, with a synthetic whistled "Ode to Joy"
as the microphone (needs Playwright with Chromium installed globally). Screenshots go to
`test-results/`:

```bash
npm run fixture && npm run build && npm run smoke -- --shots
```

## Deployment

Every push to `main` runs the tests, builds and publishes `dist/` to GitHub Pages
(`.github/workflows/deploy-pages.yml`). One-time setup: Settings → Pages → Build and deployment →
Source: **GitHub Actions**.

## Licences

Code: MIT (see [LICENSE](LICENSE)). Piano samples: Salamander Grand Piano V3 by Alexander Holm,
CC BY 3.0 (see `public/samples/piano/LICENSE.txt`).

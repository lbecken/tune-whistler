# Decisions

Each significant choice, the alternatives, and why. "Verified" means it was run and measured;
everything else is a reasoned choice still to be confirmed on a real iPhone.

## D1. A web app (PWA) on GitHub Pages, not a native app

- **Chosen:** TypeScript + React + Vite, deployed to GitHub Pages like the owner's karaoke and
  jigsaw apps, installable with Share → Add to Home Screen and usable offline.
- **Considered:** native Swift (AVAudioEngine) or a Capacitor wrapper. Native audio would be
  slightly lower latency, but needs Xcode, a developer account and App Store review.
- **Why web works on an iPhone 11:** current Safari on iOS has everything this app needs:
  `getUserMedia` (also in Home Screen apps), AudioWorklet (Safari 14.5+), Web Audio, IndexedDB with
  Blobs, service workers, the Web Share API with files (iOS 15+), the Screen Wake Lock API and
  `navigator.audioSession` (Safari 16.4+). The A13 chip runs the pitch analysis at well under 1% CPU.

## D2. Toolchain versions (pinned exactly)

Same versions as the karaoke app: Vite 8.4.0, TypeScript 7.0.2, Vitest 5.1.2, React 19.3.1.
Libraries: abcjs 6.7.3 (sheet music), Tone.js 15.1.22 (the current stable `latest` tag; 15.5.x is
the `next` prerelease line), pitchy 4.1.0 (autocorrelation), lucide-react 1.78.0 (icons).
@tonejs/midi 2.0.28 is a dev dependency, used only by the tests to read our MIDI files back.

## D3. Pitch detection: classic DSP (McLeod Pitch Method), not a neural model or an "SLM"

The question was whether a trained model would beat signal processing for whistling on a phone.

- **What whistling looks like:** almost a pure sine wave, roughly 500 Hz–4 kHz, with very weak
  harmonics and some breath noise. That is the easiest possible input for autocorrelation
  methods: there is no missing fundamental, so octave errors (the main weakness of YIN/MPM on
  voices and instruments) hardly occur.
- **CREPE** (CNN, the best-known neural pitch tracker): its 360 output bins cover C1–B7, i.e.
  32.7 Hz–1975.5 Hz. Whistles regularly go above 2 kHz, which CREPE cannot represent at all. It also
  costs megabytes of weights and continuous GPU/CPU work on the phone. Published comparisons show
  its advantage over YIN depends on the dataset; on clean monophonic signals the classic methods
  are already near perfect.
- **SPICE / Basic Pitch** (Spotify, note transcription): useful for polyphonic or noisy music,
  but Basic Pitch runs offline on whole files via TensorFlow.js (extra runtime + model), and
  neither is tuned for whistling. A transcription model also hides the per-frame pitch we want to
  show live while the user whistles.
- **Small language models** work on text tokens, not audio; they do not estimate pitch. (Audio
  language models exist, but they are far too large for a phone browser and still not as precise
  as DSP for pitch.)
- **Chosen:** the McLeod Pitch Method (MPM; the algorithm behind the Tartini tuner), using the
  FFT autocorrelation from the `pitchy` library and our own peak picking. We restrict the lag
  search to 70 Hz–5 kHz and to at most half the window, which avoids the unreliable long-lag
  peaks that make plain MPM report false pitches on noise. Window ≈ 40 ms (2048 samples at
  48 kHz), hop 10 ms. Humming and singing work too.
- **Verified** (`tests/pitch.test.ts`): within 3 cents from 110 Hz to 4.2 kHz at 44.1 and 48 kHz;
  noise gives low clarity; a strong second harmonic causes no octave error.

## D4. From pitch frames to notes

`src/dsp/notes.ts`:

1. **Voicing** – loud enough (an adaptive threshold between the recording's own noise floor and
   its loud periodic frames) and periodic enough (MPM clarity, with hysteresis).
2. **Level on a short window.** The loudness used for gaps and dips is measured over 10 ms at the
   frame centre, not over the 40 ms pitch window, which would hide the 20–50 ms gaps between
   re-articulated notes.
3. **Note changes** – a voiced stretch is split where the pitch leaves the running note pitch by
   more than 0.6 semitone for 30 ms (vibrato stays inside), where the level dips sharply (repeated
   notes tongued without a full silence), and where a segment's two halves sit clearly apart
   (catches semitone steps blurred by vibrato and glides).
4. **Glides and scoops** – segments under 60 ms, and short segments whose middle keeps moving,
   are transitions; their time goes to the neighbouring notes.
5. **Tuning** – the whistler's offset from the A440 grid is a duration-weighted circular mean,
   computed locally in time (σ = 5 s) and unwrapped, so slow drift is followed without a jump of a
   semitone halfway through. It is shown to the user ("tuning +25¢").

**Verified:** `STRESS=1 npx vitest run tests/stress.test.ts --silent=false` synthesises 60 random melodies with
vibrato up to ±45 cents, glides, scoops, breath noise, tuning offsets up to ±40 cents and drift.
52/60 come out exactly right; the note error rate is 0.83%. The remaining errors are repeated notes
separated by less than ~10 ms of silence, which no detector can hear as two notes.
**To confirm:** thresholds on real whistling on an iPhone.

## D5. Rhythm: tempo search with drift tracking, pickup detection, metronome mode

`src/music/quantize.ts`:

- **Free tempo:** every tempo from 40 to 240 quarter notes per minute (1% steps, then refined) is
  scored by quantizing the note-to-note intervals one after another with a slowly adapting beat
  length (so natural rushing and dragging is followed), plus small preferences for common note
  values and for tempos near 100. Halving/doubling ambiguity is inherent; the user can halve or
  double note values in the Tune sheet.
- **Barlines:** the position of the first note in its bar (the pickup) is chosen so that long
  notes and the last note fall on strong beats (finds Happy Birthday's anacrusis).
- **Rests** are written only for clear silences (at least ~1.6 sixteenths and 35% of the interval);
  otherwise notes are legato to the next note, as people write melodies.
- **Metronome mode:** tempo and downbeat come from the click track. The singer's constant
  lead/lag (and audio latency) is removed as a circular mean before rounding; notes during the
  count-in become a pickup.
- **Grid:** 16th notes by default, 8th notes optional. Compound meters (6/8, 9/8, 12/8) cover
  triplet feel. Triplets inside simple meters are not supported yet.
- **Verified:** tempo within 3% for 72–140 qpm with ±12 ms jitter; complete audio → score runs for
  Ode to Joy (4/4), Happy Birthday (3/4 with pickup) and Frère Jacques (eighths) in
  `tests/pipeline.test.ts`; and in the browser smoke test (D14). In the accuracy survey (D4), 51 of
  the 52 melodies whose notes were detected exactly also get exactly the right rhythm (counting
  half/double tempo as right); 1.4% of onsets are misplaced overall, all in one melody where an
  early error of one sixteenth carried through.

## D6. iOS audio details

- **No voice processing:** `echoCancellation`, `noiseSuppression` and `autoGainControl` are off.
  Noise suppression treats a steady whistle as noise and removes it.
- **AudioContext in the gesture:** the recording context is created and resumed synchronously in
  the tap handler, before `getUserMedia` is awaited (iOS only starts audio from a gesture).
- **Audio session:** `navigator.audioSession.type = 'play-and-record'` while recording, then
  `'playback'` after the microphone is released. Without this, iOS keeps the quiet voice-call
  route after recording (WebKit bugs 218012, 236219) and the ring/silent switch mutes playback.
  The microphone tracks are stopped and the recording context closed as soon as recording ends.
- **Worklet routed to the destination** through a silent gain node: Safari does not run audio
  nodes that are not connected to the output.
- **Metronome click is a filtered noise burst**, not a beep, so the pitch tracker does not take
  the click picked up by the microphone for a whistled note.
- **Screen wake lock** while recording.
- **Interruptions:** a phone call, Siri, switching apps or the screen locking takes the microphone
  away on iOS. The recorder watches the context state, page visibility and the microphone track,
  and stops and saves what was recorded so far instead of freezing. (The wake lock is ignored in
  Home Screen apps before iOS 18.4, WebKit bug 254545, so a long take can be cut by Auto-Lock.)
- **First tap:** Tone.js is preloaded shortly after start, so the Play tap can resume audio
  synchronously inside the gesture; if it still cannot, the app says "tap play again" instead of
  hanging.
- **Taps vs. scrolls:** abcjs selects a note on touchend even after a scroll, so the score view
  ignores note taps whose finger moved more than 10 px, and duplicate taps within 500 ms.
- **To confirm on the device:** playback volume after recording; behaviour with AirPods
  (Bluetooth adds ~150–250 ms output latency, which metronome mode partly compensates).

## D7. Exports: our own MIDI writer, MusicXML, ABC

- **MIDI:** format 1 (tempo/meter/key conductor track + melody track, piano program), written by
  `src/music/midi.ts`. @tonejs/midi's encoder writes key signatures with the wrong offset (C major
  becomes "14 sharps"), so we only use it in tests to read our files back. A pickup is placed at the
  end of an empty first bar so DAW bar numbers line up.
- **MusicXML 4.0** for notation programs (MuseScore, Sibelius, Finale, Dorico), with ties, beams,
  accidentals and an implicit pickup measure.
- **ABC** (plain text, popular for folk tunes) and the **original recording** as WAV.
- On iPhone, files go through the share sheet (Save to Files, AirDrop, GarageBand…); elsewhere
  they download. Print / Save as PDF prints only the score.

## D8. Playback: Tone.js Sampler with the Salamander Grand Piano, self-hosted

- 29 MP3 samples (every minor third, C1–C8; 1.9 MB) from the Salamander Grand Piano by Alexander
  Holm (CC BY 3.0), as published by the Tone.js project, are served from this site so playback
  works offline and does not depend on another host.
- Tone.js handles sample re-pitching, release tails and sample-accurate scheduling (Transport +
  Draw for the note highlight). It is loaded lazily, so the library screen starts fast and no
  AudioContext exists before the user taps.
- Speeds 0.5×–1.25×, loop, metronome, "play from the selected note", and the original recording
  with the same note highlighting.
- **Stopped audio clock:** iOS can leave the audio context in state "running" with its clock standing
  still, for example after the app was in the background (WebKit bugs 263627 and 276016, both open).
  Play then did nothing, without a message. After starting a sound the player now checks that the clock
  moves; if not, it suspends and resumes the context, and if that fails it makes a new one and asks
  for another tap. Tested by freezing the clock in Chromium (`npm run smoke`), not yet on an iPhone.
  The play button shows a spinner while the piano or the recording is loading.

## D9. Offline support with our own service worker

`vite.config.ts` writes `sw.js` at build time with the list of every built file (app, samples,
icons). Navigation is network-first with a 3 s fallback to the cache (a weak signal must not leave
the Home Screen app blank); everything else is cache-first. The cache name is a hash of every
file's contents, so any change produces a new worker and cache.

Updates do not take over an open page: iOS keeps Home Screen apps alive for days, and a worker
that activated itself would delete the cache holding the code chunks the open page still needs
(a blank screen when it lazy-loads the editor). Instead the new worker waits, the library shows
"A new version is ready → Update", and only then does it activate and reload. An error boundary
reloads once if a code chunk still fails to load.
**Verified** offline reload in the smoke test.

## D10. Storage in IndexedDB

Three stores: `tunes` (title, detected notes, score; small, so the library list loads fast),
`frames` (the pitch track, for the Pitch view and re-detection; with engine v3 also its onset
curve, D18, so "Detect notes again" can rerun the note search; older tracks lack it) and `audio` (the recording as
16-bit mono WAV at the device rate, about 5.5 MB per minute at 48 kHz). Recordings are capped at
5 minutes. `navigator.storage.persist()` is requested on the first save. Nothing is uploaded.

## D11. Sheet music with abcjs, with our own engraving rules

- **Considered:** VexFlow (needs manual layout, line breaking and beaming), OpenSheetMusicDisplay
  (MusicXML renderer, much larger).
- **Chosen:** abcjs renders, wraps lines to the phone width, and reports taps on notes. The
  musical decisions are ours (`src/music/engrave.ts`): splitting at barlines and beats, keeping the
  middle of a 4/4 bar visible, ties, rests that do not span beats, accidentals per bar (a tied note
  across a barline does not repeat its accidental), beaming by beat, and pitch spelling from the key
  on the line of fifths. The same engraving feeds MusicXML, so both always agree.
- Key detection: Krumhansl–Schmuckler profiles on a duration-weighted pitch-class histogram, plus
  a bonus for the key whose tonic is a held final note.

## D12. Octave placement

Whistles sound one to two octaves above where melodies are usually written. By default the
melody is moved by whole octaves so its median note sits near the middle of the treble staff
(the Tune sheet says "written 1 octave lower than whistled"). Settings → "Fit melody to the treble
staff" turns this off. The Pitch view always shows the pitch as whistled.

## D13. Work on `main` without pull requests

The owner asked for commits to go straight to `main`. `deploy-pages.yml` tests, builds and deploys
every push to `main`; `ci.yml` tests other branches.

## D14. Testing

- Unit tests (Vitest, Node): pitch accuracy, note detection on synthetic whistles
  (`scripts/whistle-synth.mjs` models vibrato, scoops, glides, breath noise, tuning offset and
  drift), tempo and rhythm, key finding and spelling, engraving, ABC/MusicXML/MIDI output, WAV.
- Browser smoke test (`npm run smoke`): headless Chromium at iPhone 11 size with a synthetic
  whistle WAV as the fake microphone: record (default engine, in the analysis worker) →
  transcription (key, tempo, notes, tuning) → edit → undo → piano playback → MIDI and MusicXML
  export → re-analyse with the classic engine → undo → reload → offline, and offline an import of
  the same WAV is analysed in the worker loaded from the cache (exactly 30 notes). The recording
  must give exactly 30 as well: the capture glitches of Chromium's fake microphone (lost blocks,
  10 ms of zeros) are bridged (D21); the test prints the take's `CaptureInfo.dropouts`.
- Accuracy on real recordings: `npm run bench` (D16); its metrics and loader are unit-tested in
  `npm test`, the benchmark itself is not.

## D15. Benchmark clips

Every threshold in D4 and D5 was tuned on synthetic audio. To measure accuracy on real recordings,
the owner turns a tune into a ground-truth clip: Export → **Benchmark clip** asks whether it was
whistled, hummed or sung, whether the score is now correct (unverified clips are kept but not
used as ground truth), and for a note. The label is stored on the tune (`benchmark`), and
Settings → **Export all benchmark clips** exports every labelled tune at once.

- **Bundle** (`src/core/bundle.ts`, pure so the Node harness can read it): a ZIP with
  `bundle.json` (format name and version, app version, label, the complete tune record – detected
  notes, tuning, detection options, rhythm settings, octave shift, corrected score – and the app
  settings; pretty-printed for readable git diffs) and `audio.wav`. Several clips: one folder each.
- **Capture info:** iOS may ignore the constraints we ask for, so at record time the tune keeps
  what the microphone track reports (`getSettings()`, `getCapabilities()`, its label), the
  requested constraints, the context's sample rate and latencies, the audio session type, whether
  the metronome played, the user agent and whether it ran as a Home Screen app. `deviceId` and
  `groupId` are removed: clips may end up in a public repository.
- **Our own store-only ZIP writer/reader** (`src/core/zip.ts`, ~150 lines): WAV hardly compresses,
  and it avoids a dependency. Opens in Files, Finder and `unzip`; archives re-zipped with
  compression are rejected with a clear message.
- **Parts of at most 20 MB**, because GitHub's web upload takes 25 MB per file. Preparing (loading
  the recordings) and sharing are two taps, since iOS opens the share sheet only from a tap.

## D16. Accuracy benchmark

Every later algorithm change is measured, so the harness came first (`bench/`,
`benchmark/README.md`).

- **Ground truth** is the owner's corrected score from the benchmark clips (D15), which has no
  reliable times in seconds, so the **metrics are sequence-based** (`bench/metrics.ts`, pure and
  unit-tested). Notes: the predicted MIDI sequence (of the score the app shows) is transposed by
  the constant shift (±36 semitones) with the smallest edit distance – ties go to octaves, then
  to the smallest shift – and aligned to the truth by Levenshtein with a backtrace traced from the
  start of the tune (match/substitution before deletion before insertion), so a fused repeat
  lines up with its first note. Errors fall into five disjoint classes: wrong pitch (semitone /
  octave / other), merged and split (a deletion or insertion inside a run of equal pitches with a
  correct match), missed and extra (the rest). Rhythm, on matched pairs regardless of pitch, at
  the tempo scale ×½, ×1 or ×2 with the fewest errors: inter-onset intervals only between pairs
  adjacent in both sequences (one early mistake counts once), written lengths (except right
  before an inserted/deleted note, whose time they necessarily absorb), and bar position
  ((start − pickup) mod bar, only at scale 1). Groups are micro-averaged.
- **Fair input:** a clip is replayed with its own (user-level) detection options, the truth's meter (the owner
  chooses it in the app), the recorded grid, and in metronome mode the click's tempo and downbeat;
  never a tempo the owner typed, nor the key. Pipelines are named entries in `bench/pipelines.ts`
  (`BENCH_PIPELINE=a,b`); `current` and `v2` are exactly the app's two engines (D17).
- **Dev/test split** by a hash of the clip id (overridable in `benchmark/splits.json`): tuning
  looks only at dev; test is held out. A **synthetic group** (the first 24 melodies of the D4
  survey) keeps the harness useful without real clips; it agrees with the survey (3 of the same
  melodies wrong, note error rate 0.8%). Its bar positions are not judged (random rhythms have
  no metre).
- **Hard synthetic groups** (`synth-whistle-hard`, `synth-hum-hard`, 24 tunes each), because the
  clean group is too easy to measure pitch-tracker changes: metred tunes (4/4, 3/4, pickups,
  repeats, rests, leaps) with human timing, rendered with the synthesiser's opt-in `realism`
  features (irregular pitch, dip-articulated repeats, a formant-filtered hummed voice, reverb,
  noise, rumble, AGC, clipping; defaults unchanged bit for bit). Truth is the intended score; a
  repeat always has a silence ≥ 40 ms or a dip ≥ 10 dB for ≥ 30 ms. Bar positions are judged.
  Calibrated to 10–35% note errors with `current`. A development aid only: real clips decide.
- **Runner:** a separate Vitest config (`vitest.bench.config.ts`), because Vitest is the repo's
  only TypeScript runner; no new dependency, and `npm test` stays fast. An unreadable clip or an
  unknown pipeline fails the run; accuracy numbers never do. `benchmark/baseline.json` (committed)
  holds the reference numbers and every run prints the change; `benchmark/results/` is
  regenerated each run and ignored by git. CI runs it and puts the report on the run's summary.
- **Noise:** the planned 20 clips are about 480 notes; differences under ~2 points are not
  meaningful.

## D17. Whistle/voice routing, band-limiting and a spectral whistle tracker (engine `v2`)

A second analysis path, `analyzeTake` (`src/dsp/analyze.ts`). It measured better on the
benchmark and was the default **recognition engine** ("New") until D18's note stage replaced its
`detectNotes`: the app's "New" is now `v3` = this analysis plus D18. `v2` was never released; it is
no longer offered, a stored setting of `v2` loads as `v3`, and tunes analysed with it keep
working (shown as "New (earlier version)", re-detected with v2's options).

- **Engines** (`src/core/engine.ts`, the one place that defines them): `classic` = the MPM track
  and the default `detectNotes` options; `v2` = `analyzeTake` and the dip options below; `v3` =
  D18. Each is a descriptor with its stages: `analyze` (sync, with progress, and async),
  `detectionOptions` + `detect` (the note stage; `detectWithEngine` is the one function new
  tunes, re-detection, re-analysis, the worker and the benchmark call) and `transcribe` (the
  engine's own rhythm-stage options: v3 the metrical model, D19; classic and v2 none, i.e. D5).
  The app and the benchmark pipelines (`current` = classic, `v2` = v2, `v3` = v3) all run
  through it, so they cannot
  drift apart. Pipelines take only the user-level options of a clip (A4, sensitivity, shortest
  note, drift) and add their engine's own, so a clip recorded with one engine cannot leak its
  options into the other pipeline.
- **In the app:** Settings → Recognition engine (New = v3 / Classic) applies to new recordings
  and imports. The live pitch display always uses the recorder's MPM frames; after stop, New
  analyses the whole take again (in a worker, D20) and its frames are stored. If that fails, the
  take is kept with the live frames and the classic options. Each tune records how its frames
  were made (`analysis`: engine, routed source, routing evidence, fallback; older tunes: classic),
  and every re-detection uses the options of that engine.
- **Re-analyse:** Tune → Re-analyse with New/Classic runs an engine on the stored recording and
  replaces the stored frames, notes and score (the current rhythm settings; edits are discarded,
  as with the other re-detections). It is one undo step: each history entry remembers its pitch
  track (kept in memory, ≈ 360 kB for 5 minutes), and undo/redo across a re-analysis writes the
  record and its track back together, so the Pitch view and "Detect notes again" never see a
  track from another analysis. The tune sheet shows "Engine: New · detected as whistle".
- **Cost in the browser:** a 19.6 s whistled take in headless Chromium (desktop CPU): stop →
  editor 0.5–0.75 s; re-analysis with New 0.95 s including the WAV decode; longest main-thread
  task ≈ 0.1 s.

- **High-pass** (`src/dsp/filter.ts`): 4th-order Butterworth run forward and backward (zero phase,
  so onsets stay put), designed so the whole filter is −3 dB at 55 Hz: below F0_MIN = 70 Hz (loses
  < 1.5 dB there), ≥ 20 dB down at 30 Hz. No low-pass: nothing above the whistle band matters to
  either tracker.
- **Routing** per take from the first MPM pass: frames with clarity ≥ 0.9 above the voicing level
  are measured (≤ 400 of them); a frame is whistle-like if its pitch is ≥ 350 Hz (the whistle
  tracker's band edge) and its harmonics 2–4 inside the band are ≤ −15 dB re the fundamental
  (keeps the tracker's clarity ≥ 0.97; whistles are ≈ −45 dB, voices ≈ −5 … −15 dB). `whistle`
  only if ≥ 90% of ≥ 20 such frames are whistle-like; anything else (hums, singing, low whistles,
  mixed takes, too little pitch) goes to `voice`, the general path. The decision and its evidence
  (frames, fraction, median pitch, median harmonic level, reason) are returned.
- **Whistle tracker** (`src/dsp/whistle.ts`, own radix-2 real FFT in `src/dsp/fft.ts`, no new
  dependency): periodic Hann window of 1024 samples at 44.1/48 kHz (≈21 ms, the power of two
  ≥ 20 ms), 10 ms hop as before, 4× zero padding, strongest peak in 350–5000 Hz, parabola on the
  log power. Band-limiting is done in the spectral domain: a time-domain band-pass would tilt the
  spectrum across the main lobe near its edge and bias the peak by tens of cents. Clarity = share
  of the in-band power inside the peak's main lobe (±2 bins) ≈ S/(S+N), the quantity the NSDF
  peak approximates, so the D4 thresholds keep their meaning (clean sine 0.9995, white noise ≈ 0.1).
  Level = in-band power of the same frame, calibrated to dBFS (Hann's energy-weighted duration is
  ≈ 11 ms, i.e. the 10 ms centre level of the MPM path).
- **Voice level**: Hann-weighted level of the filtered take over two periods of the frame's own
  pitch (ripple-free for any pitch), clamped to 10–29 ms (29 ms = two periods of F0_MIN).
- **Dips** (`detectNotes` options `dipSmoothing: false`, `dipReference: 'median'`): the frame
  level is already a ≈10 ms average, so it is no longer smoothed again (which spread a 30 ms dip
  over 50 ms and made it shallower), and a dip is measured against the median level of the 100 ms
  on each side (from 20 ms away) instead of the loudest frame within 200 ms, which in a
  fluctuating level (tremolo; a pure tone fading in and out in a reverberant room) overstates the
  note's level. The two only work together: without smoothing but with the maximum, reverberant
  whistles split 74 times.
- **Stable-core pitch** (`stableCorePitch`, off in v2): clarity × amplitude weighted median of the
  frames whose pitch slope is < 12 st/s (peak slope of a ±30-cent 6 Hz vibrato), applied to the
  final notes. Only helps notes of ≤ 150 ms with both a scoop and a fall (MPM: −21 → −7 cents); at
  ≥ 200 ms the trimmed median is already exact. Bench: one note. Not worth enabling.
- **Verified** (synthetic only; `current` → `v2`, note errors P/Mg/Ms/S/X): clean 0.8% → 0.5%;
  whistle-hard 13.8% → 7.8% (16/30/5/17/8 → 6/16/3/15/3), IOI 26.4% → 11.9%, dur 25.6% →
  12.5%, bar 58.3% → 47.3%; hum-hard 13.6% → 10.8% (8/26/5/16/22 → 5/13/5/14/24). Routing 72/72.
  Ablations: the dip change gives most of the merge reduction (alone on `current`: 9.7% / 11.3%);
  the tracker gives the pitch, glide and rhythm gains (v2 with everything routed to `voice`:
  whistle-hard 10.0%, IOI 22.1%); the pitch-adaptive level beats the MPM's 10 ms level (hum 11.3%)
  and a fixed 29 ms window (13.2%, it hides dips); the high-pass is neutral (hum 10.4% without,
  within noise) but kept, because rumble louder than the tune otherwise defeats routing (unit
  test). A time-domain band-pass level for whistles (10 ms) was 2 notes better but 4 points worse
  in rhythm: not adopted. 30 s take: 0.6 s in Node (whistle), 0.4 s (voice).
- **To confirm on real clips:** routing on real hums/singing above 350 Hz and on low or breathy
  whistles; whether reverberant real rooms split whistles like the synthesiser's; the routing and
  voicing thresholds against real noise.

## D18. Note segmentation as one global search (engine `v3`, the default until D22; bench pipeline `v3n`)

`detectNotes` makes its decisions locally and in order: split at level dips, cut at pitch jumps,
then glue, trim and filter. A wrong early decision cannot be undone by a later one. On the
held-out hard takes (seeds from 1001, looked at once before any work), 16 of v2's 20 wrong-pitch
notes on whistles were segmentation errors: a predicted note spanning another performed note or
a boundary (merged or missed re-articulations in reverberant rooms, RT60 0.44–0.93 s). Four were
60–80 ms pieces of a scoop or glide, measured 70–120 cents off. None were tuning or rounding
errors. `segmentNotes` (`src/dsp/segment.ts`) instead decodes the whole take at once. It returns
the same `NoteDetectionResult`, and `detectNotes` is unchanged.

- **In the app** since it measured better on held-out takes (note errors whistle / hum: classic
  14.9 / 10.7%, v2 11.2 / 9.6%, v3 7.1 / 6.9%): engine `v3` = v2's analysis with the onset curve
  → `segmentNotes` (user-level options only: A4, sensitivity, shortest note, drift) → the same
  `transcribe`. The onset curve is stored with the frames (D10), so re-detection with another
  sensitivity reruns the same search; a track stored without it gets the level-rise fallback.
  The notes' `confidence` and `doubt` are stored but not shown (their calibration is weak, below).
  The bench pipeline `v3n` is now this engine; its numbers did not change. Since D19 the engine's
  rhythm stage is the metrical one (pipeline `v3`); `v3n` keeps v3's notes with the greedy stage.

- **Chosen:** exact dynamic programming over frames. The model is a semi-Markov segmentation into
  REST and NOTE(semitone), written as a frame HMM with counter states: per semitone, attack frames
  A₀…A₇, a sustain state and release frames R₀…R₇. It minimises

  Σ_rest V_i + Σ_note w_i·ρ(q_i − m) + Σ_notes (P_note − κ·ℓ_start) + short-note penalty,

  where:
  - V_i is the frame's voicing log-odds: the smaller of the level above the adaptive threshold
    (per `voicingDb`) and the clarity above 0.815 − 0.1·sensitivity (per `voicingClarity`),
    clamped to ±`voicingCap`.
  - w_i = clamp(1 + V_i/cap, 0, 1) is how much a frame's pitch counts.
  - ρ(d) = ln(1 + (d/σ)²) is a Cauchy misfit to the tuning-corrected semitone.
  - In a note's first and last `transitionMs`, a frame's misfit is capped at ρ(`transitionCents`).
  - ℓ is the onset strength at its local peaks (±2 frames, capped at 2Θ), and κ = P_note/Θ.
  - A note shorter than `minNoteSec` pays P_note·(1 − L/L_min).
  - A note may follow a note on the same semitone only after one of ≥ `minNoteSec`. So a
    re-articulation costs nothing net only when its onset evidence reaches Θ.

  A note's onset is the first frame of its voiced sound, attack included.

  Tuning and segmentation alternate. The first tuning comes from the circular mean of 180 ms
  pitch averages, taken where they hold within a semitone; plain frames crowd at the vibrato
  extremes and were 50 cents off. Each round then re-estimates tuning and drift (σ 5 s) from the
  notes' stable parts. Each note's semitone is then chosen from its stable part (weighted median
  of the sustain frames) by (d − c)²/(2·`intonationCents`²) − `keyPrior`·ln(Krumhansl share of
  that pitch class in the detected key). Touching same-semitone notes are then merged unless
  their onset evidence reaches Θ.
- **Onset strength** (`src/dsp/onset.ts`, `analyzeTake(…, { onsets: true })` →
  `FrameTrack.onset`):
  - Two cues from a 1024-sample (21 ms) Hann STFT on the frame centres. The first is normalised
    spectral flux (100 Hz–5 kHz). The second is complex-domain deviation (Bello/Duxbury) at the
    tonal lobes of f0 and its harmonics.
  - Each cue is taken above its local background: the 85th percentile of ±150 ms, leaving out
    ±20 ms. In units of 0.2 (flux) and 0.25 (phase), the two are summed.
  - Separation, measured on the development seeds at true same-pitch legato re-articulations
    (68 whistled, 56 hummed) against held-note frames. Figures are AUC / true-positive rate at
    2% false positives:

    | cue | whistle | whistle, RT60 ≥ 0.5 vs vibrato-in-reverb | hum |
    |---|---|---|---|
    | flux | 0.992 / 0.91 | 0.964 / 0.70 | 0.998 / 1.00 |
    | phase | 0.974 / 0.85 | 0.948 / 0.65 | 0.997 / 1.00 |
    | flux + phase | 0.990 / 0.90 | 0.969 / 0.83 | – |
    | level rise | 0.982 / 0.82 | 0.929 / 0.74 | 0.995 / 1.00 |
    | level dip | 0.984 / 0.85 | 0.940 | 0.989 |
    | clarity dip | 0.920 / 0.38 | 0.874 | 0.990 |
    | out-of-lobe burst | 0.534 / 0.06 | 0.495 | 0.485 |
    | burst relative to the note | 0.928 | 0.801 | 0.959 |

    Flux + phase is kept because it is best where it matters (whistles in reverb, against
    vibrato). Dropped:
    - The consonant burst: the synthesiser's air noise and reverb mask it. It is the only cue
      that also fires inside clean notes (10% of windows).
    - Clarity: weak alone and adds nothing in combination.
    - The level cues: they add nothing to flux + phase.
    - SuperFlux and phase deviation from the f0 track: no better.
  - Caveat: the synthesiser keeps phase continuous across a re-articulation. The phase cue's
    value here therefore comes from magnitude, and a real phase reset could not be tested.
  - Tracks without audio cues (stored tunes) fall back to the level rise above its background,
    in units of 3.5 dB.
- **Parameters** (`DEFAULT_SEGMENT`, plus the existing `minNoteSec` and `sensitivity`):

  | parameter | default | meaning |
  |---|---|---|
  | `pitchToleranceCents` | 25 | σ of the robust misfit: scatter of a held note's frames |
  | `transitionMs` | 80 | how long a note's pitch may wander at each end (scoop, glide, fall) |
  | `transitionCents` | 50 | misfit cap per frame inside that zone |
  | `noteCost` | 8 nats | what one more note must earn: about 4 frames clearly at another pitch |
  | `repeatEvidence` (Θ) | 2 onset units | onset evidence a same-pitch re-articulation needs |
  | `voicingDb` | 6 dB | level difference worth one nat of voicing evidence |
  | `voicingClarity` | 0.1 | clarity difference worth one nat |
  | `voicingCap` | 2 nats | most voicing evidence one frame carries |
  | `intonationCents` | 30 | scatter of a note around its semitone after tuning |
  | `keyPrior` | 1 | weight of the Krumhansl profile as a log-prior (0 = off) |
  | `tuningRounds` | 3 | tuning ↔ segmentation rounds |

- **Sensitivity** (development seeds; hard whistle + hum note error, default 4.8%, i.e. 54
  errors; synthetic errors in brackets, default 1, v2 2):

  | parameter | ×0.5 | ×2 |
  |---|---|---|
  | `pitchToleranceCents` | 7.7% (4) | 6.6% (2) |
  | `transitionMs` | 4.7% (1) | 5.6% (2) |
  | `transitionCents` | 6.4% (1) | 5.6% (2) |
  | `noteCost` | 7.1% (1) | 8.2% (4) |
  | `repeatEvidence` | 8.9% (0): 63 splits | 10.1% (1): 91 merges |
  | `voicingDb` | 4.7% (1) | 7.9% (1) |
  | `voicingClarity` | 5.0% (1) | 7.3% (3) |
  | `voicingCap` | 8.0% (5) | 4.7% (1) |
  | `intonationCents` | 4.8% (1) | 5.0% (4) |
  | `keyPrior` | 4.8% (1) | 4.9% (1) |
  | `minNoteSec` (0.06 s) | 5.6% (11) | 6.4% (2) |
  | `tuningRounds` 1 | 4.8% (1) | – |

  The sensitivity setting (0 / 0.25 / 0.75 / 1) gives 5.0 / 5.0 / 4.8 / 4.8% on these takes,
  where voicing is clear. It still does its job. On hand-built tracks the quietest note kept
  goes from about −35 dB (s = 0) to below −55 dB (s ≥ 0.5) beside −20 dB notes, and the least
  periodic from clarity ≈ 0.9 to 0.8. This is a unit test.

  Three parameters do nothing on the synthetic takes:
  - `keyPrior` changed 0 notes on the development seeds. After tuning the stable-part pitches are
    within ±30 cents of a semitone, so no note is ambiguous; a unit test shows that it decides a
    note 47 cents between two semitones.
  - Extra tuning rounds.
  - `intonationCents` below the default.

  They are kept because real intonation is worse than the synthesiser's. Θ (`repeatEvidence`) is
  the sharpest parameter. Without audio onsets (the level-rise fallback) hard is 7.8% and
  synthetic 4 errors.

- **Considered, not adopted:**
  - A λ discount ramp on the misfit in the attack and release. Vibrato exploited it: a "note"
    every cycle.
  - A naive-Bayes sum of the level and clarity evidence. Clarity then overrode the level, and a
    quiet interfering tone became notes.
  - A repeat cost of P_note + Θ: 119 merges.
  - Onset rewards without peak picking: they were harvested by 2-frame notes.
  - A local median or 90th-percentile ±250 ms background, and a peaks-only background:
    respectively Θ-sensitive, suppressing fast repeats, and worse.
  - Beam pruning: not needed. The exact decode of a 30 s take is ~90 ms.
- **Verified** (note errors P/Mg/Ms/S/X; IOI, dur and bar error as in D16):

  | seeds | group | current | v2 | v3n |
  |---|---|---|---|---|
  | dev (1) | synthetic | 0.8% | 0.5% (0/0/1/0/1) | 0.3% (0/1/0/0/0) |
  | dev (1) | whistle-hard | 13.8%, IOI 26.4, bar 58.3 | 7.8% (6/16/3/15/3), IOI 11.9, dur 12.5, bar 47.3 | **4.9%** (2/16/2/7/0), IOI 12.6, dur 13.2, bar 53.8 |
  | dev (1) | hum-hard | 13.6%, IOI 20.3, bar 59.3 | 10.8% (5/13/5/14/24), IOI 19.8, dur 20.4, bar 58.2 | **4.8%** (3/9/7/5/3), IOI 5.5, dur 6.8, bar 44.6 |
  | dev (501) | hard total | – | 9.4% | 5.6% |
  | held-out (1001) | whistle-hard | 14.9%, IOI 19.9, bar 53.6 | 11.2% (20/10/3/22/8), IOI 18.5, dur 18.5, bar 53.2 | **7.1%** (12/15/7/5/1), IOI 12.9, dur 13.5, bar 46.2 |
  | held-out (1001) | hum-hard | 10.7%, IOI 16.3, bar 54.2 | 9.6% (6/14/1/13/19), IOI 15.5, dur 16.6, bar 58.6 | **6.9%** (6/14/10/2/6), IOI 8.8, dur 10.2, bar 51.9 |

  The `current` and `v2` rows are unchanged by this work, and routing is 72/72 and 48/48.

  Held-out is worse than dev. On whistles, wrong pitch goes 2 → 12 and missed 2 → 7; on hums,
  missed 7 → 10. Held-out was run once at the end and nothing was tuned on it.

  Two rhythm regressions against v2 on dev whistles:
  - IOI 11.9 → 12.6 and bar 47.3 → 53.8.
  - The note onsets of matched notes are as accurate as v2's: median +3 ms vs +1 ms, 11 vs 12
    more than 50 ms off. So the regression is in transcription's tempo and grid choice on a few
    takes, not in the segmentation.

  Timing (Node):
  - `segmentNotes` takes 66–82 ms on a 30 s take (`detectNotes` 13–21 ms), and 1.1–1.9 s on a
    5-minute take.
  - The onset cues add 130–160 ms per 30 s of audio, against 450–660 ms for `analyzeTake`.

  Confidence calibration (dev, 1480 notes, 46 with an error):
  - Confidence < 0.5 flags 4.8% of notes, with precision 13% (base rate 3.1%) and recall 20%.
    Confidence < 0.7 gives precision 11% and recall 43%.
  - Error rate by confidence band: 0–0.2: 5%; 0.2–0.4: 14%; 0.4–0.6: 17%; 0.6–0.8: 2.5%;
    0.8–1: 2.0%.
  - Most remaining merges have no onset evidence at all, so no margin can flag them.

- **To confirm on real clips:**
  - The phase cue at real re-articulations: real tongue and lip attacks reset phase and add a
    noise burst, which the synthesiser does not.
  - The calibration of Θ in real rooms and phone noise floors. It is the most sensitive
    parameter.
  - Whether confidence < 0.5 picks out notes worth showing as doubtful.
  - The onset cost for 5-minute takes on phones: one extra STFT, ~5 ms per second of audio in
    Node.

## D19. Rhythm as a joint search over bar position and tempo

`src/music/metrical.ts`, the rhythm stage of engine v3 (New, the default): `ENGINE_DEFS.v3.transcribe
= { rhythmModel: 'metrical' }`, which every path that makes a score spreads (new tunes, re-detection,
re-analysis, Shortest note, Detect rhythm again; the bench pipeline `v3`). Classic and v2 tunes keep
the greedy stage (D5), unchanged, also on Detect rhythm again; so does metronome mode in every
engine (a known tempo and downbeat use D5's rounding: nothing is left to search). Bench: `v3n` =
v3's notes with the greedy stage, `v2m` = v2 with the metrical one.
Rule: when the timing is clear, write what was performed; the metrical prior only decides what the
timing leaves ambiguous.

- **Chosen:** a metrical HMM (Cemgil & Kappen 2003, Nakamura et al. 2017) decoded with Viterbi.
  State per note = (grid position in the bar, tempo bin); 91 bins at 2% steps over 40–240 qpm.
  Transition = the written interval (1 … max(2 bars, 2 whole notes) grid steps) and a Gaussian
  step of log tempo. The start position is not in the state, so the end prior marginalises it in
  a first pass; all starts are then rescored with the intervals fixed, and if a different start
  wins, Viterbi runs again with it fixed. Written lengths are decided per note afterwards: legato
  (the gap is articulation) or a shorter note plus a rest, by likelihood; the final note's length
  by its sounding length and the end prior. `Score.qpm` = median local tempo (±2 intervals).
- **Timing (emission):** the log ratio of measured to written interval is Gaussian with
  σ = √(`timingRel`² + (`timingFloorSec`/interval)²): absolute onset jitter (two onsets of
  ≈ 18 ms each) plus a small relative part; slow drift is the tempo walk's job, not noise. Mixed
  with a rare `outlier` (uniform over ×/÷2) and, for the shortest written value only, an
  `ornament` part (a grace note or a detection blip sounding 20–80 ms). A misread interval
  therefore costs its full Gaussian penalty, up to 8–10 nats (4–4.4 σ) where the outlier takes
  over. **Per-take noise:** sloppy and tight performers differ by more than any fixed σ suits, so
  each take picks the noise scale ×0.5/1/2/4 by maximum likelihood (jointly with the onset style);
  `RhythmReading.timingScale` reports it.
- **Onset prior** (Lerdahl & Jackendoff, Temperley): a note starting off the downbeat is charged
  syncopation once, at the first position at least as strong as its own start that it holds
  through; every other position it passes or lands on has its level's onset probability. Two
  styles, a take-level latent (`syncopatedStyle` 0.3): **folk** (18 tunes, `CORPUS`) and
  **syncopated** (8 figures, `SYNCOPATED`: The Entertainer and Maple Leaf Rag openings, habanera,
  tresillo, Charleston, ties over the barline, off-beat phrases, Scotch snap; rhythm only, as
  commonly printed). Counted per style with add-one smoothing, never fitted to synthetic takes:
  folk downbeat 5/8, half bar 2/11, beat 135/217, eighth 58/452, sixteenth 4/860, syncopation
  1/216 (compound: beat 5/6, eighth 30/104, sixteenth 14/187); syncopated downbeat 5/5, half bar
  4/4, beat 27/47, eighth 43/126, sixteenth 47/297, syncopation 46/115. Start: downbeat 0.6, last
  beat 0.2, rest by level. End: barline 0.45, where the pickup started 0.45, elsewhere 0.1.
- **Diagnosis of the first version** (clean `synthetic` IOI 0.3% → 23%): term by term, true vs
  chosen reading, the onset prior won. It charged ln 0.02 for *every* skipped position at least
  as strong as the last onset, so after one off-beat onset each following note paid again (7–24
  nats per misread interval, 22–206 per take), while the Student-t (ν = 4) with a 3% outlier over
  ×/÷1.6 capped the timing penalty of a wrong interval at 4–5 nats: one syncopation (3.9 nats)
  overrode timing evidence at z ≈ 2.4–3.9, and the tempo walk (0.033) absorbed half of each
  misreading. Tempo preference and walk differences were < 1.5 nats; end and start priors
  2–6 nats. After the per-note fix a single misread interval still re-phased the rest of an
  unmetred take onto the grid (10–60 nats): fixed by the uncapped Gaussian and the style mixture.
- **Considered:** per-skipped-position syncopation (above); Student-t timing (caps the evidence);
  one pooled onset prior (syncopated tunes need 40% syncopation, folk 0.5%); a relative ornament
  part (clean takes then read in half time); a fixed timing noise (clean 22.5% with the floor ×2);
  a single residual-based noise estimate (partly robust); the tempo preference once per take
  instead of per note (clean 2.2% for every spread, but half/double time left to chance: 8–12 of
  24 hard takes scaled instead of 0–3, detected whistle seed 501 8.3% → 13.6%).
- **Parameters** (`METRICAL_DEFAULTS`): `timingFloorSec` 25 ms, `timingRel` 1.5%, `outlier`
  0.1%, `ornament` 10% of one-step notes; `tempoWalk` 0.015 (σ of log tempo per note: ±8% drift
  over 30–50 notes); `preferredQpm` 100, `tempoSpreadOctaves` 0.7 per note (the beat level:
  half/double time); `releaseRatio` 0.9, `releaseSpread` 0.2 (notes before a rest and the last
  note sound ≈ 90% of their value); `articulationSec` 70 ms + `articulationRel` 10% (legato gap,
  half-normal); `restProb` 0.1; the onset probabilities above (`folkSixteenth` 0.006,
  `folkSyncopation` 0.01, `syncSixteenth` 0.16, `syncSyncopation` 0.4). A typed tempo narrows the
  search to ±15%. Beam 15 nats.
- **Sensitivity** (each ×0.5 / ×2, dev seeds 1 and 501, oracle and detected notes, IOI err):
  timing floor, rel, outlier, ornament, walk, style prior, sixteenth/syncopation rates, release,
  articulation, rest: clean 1.7–3.1%, hard oracle ≤ 3.5% (walk ×2: 1.5%), hard detected
  5.4–9.5%; nothing collapses (defaults: clean 2.2, oracle 0.0–3.1, detected 5.4–8.3). Moves:
  `tempoSpreadOctaves` 0.35 clean 8.9%, detected hum 9.9–12.0%; `preferredQpm` 70.7 / 141
  detected up to 10.9–13.4% (half/double readings); `syncSyncopation` 0.8 (a style where most notes
  syncopate) detected 7.9–17.6%; bar err moves with `releaseSpread` and `releaseRatio`
  (downbeats from note ends). Articulation ×0.5 writes rests in legato takes (clean dur 12.5%),
  ×2 misses short rests (hard dur +2–3 pp).
- **Alternatives** (`rhythmAlternatives`; `transcribe` returns them as scores, the first is the
  shown one): double and half time, each with its own best downbeat, and up to 2 other downbeats
  within 6 nats; `relative` = log probability difference to the best (no UI: the sheet has Halve /
  Double and Barlines ◀ ▶, pure score edits). **Meter scoring** (`scoreMeters`): one decode per
  meter; `scoreBarlines`: the best downbeat per meter for fixed note values. **Diagnostics:** `readingTerms` splits a reading's log
  probability into start, tempo preference, tempo walk, onset prior, timing and last note.
- **Verified** (synthetic; IOI / dur / bar err, rhythm exact; `synthetic` = clean, no bar err).
  Oracle = performed notes, no detection:

  | seeds | group | v2 → v2m | v3n → v3 | greedy-oracle → metrical-oracle |
  |---|---|---|---|---|
  | any | synthetic | 0.3/0.8, 20 → 2.8/5.0, 8 | 0.0/0.5, 22 → 2.2/4.5, 9 | 0.0/0.5, 22 → 2.2/4.4, 9 |
  | dev 1 | whistle-hard | 11.9/12.5/47.3, 2 → 6.5/7.2/24.7, 3 | 12.6/13.2/53.8, 2 → 5.2/5.9/15.4, 6 | 6.3/6.7/31.9, 9 → 0.6/1.8/21.7, 17 |
  | dev 1 | hum-hard | 19.8/20.4/58.2, 3 → 5.4/7.1/25.8, 6 | 5.5/6.8/44.6, 5 → 3.5/4.7/19.6, 13 | 1.3/2.1/35.4, 13 → 0.0/0.7/5.4, 22 |
  | dev 501 | whistle-hard | 21.5/21.7/63.0, 1 → 8.3/9.3/30.4, 5 | 16.3/16.2/49.5, 1 → 6.8/8.1/32.7, 4 | 7.4/7.3/38.7, 9 → 3.1/3.9/24.8, 14 |
  | dev 501 | hum-hard | 16.0/16.6/42.2, 2 → 6.9/7.2/16.6, 4 | 11.3/12.0/40.7, 6 → 3.1/3.6/12.2, 9 | 2.2/2.4/33.2, 16 → 0.4/0.9/9.0, 20 |
  | held-out 2001 (fresh) | whistle-hard | 13.8/13.8/71.6, 6 → 8.3/9.8/35.7, 5 | 14.1/13.9/63.1, 3 → 5.7/6.9/24.4, 5 | 4.2/4.2/55.3, 12 → 0.4/1.1/18.1, 20 |
  | held-out 2001 (fresh) | hum-hard | 15.2/16.9/57.0, 5 → 5.3/6.9/19.5, 5 | 11.9/12.8/49.5, 1 → 5.7/6.7/23.1, 8 | 4.6/5.3/40.7, 13 → 0.8/1.5/15.8, 19 |
  | 1001 (previously seen) | whistle-hard | 18.5/18.5/53.2, 4 → 10.2/11.9/36.1, 6 | 12.9/13.5/46.2, 4 → 5.6/6.9/35.7, 7 | 4.4/5.1/34.0, 15 → 1.1/3.0/33.3, 13 |
  | 1001 (previously seen) | hum-hard | 15.5/16.6/58.6, 3 → 7.1/9.0/31.6, 1 | 8.8/10.2/51.9, 4 → 4.0/5.0/19.5, 5 | 3.4/4.9/49.5, 10 → 0.4/1.8/25.9, 15 |

  Held-out 2001 was run once, after all tuning; 1001 had been seen once by the first version.

  Corpus with 15 ms jitter at 80/100/120 qpm: folk 108/108 and syncopated 48/48 exact; ±25 ms
  jitter and ±8% drift: 216/216 and 95/96. Unmetred random rhythms (±10 ms): IOI err 1.4%.
  Remaining clean errors: the `synthetic` tunes stop anywhere in the bar, so 9 of 17 duration
  errors are final notes lengthened to the barline (end prior), the other 8 sit on the 8
  misread intervals (of ≈ 360). Hard groups: whole-take downbeat shifts, half/double time on
  slow hums (counted right), takes with many extra notes; on 1001 the metrical oracle has fewer
  IOI errors but fewer fully exact takes than greedy (13 vs 15 whistle). 200 notes: decode
  35 ms, `transcribe` with alternatives 37–40 ms, three meters 92 ms (greedy 2 ms; the first cold
  call ≈ 80 ms); a 5-minute take (540 notes) 95–105 ms on the main thread (Node, desktop CPU).
- **Meter hint** (tune sheet, next to Time signature; `src/music/meterHint.ts`): "Sounds like 3/4
  — Switch" when another meter family bars the score's own note values (`scoreBarlines`, with each
  note's recorded timing) at least `METER_HINT_MARGIN` = 8 nats (≈ 3000:1) better than the
  score's own family. Families: duple (2/4, 4/4), triple (3/4, 3/8), compound duple (6/8, 12/8),
  compound triple (9/8): 2/4 vs 4/4 can never trigger it. 3/8 is never suggested (one beat per bar:
  every eighth can be a downbeat, and ragtime figures fit it 8–10 nats better than their 2/4). No
  hint under 12 notes, for tunes without the metrical stage, in metronome mode, or for notes
  without recorded timing. Calibration (corpus + a waltz, 80–150 qpm, 15 ms or 25 ms + 8% drift):
  in their own meter, the best other family led by ≤ 1.8 nats (whole takes) and ≤ 6.0 (first 12
  notes); 3/4 and 6/8 tunes transcribed in 4/4 got their family back by ≥ 15 nats in 10–16 of 16
  takes each (the rest: no hint, or, when the 4/4 reading had halved the values of a fast 3/4 tune,
  6/8, which then bars those values right). Happy Birthday stays ambiguous (≤ 2 nats): no hint.
  Switch = the Time signature control's `setMeter` (undoable), plus the downbeat found in the new
  meter while the notes are those the hint was computed for. Computed after the sheet opens and
  when the meter or the note positions change; 15 ms (30 notes) to 140–180 ms (540 notes).
  Shortest note now re-transcribes in the score's current meter, as Detect rhythm again does
  (before, a meter chosen in the sheet was lost there).
- **To confirm on real clips:** the timing floor and the per-take noise scale on real whistling;
  downbeats and pickups of real tunes (the synthetic ones are a poor test of them); syncopated
  repertoire beyond the 8 figures (swing, pop); release/articulation values; how often the meter
  hint appears on real takes, and whether 8 nats is still conservative there.

## D20. The analysis runs in a Web Worker

After stop, the v3 analysis of a 5-minute take is ≈ 10 s of computation; on the main thread,
even in chunks, it blocked for 50–100 ms every few hundred ms and, for the onset cues and the
note search (which cannot yield), 2.2 s at a stretch (desktop Chromium; several times that on a
phone). `src/app/analysis.ts` now runs analysis and note detection in a dedicated worker
(`src/app/analysis.worker.ts`; the message handler is the pure `src/core/analysisJob.ts`, tested
in Node); the rhythm stage stays on the main thread in `createTune`/`reanalyse`, which reuse the
worker's notes only if they are exactly the engine's note stage with the tune's options.

- **Used for** stop-recording, import, re-analysis (the stored WAV's bytes are transferred and
  decoded in the worker) and re-detection on tracks of ≥ 60 s (v3's search is 1.1–1.9 s for 5
  minutes in Node; shorter tracks take < 0.2 s, less than starting a worker, and stay on the main
  thread).
- **One worker per job**, terminated when it ends: the worker's copies of the take are released
  at once, and a second recording cannot receive the first one's result (each job has its own
  worker, id and promise; a take still being saved when the user leaves the Record screen is
  saved but no longer navigates).
- **Fallback:** if the worker cannot be created, does not say it has loaded within 10 s, errors,
  or is silent for 60 s, the same engine runs on the main thread as before (identical notes if
  the samples were never sent or the worker handed them back; otherwise the take is re-read from
  its WAV). The samples are only sent after the worker reports that it loaded. If that fails too,
  a recording keeps the live classic frames, an import the classic analysis (D17).
- **Offline:** Vite builds the worker into its own self-contained file next to the app's
  (`assets/analysis.worker-<hash>.js`), which the build's file list puts in the service worker's
  precache; its URL is resolved against the app's own script, so it works under any base path.
  The smoke test imports a take while offline.
- **Copies of a 5-minute take** (48 kHz: 57.6 MB as float, 28.8 MB as WAV, 115 MB as float64).
  Before: the recorder's buffer (doubled up to 92 MB), a copy of it (57.6), the filter's float64
  scratch (115, transient) and its output (57.6), a copy of that for the pitch pass (57.6) and
  the WAV (28.8), all on the main thread. Now: the recorder's buffer grows only to the 5-minute
  cap (58 MB) and is handed over without a copy, the WAV is written in 10 s steps, the samples are
  transferred (not copied) to the worker, which holds them plus the filter's scratch and output;
  the pitch pass reads the filtered take in place. An imported WAV is no longer copied before it
  is decoded. Headless Chromium, 5-minute import: main-thread heap peak 231–255 MB (v2 on the
  main thread) → 116–145 MB. The renderer process's peak RSS did not go down (+200–260 MB
  against +80–200 MB before; noisy, and the worker's own heap and code come on top). Not done:
  filtering the transferred samples in place would save one more 57.6 MB in the worker.
- **Cost** (headless Chromium, desktop CPU): 20 s take: stop → editor 0.6–1.5 s as before (the
  worker's own time ≈ 0.6 s), no main-thread task ≥ 50 ms from the analysis (before 55–90 ms).
  5-minute import: 10.7–12.3 s, of which ≈ 10.5 s in the worker; the longest main-thread task is
  0.2–0.5 s, building and engraving the 540-note score afterwards. v3 on the main thread (the
  fallback) takes about as long but blocks for 2.2 s at once.
- **iOS caveats (untested):** module workers need Safari 15; the built worker is a plain script,
  so an older Safari either runs it anyway or throws and gets the fallback. The worker's memory
  counts against the same WebContent process limit as the page.

## D21. Capture dropouts are bridged, not heard as notes

A capture glitch inside a held note — Chromium's fake microphone now and then inserts a 10 ms
block of exact zeros; phones underrun too — looked like a re-articulation to v3's onset cues
(D18) and split the note. Nobody re-articulates in 10 ms, and a real dip, however short, is
never digital silence.

- **Rule** (`src/dsp/dropout.ts`, on the raw take): a run of samples with |x| < 2⁻¹⁶ (half a
  16-bit step: 0 in a WAV, exactly 0 in a zero-filled block) is a dropout if it lasts 1–40 ms,
  touches neither end of the take, and the 10 ms on each side of it (its non-zero samples) are
  above max(−80 dBFS, min(floor + 15 dB, loud − 25 dB)), from the take's 10th / 90th percentile
  10 ms levels. Why: 1 ms (48 samples) is far longer than a zero crossing and shorter than one
  render quantum (128 samples), the smallest block a glitch loses; a room's noise is several
  16-bit steps, so it never stays at 0 for 1 ms (and if it did, its flanks are at the floor);
  > 40 ms is a real gap and is left alone, as are leading/trailing and muted-input silence. Only
  candidate runs cost anything (Node: 5 minutes of tone 45 ms, of digital silence 22 ms — one
  long run, no ranges; with 300 dropouts 97 ms, the 10 ms block levels for the floor included).
- **Repair** (`src/dsp/analyze.ts`, the v2 and v3 engines): the frames whose pitch window touches
  a dropout (± 2 ms) get f0 (log-linear), clarity and level interpolated from the clean frames on
  either side (copied from the nearer one at a note edge) and are left out of the routing
  evidence; for v3 the onset cues of the frames whose STFT touches it, plus the two after (flux
  and phase prediction compare with them), get onset strength 0 and count in their neighbours'
  background as the median cue around them. Interpolating the cues, or leaving them out of the
  background, each lost a real re-articulation 0.1 s from a dropout on the development takes;
  the median lost none. The audio that is stored and exported is not touched. `classic` is left
  as it was (it never split on these gaps: the smoke test's classic re-analysis was always 30).
- **Recorder** (`src/audio/capture.ts`): the worklet reports each block's first context frame.
  A later frame than expected (lost samples) is padded with zeros, at most 1 s (a longer gap is
  shortened to 1 s; the timeline after it is early by the rest); an earlier one (overlap,
  duplicate) loses the samples for times already recorded. `CaptureInfo.dropouts` records lost
  gaps (count, total, longest ms), overlaps, and `zeroRuns`: findDropouts on the finished take,
  i.e. what the analysis bridges — padded gaps of ≤ 40 ms as well as zero blocks inserted before
  the worklet, which leave no frame gap. Only the audio decides what is bridged, so imports and
  re-analysis behave the same.
- **Verified:** the synthetic takes contain no zero runs inside sound (none ≥ 16 samples in the
  120 `synthetic`, hard development and hard fresh-seed takes, AGC and clipping included), so
  `BENCH_PIPELINE=current,v2,v3n npm run bench` is identical before and after. Hard development
  takes with 1–3 zero blocks of 10/20 ms placed inside notes ≥ 0.4 s, away from attack and
  release: v3 notes identical to the clean take (pitches, onsets ± 1 frame) in 95/96 cases (the
  other moved one onset 40 ms in an unrelated note: the global search is near a tie there),
  0/96 without the bridge. `BENCH_DROPOUTS=1 npx vitest run --config vitest.bench.config.ts
  bench/dropouts.bench.ts` (3 dropouts of 10 or 20 ms per take at seeded random places inside
  notes, attacks included), note error rate clean → bridged → not bridged: whistle v3 4.9 → 5.3
  → 10.0%, hum v3 4.8 → 5.1 → 12.0%, whistle v2 7.8 → 8.4 → 10.4%, hum v2 10.8 → 11.3 → 16.6%
  (splits: v3 7 → 6 → 34 and 5 → 5 → 45). The smoke take (Ode to Joy, 30 notes) with one
  10 ms zero block in the middle of each note in turn: 30 notes in 30/30 cases (28/30 split
  without the bridge). Smoke test, 10 runs, all exactly 30 notes: the fake microphone left a
  10 ms zero run inside a note in 2 of them (bridged), and one 8.7 ms frame gap in the silence
  before the tune in another (padded, nothing to bridge).
- **Limits:** a dropout during an attack can hide that attack's onset cue (the frames it touches,
  ≈ 40–60 ms, carry no onset evidence), and a re-articulation within those frames of a dropout is
  lost. Glitches that are not zeros are still heard: lost samples the recorder did not see (a
  pure phase jump in a steady tone; the phase cue fires on it exactly as on a tongued re-attack,
  `tests/dropout.test.ts` documents that it gives two notes), near-zero but noisy blocks,
  repeated (duplicated) blocks, clicks. Gaps > 40 ms are heard as breaks.

## D22. Joining split notes (engine `v4`, "New", the default) and the correction screen

The owner's main complaint: one whistled note comes out as two. Measured on real whistles (Belyk et
al. 2018, Zenodo 5001716, CC0: people of all skill levels repeating five-note melodies, pitches
measured by hand), v3 made 45 extra notes per 100. Three in four were a step to a neighbouring
semitone: v3 puts sound on a semitone grid and lets a note at another pitch start without an attack,
so slides and drift become chains of notes. Research and alternatives:
`reports/Stopping split whistle notes.md`.

- **Join step** (`src/dsp/join.ts`), after `segmentNotes`: for every boundary with a gap ≤ 0.15 s, the
  probability that a new note starts there, from 14 inputs (pitch step and its speed, how long each
  side holds still, level dip, onset strength, lengths, gap, pitch ranges). The least likely one below
  `joinBelow` (0.5) is removed, its neighbours are judged again, and so on. A joined note takes the
  pitch it holds longest and remembers its most likely `cut`.
- **Model** (`src/dsp/joinModel.ts`, 11 kB, generated): 80 decision trees of depth 3. Trained on 16
  whistlers (odd ids), hard synthetic whistles and hums and clean synthetic takes. The first version,
  a logistic regression on the same inputs, did as well on real whistles but lost twice as many real
  notes in smooth, fast playing. Adding the take's typical note length did not help the trees.
- **Results**, per 100 notes, on data not used for training or choosing (v3 → v4). 13 other whistlers,
  547 takes: extra 45.3 → 5.5, missing 0.2 → 0.3, wrong pitch 0.6 → 1.2, fixes 46.1 → 7.0 (worst
  whistler 83 → 15), right number of notes in 9% → 76% of takes. Sung takes of the same study (262,
  no singing in the training): fixes 32.7 → 8.0, so voice takes are joined too.
- **Cost:** real notes lost on new hard synthetic takes 4.5 → 8.3 (whistle) and 3.9 → 8.0 (hum), mostly
  short repeated notes and semitone slurs under 0.2 s. The benchmark's hard groups: note errors 4.9 →
  6.4% and 4.8 → 7.9% (their seeds are in the training set, so new takes are the fairer number). The
  real takes are slow five-note melodies: fast real whistling is not covered yet.
- **Engines:** v4's pitch track is v3's, so a v3 tune is updated from its stored track (`redetect` with
  an engine, `sharesFrames`): the editor offers it, unless the tune was edited. v3 stays selectable as
  "Previous". Settings saved when v3 was the default move to v4 once (`engineGeneration`).
- **Notes to check** (`src/core/checks.ts`). Each has a likely fix, taken with one tap. Share of notes
  marked and how often that is right, on the training whistlers: probably the same note as the one
  before, 4.1%, 90%; may not be a note, 0.9%, two in three; between two semitones (≥ 40 cents), 6.1%,
  not measurable there; joined but maybe two notes, 2.8%, nearly always a false alarm on these slow
  melodies but 79% right on hard synthetic takes, cut in the right place. A fixed or kept note is
  `checked` and not marked again.
- **Join** now takes the longer note's pitch: right in 121 of 138 real doubles, the first note's (the
  old rule) in 80. **Split** cuts a joined note where it was joined, with both pitches.
- **Fewer / more notes** slider: seven join strengths from 0.9 to 0 (v3's notes), one undo step.
- **Pitch view** shows and edits the score's notes (before: the detected ones) at written pitch. Each
  note is a transparent button over the canvas; only the selected one takes vertical drags
  (`touch-action: pan-x`), so scrolling the page or the roll never changes a note by accident.

## Not yet / ideas

- Real-device tuning of thresholds with recordings of the owner's whistling (collected with D15).
- Fit the join step to the owner's own whistling (their corrections, kept on the device).
- Triplets in simple meters and swing; tempo changes within a tune.
- Choice of playback instrument; chord suggestions; MIDI import.

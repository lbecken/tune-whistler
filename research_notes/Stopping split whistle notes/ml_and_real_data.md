# Machine learning and real data for whistle-to-MIDI (December 2026)

Scope: adds to the earlier notes in `research_notes/Whistle transcription accuracy upgrade/`; it does not repeat them. Items marked **[own check]** were measured on 2026-12-26 for this note on a small random sample: 24 MLEnd whistle clips, 422 s, no note labels. They show behaviour, not accuracy. The sample and scripts were temporary and are not in the repository.

## Recommendation: which data, and ML or classic?

### Takeaway
**Keep the classic pipeline and fit it to real whistles. Do not replace it with a neural transcriber.** Spend the effort on labelled real data first.

1. **Data.** Use MLEnd Hums and Whistles now, on a developer machine only: it has 1,801 real whistles. Its licence is unstated, so do not commit its audio to the public repository. For ground truth, record the owner's own clips on the owner's phone (public-domain tunes, corrected scores).
2. **Segmenter.** Tune 3–5 parameters of the existing Viterbi segmenter on real clips, with whole performers held out. The closest published precedent cut spurious onsets from 25% to 4%.
3. **ML, only if still needed.** Add a logistic regression or tiny MLP that scores only same-pitch boundaries ("real repeat" or "false split"). Hand-code it in TypeScript, with no ML runtime.
4. **Neural pitch or note models: no.** Pitch is not the bottleneck, and the neural note model tested here also produced split-like pairs.

### Cited Findings
- A segmenter trained on synthetic audio, then retrained on score-aligned real trumpet recordings, went from 15.0% missed / 25.0% spurious onsets to 2.0% / 4.0%. The whole suite was 673 notes. The real-audio result was hand-checked on only 100 onsets — [Hu & Dannenberg, ISMIR 2005](https://archives.ismir.net/ismir2005/paper/000128.pdf)
- Classic rules on a pitch contour beat neural note models on solo instruments. F-measure on Filosax: CREPE Notes 82.3, Basic Pitch 75.5, pYIN Notes 58.3, MT3 43.0 — [CREPE Notes, 2023](https://arxiv.org/pdf/2311.08884)

### Inferences
- The app has the same history as the 2005 baseline: tuned on synthetic sound, now over-splitting on real sound. That is one small, old study on trumpet, so take the direction from it, not the size of the gain.

### Gaps
- No study was found that compares ML and classic note segmentation on whistling.

## Which real whistle recordings can we use?

### Takeaway
MLEnd is the only sizeable public set of whistled tunes found. It has song names but no notes, no stated licence, and many weak performers. It is good for tuning and stress tests, not for final accuracy claims.

### Cited Findings
**MLEnd Hums and Whistles, verified details**
- Location: individual WAV files in the GitHub repository's `MLEndHWD_audiofiles/` folder, so a subset can be fetched — [GitHub](https://github.com/MLEndDatasets/HumsAndWhistles). The `mlend` package can also filter downloads by song — [PyPI](https://pypi.org/project/mlend/)
- Counts, tallied from the metadata file: 6,611 recordings; 4,810 hums and **1,801 whistles**; 226 performers overall, **129 of whom whistle**; 215–234 whistles per song — [attributes CSV](https://raw.githubusercontent.com/MLEndDatasets/HumsAndWhistles/main/MLEndHWD_audio_attributes_benchmark.csv)
- Song labels: Potter, Panther, Mamma, StarWars, Hakuna, Rain, Frozen, Showman (same file).
- Full size is 11.9 GB; a 167 MB sample exists. Kaggle lists the licence as **"Unknown"** for both — [full set](https://www.kaggle.com/datasets/jesusrequena/mlend-hums-and-whistles), [sample](https://www.kaggle.com/datasets/jesusrequena/mlend-hums-and-whistles-sample) (values from Kaggle's public listing API). The GitHub repository has no LICENSE file. The `mlend` package is MIT, but that covers the code.
- **[own check]** Format of 24 random whistles: 16-bit WAV; 23 at 44.1 kHz and one at 48 kHz; 16 stereo, 8 mono; 13–29 s each; mean 2.5 MB.
- **[own check]** The app's v3 engine ran unmodified on all 24 clips, routed all of them to "whistle", and took 12.7 s of desktop CPU for 422 s of audio.

**Rivolta 2026: what it does and does not say**
- 1,702 usable MLEnd whistles; the test set is 339 whistles from 26 performers. The author calls MLEnd small and harsh: 8 songs, all amateurs — [arXiv 2610.25371](https://arxiv.org/html/2610.25371v1)
- It has **no onset detector and no note segmentation**, and reports no measurements of real-whistle vibrato, glides, onsets or level. It cannot guide the split fix directly (same source).
- Real fine-tuning gave only a small, uncertain gain on known songs: top-1 from 0.631 to 0.673, one seed, overlapping intervals. Synthetic training gave no gain (same source).
- Release status is inconsistent. The abstract says the code is public; Section 12 says the repositories are private. A [repository](https://github.com/luiginotmario/hum2song) is now visible, but its page names no code licence and shows no whistle data.

**Other sources**

| Source | Whistle content | Verdict |
|---|---|---|
| [AudioSet "Whistling"](https://research.google.com/audioset/ontology/whistling.html) | 1,985 clip-level annotations | No notes; weak use |
| [FSD50K](https://huggingface.co/datasets/Fhrozen/FSD50k/raw/main/labels/vocabulary.csv), [ESC-50](https://raw.githubusercontent.com/karolpiczak/ESC-50/master/meta/esc50.csv) | No whistling class | Skip |
| [Silbo Gomero, OpenSLR 137](https://openslr.org/137) | 49 min, 4 fluent whistlers, CC BY-NC-SA 4.0 | Speech-like glides, not tunes |
| [MAMI, Ghent 2003](https://core.ac.uk/download/4193288.pdf) | About 1,500 annotated vocal queries, some whistled | Download not confirmed |
| Freesound | Scattered single clips; licence varies per clip, e.g. [CC BY](https://freesound.org/s/423286) | A few test clips only |

- MTG-QBH and MIR-QBSH are described as sung or hummed; no whistled subset was found — [MTG-QBH](https://www.upf.edu/web/mtg/mtg-qbh); [Rivolta](https://arxiv.org/html/2610.25371v1)

### Inferences
- **Notes can be derived from the known songs, but only as weak labels.** Performers choose their own key, tempo and excerpt, and make mistakes. Align the score with key-shifted dynamic time warping (DTW) and drop clips that align badly.
- **Screening is essential.** [own check] In 2 of 9 "Potter" clips the app heard almost only two or three adjacent semitones.
- **A cheap split detector: tunes without immediate repeats.** From musical knowledge (check against a score), Hedwig's Theme ("Potter") has no repeated adjacent pitch inside a phrase. Two same-pitch notes with almost no gap are then probable false splits, and no alignment is needed.
  - [own check] The app gave 11 such pairs (gap under 30 ms) in 287 notes over 9 clips, or 3.8%. Extrapolated to all 231 Potter whistles, that is roughly 280 examples.
  - [own check] The level dip at those 11 points was 5–26 dB. If they are false splits, real held notes contain deep dips, and **a level threshold alone cannot separate the classes**.
- **Counterweight needed.** Songs with many repeats (from musical knowledge, "Mamma" or "Rain") must be scored too, or tuning will simply merge everything.
- **Copyright.** All eight songs appear to be modern commercial works. Keep audio and derived scores out of the public repository; publish only aggregate numbers.
- **Sample size (standard statistics).** Showing a drop from 5% to 2.5% false splits takes about 900 notes per version if the sets are independent, and fewer when the same clips are compared before and after. Zero splits in 300 notes only shows a rate below about 1%.

### Gaps
- MLEnd's licence and exact excerpts are undocumented. The owner could ask the maintainers.
- The devices and apps used to record MLEnd are unknown.

## Are small neural note or pitch models worth it?

### Takeaway
Slowing the audio does make a tiny pitch model work on whistles, but it then only agrees with the tracker the app already has. No ready-made note model was found that solves splitting.

### Cited Findings
| Model | Size and licence | Range | Relevance |
|---|---|---|---|
| [SwiftF0](https://github.com/lars76/swift-f0) (now v0.3.0) | **14,386 parameters** (earlier version: 95,842), 135 KB ONNX, **MIT** | 46.9–2,093.75 Hz | Pitch, plus rule-based notes |
| [Basic Pitch](https://github.com/spotify/basic-pitch) | 17K parameters, 230 KB ONNX, Apache-2.0 | 88 piano keys, 27.5 to about 4,186 Hz | Notes |
| [PESTO](https://pypi.org/project/pesto-pitch/) | LGPL-3.0 (earlier note left this open) | See earlier notes | Pitch only |
| [fnaught](https://www.npmjs.com/package/fnaught) | npm 0.1.3 (June 2026), MIT | As SwiftF0 | Pitch only |
| [GAME](https://github.com/openvpi/GAME) | Default config about 50M parameters, MIT code; a [weights mirror](https://huggingface.co/aaatmy/game-large-onnx) says CC BY-NC-SA | Singing | Too large; licence unclear |

- **Basic Pitch's ceiling is high enough for whistles**: base 27.5 Hz, 88 semitones — [constants.py](https://github.com/spotify/basic-pitch/blob/main/basic_pitch/constants.py)
- **Its defaults can create repeats.** The decoder starts notes at onset peaks and by default also infers extra onsets from jumps in frame energy (`infer_onsets=True`) — [note_creation.py](https://github.com/spotify/basic-pitch/blob/main/basic_pitch/note_creation.py). The browser package has the same default and dates from 2022 — [basic-pitch-ts](https://github.com/spotify/basic-pitch-ts)
- **SwiftF0 converges on this app's design.** Its note function uses a penalty per note (80 ms default) and splits repeats at a loudness dip — [README](https://github.com/lars76/swift-f0)
- **CREPE Notes treats repeats as a special case.** Neighbouring segments whose median pitch differs by under one semitone are merged. A repeat is then allowed only where a separate onset detector exceeds a "very high" threshold of 0.7 — [CREPE Notes](https://arxiv.org/pdf/2311.08884)

**[own check] SwiftF0 on slowed whistles, against the app's tracker, inside detected notes**

| Playback speed | Frames voiced | Within 50 cents | Above 2,093 Hz: voiced and correct |
|---|---|---|---|
| Normal | 73% | 96.2% | 2% |
| Half (one octave down) | 92% | 99.2% | 90% |
| Quarter (two octaves down) | 93% | 99.4% | 94% |

**[own check] Same-pitch pairs with a gap under 30 ms** (split-like; no ground truth, so true repeats are included)

| System | Notes | Pairs | Pairs per note |
|---|---|---|---|
| App v3 | 838 | 49 | 5.8% |
| Basic Pitch, normal speed | 316 | 29 | 9.2% |
| Basic Pitch, half speed | 345 | 21 | 6.1% |
| SwiftF0 notes, half speed | 598 | 17 | 2.8% |

### Inferences
- The octave-shift trick works for SwiftF0, in line with Rivolta's half-speed RMVPE result. The two trackers agree on over 99% of commonly voiced frames, so better pitch will not fix splits.
- SwiftF0's lower pair rate is not proof of quality; it also found fewer notes and may miss real repeats.
- The most useful idea to copy is CREPE Notes' asymmetry: merge by default, and split a held pitch only on strong evidence. In the app this maps to `repeatEvidence` (now 2) in `src/dsp/segment.ts`.

### Gaps
- No published whistle accuracy exists for any model above, and no phone timing for Basic Pitch or SwiftF0 was found.

## Could we train a tiny classifier, or calibrate to one user?

### Takeaway
Yes, plausibly, from hundreds of examples. The evidence comes from neighbouring tasks, not whistling. Per-user calibration should nudge a few thresholds, not train a network on the phone.

### Cited Findings
- **Few-shot onset adaptation.** Fine-tuning a 21,890-parameter onset network on **one 5-second annotated snippet per instrument** raised F1 from 0.477 to 0.985 (cuíca) and 0.508 to 0.998 (gonguê). Where the baseline was already good, gains were small: 0.965 to 0.978 — [Maracatu study, ISMIR 2025](https://arxiv.org/html/2507.04858v1). Caveats: a single run, and only the best configuration per instrument is shown.
- **Weak labels from known scores.** Hu & Dannenberg aligned the score by DTW, treated each onset as a ±50 ms probability bump, trained a small neural network, and repeated. Features were log energy, pitch, harmonic strengths, zero-crossing rate and their changes over time — [paper](https://archives.ismir.net/ismir2005/paper/000128.pdf)
- **Modern equivalent.** NoteEM trains a transcriber while aligning unaligned scores, and reports comparable results from "a small, easily obtainable, self-collected dataset" — [Maman & Bermano 2022](https://arxiv.org/abs/2204.13668)

### Inferences
- **Classifier design.** Apply it only to candidate boundaries between two same-pitch segments. Candidate features: dip depth and width, clarity drop, broadband burst, pitch disturbance, phase jump, note length on each side, and dip depth relative to the note's own level wobble.
- **Data size (rule of thumb, unsourced).** Eight features need about 100–200 examples of the rarer class. That is reachable from the Potter-style harvest plus the owner's clips. A tiny CNN on spectrogram patches would need more.
- **Integration.** Feed the log-odds into the segmenter as the repeat evidence, so the global search still decides. Do not bolt on a separate post-filter.
- **Calibration recording: "5 long notes, then 5 repeated notes".**
  - Long notes show this user's false-dip range; about 15 s of holding gives thousands of frames.
  - Repeated notes show their real articulation, but five notes give only four boundaries.
  - So set one threshold between the two groups, pull it strongly towards the global default, and ignore it if the groups overlap. Ask for 2 × 8 repeats, tongued and breathed, if users accept it.
- **Free labels.** Each time the user merges two notes in the editor, that is a false-split label. Store it locally, export only by choice.

### Gaps
- No published calibration protocol or accuracy gain was found for whistling or humming to MIDI.

## How should the segmenter's few parameters be fitted to real clips?

### Takeaway
Use a plain search over 3–5 parameters with performers held out. Move to discriminative training only when several hundred labelled notes exist.

### Cited Findings
- **Discriminative beats generative with little data.** Learning the weights of a few alignment features from about 11 aligned piano pieces gave a mean onset error of 14.4 ms in leave-one-out tests. The best hidden-Markov variant had 30.3 ms, and it won on all 12 pieces — [Shalev-Shwartz et al., ISMIR 2004](https://archives.ismir.net/ismir2004/paper/000140.pdf). Note the task: aligning a known score, not finding unknown notes.
- **Synthetic versus real.** The 2005 synthetic-trained segmenter had 10.3% spurious onsets on synthetic audio but 25.0% on real audio — [Hu & Dannenberg](https://archives.ismir.net/ismir2005/paper/000128.pdf)

### Inferences
- **Order of work.**
  1. Label or harvest real clips; split them by performer, never by clip.
  2. Search `noteCost`, `repeatEvidence`, `transitionMs`, `transitionCents` and `voicingDb`. At this size a random or coarse grid search is enough; Bayesian optimisation mainly saves runs, and these runs take seconds.
  3. Minimise a weighted sum of false splits and lost real repeats, reported separately. Pick a point on that trade-off rather than one F-score.
  4. Accept a change only if the owner's held-out clips also improve.
- **Later option.** `noteCost`, `repeatEvidence` and `keyPrior` act roughly as weights in the search score, so an averaged structured perceptron could learn them directly. Confirm in the code that the score is linear in them.
- **Overfitting.** There are only eleven constants, but settings chosen on MLEnd amateurs may not suit the owner. Use MLEnd to choose the shape, and the owner's clips to choose the final values.

### Gaps
- No source was found that applies a structured perceptron or Bayesian optimisation to whistle, hum or singing note segmentation.

## What do phone browsers allow in December 2026?

### Takeaway
Tiny models run anywhere through WebAssembly, but the runtime outweighs the model many times over. The microphone path matters more: iPhone can avoid Apple's voice-processing unit, while Android Chrome deliberately leaves the phone's own gain control in place.

### Cited Findings
**Model runtimes**
- onnxruntime-web 1.31.1 (26 Oct 2026): WebAssembly is supported everywhere. WebGPU is listed for Android Chrome but **still not for iOS Safari** — [README](https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/README.md)
- Its basic WebAssembly file is 14.8 MB (3.8 MB gzipped, measured) — [file](https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm)
- LiteRT.js runs `.tflite` models through WebAssembly or WebGPU, but its page gives no phone support table — [docs](https://developers.google.com/edge/litert/web)

**iPhone microphone (closes a gap in the earlier notes)**
- A WebKit engineer stated in July 2023: "We are no longer using VPIO if echoCancellation is false." VPIO is Apple's voice-processing unit — [WebKit 192932](https://bugs.webkit.org/show_bug.cgi?id=192932). Current source agrees: it opens the plain RemoteIO unit instead — [CoreAudioCaptureUnit.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/mediastream/cocoa/CoreAudioCaptureUnit.cpp)
- The microphone source declares support for echo cancellation, volume, sample rate and device/group ID only. **Noise suppression and gain control are not among them** — [CoreAudioCaptureSource.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/mediastream/cocoa/CoreAudioCaptureSource.cpp)
- During capture WebKit still sets the audio session to **video-chat mode** — [MediaSessionManagerCocoa.mm](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/audio/cocoa/MediaSessionManagerCocoa.mm). Apple's low-processing "measurement" mode is a different mode — [Apple forum](https://developer.apple.com/forums/thread/850838)

**Android Chrome microphone**
- Without echo cancellation, Chrome requests the "generic" input preset. A source comment says it avoids the "unprocessed" preset because the lack of automatic gain control gives quiet, sometimes silent, streams — [aaudio_stream_wrapper.cc](https://github.com/chromium/chromium/blob/main/media/audio/android/aaudio_stream_wrapper.cc)
- Android maps each input type to processing by product-specific rules, so results differ by phone — [Android docs](https://source.android.com/docs/core/audio/implement-pre-processing)
- `voiceIsolation` is listed for desktop Chrome only; the Android field is empty, and it takes effect only on some ChromeOS devices — [Chrome Status](https://chromestatus.com/feature/5106413661847552)

**Lost samples**
- An iOS 15.7.3 user reported regular gaps in AudioWorklet recordings, not seen with the older ScriptProcessor or on Android. The bug is still marked NEW, last changed in 2023 — [WebKit 244203](https://bugs.webkit.org/show_bug.cgi?id=244203)

### Inferences
- `echoCancellation: false` is the setting that matters on both systems. Keep the other two as `false`, but do not trust them: on Android, `autoGainControl: false` turns off Chrome's own processing, not necessarily the phone's.
- Phone-level gain control could change the level within a held note, so level cues should be measured relative to the note's own trend. This is a hypothesis; the calibration long note can test it.
- The app already bridges zero-filled dropouts. Per `DECISIONS.md` (D21), a lost block that leaves only a phase jump is still heard as two notes. That is a second possible cause of the bug on real phones, to check with the stored dropout statistics.
- A logistic regression or small MLP needs no runtime at all. Downloading 3.8 MB for a 100 KB model is hard to justify here.

### Gaps
- No measured phone speed for small audio models, and no lab measurement of gain pumping on sustained whistles through a browser, was found.
- Whether iOS video-chat mode alters the signal when voice processing is off is undocumented. Test with a steady tone from a second device.
- WebKit and Chromium findings come from current main-branch source; older installed versions may differ. How Android Chrome handles a requested `sampleRate` was not checked.

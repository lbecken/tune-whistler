# Measure first, then decode globally

**Bottom line:** Tune Whistler can get much more accurate. It will not reach "almost no mistakes" on every take, because nobody has: the best published singing transcriber gets about **77% of notes fully right** on clean singing, and two human experts annotating the same singing agree on only **64–74%** of notes. Whistling is easier than sung lyrics, because a whistle is close to a pure sine wave with clean onsets. The owner's realistic goal is therefore "fix one or two notes per tune in the editor", not "never touch the editor". To get there, the biggest single change is to stop tuning against synthetic audio. Every threshold in the app was set on `scripts/whistle-synth.mjs`, and a 2026 study found that synthetic whistles do not carry over to real ones. So the first step is a benchmark of 15–20 real iPhone clips with corrected scores. After that, the evidence points to three changes, one per pipeline stage, each replacing greedy frame-by-frame or note-by-note decisions with a global optimisation:

- **Pitch:** a whistle-specific spectral-peak tracker, plus Viterbi smoothing over pitch candidates.
- **Notes:** segmentation as a dynamic-programming search (DP, a method that finds the best overall solution) with an explicit rest state and an onset-strength signal, replacing the ~15 hand-set thresholds.
- **Rhythm:** a metrical hidden Markov model (HMM) that infers bar position and tempo together, replacing sequential rounding.

All three run in plain TypeScript in a Web Worker on the stored WAV after recording. A small neural pitch model of about 100k parameters is an optional extra for hums. Free-tempo rhythm will remain the weakest link, and the right product answer there is to show a few ranked alternatives and offer a tap-along option.

Sourced findings are cited inline. Statements marked *(inference)* are this report's own reasoning or estimates and have not been checked against a source.

## The field tops out around 77% on singing and 65% on humming

Published numbers set the ceiling:

| Benchmark | Result | Source |
|---|---|---|
| ROSVOT (2024), clean singing | Onset correct (COn) 94.0 F, onset + pitch correct (COnP) 80.3, onset + pitch + offset correct (COnPOff) 77.4 | [ROSVOT](https://arxiv.org/html/2405.09940v2) |
| Tony / pYIN note tracker, same test | COnPOff 43.9; drops to 28.4 with 6–20 dB noise | [ROSVOT](https://arxiv.org/html/2405.09940v2) |
| Best humming system (Dynamic HumTrans, 2024) | 0.651 octave-aware onset + pitch F1 | [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1) |
| Basic Pitch on the same humming test | 0.268 | [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1) |
| Vocadito: two annotators on the same singing | Note F 0.64 with offsets, 0.74 without | [vocadito](https://ar5iv.labs.arxiv.org/html/2110.05580) |
| Vocadito: rounding a *perfect* f0 track to semitones | F 0.20 | [vocadito](https://ar5iv.labs.arxiv.org/html/2110.05580) |

The last row matters most for this app: once the pitch track exists, the note stage is where accuracy is won or lost. The usual scoring tolerances are ±50 ms on onsets, ±50 cents on pitch, and offsets within the larger of 50 ms or 20% of the note's duration. Even so, about **20% of notes had "only a bad onset" in every system tested** ([Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)).

For rhythm, a metrical HMM on amateur keyboard melodies at a known tempo saturates at about **2% wrong note values**, and most of those were genuine performer slips ([Nakamura & Yoshii 2019](https://arxiv.org/pdf/1908.06969v1.pdf)). Cemgil and Kappen's tempo-tracking model reached about **5% edit errors** on expressive piano, and without tempo tracking the output was "very poor" ([Cemgil & Kappen](https://arxiv.org/pdf/1106.4863)).

No published benchmark exists for whistled transcription. No public dataset combines real whistles with note labels. The closest is MLEnd, which has about 200 people humming and whistling 8 songs, but with song labels only ([MLEnd](https://mlenddatasets.github.io/hums_whistles)).

*(Inference)* Realistic targets after the roadmap below:

| Input | Target before editing | Basis |
|---|---|---|
| The owner's own whistled, simple tunes | ≥95% COnP | Whistles are acoustically easy; the hard cases are repeated notes and scoops |
| Hummed tunes | ~85–92% COnP | Humming-specific SOTA is lower and octave errors dominate |
| Free-tempo rhythm | ~5–10% wrong note values | By analogy with Cemgil's 5% on expressive piano |
| Rhythm with tempo pinned (tap-along, or headphone metronome) | ~1–3% | By analogy with Nakamura's 2% at known tempo |

The current 0.83% note error rate is synthetic-only. It should not be quoted again until real clips confirm it.

## Whistles need a different pitch tracker than hums

A real whistle is close to a pure sine wave. Across 1,702 MLEnd whistles the median 2nd harmonic is **−45 dB** relative to the fundamental, the median whistle pitch is about **1.35 kHz**, and a person whistles about **36 semitones (three octaves) above their own hum**. A simple tracker did very well on them: take the FFT peak between 200 and 6,000 Hz and accept it only if it stands 6 dB above the band (a "tonal ratio" gate). It agreed with a strong neural tracker on a median **99.7% of frames**. Its weakness is noise: at 0 dB signal-to-noise ratio it detects no pitch at all ([Rivolta 2026](https://arxiv.org/abs/2610.25371)). Older whistle-to-MIDI work found that window length mattered far more than window type, that 1,024–2,048-sample windows worked best, and that autocorrelation tends to halve f0 and loses resolution at high pitch ([Dias et al.](https://isr.tecnico.ulisboa.pt/wp-content/uploads/2015/05/1970_08-JETC-BDias-transcription.pdf)).

Off-the-shelf neural trackers do not cover whistles. Almost all of them stop at about **2 kHz**:

- SwiftF0 and fnaught: 46.9–2,093.75 Hz.
- CREPE, RMVPE and FCPE: up to 1,975.5 Hz.
- RMVPE on real whistles: it reports the lower octave on a median **55%** of voiced frames ([Rivolta 2026](https://arxiv.org/abs/2610.25371)).

*(Inference)* For whistles, replace the app's fixed 2,048-sample MPM window with an FFT peak tracker:

- A window of about 1,024 samples (21 ms), zero-padded to 8,192 points. That gives 5.9 Hz bins, roughly 3–20 cents across the whistle range.
- Sub-bin refinement by quadratic or phase interpolation.

This avoids MPM's weak spot at whistle pitch. There a period is only 12–100 samples, so the result depends entirely on parabolic interpolation of a single short-lag peak. The shorter window also halves onset smearing.

For hums the picture differs. Among classical methods, **pYIN** is the most robust: it keeps **86.97% raw pitch accuracy at 10 dB SNR**, against 83.57 for Praat ([SwiftF0](https://arxiv.org/html/2508.18440v1)). pYIN's advantage is structural. It outputs several pitch candidates per frame and then Viterbi-decodes them with an HMM, which raises recall and precision over plain YIN ([pYIN](https://qmro.qmul.ac.uk/xmlui/handle/123456789/6040?show=full)). A Viterbi transition matrix can forbid frame-to-frame jumps larger than an octave ([arXiv 2407.05471](https://arxiv.org/pdf/2407.05471)).

The best tiny neural option for hums is **SwiftF0**:

- 95,842 parameters.
- Harmonic-mean score 94.07 on clean audio and 91.80 at 10 dB SNR, the best of the 9 methods compared.
- 132.6 ms of CPU time per 5 s of audio.
- Source: [SwiftF0](https://arxiv.org/html/2508.18440v1).

**fnaught** is a similar 428 KB, MIT-licensed ONNX model with an npm package that runs on onnxruntime-web. It is not peer-reviewed and its claims are unverified ([fnaught](https://huggingface.co/mnaoizyyy/fnaught)). The SwiftF0 and PESTO licences were not confirmed.

*(Inference)* The fix with the most leverage for octave errors on hummed voice is not a new estimator. It is to stop deciding each frame on its own: keep the top N NSDF or FFT peaks per frame and Viterbi-decode them with an octave-jump penalty and a voiced/unvoiced state. That replaces the app's current "first key maximum ≥ 0.9 × best" rule plus 5-frame median. No published ablation measures Viterbi against argmax on hums or whistles, so the benchmark has to confirm the gain.

## Notes and rhythm both fail from greedy, order-dependent decisions

The app's note-stage symptoms match failure modes documented in the literature:

- **Every classic system splits notes at pitch bends at the note start.** HMM systems merge repeated notes and add spurious notes from voicing errors ([Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)).
- **Annotation conventions to adopt:** scoops and vibrato are not separate notes, portamento between two notes does not create a third note, and the onset goes where the voiced sound starts ([Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)).
- **Tuning:** the best onset-detecting system iterates tuning estimation, segmentation and re-estimation, rather than estimating tuning once ([Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)).
- **Repeated notes:** the strongest humming system forces a silence state between notes inside its DP decoder ([Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)).
- **Commercial practice:** Dubler 2 relies on "stickiness" (hysteresis) and locking output to a detected key ([Vochlea](https://vochlea.com/learn/pitch-and-control-settings); [MusicRadar](https://www.musicradar.com/reviews/vochlea-dubler-2)). Reviewers still report that "virtually all" of its MIDI output needs editing ([Sound On Sound](https://www.soundonsound.com/reviews/vochlea-dubler-2)).

*(Inference)* The current chain of split, dip, glide, bridge and island rules should become one segmental DP over the 10 ms frame track. Each candidate segment has a type, note or rest, and a cost made of:

- a clarity-weighted robust distance (Huber or Cauchy) to an integer semitone plus the tuning offset;
- a per-note penalty λ, which plays the role of "stickiness";
- a log-normal duration prior, which makes 40–80 ms scoops cheaper to absorb into a neighbouring note than to emit as notes;
- an interval or key prior;
- a reward for placing a boundary between two same-pitch segments at a peak of an onset-strength curve.

The onset-strength curve combines:

- the rise in log energy;
- a dip in clarity;
- a broadband burst above the whistle band;
- spectral flux or phase deviation.

Unlike fixed 5–9 dB level dips, this survives reverb fill-in and AGC pumping. Note pitch should come from the stable core of the note, leaving out the scoop and the last 50–80 ms of fall-off. Ambiguous notes, within about ±30 cents of the midpoint between two semitones, should be resolved by the estimated key and flagged in the editor. At about 3×10⁷ operations per 30 s clip, the DP takes milliseconds.

Rhythm has the same structural flaw, and the literature has named it: "a wrong note value shifts the score times of all following notes" ([Deng et al. 2024](https://nowpublishers.com/article/OpenAccessDownload/SIP-20240016)). Tempo and quantisation also depend on each other: the right tempo is the one that yields the simpler score ([Cemgil & Kappen](https://arxiv.org/pdf/1106.4863)). The standard fix is a **metrical HMM**. Its hidden state is (position in bar, log-tempo), and it is decoded by Viterbi over the whole melody. The published parameters translate almost directly to this app ([Nakamura et al. TASLP 2017](https://arxiv.org/pdf/1701.08343)):

| Parameter | Published value |
|---|---|
| Tempo grid | 50 log-spaced values, 40–200 BPM |
| Timing noise σ_t | 20–35 ms |
| Tempo random-walk step σ_v | ≈ 0.033 in log-tempo per note |
| Note values | normal, dotted and triplet |
| Metre | separate duple and triple models, the more likely one wins |

The decoder's initial-position distribution handles pickup notes automatically. Commercial notation tools do worse on expressive input. MuseScore scores **47.9** onset error and Finale **31.9**, against **22.6** for an HMM pipeline and **15.6** for a piano-trained transformer ([Beyer & Dai 2024](https://arxiv.org/html/2410.00210v1)). That transformer is trained on classical piano and would be a domain mismatch here *(inference)*.

Two more points apply to free tempo:

- The tempo-octave ambiguity (half time versus double time) cannot be eliminated. *(Inference)* Show the T, T/2, 2T and alternative-metre readings as one-tap choices. Use a relative timing noise of about 4–6% of the inter-onset interval with a 15–25 ms floor, plus an outlier state for spurious onsets.
- Onset time should be the energy and periodicity rise, not the point where pitch stabilises. A scooped note's onset belongs at the start of the scoop.

## The iPhone capture path is itself an uncontrolled error source

The browser gives limited control over the microphone signal on iOS:

- WebKit reporters say **`echoCancellation` is "the only constraint Safari currently applies"**. Starting capture switches the audio session to play-and-record mode, which degrades output and, on iOS 26.2–27, makes it crackle ([WebKit 311451](https://bugs.webkit.org/show_bug.cgi?id=311451)).
- Web Audio output volume drops sharply once mic permission is granted ([WebKit 218012](https://bugs.webkit.org/show_bug.cgi?id=218012)).
- WebRTC-style noise suppression and AGC can turn down sustained tones, because a steady tone looks like stationary noise or like non-speech ([discuss-webrtc](https://groups.google.com/g/discuss-webrtc/c/PDZYMzAI-_Y)).
- Bluetooth microphones run at about 16 kHz ([WebKit 232728](https://bugs.webkit.org/show_bug.cgi?id=232728)).
- `outputLatency` exists only from Safari 18.4 ([web.dev](https://web.dev/articles/audio-output-latency)). AirPods latency is roughly 126–274 ms depending on model ([MacRumors](https://www.macrumors.com/2019/12/23/airpods-pro-bluetooth-latency/); [9to5Mac](https://9to5mac.com/2022/11/15/airpods-pro-2-latency-test/)), and it drifts over time ([Apple forums](https://developer.apple.com/forums/thread/679274)).

*(Inference)* Three consequences for the app:

- **Speaker metronome:** playing the noise-burst metronome through the speaker during a take does double harm. It bleeds into the mic, and it creates exactly the play-and-record conditions in those bug reports.
- **Recorder settings:** `src/audio/recorder.ts` requests `noiseSuppression:false` and `autoGainControl:false`, but whether iOS honours them is unknown. Log `track.getSettings()` with every clip.
- **Runtime:** onnxruntime-web officially lists Safari iOS as WASM-only ([ORT README](https://cdn.jsdelivr.net/npm/onnxruntime-web@1.29.0/README.md)), even though Safari 26 ships WebGPU ([WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)). Single-threaded WASM in a Worker is the safe path, and it needs no cross-origin-isolation shim on GitHub Pages. No one has measured ORT latency on an A13, so it has to be tested on the device.

## Roadmap: benchmark, then three global decoders, then optional neural pitch

All impact estimates below are *(inference)*. Validate each against the benchmark before merging it.

| # | Item | Fixes | Expected impact | Effort | Risk |
|---|---|---|---|---|---|
| **Phase 0: measure (week 1)** | | | | | |
| 0.1 | "Export benchmark bundle": WAV, corrected score, app settings, `track.getSettings()`/`getCapabilities()`, sample rate and iOS version | Audit item 1 | Enables everything else | S (1–2 d) | Low |
| 0.2 | Node evaluation harness in TypeScript, reporting: (a) mir_eval-style COn/COnP/COnPOff F (±50 ms, ±50 cents); (b) Molina error categories (split, merged, spurious, missed, only-bad-pitch, only-bad-onset); (c) per-frame pitch accuracy versus a corrected-score proxy; (d) rhythm correction rate (tempo-scale-invariant) and note-value error rate. Runs in CI. | Audit item 1 | Turns "four error types" into counts | S–M (3–4 d) | Low |
| 0.3 | Record 16–20 clips: about half whistled, half hummed; known tunes with repeated notes, leaps, fast runs, dotted and triplet rhythms, one reverberant room, one sustained-tone AGC check. Freeze half as a held-out test set. | | Baseline numbers | Owner ~2 h | Low |
| **Phase 1: quick wins (1–2 weeks)** | | | | | |
| 1.1 | High-pass at 60–80 Hz on all input; 400–5,000 Hz band for whistles; level measured on the filtered signal over at least one period (≥25 ms for hums) | Audit item 2, extra notes | Fewer spurious and breath notes | S | Low |
| 1.2 | Per-take source routing: median f0 above ~600 Hz means whistle, below ~400 Hz means hum | | Prerequisite for 1.3 and 3.1 | S | Low |
| 1.3 | Whistle FFT peak tracker: 1,024-sample window, zero-padded to 8,192, interpolated, 6 dB tonal-ratio voicing gate | Audit item 2, whistle pitch and onsets | High for whistles | S–M | Low–Med (noise robustness) |
| 1.4 | Note pitch from the stable core, clarity-weighted, excluding scoop and tail | Audit item 3, wrong pitch | Medium | S | Low |
| 1.5 | Metronome: count-in only or headphones; no speaker click during the take; frames near clicks marked unreliable | Audit item 4 | Removes bleed artefacts | S | Low |
| **Phase 2: global decoding in a Web Worker (3–5 weeks)** | | | | | |
| 2.1 | Offline re-analysis of the stored WAV in a Worker; live MPM kept for display | Audit item 5 | Enables 2.2–2.5 | S–M | Low |
| 2.2 | Pitch Viterbi over the top N candidates per frame, with octave-jump penalty and voiced/unvoiced states | Octave errors, dropouts | High for hums | M | Med |
| 2.3 | Onset-strength function plus segmental DP for notes (rest state, robust loss, λ, duration, interval and onset terms), replacing ~15 constants with about 5 interpretable priors tuned on the benchmark | Missing, merged and extra notes | Highest overall | M–L | Med (tuning on a small set) |
| 2.4 | Iterative tuning; key estimate; key-aware snap for ambiguous notes; per-note confidence shown in the editor | Semitone flips | Medium | S–M | Low |
| 2.5 | Metrical HMM (12 ticks per quarter, about 50 tempo bins, duple/triple, pickup, outlier state); top-k alternatives (T/2, 2T, metre); triplets off by default; "requantize" from stored onsets; rest rule | Audit item 4, wrong rhythm | High for rhythm | M | Med |
| **Phase 3: conditional extras (only if the benchmark shows the gap)** | | | | | |
| 3.1 | SwiftF0 or fnaught ONNX (<1 MB) on onnxruntime-web WASM for hums, feeding 2.2 | Hum pitch | Medium, if hum pitch is still the bottleneck | M | Med (licences, iOS speed) |
| 3.2 | "Tap the beat on playback" to pin tempo and phase | Free-tempo rhythm | Brings rhythm close to the known-tempo ~2% regime | S–M | Low |
| 3.3 | Loopback click calibration stored per output device | Metronome latency | Fixes Bluetooth offset | S | Low |
| 3.4 | Tiny note-level CNN trained Dynamic-HumTrans-style on corrected HumTrans plus the owner's clips | Everything | Unknown | L | High (HumTrans is CC BY-NC; little data) |

**Order and gates.** Do Phase 0 before any algorithm work. Promote a change only if it improves the held-out COnP and the rhythm correction rate, and does not increase any single error category.

**Measuring progress.** *(Inference)* Sixteen clips of about 30 notes each gives roughly 480 notes. At 95% accuracy, the 95% confidence interval on a measurement of that size is about ±2 points. That is enough to see a 5-point gain but not a 1-point one. Grow the set with every tune the owner corrects in normal use. Keep `whistle-synth.mjs` only for regression tests of specific phenomena, and add reverb, pitch jitter and note-end fall-off to it.

## Conclusion

The app's accuracy problem is mainly a methodology problem: thresholds were tuned against synthetic audio, and decisions are made greedily one frame or one note at a time. All three stages have well-established global decoders (Viterbi for pitch, segmental DP for notes, a metrical HMM for rhythm). They fit in a few thousand lines of TypeScript and need no machine learning, because the app already keeps the raw WAV for offline re-analysis. Neural models add the least here. Whistles are above their pitch range, and the strongest note-level systems are still at about 77% on singing.

The honest product goal is high first-pass accuracy on whistles, plus confidence flags and one-tap alternatives wherever the input really is ambiguous (tempo octave, metre, notes between two semitones). Each correction the owner makes then becomes new benchmark data.

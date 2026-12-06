# Frame-level f0 estimation for whistling, humming and singing (state of the art 2024-2026, on-device in a mobile browser)

Scope: monophonic f0 trackers, compared with the app's current MPM/NSDF setup (2048-sample window ≈43 ms at 48 kHz, 10 ms hop, 70 Hz–5 kHz lag range, parabolic interpolation, a clarity threshold per frame, no smoothing).

Labels used below:
- **[verified]**: read in the primary source during this session.
- **[unverified / background]**: from general domain knowledge. These need checking before anyone relies on them.

---

## Q1. Classical DSP: which method is most accurate and robust, and how do MPM and YIN fail?

### Takeaway
On a 2025 benchmark with mixed speech and music, the strongest classical methods are Praat (clean audio) and pYIN (noisy audio). Both beat RAPT, SWIPE and YAAPT on overall accuracy. pYIN's advantage comes from its candidate distribution plus HMM stage. For whistles the picture is different. A whistle is a near-pure sine (median 2nd harmonic −45 dB), so harmonic-summation and autocorrelation methods gain nothing, and a simple spectral-peak tracker with a tonal-ratio voicing gate matched a strong neural model on 99.7% of frames in the only large real-whistle validation found. MPM is a sound choice for hums. Its whistle errors most likely come from per-frame independence, voicing decisions and lag-domain resolution rather than from the autocorrelation core.

### Cited Findings

**SwiftF0 benchmark (2025).** Classical vs neural comparison on mixed data. Metrics: F1 (voicing), CA, RPA, RCA, OA, GEA, HM (harmonic mean). [verified] — [SwiftF0 paper, arXiv 2508.18440](https://arxiv.org/html/2508.18440v1)

Clean audio:

| Method | RPA | RCA | Voicing F1 | OA | HM |
|---|---|---|---|---|---|
| Praat | 89.20 | 90.27 | 93.63 | 84.37 | 90.13 |
| pYIN | 87.53 | 88.03 | 85.40 | 77.88 | 85.27 |
| RAPT | 79.57 | 80.77 | 93.57 | — | 82.53 |
| SWIPE | 85.87 | 88.20 | 89.67 | — | 81.33 |
| YAAPT | 82.73 | 86.30 | 93.20 | — | 78.80 |

10 dB SNR:

| Method | RPA | RCA | Voicing F1 | OA | HM |
|---|---|---|---|---|---|
| pYIN | 86.97 | 87.77 | 80.13 | 66.83 | 79.99 |
| Praat | 83.57 | 86.73 | 89.47 | 56.55 | 76.10 |
| RAPT | 76.03 | — | — | — | 74.70 |
| SWIPE | 81.47 | — | — | — | 71.43 |
| YAAPT | 77.30 | — | — | — | 65.30 |

- **Runtime in the same paper**, CPU, 5 s file. [verified] — [SwiftF0](https://arxiv.org/html/2508.18440v1)
  - Praat: 7.0 ms
  - RAPT: 13.6 ms
  - SWIPE: 133 ms
  - YAAPT: 318 ms
  - pYIN (librosa-style): 1420 ms
- **pYIN design (Mauch & Dixon, ICASSP 2014).** Stage 1 draws a distribution of YIN thresholds and outputs multiple f0 candidates with probabilities. Stage 2 Viterbi-decodes those candidates with an HMM. The candidate set "always has a higher pitch recall than any YIN parametrisation", and stages 1 and 2 together raise recall and precision substantially. [verified via search abstract; exact precision and false-positive numbers sit in a box plot I could not read] — [pYIN paper (QMUL)](https://qmro.qmul.ac.uk/xmlui/handle/123456789/6040?show=full); [ISMIR/QMUL copy](https://core.ac.uk/download/30696897.pdf)
- **PENN paper benchmark.** With argmax decoding on PTDB and MDB-stem-synth combined, pYIN scores RPA .8477 / RCA .8643 with 110.5 cents mean error. Voicing F1 is .9199. [verified] — [PENN paper, arXiv 2301.12258](https://arxiv.org/html/2301.12258v3)
- **Whistle physics.** On 1,702 MLEnd whistles, the median 2nd harmonic is −45.0 dB relative to f0. "For a whistle the strongest spectral peak is f0. For a voice it is often a formant-boosted harmonic, so the peak is not f0." [verified] — [Rivolta, "Whistle and Wrong Lyrics", arXiv 2610.25371 (2026)](https://arxiv.org/abs/2610.25371)
- **Spectral-peak whistle tracker** (same paper). It takes the spectral peak in 200–6,000 Hz with a 6 dB tonal-ratio voicing gate. It agrees with half-speed RMVPE on a median 99.7% of jointly voiced frames across 1,702 MLEnd whistles. Its weakness: "at 0 dB SNR the peak tracker voices nothing." [verified] — [arXiv 2610.25371](https://arxiv.org/abs/2610.25371)
- **Whistle-transcription comparison (Dias, Ventura, Gaspar; IST Lisbon).** Compares temporal ACF, AMDF, spectral ACF and Harmonic Product Spectrum for whistle-to-MIDI. Findings [verified from PDF text]:
  - Window type did not matter significantly.
  - Window length mattered a lot. 1024- and 2048-sample windows at 44.1 kHz gave the smallest alignment errors.
  - Temporal ACF tends to halve f0 on harmonic sounds, and its pitch resolution is limited by lag quantisation at high f0.
  - Settings used: fmin 440 Hz, fmax 4410 Hz, minimum note length 100 ms.
  - Post-processing: an energy gate, isolated-outlier pitch correction (an outlying middle group takes its neighbours' value), then grouping of equal-pitch runs into notes.
  - Sources: [Dias et al. PDF](https://isr.tecnico.ulisboa.pt/wp-content/uploads/2015/05/1970_08-JETC-BDias-transcription.pdf); [publication page](https://isr.tecnico.ulisboa.pt/publications/automatic-transcription-of-musical-whistling-comparing-pitch-detection-methods/); [MSc thesis](https://fenix.tecnico.ulisboa.pt/downloadFile/395137874249/dissertacao.pdf)
- **MPM/YIN failure modes** [unverified / background; standard knowledge, McLeod & Wyvill 2005 "A Smarter Way to Find Pitch"]:
  - *Octave errors.* Both methods pick the first peak above a threshold (k·max in MPM, absolute threshold in YIN). Low clarity, strong 2nd harmonics or a subharmonic in the voice cause up- or down-octave jumps.
  - *Lag quantisation at high f0.* At 48 kHz, a 4 kHz whistle has a period of 12 samples. One-sample lag steps are about 140 cents apart there, so the result depends entirely on parabolic interpolation. That interpolation is biased when the NSDF peak is asymmetric. Resolution improves near-linearly with lower f0.
  - *Time smearing.* A 43 ms window blurs fast slides and note onsets. Frames that straddle note boundaries return an intermediate or low-clarity value.
  - *Breath noise.* Broadband noise lowers clarity and causes voicing dropouts. Rumble and DC create spurious long-lag peaks if not filtered.
  - *Per-frame independence.* With no smoothing, every isolated frame error becomes a note error.
- **Instantaneous-frequency methods** (phase vocoder, reassignment, zero-crossing, PLL, Kalman frequency tracking). No 2023-2026 benchmark of these on human whistles was found. For a single sinusoid, FFT peak plus quadratic or phase-based interpolation is the textbook estimator approaching the Cramér-Rao bound. [unverified / background]

### Inferences
- For whistles: an FFT spectral-peak tracker in the whistle band, with sub-bin refinement (quadratic on log-magnitude, or phase-vocoder instantaneous frequency), should match or beat MPM. It avoids lag quantisation and the octave ambiguity of autocorrelation, because whistles have no strong harmonics to confuse it.
- For hums, MPM is not the weak link. Adding pYIN-style multi-candidate output plus Viterbi decoding is the classical upgrade with the best supporting evidence.
- pYIN is roughly as good as Praat in clean conditions and more robust in noise. A TypeScript port is feasible but costs more compute (about 1.4 s per 5 s of audio on a desktop CPU in Python), which is acceptable for offline analysis.

### Gaps
- No published RPA or octave-error numbers for MPM specifically on whistles or hums. MPM is absent from the 2025 benchmarks.
- No quantitative benchmark of PLL, Kalman or particle-filter trackers on human whistles.
- The Nilsson et al. "human whistle detection" paper (cited in arXiv 2610.25371 for the 500–5,000 Hz range) was not read directly.

---

## Q2. Neural estimators: range, size, accuracy, noise robustness, licence, browser ports

### Takeaway
Almost every mainstream neural pitch model has a pitch ceiling of about 2 kHz:
- CREPE, FCPE and RMVPE (20-cent bins): 32.7–1975.5 Hz
- SwiftF0 and fnaught: 46.9–2093.75 Hz
- FCNF0 baseline: 30–1000 Hz

Whistles (median about 1.35 kHz, up to 4–5 kHz) therefore exceed these models. The measured result is a down-octave error on a median 55% of frames for RMVPE. Possible workarounds:
- Feed the audio slowed to half speed, which doubles the effective ceiling but degrades above about 2 kHz.
- Use PESTO, whose VQT front end covers up to the Nyquist frequency (more than 10 octaves).

For hums and singing, the best tiny browser-feasible models are:
- **SwiftF0**: 95.8k parameters, best HM in its own benchmark, very noise-robust.
- **PESTO**: 130k parameters, self-supervised, under 10 ms latency.

### Cited Findings

**SwiftF0** [verified] — [arXiv 2508.18440](https://arxiv.org/html/2508.18440v1); [PyPI swift-f0](https://pypi.org/project/swift-f0/)
- Architecture: 95,842 parameters. STFT input (16 kHz, 1024 Hann window, 256 hop = 16 ms), 5 conv layers, 200 log bins of about 33 cents.
- Range: 46.875–2093.75 Hz (G1–C7). Range is fixed by the model; fmin and fmax only gate voicing.
- Clean: HM 94.07, RPA 90.07, RCA 90.13, voicing F1 93.20.
- 10 dB SNR: HM 91.80, RPA 89.90.
- CPU time: 132.6 ms per 5 s, 42× faster than CREPE.
- Trained with CHiME-Home and Gaussian noise at 10–30 dB SNR.
- An ONNX model exists: the Rust crate `pitch-core-onnx` loads `swift_f0.onnx`. [search snippet] — [docs.rs pitch-core](https://docs.rs/pitch-core)
- Licence: not stated in the paper; check the repository.

**CREPE**
- In SwiftF0's benchmark: clean RPA 70.87 and HM 80.70. At 10 dB: RPA 72.27, HM 78.97. CPU time 5.5 s per 5 s. [verified] — [SwiftF0](https://arxiv.org/html/2508.18440v1)
  - This RPA is far below CREPE's published about 97% on MIR-1K. The likely cause is benchmark conditions such as voicing interaction and range, so treat it with caution.
- In PESTO's paper: RPA 97.5 on MIR-1K, 97.3 on MDB-stem-synth, 87.1 on PTDB. 22.2M parameters (full model). [verified] — [PESTO 2025](https://arxiv.org/html/2508.01488v2)
- 360 bins of 20 cents covering 32.7–1975.5 Hz. [verified via SwiftF0 paper]
- Browser ports:
  - ml5.js wraps a TF.js CREPE (microphone input only). [verified docs snippet] — [ml5 pitch-detection docs (unpkg copy)](https://unpkg.com/ml5-save@1.0.0/docs/reference/pitch-detection.md)
  - essentia.js documents converting small CREPE models to TF.js. — [essentia.js wiki](https://github.com/MTG/essentia.js/wiki/Converting-Essentia-TensorFlow-Models)
  - onnxcrepe exists (Python). — [onnxcrepe](https://awesome.ecosyste.ms/projects/github.com%2Fyqzhishen%2Fonnxcrepe)
  - crepe-tiny is about 0.93 MB as f16 GGUF. — [cstr/crepe-GGUF](https://huggingface.co/cstr/crepe-GGUF)
- Licence: MIT. [unverified / background]

**PESTO (Riou et al., ISMIR 2023; TISMIR 2025)** [verified] — [arXiv 2508.01488](https://arxiv.org/html/2508.01488v2); [repo](https://github.com/SonyCSLParis/pesto)
- About 130k parameters (an earlier variant had under 30k). Self-supervised and transposition-equivariant.
- VQT front end from 27.5 Hz at 3 bins per semitone, up to Nyquist (≤297 bins at 16 kHz). Output distribution of 384 bins, more than 10 octaves. Works at arbitrary sample rates and hops.
- RPA/RCA by training set (all-data model; cross-dataset numbers are lower):

  | Training set | MIR-1K | MDB-stem-synth | PTDB |
  |---|---|---|---|
  | All data | 95.6 / 96.7 | 97.1 / 97.3 | 88.5 / 90.0 |
  | MIR-1K only, same domain | 97.7 / 98.0 | — | — |

- Noise (MIR-1K RPA, with background-music augmentation): 98.3 clean, 95.9 at 10 dB, 79.2 at 0 dB. CREPE at 0 dB: 85.8. PENN at 0 dB: 20.9.
- Real-time factor 0.0354 on CPU. Streaming VQT with cached convolutions. Latency under 10 ms.
- No ONNX/TF.js export is mentioned. Its streamable VQT (nnAudio-based) would need porting.
- Whistles are not evaluated. Licence (LGPL-3.0, I believe) is unconfirmed this session.

**PENN / FCNF0++ (Morrison et al., 2023)** [verified] — [arXiv 2301.12258](https://arxiv.org/html/2301.12258v3); [repo](https://github.com/interactiveaudiolab/penn)
- 8 kHz input, 5-cent bins (1440 bins). Baseline FCNF0 covers 30–1000 Hz. The exact FCNF0++ range was not stated on the page read.
- PTDB + MDB combined: RPA .9825, RCA .9852, 12.7 cents mean error, voicing F1 .9816 (entropy-based periodicity).
- CPU real-time factor 0.086.
- Very poor in noise: HM 59.87 at 10 dB in SwiftF0's benchmark; 20.9 RPA at 0 dB in PESTO's.
- 8 kHz input means it cannot see whistles above about 4 kHz anyway. PESTO's paper lists PENN at 8.9M parameters.

**RMVPE / FCPE** [verified from model cards] — [Scicom-intl/fcpe-onnx](https://huggingface.co/Scicom-intl/fcpe-onnx); [Scicom-intl/rmvpe-onnx](https://huggingface.co/Scicom-intl/rmvpe-onnx)
- Built for vocal pitch in polyphonic mixtures, popular in RVC voice conversion.
- FCPE ONNX: 10.8M parameters, 47.8 MB, bins 32.7–1975.5 Hz.
- RMVPE: 20-cent bins from 32.7 Hz, mel front end 30–8000 Hz. Its ONNX export exists ([rmvpe-onnx on PyPI](https://pypi.org/project/rmvpe-onnx/)); size not found.
- **On whistles, RMVPE reports a lower octave on a median 55.4% of a whistle's voiced frames.** Feeding audio slowed to half speed fixes it but "degrades above about 2 kHz". [verified] — [arXiv 2610.25371](https://arxiv.org/abs/2610.25371)

**fnaught (2025-26, community model)** [verified model card] — [huggingface mnaoizyyy/fnaught](https://huggingface.co/mnaoizyyy/fnaught)
- 106k-parameter CNN, single 428 KB ONNX file, MIT licence.
- Dual-resolution STFT input (1024 + 4096). Same 46.875–2093.75 Hz range as SwiftF0.
- npm package `fnaught` runs on onnxruntime-web in the browser.
- Reported HM: Vocadito 94.95, Bach10-synth 98.27, SpeechSynth 91.06. Claims about 2× RPA on low pitch (80–110 Hz) versus a single 1024 STFT.
- Not peer-reviewed, author unknown, so treat claims as unverified.

**BasicPitch (Spotify)**: very poor as a monophonic f0 tracker. HM 31.17 clean, RPA 23.80. [verified] — [SwiftF0](https://arxiv.org/html/2508.18440v1)

**SPICE**: 2.38M parameters. RPA 90.6 on MIR-1K and 89.1 on MDB, below PESTO. [verified] — [PESTO 2025](https://arxiv.org/html/2508.01488v2)

**Running ONNX in iOS Safari**: onnxruntime-web runs WASM in iOS Safari, and WebGPU is in recent iOS versions. [unverified / background; not tested this session.] Very small models (about 100k parameters) are trivially fast on WASM CPU.

### Inferences
- No off-the-shelf neural model with a published benchmark covers the 2–4 kHz part of the whistle range. Options for whistles:
  - **(a) Resample trick.** Treat 48 kHz audio as if it were 2× or 4× slower. This maps whistle f0 into a model's range (an f0/2 or f0/4 shift into 500–1000 Hz), but the input becomes out-of-distribution, and RMVPE-fix degrades above 2 kHz.
  - **(b) PESTO.** It has no hard ceiling, but is untested on whistles.
  - **(c) DSP spectral-peak tracking.** This has the best evidence (99.7% agreement).
- For hums, SwiftF0 or fnaught (about 100k parameters, ONNX, onnxruntime-web) is the most practical neural upgrade. Expect RPA about 90% and voicing F1 about 93% on mixed benchmarks, much better than CREPE-full in noise, at about 25–130 ms of compute per 5 s.
- Routing: hums go to SwiftF0, fnaught or pYIN. Anything above about 1.8 kHz, or tonal with a weak 2nd harmonic, should go to a whistle-specific spectral tracker.

### Gaps
- SwiftF0 licence and official ONNX/JS distribution were not confirmed; the pitch-core-onnx crate is third-party.
- PESTO licence and exact upper frequency limit at 48 kHz are unconfirmed.
- No neural model has been benchmarked on whistles above 2 kHz.
- No measured iOS Safari latency for any of these models.
- DeepF0, HarmoF0 and other 2025-26 newcomers were not researched due to the tool budget.

---

## Q3. Whistle-specific literature and methods

### Takeaway
The literature is small. Real whistles sit about three octaves above the same person's hum (median about 1.35 kHz on MLEnd). They are near-pure sines, and people compress the melodic range when whistling. The proven tracking approach is an FFT spectral peak in about 200–6000 Hz with a tonal-ratio voicing gate, followed by outlier correction. Vocal pitch models make systematic down-octave errors on whistles.

### Cited Findings
- **Rivolta, "Whistle and Wrong Lyrics" (arXiv 2610.25371, 2026)** [verified] — [arXiv](https://arxiv.org/abs/2610.25371)
  - MLEnd median hum 178.7 Hz; median whistle about 1.34–1.36 kHz.
  - The same performer whistles a median +35.8 semitones above their hum.
  - The 5–95% whistle pitch range is 6.5 semitones, against 9.7 semitones for hums of the same songs.
  - The human whistle range is typically 500–5,000 Hz (citing Nilsson et al.).
  - Hum front end: RMVPE at 10 ms, voiced where salience ≥ 0.3, then short runs dropped, isolated octave jumps folded, and a median filter.
  - Synthetic whistles (near-sinusoid plus weak 2nd harmonic) did not transfer to real whistles for retrieval.
- **MLEnd Hums and Whistles**: hums and whistles of 8 songs from about 200 people, demographic metadata, no ground-truth f0 labels as far as I could tell. Distributed via the `mlend` Python package. It could serve as a test set for whistle tracking (pseudo-labels only). — [MLEnd Hums and Whistles](https://mlenddatasets.github.io/hums_whistles); [PyPI mlend](https://pypi.org/project/mlend/)
- **Dias, Ventura, Gaspar (IST Lisbon)**: whistle-to-MIDI system comparing temporal ACF, AMDF, spectral ACF and HPS (details in Q1). Tested on synthetic and real whistling with a 440 Hz–4410 Hz search range. [verified] — [PDF](https://isr.tecnico.ulisboa.pt/wp-content/uploads/2015/05/1970_08-JETC-BDias-transcription.pdf)
- **Other systems**: "Pitch Detection in Human Whistling Sounds on an Embedded System" (ResearchGate, not read) — [link](https://www.researchgate.net/publication/309762333_Pitch_Detection_in_Human_Whistling_Sounds_on_an_Embedded_System). Shen & Lee 2007, "Whistle for Music" (whistle to MIDI plus string matching), was cited in arXiv 2610.25371 but not read.

### Inferences
- Whistle features worth using:
  - Spectral flatness or tonal ratio: peak energy against band energy, where 6 dB worked as a gate.
  - 2nd-harmonic level far below f0.
  - Concentration of energy in the 500–5000 Hz band.
  - Hum and whistle can be told apart per recording by median f0 (hum below about 400 Hz, whistle above about 600 Hz).
- The low SNR tolerance of a peak tracker (no voicing at 0 dB) is the main risk on phone mics with breath and wind noise. Temporal tracking (Viterbi over peak candidates, or a Kalman filter on log-frequency) should help, though this is not benchmarked.

### Gaps
- No public whistle dataset with frame-level f0 ground truth was found.
- No paper benchmarks PLL, Kalman or particle filters on human whistles.
- Whistled-language literature (e.g. Silbo Gomero) was not reviewed due to the tool budget.

---

## Q4. Temporal decoding (HMM/Viterbi) and voicing decisions

### Takeaway
Viterbi decoding is the standard way to suppress octave jumps and isolated errors. pYIN's HMM gives clear recall and precision gains over YIN, and Viterbi is the default in CREPE and PENN's tooling. Formal ablations comparing it with argmax are scarce. For neural models with good calibration, argmax plus a local expected value is already near-optimal on clean data. For voicing, learned periodicity/entropy beats classic thresholds (FCNF0++ F1 .98 vs pYIN .92).

### Cited Findings
- **pYIN**: the HMM/Viterbi stage on top of probabilistic candidates improves both recall and precision substantially over YIN. [verified abstract-level] — [pYIN](https://qmro.qmul.ac.uk/xmlui/handle/123456789/6040?show=full)
- **PENN** offers argmax, pyin and viterbi decoders plus a fast GPU/CPU Viterbi library ("torbi"). Its paper evaluates with argmax "for fair comparison". Local expected value (a 19-bin window) cuts error only from 12.72 to 12.45 cents, with identical RPA. [verified] — [PENN paper](https://arxiv.org/html/2301.12258v3); [PENN repo](https://github.com/interactiveaudiolab/penn)
- **Octave-jump prevention via the transition matrix.** FCNF0++ with Viterbi in a speech-editing paper uses triangular transition distributions with zero probability for jumps over one octave between frames. [verified via search snippet] — [arXiv 2407.05471](https://arxiv.org/pdf/2407.05471)
- **Voicing/periodicity F1** (PTDB + MDB) [verified] — [PENN paper](https://arxiv.org/html/2301.12258v3):
  - FCNF0++ entropy-based: .9816
  - torchcrepe: .9293
  - pYIN: .9199
- **Voicing F1 under noise** (SwiftF0 benchmark, 10 dB) [verified] — [SwiftF0](https://arxiv.org/html/2508.18440v1):
  - YAAPT .926, RAPT .918, SwiftF0 .895, Praat .895, pYIN .801, CREPE .751
  - In other words, voicing robustness and pitch accuracy do not track each other.
- **Practical post-processing used in 2026 QbH work**: salience threshold, dropping short runs, folding isolated octave jumps, median filter. [verified] — [arXiv 2610.25371](https://arxiv.org/abs/2610.25371)

### Inferences
- For the app, the cheapest large gain is probably replacing per-frame decisions with a Viterbi pass over the top-N candidates per frame. Candidates can be MPM NSDF peaks or FFT peaks. Use a log-frequency transition penalty (Gaussian or triangular, about 1–3 semitones per 10 ms, with an extra octave-jump penalty) and a 2-state voiced/unvoiced chain. Offline analysis allows full forward-backward decoding.
- No published number quantifies Viterbi vs argmax on whistles or hums specifically. This is a gap.

### Gaps
- No controlled ablation of RPA/RCA with vs without Viterbi for CREPE or pYIN in the sources read.

---

## Q5. Time/frequency resolution and window lengths

### Takeaway
Whistles need fine frequency resolution but carry little harmonic content. Hums need a long window, enough for at least 2 periods at the lowest f0 (25 ms at 80 Hz, so 2048 samples at 48 kHz is right). Neural models use multi-resolution inputs (fnaught uses 1024 + 4096 STFTs at 16 kHz). Whistle-transcription work found 1024–2048 samples at 44.1 kHz best.

### Cited Findings
- **Whistle transcription**: Hanning window type did not matter. 1024- and 2048-sample windows at 44.1 kHz gave the smallest alignment errors. Larger windows miss fast notes; smaller ones reduce frequency resolution. [verified] — [Dias et al.](https://isr.tecnico.ulisboa.pt/wp-content/uploads/2015/05/1970_08-JETC-BDias-transcription.pdf)
- **SwiftF0**: 1024-point STFT at 16 kHz (64 ms) gives 15.625 Hz bins with a 16 ms hop. [verified] — [SwiftF0](https://arxiv.org/html/2508.18440v1)
- **fnaught**: a dual window (1024 full-band + 4096 low-band) roughly doubles RPA at 80–110 Hz relative to a single 1024 window. [model-card claim] — [fnaught](https://huggingface.co/mnaoizyyy/fnaught)
- **PESTO**: VQT with γ=7 at 48 kHz yields an 8192-sample (171 ms) window and about 70 ms lag in the real-time demo, reducible with buffer refilling. [verified] — [PESTO](https://arxiv.org/html/2508.01488v2)

### Inferences
- For whistles at 48 kHz:
  - A 1024–2048-sample FFT (21–43 ms) with zero-padding to 8192 gives a bin spacing of 5.9 Hz, about 3–20 cents across 500–4000 Hz, and quadratic or phase interpolation refines this to a few cents.
  - That is better than NSDF lag interpolation at 12–20-sample periods.
  - A shorter window (about 21 ms) better captures whistle glides and fast notes.
- For hums, keep 2048+ samples, or use an adaptive window of about 3 periods of the current f0 estimate.

### Gaps
- No direct 2023-26 study of adaptive-window pitch tracking for whistles.

---

## Q6. Pre-processing

### Takeaway
The evidence is mostly practice-based. Band-limiting to the expected source band is consistently used: a 200–6000 Hz peak search for whistles, and the classic 440–4410 Hz search range of Dias et al. The neural models' robustness comes from noise augmentation, with CHiME-Home noise at 10–30 dB SNR.

### Cited Findings
- **Whistle search band 200–6,000 Hz plus 6 dB tonal-ratio gate** — [arXiv 2610.25371](https://arxiv.org/abs/2610.25371)
- **Energy-envelope gating** before pitch detection, then outlier correction — [Dias et al.](https://isr.tecnico.ulisboa.pt/wp-content/uploads/2015/05/1970_08-JETC-BDias-transcription.pdf)
- **Noise augmentation** with CHiME-Home plus Gaussian noise at 10–30 dB gives SwiftF0 only a 2.27-point HM drop at 10 dB — [SwiftF0](https://arxiv.org/html/2508.18440v1)

### Inferences [unverified / background]
- A high-pass at about 60–80 Hz (2nd–4th order) removes DC, handling noise and wind rumble, which dominate phone-mic noise below about 100 Hz.
- For whistles, a band-pass of about 400–5000 Hz before peak-picking further suppresses breath noise.
- Pre-emphasis helps LPC/formant work, not f0, and can push autocorrelation toward harmonics, so avoid it for hums.
- Disable iOS getUserMedia processing (echoCancellation, noiseSuppression, autoGainControl) so the voice-processing chain does not distort tonal content. This is not checked against a source here.

### Gaps
- No quantitative study of pre-filtering effects on whistle/hum f0 accuracy was found.

---

## Q7. Bottom-line candidates (offline final pass + light live tracker)

### Takeaway
A **hybrid, source-routed** design best fits the evidence:
1. **Whistles.** An FFT spectral-peak tracker (whistle band, sub-bin interpolation, tonal-ratio voicing) plus Viterbi smoothing. Implement in pure TypeScript. Evidence: 99.7% agreement on real whistles, and it avoids the about-2 kHz ceiling of neural models.
2. **Hums and singing.** A tiny neural model, SwiftF0 or fnaught (about 100k parameters, ONNX, onnxruntime-web, 16 kHz input). Resample hums to 16 kHz, add Viterbi or median cleanup, and fold octave jumps. Alternatively pYIN in TypeScript or WASM, which is the most noise-robust classical method by RPA (86.97 at 10 dB).
3. **Optional cross-check.** PESTO, whose range is unlimited, if it can be ported. Or a resample trick feeding f0/2 or f0/4 into SwiftF0 to arbitrate between whistle candidates.

Live feedback can keep MPM, or use the spectral peak for whistles, while the offline pass runs the decoders above.

### Cited Findings
- SwiftF0 has the best HM of 9 methods, clean (94.07) and at 10 dB (91.80), with 95.8k parameters and 132.6 ms CPU per 5 s — [SwiftF0](https://arxiv.org/html/2508.18440v1)
- fnaught has an MIT licence, a 428 KB ONNX file, and runs on onnxruntime-web via npm — [fnaught](https://huggingface.co/mnaoizyyy/fnaught)
- RMVPE makes down-octave errors on 55.4% of whistle frames; the spectral-peak tracker reaches 99.7% agreement on whistles — [arXiv 2610.25371](https://arxiv.org/abs/2610.25371)
- pYIN keeps RPA 86.97 at 10 dB SNR — [SwiftF0](https://arxiv.org/html/2508.18440v1)

### Inferences
- The main expected gains over the current MPM setup, in likely order of impact:
  1. Temporal decoding (Viterbi with octave-jump penalty), replacing per-frame independence.
  2. Whistle-specific FFT peak estimation, giving better high-f0 resolution and no harmonic or subharmonic confusion.
  3. A noise-trained neural model for hums.
  4. Band-limiting and rumble high-pass.

### Gaps
- No end-to-end benchmark on real phone-recorded whistles and hums with ground-truth f0. The owner would need a small labelled test set; MLEnd plus manual annotation is one option.
- Licences for SwiftF0 and PESTO, and iOS Safari performance of onnxruntime-web, need confirming.

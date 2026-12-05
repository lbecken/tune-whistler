# Rhythm Transcription / Quantization of Monophonic Performed Melodies (state of the art, 2024-2026)

Scope note: I researched this directly in about 15 tool calls. I read in full: Nakamura & Yoshii 2019 (arXiv 1908.06969), Nakamura, Yoshii & Sagayama 2017 TASLP (arXiv 1701.08343), Cemgil & Kappen JAIR 2003 (arXiv 1106.4863), and Beyer & Dai 2024 (arXiv 2410.00210). The other items come from search snippets or documentation. Anything marked **[unverified]** or **[inference]** is not directly sourced.

## Q1. Probabilistic rhythm transcription (Cemgil/Kappen, Raphael, metrical HMMs, Nakamura, Temperley, Desain-Honing, grammar-based)

### Takeaway
The proven classical replacement for greedy sequential rounding is a **metrical HMM**: a joint discrete search, decoded with Viterbi, over (position-in-bar, discretised local tempo), with a learned or handcrafted prior over positions and a Gaussian timing model. Because it optimises the whole sequence globally, one early rounding error cannot cascade. On clean monophonic melodies played at a known tempo it reaches about 2% note-value error, and the residual errors are mostly genuine performer mistakes. All learned statistical HMMs (note HMM, metrical HMM) clearly beat older heuristic quantizers: the connectionist quantizer was about 30-39 percentage points worse.

### Cited Findings
- **Formulation (Nakamura & Yoshii 2019).** Input is onset times t_0..N in seconds, with durations d_n = t_n − t_{n−1}. Performance model: d_n ~ Gauss(v·r_n, σ_t²), where v is (inverse) tempo and r_n is the note value. A score model (note-value Markov model, metrical Markov model or note-pattern model) is combined with this into an HMM, and the score is the argmax of P(score | onsets). The paper explicitly applies these models to "rhythm transcription of monophonic music" — [Nakamura & Yoshii, arXiv 1908.06969](https://arxiv.org/pdf/1908.06969v1.pdf)
- **Experiment.** Melodies from 30 popular-music pieces were played on a digital piano by 4 amateur musicians, first 40 bars, asked to play at 105 BPM. Tempo was treated as constant and known, with σ_t = 0.035 s for the real data. Synthetic data used σ_t = 0.04 s at 144 BPM. Only 4/4 pieces were used — [same](https://arxiv.org/pdf/1908.06969v1.pdf)
- **Results.**
  - Metrical Markov models consistently outperformed note-value Markov models.
  - The best model was a second-order Bayesian metrical model (MetMM2B), with a piece-specific model learned by Gibbs sampling, 100 iterations.
  - On real data the error rates "saturate around 2.0%". MetMM2B made about 70 errors (2.08%), and 43 of them were clear performance errors.
  - "A performance error of one note onset usually induces two estimation errors of note values."
  - Error rate is the fraction of notes with wrong note values.
  - [same](https://arxiv.org/pdf/1908.06969v1.pdf)
- **Cost.** Computation for first-order note-value and metrical models scales with N_b² (N_b = number of beat positions per bar). Second-order models scale with N_b³. Note-pattern models are much slower. The authors recommend first- and second-order metrical models as the best accuracy/time trade-off — [same](https://arxiv.org/pdf/1908.06969v1.pdf)
- **Metrical HMM definition.** "A Markov process on a grid space representing beat positions of a unit interval, such as a bar ... note values are given as differences between successive beat positions." Advantage: it estimates metre (duple or triple) and downbeat positions. Local tempo is a latent Markov variable, and the observed duration is note value × tempo plus onset noise — [Nakamura, Yoshii, Sagayama TASLP 2017, arXiv 1701.08343](https://arxiv.org/pdf/1701.08343)
- **Concrete tempo discretisation and parameters (TASLP 2017).**
  - Tempo: 50 log-spaced values from 0.3 to 1.5 s per quarter note (200 down to 40 BPM). Initial tempo centred at 0.671 s per quarter (89.4 BPM), with σ_v,ini = 3σ_v.
  - Timing noise: σ_v = 3.32×10⁻² (log-tempo random-walk step), σ_t = 0.02 s.
  - Candidate note values: all normal, dotted and triplet values from whole note to 32nd.
  - Metre: separate duple and triple metrical HMMs are trained, and the one with the higher likelihood is chosen per performance.
  - [arXiv 1701.08343](https://arxiv.org/pdf/1701.08343)
- **Rhythm correction cost (evaluation metric).** The metric counts the minimum number of *scaling* plus *shift* operations needed to correct an estimate, computed by Levenshtein-style dynamic programming. The rate is R = N_o / N. Scaling is included because "a quarter note played in a tempo of 60 BPM has the same duration as a half note played in 120 BPM", so uniformly scaled results are not counted as fully wrong — [arXiv 1701.08343](https://arxiv.org/pdf/1701.08343)
- **Comparative results (piano, R relative to their merged-output HMM).**
  - On non-polyrhythmic data: note HMM −0.82±0.50 points, metrical HMM −0.79±0.61, Melisma v1 +1.29, Melisma v2 −0.09, 2D-PCFG +1.80 (25 of 30 performances unprocessed), Connectionist Quantizer (Desain-Honing) +30.6.
  - Absolute R for the connectionist quantizer: 38.9% (non-polyrhythmic) and 53.7% (polyrhythmic).
  - The proposed model's absolute R was roughly 9-10% on non-polyrhythmic piano data. This is inferred from the reported 9.12% and 9.67% variants and is **approximate**.
  - [arXiv 1701.08343](https://arxiv.org/pdf/1701.08343)
- **Merged-output HMM.** Best for polyrhythmic (multi-voice) piano. It is irrelevant for monophony — [Nakamura et al. TASLP 2017 (QMUL copy)](https://webspace.eecs.qmul.ac.uk/s.e.dixon/pub/2017/NakamuraYoshiiDixon-TASLP2017-v16-final-accepted.pdf)
- **Cemgil & Kappen (JAIR 2003): switching state-space model.**
  - Structure: discrete switch variables give score position; continuous hidden variables give tempo (a period in log scale, Gauss-Markov / Kalman). Quantization is MAP state estimation, and tempo tracking is filtering. "Balances score complexity versus smoothness in tempo deviations."
  - Inference: sequential Monte Carlo (particle filter, Rao-Blackwellised with Kalman filters) beat Gibbs sampling, simulated annealing and iterative improvement at comparable compute.
  - Results on Beatles "Michelle" (12 pianists): edit-distance errors were "around 5% for all models". Without tempo tracking, the quantized score quality was "very poor".
  - Outlier handling: a two-state switching observation model, with R = 0.002 (normal) vs R = 2 (outlier).
  - [Cemgil & Kappen, arXiv 1106.4863](https://arxiv.org/pdf/1106.4863); [JAIR DOI](https://www.doi.org/10.1613/JAIR.1121)
- **Chicken-and-egg framing.** "The quantization depends upon the intended tempo interpretation and the tempo interpretation depends upon the quantization." Correct tempo is the one yielding the simpler score (after Desain & Honing 1991) — [Cemgil & Kappen](https://arxiv.org/pdf/1106.4863)
- **Error propagation in sequential note-value outputs.** "A wrong note value shifts the score times of all following notes and can break the barline structure." Deng/Nakamura et al. 2024 therefore propose a metrical-position-based output representation. This is the same weakness the app currently has — [Deng et al., APSIPA Trans. 2024 (search snippet)](https://nowpublishers.com/article/OpenAccessDownload/SIP-20240016)
- **Grammar / tree-automata approach (Foscarin, Jacquemard, Rigaux, Sakai, MCM 2019).** It solves rhythm quantization and score production "in one pass" by parsing onsets against a weighted grammar of recursive bar subdivisions (tree = notation). The onset/offset flag "can be skipped in monophonic case." The qparse library is about 75 kLOC of C++ with Python bindings — [MCM 2019 paper](https://core.ac.uk/download/195828923.pdf); [SMC 2019 paper](https://www.smc2019.uma.es/articles/S8/S8_07_SMC2019_paper.pdf); [qparselib](https://gitlab.inria.fr/qparse/qparselib)

### Inferences
- **[inference] Concrete replacement algorithm for free-tempo mode.** A metrical HMM / Viterbi in TypeScript:
  - **State** s = (p, k): p is the position in the bar on a grid. For 4/4, use 48 ticks per bar to cover 16ths (12-tick spacing... per 16th = 3 ticks per 16th at 12 per quarter) and 8th/quarter triplets (4 ticks per triplet-8th). Use 12 ticks per quarter overall. k is a log-tempo bin, 50-60 bins over 40-240 BPM.
  - **Transition** from note n to n+1: choose next position p'. The note value is r = (p' − p) mod bar, plus possibly whole bars, so allow r ≤ 2 bars. Score each move with a position-bigram prior P(p' | p), whose weights favour on-beat, 8th, 16th and dotted positions, and penalise triplet positions unless the previous position was also a triplet position. Change tempo with a log-normal random walk, σ_v ≈ 0.03-0.05 per note.
  - **Emission:** the IOI is Gaussian around r·v_k. Use σ_t ≈ 20-40 ms, or better a relative σ of about 4-6% of the IOI plus an absolute floor.
  - **Size:** with 48 positions × 60 tempi = 2,880 states and up to about 48×2 successor positions, each note costs roughly 2,880 × 96 × (a few tempo neighbours) ≈ 1-2 M operations. That is trivial in JS, even for 1,000 notes.
  - **Decoding:** Viterbi over the whole sequence removes the cascade problem. The initial state distribution over p handles **pickup/anacrusis** automatically, because the first note can start anywhere in the bar. Running duple and triple models (2/4, 3/4, 4/4, 6/8) and comparing likelihoods gives meter inference.
- **[inference] Expected accuracy.** Adapted priors, a full-sequence Viterbi and the user's ability to set tempo should all help. However, whistled/hummed onsets are noisier than MIDI keyboard onsets (onset detection error is added to motor error). A reasonable expectation is 2-5% note errors for simple melodies with a metronome and 5-10% without one. Both figures are **unverified** for whistling.

### Gaps
- I did not retrieve Raphael 2002 ("hybrid graphical model for rhythmic parsing"), Takeda et al. HMM, Temperley's 2009 unified model, Shibata/Nakamura/Yoshii 2021 or the Nakamura note-pattern repetition paper numbers beyond the 2019 paper above. Raphael's model is described by Cemgil as "essentially similar" (a discrete score position plus continuous tempo) — [Cemgil & Kappen](https://arxiv.org/pdf/1106.4863).
- I found no head-to-head evaluation of a metrical HMM against naive grid rounding on monophonic *sung or whistled* input. The connectionist quantizer and commercial software (Q2) are the nearest "simple" baselines.

## Q2. Neural approaches 2021-2026 (PM2S, MIDI2ScoreTransformer, etc.)

### Takeaway
Neural performance-to-score systems are trained on polyphonic classical piano (ASAP) and target long pieces. They are not evaluated on short monophonic melodies, and the best end-to-end model is a 4+4-layer d=512 transformer. That is in principle runnable in a browser via ONNX/WebGPU, but it would face a large domain mismatch. For a short whistled melody, a well-tuned metrical HMM is the pragmatic choice.

### Cited Findings
- **PM2S (Liu et al., ISMIR 2022).** A CRNN over MIDI note sequences predicts beats/downbeats, then quantises against them. It reports significantly better MV2H than Finale and MuseScore. Code is at github.com/cheriell/PM2S — [ISMIR 2022 poster page](https://ismir2022program.ismir.net/poster_335.html); [QMRO](https://qmro.qmul.ac.uk/xmlui/handle/123456789/80694); [paper PDF](https://zenodo.org/record/7316682/files/000047.pdf)
- **Beyer & Dai (ISMIR 2024), "End-to-end Piano Performance-MIDI to Score Conversion with Transformers".**
  - Architecture: Roformer encoder-decoder, 4 layers per stack, 8 heads, d_model 512, feed-forward 3072.
  - Input tokens: pitch (128), onset and duration (200 log buckets each), velocity (8).
  - Output: musical time in 1/24 fractions of a quarter. The duration vocabulary has 97 tokens and covers 98.6% of ASAP notes, versus 85.4% for powers of 2 only.
  - Training: 512-note chunks, greedy decoding. Inference speed is not reported. ASAP gives 822/86/59 train/val/test performances.
  - [arXiv 2410.00210](https://arxiv.org/html/2410.00210v1)
- **MUSTER results on the ASAP test set** (E_onset = rhythm/onset error, E_offset = note-value error, E_avg = average):

  | System | E_onset | E_offset | E_avg |
  |---|---|---|---|
  | Beyer & Dai | 15.55 | 23.84 | 11.30 |
  | HMMs + heuristics (classical-trained, Nakamura pipeline) | 22.58 | 29.84 | 13.95 |
  | Finale | 31.85 | 45.34 | 20.64 |
  | MuseScore | 47.90 | 49.44 | 23.35 |
  | Neural beat tracking (PM2S-style, improved) | 68.28 | 54.11 | 28.04 |

  [arXiv 2410.00210](https://arxiv.org/html/2410.00210v1)
- **Stated limitation.** "No other public dataset pairs performance MIDI with MusicXML." Other instruments and genres are left to future work, and time signatures and tempo marks are not predicted — [arXiv 2410.00210](https://arxiv.org/html/2410.00210v1); [ISMIR 2024 page](https://ismir2024program.ismir.net/poster_158.html)
- **Beat tracking in performance MIDI (2025).** An end-to-end transformer beats PM2S on most datasets, but PM2S is about 6% better on ASAP — [arXiv 2507.00466](https://arxiv.org/pdf/2507.00466)
- **Singing-specific audio-to-score work exists.**
  - CRNN-HSMM hybrid: [Nishikimi et al., APSIPA Trans.](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/0AE8AEECB24DC3D9B689459E11DDA03F/S2048770321000044a.pdf/audio-to-score-singing-transcription-based-on-a-crnn-hsmm-hybrid-model.pdf)
  - CTC-based singing transcription (Deng & Nakamura, APSIPA 2023): [PDF](https://eita-nakamura.github.io/articles/Deng_SingingTranscriptionByCTC_APSIPA_2023.pdf)
  - Note-level singing transcription for time-aligned scores: [arXiv 2502.12438](https://arxiv.org/html/2502.12438v1)
  - I only saw these as search hits and did not extract their numbers.

### Inferences
- **[inference] Browser feasibility.** A 4+4-layer d=512 transformer has roughly 40-60 M parameters (my estimate; the paper gives no count). That is about 80-200 MB at fp16/fp32 and feasible via onnxruntime-web, but heavy for an iPhone PWA. PM2S's CRNN is smaller.
- **[inference] Domain mismatch.** Classical piano training means neither model would likely beat a metrical HMM with a simple-melody prior on 10-60-note whistled tunes without retraining.
- **[inference] Worth borrowing from Beyer & Dai:** a 1/24-quarter grid, which jointly covers 16ths, 32nds and triplets, and a metrical-position (not note-value) output representation, which avoids drift.

### Gaps
- No published MUSTER/error-rate numbers for PM2S or the transformers on monophonic melodies were found.
- Model parameter counts and on-device latency are unreported.

## Q3. Tempo estimation from sparse monophonic onsets; human timing variability

### Takeaway
Treat tempo as a latent variable searched jointly with positions (the metrical HMM above) rather than estimating it first. Tempo octave (half/double) ambiguity is inherent. It is resolved by priors (around 90-120 BPM preference, simplest notation) and, best of all, by asking the user or showing alternatives. Human timing noise of roughly 20-40 ms (σ_t) is what successful models assume. Sensorimotor-synchronisation data show onsets typically lead a metronome by "tens of ms".

### Cited Findings
- **σ_t values used successfully.** σ_t = 0.02 s with tempo random-walk σ_v = 0.033 in log-tempo per note — [Nakamura TASLP 2017](https://arxiv.org/pdf/1701.08343). σ_t = 0.035 s was optimal for amateur keyboard melodies — [Nakamura & Yoshii 2019](https://arxiv.org/pdf/1908.06969v1.pdf)
- **Tempo prior.** Cemgil models the period in log scale ("promotes equal relative changes in tempo"). A plain random walk is "not very realistic"; higher-order (smoother) tempo models gave lower variance of errors — [Cemgil & Kappen](https://arxiv.org/pdf/1106.4863)
- **Synchronisation lead.** People synchronising with a metronome typically tap "tens of milliseconds before event onsets" (negative mean asynchrony, NMA). Nonmusicians show larger NMA (p = .047) and greater variability (p = .005) than musicians. Less negative asynchrony goes with lower variability (a meta-analysis of 24 datasets). NMA "is not universal" across cultures.
  - [Repp 2005 review DOI](https://www.doi.org/10.3758/BF03206433)
  - [Repp & Su 2013](https://link.springer.com/article/10.3758/s13423-012-0371-2)
  - [Psychol. Res. 2018 NMA paper](https://link.springer.com/10.1007/s00426-018-1043-2)
  - [cross-cultural study arXiv 2107.03971](https://arxiv.org/pdf/2107.03971)
- **Synchronisation model parameters.** Trained ensemble musicians show about 30-50 ms asynchronies between notes meant to be simultaneous. Phase-correction gains are typically 0.2-0.8, with optimal α ≈ 0.3-0.5 — [van der Steen & Keller 2013 (ADAM)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3677131)
- **Unaccompanied singing.** Occasional singers sing faster and with more timing errors than professionals, and much of the variance is due to tempo. When asked to sing slowly, most were as accurate as professionals. The IOI coefficient of variation was used as the temporal-variability measure — [Dalla Bella et al. 2007 (summary)](https://es.scribd.com/document/358532140/DallaBella-Et-Al-2007)
- **Pitch drift in unaccompanied singing** is documented by [Mauch, Frieler & Dixon 2014](https://webspace.eecs.qmul.ac.uk/s.e.dixon/pub/2014/JASA_136_1_401_1.pdf). That is pitch, not tempo, but it shows that unconstrained singing drifts.

### Inferences
- **[inference] Tempo octave.** Compute Viterbi likelihoods for the best solution at T, T/2 and 2T (and 3/2 relationships for 6/8 vs 3/4). Present the top 2 as one-tap alternatives. The posterior gap between them is a useful confidence signal.
- **[inference] Onset handling.**
  - Use relative timing noise, with σ proportional to the IOI (Weber-like), plus an absolute floor of about 15-25 ms for onset-detector error. This is more realistic for slow sung notes than a fixed 20 ms.
  - Allow an outlier state, as Cemgil's switching observation model does, for spurious or merged onsets.

### Gaps
- I found no source giving concrete IOI-CV or tempo-drift numbers for amateurs singing or whistling *without* a metronome, nor vocal (sung-onset) asynchrony relative to a click. The often-quoted "−20 to −50 ms NMA" range is **unverified** here; only "tens of ms" is sourced.
- I did not retrieve Ellis DP beat tracking, Large oscillator or comb-filter specifics.

## Q4. Notation software and app practice

### Takeaway
Commercial notation programs use parsimonious, adaptive quantisation with user-set grids and tuplet toggles. Their accuracy on expressive input is markedly worse than research HMMs: on piano MUSTER onset error, MuseScore scores 47.9 and Finale 31.9, versus about 22.6 for an HMM pipeline. ScoreCloud markets "no metronome needed" singing transcription, but its algorithm is undocumented.

### Cited Findings
- **Dorico.**
  - The MIDI Quantize Options cover both recorded and imported MIDI. There is a "Detect tuplets" switch: turning it off guarantees no tuplets.
  - Staff describe the algorithm as "adaptive, probabilistic" and seeking "the most parsimonious quantisation", so triplets appear only when clearly intended. "Requantize" reprocesses the original MIDI positions with different units.
  - Users report recorded swing becoming tuplets. Suggested workaround: quantise to straight 8ths, then requantise the true triplets.
  - [Dorico Quantize Options](https://www.steinberg.help/r/dorico-pro/6.1/en/dorico/topics/project_file_handling/project_file_handling_quantize_options_r.html); [MIDI Quantize dialog](https://steinberg.help/dorico/v2/en/dorico/topics/project_file_handling/project_file_handling_midi_quantize_options_dialog_r.html); [forum: nested tuplets](https://forums.steinberg.net/t/best-advice-to-avoid-these-crazy-nested-tuplets-when-recording-live/906149); [forum: triplet detection](https://forums.steinberg.net/t/triplet-detection/113291)
- **Sibelius.** One forum anecdote says Sibelius does better on complex MIDI imported unquantised. This is **anecdotal**: I found no Sibelius Flexi-time documentation — [Steinberg forum](https://forums.steinberg.net/t/best-advice-to-avoid-these-crazy-nested-tuplets-when-recording-live/906149)
- **Commercial accuracy.** MuseScore and Finale had E_onset of 47.90 and 31.85, versus 15.55 for the transformer and 22.58 for the HMM pipeline (piano) — [Beyer & Dai](https://arxiv.org/html/2410.00210v1)
- **ScoreCloud.**
  - The pipeline detects pitch, onsets, tempo/beat and subdivisions, then infers meter.
  - For singing, "usually no need to play with a metronome at all". An optional built-in click is available, and an external metronome can be detected by separating percussive sounds.
  - Singing without lyrics gives better onsets.
  - Sound On Sound: it does not require "forced, mechanical strict-tempo playing".
  - [ScoreCloud audio-to-score](https://scorecloud.com/learn/audio-to-score-transcription/); [ScoreCloud manual: recording](https://scorecloud.com/support/manual/recording-audio/); [Sound On Sound](https://www.soundonsound.com/node/4910661)

### Inferences
- **[inference]** Copy Dorico's UX levers: a "Detect triplets" toggle (default off for simple melodies), a minimum grid (8th/16th), and "requantize" over stored raw onsets, so users can change grid or tempo without re-recording.

### Gaps
- I did not verify MuseScore, Finale, Logic or Cubase real-time input docs, or HumBeatz, Dubler, Flat or Soundslice rhythm handling.

## Q5. Product-level accuracy strategies (metronome, latency calibration, alternatives)

### Takeaway
In metronome mode, the dominant error sources are systematic offsets: output latency (Bluetooth adds about 125-275 ms on AirPods), input latency, and the singer's lead. These should be measured, not trusted from the API. Do a loopback calibration (play a click, record it, cross-correlate) and/or estimate the offset from the recording itself (the circular-mean phase the app already does). `AudioContext.outputLatency` only exists in Safari 18.4+ and can drift for Bluetooth.

### Cited Findings
- **outputLatency support.** `AudioContext.outputLatency` is supported in Chrome/Edge 102, Firefox 70 and **Safari 18.4**. It is an *estimate* of output latency, e.g. for Bluetooth earbuds or USB interfaces — [web.dev](https://web.dev/articles/audio-output-latency); [MDN](https://developer.mozilla.org/docs/Web/API/AudioContext/outputLatency)
- **getOutputTimestamp bug.** After iOS 15.1, `getOutputTimestamp` returned contextTime values about 1/10,000 of `currentTime` (an Apple forums report). Treat it as unreliable — [Apple Dev Forums](https://developer.apple.com/forums/thread/696356). See also the WebKit bug on audio latency: [WebKit 236363](https://bugs.webkit.org/show_bug.cgi?id=236363)
- **AirPods drift.** Actual AirPods latency differs from the AVAudioSession prediction "and changes over time" — [Apple Dev Forums](https://developer.apple.com/forums/thread/679274)
- **Measured Bluetooth latency** (Stephen Coyle via press; 2019-2022 measurements, approximate): original AirPods about 274 ms, the 2019 refresh about 178 ms, AirPods Pro about 144 ms, AirPods Pro 2 about 126 ms — [MacRumors](https://www.macrumors.com/2019/12/23/airpods-pro-bluetooth-latency/); [9to5Mac Pro 2](https://9to5mac.com/2022/11/15/airpods-pro-2-latency-test/)
- **Loopback method.** Round-trip latency is "the time offset between output and input, using a normalized correlation algorithm to locate the output tone within the input stream" (Android CTS) — [Android loopback test](https://source.android.com/docs/core/audio/latency/measure). An open-source web app measures browser round-trip latency: [Superpowered WebBrowserAudioLatencyMeasurement](https://www.github.com/superpoweredSDK/WebBrowserAudioLatencyMeasurement)
- **Chromium latency tracing** excludes mic and sound-card hardware buffers, so API-reported numbers understate true round-trip — [Chromium docs](https://chromium.googlesource.com/chromium/src/+/21c0bd9/docs/media/latency_tracing.md)
- **Metronome resolves ambiguity.** Aligning a performance to a metronome "can remove ambiguity about the underlying metrical grid" — [singing transcription paper, arXiv 2008.12710](https://arxiv.org/pdf/2008.12710v2)

### Inferences
- **[inference] Metronome mode.**
  1. Schedule clicks with `AudioContext` time.
  2. If the speaker is used, detect each click's arrival in the mic signal: matched filter or cross-correlation against the known click waveform, within ±400 ms windows. This gives the true round-trip per click, removing reliance on `outputLatency`/`baseLatency`, and handles Bluetooth drift if measured per recording.
  3. If headphones are used (no bleed), run a one-time "tap/whistle along" or loopback calibration and store the result per output-device id. Re-prompt when the device changes.
  4. Remove the singer's constant lead by circular mean, as the app already does. Then run the metrical HMM with tempo *clamped* to the click tempo (small σ_v), rather than nearest-grid rounding. This still lets context decide 16th vs triplet vs dotted.
- **[inference] Free mode.**
  - Offer a count-in or "tap the beat while listening back" option. Tapped beats provide tempo and phase, collapsing the search to positions only.
  - Always show half/double-time and an alternative meter as one-tap swaps.
  - Store raw onsets so the score can be requantised.

### Gaps
- I found no published measurements of iOS Safari `getUserMedia` input latency, or of how accurate `outputLatency` is on iOS 18.4+.

## Q6. Duration/rest decisions and evaluation metrics; bottom line

### Takeaway
Quantise **onsets** (positions) first with the global model. Then decide each note's notated duration separately: note value = the gap to the next onset, unless the sounded offset ends clearly early (a rest), using a threshold rule or a separate small model. Nakamura's group handled note values with a separate MRF stage and cut error about 40% vs simpler methods. Evaluate with tempo-scale-invariant metrics: the rhythm correction rate, or MUSTER E_onset/E_offset.

### Cited Findings
- **Offset/note-value stage.** Nakamura, Yoshii & Dixon (TASLP 2017) recognise note values (offsets) with a Markov random field after onset quantisation. They report about a 40% average error reduction vs simpler methods — [Note value recognition, arXiv 1703.08144](https://ar5iv.arxiv.org/html/1703.08144)
- **MUSTER components.** E_p (pitch), E_miss, E_extra, E_onset (scale + shift operations to align onsets), E_offset (note-value accuracy) — [Beyer & Dai](https://arxiv.org/html/2410.00210v1)
- **Rhythm correction rate.** R = (number of scaling ops + number of shift ops) / N, computed by DP — [arXiv 1701.08343](https://arxiv.org/pdf/1701.08343)
- **Note-value error rate.** The fraction of notes with wrong note values. About 2% is "reasonable" as the limit for amateur keyboard melodies — [arXiv 1908.06969](https://arxiv.org/pdf/1908.06969v1.pdf)

### Inferences
- **[inference] Rest rule.** Insert a rest if (next onset − this offset) exceeds max(about 35-40% of the gap, about 1 grid unit at the current tempo) *and* the resulting rest lands on a reasonable grid position. Otherwise extend the note (legato). Whistled and hummed notes often decay early, so bias toward legato.
- **[inference] Final note.** Extend to the next strong beat or the end of the bar if the sounded duration is within about 1 beat, and prefer filling the bar.
- **[inference] Bottom line.**
  - **(a) Metronome mode.** Measured-latency compensation (click-bleed detection or loopback) plus lead removal plus a metrical-HMM Viterbi with tempo fixed. Realistic target: about 1-3% note errors for simple tunes, mostly singer mistakes (by analogy with Nakamura's 2% at known tempo).
  - **(b) Free-tempo mode.** Joint (position × tempo) Viterbi with duple/triple models and pickup via the initial-position distribution, top-k alternatives (T/2, 2T, other meter), and an optional tap-along. Realistic target: about 5-10% note errors before user correction (by analogy with Cemgil's about 5% on expressive piano and Nakamura's about 9-13% on polyphonic piano). Tempo-octave choices are best left to the user.
  - All of this is implementable in pure TypeScript with no ML runtime. Both mode figures are **unverified** for whistling.

### Gaps
- No public monophonic sung or whistled rhythm-transcription benchmark with error rates was found. Creating a small in-house test set (recorded melodies with ground-truth scores) and measuring R or MUSTER is recommended.

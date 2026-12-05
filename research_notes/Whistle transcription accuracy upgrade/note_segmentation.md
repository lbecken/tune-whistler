# Note-level transcription of monophonic singing / humming / whistling (state of the art 2014-2026)

Scope note: research was capped at about 18 tool calls. The Tony/pYIN paper PDF (code.soundsoftware.ac.uk, eecs.qmul.ac.uk) returned 503/403 or dropped the connection, so its numbers could not be verified. Items marked **[UNVERIFIED - prior knowledge]** come from the researcher's background knowledge, not from a source fetched in this session. The writer should treat them as leads, not facts.

## 1. Probabilistic / DP approaches (pYIN/Tony HMM, Ryynänen-Klapuri, Molina, change-point segmentation) and their accuracy

### Takeaway
Classic HMM/heuristic note trackers (Tony/pYIN, Ryynänen, Melotranscript, Gómez & Bonada) score only about 44-60% COnPOff F on singing. On a 2024 benchmark Tony scored COnPOff F 43.9 clean and 28.4 noisy, against 77.4 for the best neural model. Their real value for this app is the decoding structure: a global Viterbi or DP over (pitch × note-phase) states with explicit transition priors. It replaces greedy split rules, is cheap, and runs client-side in pure TS.

### Cited Findings
- ROSVOT (ACL 2024) benchmark, clean inputs (M4Singer + internal corpus test split, F-scores in %, 50 ms onset tolerance, offset tolerance max(50 ms, 20% of duration), 50-cent pitch tolerance) — [ROSVOT paper](https://arxiv.org/html/2405.09940v2):
  - TONY: COn 67.5, COff 57.8, COnP 45.7, COnPOff 43.9
  - VOCANO: COn 75.8, COnP 58.0, COnPOff 50.2
  - MusicYOLO: COn 82.2, COnP 67.2, COnPOff 58.9
  - Yong et al. 2023: COn 92.0, COnP 72.7, COnPOff 65.8
  - ROSVOT: COn 94.0, COnP 80.3, COnPOff 77.4
- With MUSAN noise added at 6-20 dB SNR, the scores drop as follows. Tony: COn 49.2, COnPOff 28.4. VOCANO: COnPOff 43.4. MusicYOLO: 51.5. ROSVOT: 77.0. Tony is the least noise-robust system in this comparison — [ROSVOT paper](https://arxiv.org/html/2405.09940v2)
- Molina et al. (ISMIR 2014) compared three systems on 38 melodies (1154 s) sung by untrained children and adults, with background noise present. The systems were Gómez & Bonada 2013 (tuning-frequency estimation → short notes → iterative consolidation with tuning refinement), Ryynänen 2008 (HMM note models) and Melotranscript (auditory-model based). They also included a baseline: YIN, round to the nearest MIDI note, split at every change, aperiodicity threshold 0.4, drop notes under 100 ms — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- Findings from that comparison — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf):
  - Melotranscript was best overall, thanks to better segmentation and voicing.
  - Gómez & Bonada was best on onsets but tended to split notes.
  - Ryynänen tended to merge notes and produced spurious notes (voicing errors).
  - The round-and-split baseline was clearly worst.
  - All methods split notes at pitch bends at the start of notes.
  - About 20% of notes had "only bad onset" in every method.
- A 2021 QMUL paper calls Tony "a benchmark method for monophonic singing voice transcription" and reuses its HMM for note boundaries inside vowel regions. It reports that state-of-the-art COnPOff on the Molina-type data is "all lower than 60%" — [Li, Demirel, Proutskova, Dixon, NLP4MusA 2021](https://webspace.eecs.qmul.ac.uk/s.e.dixon/pub/2021/LiDemirelProutskovaDixon-NLP4MusA2021.pdf)
- Tony applies pYIN's pitch track and note HMM, and the user then corrects them interactively. The paper timed annotation over 96 recordings and reports that Tony's note transcription "compares favorably" with existing tools — [Tony project page](https://sonicvisualiser.org/tony); [Tony paper record](https://code.soundsoftware.ac.uk/publications/147) (PDF not retrievable)
- Dynamic HumTrans (2024) decodes CNN frame posteriors with a Viterbi-like DP. A valid path must pass through a "silence" token between different notes, and short notes are cleaned up with a minimum-length heuristic. This reaches the best humming F1 reported (see section 2) — [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)

### Inferences
- **pYIN note HMM design [UNVERIFIED - prior knowledge]:**
  - States: each candidate pitch (about 3 bins per semitone over roughly 3 octaves) has three states: attack, stable and silent.
  - Emissions: come from the pYIN pitch-candidate probabilities plus a voicing probability.
  - Transitions: attack → stable; stable self-loop; stable → silent; silent → attack of any note. The transition to a new note is weighted by a Gaussian-ish prior on the interval size.
  - Decoding: Viterbi over the whole track, followed by a post-step that drops very short notes and splits on amplitude rises (Tony's "onset sensitivity" and "prune" parameters).
  - Verify against the pYIN Vamp source (`MonoNote*.cpp` in the pyin repo) before quoting.
- **Concrete replacement for the app's greedy heuristics:** an offline semi-Markov / segmental DP ("optimal partitioning") over the 10 ms MPM track.
  - Cost of a segment [i, j) assigned pitch p (an integer semitone after tuning) = Σ clarity-weighted robust distance (Huber or Cauchy) between frame cents and p + tuning, plus a per-note penalty λ, plus a duration prior (log-normal on note length, which discourages sub-60 ms notes), plus an interval prior (log-probability of the jump from the previous note's pitch; key-aware, optional).
  - Add an explicit "rest/unvoiced" segment type, scored on low energy and low clarity.
  - Because the segment's pitch is chosen inside the DP, it is the median-like value of its frames. Glides at the start of a note (scoops) are then absorbed by the robust loss instead of creating new notes.
  - Complexity is O(T·Lmax·P). Over 30 s (T=3000) with Lmax=300 frames (3 s, longer notes chained) and about 36 candidate pitches, this is roughly 3×10^7 operations: milliseconds in TS/WASM. PELT pruning (Killick et al. 2012 [UNVERIFIED - not fetched]) makes it near-linear.
- Unlike the current greedy splits, this gives a single global optimum under explicit, tunable priors. Each prior maps to one error type in Molina's taxonomy: λ to split/merge, duration prior to spurious notes, robust loss to glides, so tuning can target the error category observed.
- **Re-articulated repeated notes** cannot be found by a pitch-only cost. Add an onset-evidence term: allow a boundary between two same-pitch segments only where an onset-strength function (see section 3) exceeds a threshold, with a reward proportional to its strength. This is the same idea as Tony's amplitude-based splitting.

### Gaps
- Exact Tony/pYIN COnPOff numbers on the Molina dataset (reported in the 2015 paper) could not be retrieved: the PDF hosts were down.
- Exact Ryynänen-Klapuri HMM parameters (3-state attack/sustain/release note models with a musicological key-and-interval model) were not verified in this session.
- No source found for SiPTH (Molina's hysteresis-based transcriber) accuracy numbers.
- No paper found evaluating PELT or optimal-partitioning segmentation of pitch contours on singing with COnPOff.

## 2. Neural singing / humming transcription 2020-2026: accuracy, size, browser feasibility

### Takeaway
On clean singing, the best published systems reach about 94 COn F and 77 COnPOff F (ROSVOT, 12M parameters). Humming is much harder: the best reported HumTrans model gets about 0.65-0.67 onset+pitch F1, and off-the-shelf singing models (VOCANO, JDC-STP, Sheet Sage, MIR-ST500 baselines, Basic Pitch) are poor on humming, especially octave-aware. No model trained on whistling was found. Basic Pitch (fewer than 17K parameters, ONNX/TF.js, official TS port) is the only proven in-browser option, and on humming it scores only 0.27 octave-aware onset F1.

### Cited Findings
- **ROSVOT (ACL 2024)** — [ROSVOT paper](https://arxiv.org/html/2405.09940v2); [project page](https://rosvot.github.io):
  - About 12M parameters. Inputs are a mel-spectrogram (24 kHz, hop 128) plus an RMVPE F0 contour quantised to 256 bins; output is 120 MIDI classes. Uses multi-scale boundary prediction and an attention-based pitch decoder.
  - Clean: COn 94.0, COnP 80.3, COnPOff 77.4 F; pitch "AOR" 97.0.
  - Out of domain: MIR-ST500 COn 72.1, COnP 65.9, COnPOff 47.4. TONAS COn 55.7, COnPOff 30.0. Gu et al. 2023 scores 78.1/70.0/52.8 on MIR-ST500.
- **Comparisons in the ROSVOT tables:** MusicYOLO COnPOff 58.9; VOCANO 50.2; Yong et al. 2023 65.8 (clean) — [ROSVOT paper](https://arxiv.org/html/2405.09940v2)
- **HumTrans dataset (2023):**
  - About 56.22 hours of humming, the largest humming dataset.
  - Baselines with pretrained checkpoints: VOCANO, Sheet Sage, the MIR-ST500 model and JDC-STP. JDC-STP was best but scored a very low F1 of about 6.7 (validation) and 5.7 (test) under mir_eval `precision_recall_f1_overlap`, i.e. with offsets.
  - Sources: [HumTrans arXiv](https://arxiv.org/abs/2309.09623v2); [HF dataset](https://huggingface.co/datasets/dadinghh2/HumTrans)
- **Dynamic HumTrans (2024):** a minimal Basic-Pitch-style CNN on CQT with harmonic stacking, a silence token and DP decoding. Test F1 at 50 ms onset tolerance, offsets ignored — [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1):

  | Method | Octave-invariant, note + onset | Octave-invariant, notes only | Octave-aware, note + onset | Octave-aware, notes only |
  |---|---|---|---|---|
  | Dynamic HumTrans | 0.673 | 0.850 | 0.651 | 0.817 |
  | MIR-ST500 model | 0.604 | — | 0.361 | — |
  | VOCANO | 0.564 | — | 0.341 | — |
  | JDC-STP | 0.490 | — | 0.286 | — |
  | Basic Pitch | 0.434 | 0.729 | 0.268 | 0.432 |
  | Sheet Sage | 0.170 | — | 0.161 | — |

- HumTrans ground truth has misaligned onsets and offsets. Participants hummed along to the melody ("self-labeling") with no post-processing. Only 52% of training clips and 57% of test clips had a detected note count matching the labels — [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)
- **Vocadito (40 tracks, 29 singers):** VOCANO scores note F (with offsets) 0.43-0.50 and Fno (no offsets) 0.57-0.64. Rounding the ground-truth f0 to semitones gives only F 0.20 and Fno 0.38. In other words, naive quantisation of a perfect pitch track is very bad — [vocadito](https://ar5iv.labs.arxiv.org/html/2110.05580)
- **Basic Pitch:**
  - Fewer than 17K parameters, peak memory under 20 MB.
  - Outputs onset, note and pitch-bend posteriorgrams, then post-processes them into notes.
  - Runs in the browser; available as TF, CoreML, TFLite and ONNX.
  - Its paper notes that singing "may have a high degree of fluctuation around a center pitch", which makes note estimation hard.
  - Sources: [Basic Pitch about](https://basicpitch.spotify.com/about); [Spotify engineering](https://engineering.atspotify.com/meet-basic-pitch/); [GitHub](https://github.com/spotify/basic-pitch); [paper](https://arxiv.org/pdf/2203.09893)

### Inferences
- No published model is near "near-zero errors" even on clean singing: the best COnPOff is about 77%. For whistling (a near-sinusoid, no lyrics, clean onsets) the problem is easier than sung lyrics, but no benchmark exists.
- A 12M-parameter ROSVOT-class model would be about 48 MB in fp32 (about 12 MB int8). In principle it could run offline in ONNX Runtime Web (WASM) on iPhone for a 30 s clip. It also needs an RMVPE F0 front end (RMVPE is about 90M parameters [UNVERIFIED]), which is heavy for iOS Safari; the app's own MPM F0 could replace it. No browser port exists. Feasible, but it is an engineering project.
- **Recommended neural path:** a tiny Basic-Pitch-sized CNN fine-tuned on humming and whistling, plus DP decoding (Dynamic HumTrans recipe). It fits easily in TF.js or ONNX Web. Training data could combine HumTrans (cleaned) with synthetic whistle and real user corrections. Basic Pitch as shipped is not adequate for humming (0.27 octave-aware F1).
- Octave errors dominate the off-the-shelf results (big octave-aware vs. octave-invariant gaps). The app's MPM tracker plus a per-user range prior should handle octave choice more robustly than generic models.

### Gaps
- No COnPOff numbers retrieved for VOCANO, Omnizart vocal or MusicYOLO on TONAS or the Molina SVT dataset; the original papers were not fetched.
- No data found on wav2vec/Whisper-feature SVT models (e.g. Gu et al. 2023 is cited only through ROSVOT), YourMT3/MT3 on humming, or any model evaluated on whistling.
- basic-pitch-ts repository details (model size on disk, iOS Safari performance) were not fetched.

## 3. Hard cases and remedies (repeated notes, glides, vibrato vs. trills, drift, tuning, reverb, breath noise)

### Takeaway
The documented failure modes match the app's symptoms:
- splits at pitch bends and scoops (all classic systems)
- ~20% bad onsets
- merges of repeated notes (HMM systems)
- spurious notes from voicing errors
- naive semitone rounding of a perfect f0 giving very low F (0.20)

The literature remedies are: model ornaments as part of a note, estimate the note pitch robustly over its stable part, use iterative tuning refinement, and use a separate onset-evidence channel for re-articulations.

### Cited Findings
- **Annotation conventions to adopt as ground truth** — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf):
  - Pitch bends at note start and vibrato are not separate notes.
  - Portamento between two notes does not create a third note.
  - Onsets go at the start of voiced segments and at each clear change of pitch or phoneme.
  - For voiced consonant + vowel (e.g. "la"), the onset is at the vowel.
  - Note pitch is annotated per note in cents, including tuning deviation.
- **Failures of existing systems:**
  - All tested systems split notes at pitch bendings at the note start; Gómez & Bonada most of all — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
  - Ryynänen-style HMM merges notes and has spurious voicing — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- **Tuning:** Gómez & Bonada handle tuning by iterating three steps: tuning-frequency estimation, short-note segmentation, and consolidation with re-estimation of tuning — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- **Note pitch is ambiguous:** the "center" pitch of a fluctuating note is perceptually subjective. Annotators also disagree on grace notes and ornaments (split vs. merged) and on onset placement — [vocadito](https://ar5iv.labs.arxiv.org/html/2110.05580)
- **Repeated notes in a learned system:** Dynamic HumTrans forces a silence token between notes in its DP and infers onsets and offsets from the decoded notes — [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)
- **Noise:** training with noise augmentation is what keeps ROSVOT stable under 6-20 dB SNR noise (COnPOff 77.4 → 77.0), while Tony drops 43.9 → 28.4 — [ROSVOT paper](https://arxiv.org/html/2405.09940v2)

### Inferences (concrete algorithmic ideas, client-side)

**(a) Repeated notes / tonguing.** On a near-pure whistle tone the useful onset cues are:
- the log-energy derivative (rectified)
- the clarity/periodicity dip (MPM NSDF peak drops during a tongue stop)
- a burst of broadband (aperiodic) energy, i.e. high-frequency content above the whistle band
- a phase-deviation or complex-domain onset function, which catches re-articulations without an energy dip

Combine these into one onset-strength curve and pick peaks adaptively (local median plus δ). Then give the DP a reward for placing a same-pitch boundary at a peak, rather than using fixed 5-9 dB dip thresholds. [Onset detection function families per Bello et al. 2005 tutorial — UNVERIFIED, not fetched.]

**(b) Glides and scoops.** Use a robust segment pitch: the median or trimmed mean over the "stable core", e.g. the middle 60% of a segment or the frames with the lowest |dF0/dt|. Combine it with a duration prior so a 40-80 ms scoop costs more as a separate note than as an outlier inside the neighbouring note.

**(c) Vibrato vs. trill.** Vibrato is a quasi-periodic oscillation (about 4-7 Hz, usually under ±1 semitone [UNVERIFIED typical figures]) around a constant centre. A trill alternates between two plateau levels at least a semitone apart. Fit both models to the windowed contour and compare likelihoods: a sinusoid around the mean vs. a two-level step sequence. Alternatively, rely on the robust per-segment loss, which treats vibrato as noise when the per-note penalty is high enough.

**(d) Drift and end-of-note fall-off.**
- Weight frames by clarity and energy so the decaying tail counts little.
- Trim the last ~50-80 ms of a segment before estimating pitch.
- Within a note, allow linear drift (fit a line, use its mid-value) rather than a constant.

**(e) Tuning.** Replace the per-frame circular mean with an iterative "segment → estimate global or slow-varying tuning from segment pitches → re-segment" loop (Gómez & Bonada style). For an untrained whistler, also decode in relative-interval space: the interval prior favours small steps, and an optional key model is inferred after a first pass (Krumhansl-type key profiles [UNVERIFIED]). The final snap uses key-aware quantisation, preferring in-scale pitches when a note's cents value is ambiguous (within ±30 cents of the midpoint).

**(f) Reverb.**
- Use the onset-strength channel rather than requiring silence gaps.
- Hold voicing with hysteresis but let the DP break notes at onset peaks.
- Optionally apply a simple spectral-subtraction dereverb / decay-tail suppression on the energy envelope before onset detection.

**(g) Breath noise.**
- Require periodicity (clarity) and a harmonic/whistle-band energy ratio for a "note" segment.
- Give "rest" segments a cheap cost and notes a minimum duration (e.g. ≥70-90 ms) unless strongly periodic.
- Breath bursts then become onset evidence rather than notes.

### Gaps
- No whistling-specific study of onset cues (tongued vs. breath-articulated whistling) was found.
- No measured comparison of tuning-estimation methods for drifting untrained singers was found in this session.

## 4. Perceptual onset placement and how close the field is to "almost no mistakes"

### Takeaway
The standard tolerance is ±50 ms onset, ±50 cents pitch, and offset within max(50 ms, 20% of duration). Even with these tolerances, human annotators of singing agree on only 64% of notes with offsets (74% without). The best automatic systems reach about 77% COnPOff on clean singing and about 65% octave-aware onset+pitch F1 on humming, so "near-zero errors" on arbitrary hums is beyond the current state of the art. It is realistic only by narrowing the problem (whistle and hum with clear articulation, user calibration, key lock, interactive correction).

### Cited Findings
- **Tolerances:** pitch within ±0.5 semitone; offset within ±max(50 ms, 20% of GT duration); onset ±50 ms in the MIREX-style criteria — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- **±50 ms is "very restrictive" for singing with lyrics:** many onsets are unclear even for expert musicians, and about 20% of notes in every method had only a bad onset — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- **Onset placement convention:** at the vowel or voiced start, not the consonant — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- **Inter-annotator agreement (vocadito):** note F 0.64 (range 0.34-0.88), Fno 0.74 — [vocadito](https://ar5iv.labs.arxiv.org/html/2110.05580)
- **Best clean-singing system:** COnPOff 77.4 F (ROSVOT) — [ROSVOT paper](https://arxiv.org/html/2405.09940v2)
- **Best humming system:** 0.651 octave-aware onset+pitch F1 (Dynamic HumTrans) — [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)

### Inferences
- For notation, rhythm comes from quantised onsets, so onset jitter under ~50 ms mostly disappears after beat quantisation. For rhythm the onset should be the perceived attack: the energy and periodicity rise, not the later point where pitch stabilises. A scooped note's onset belongs at the start of the scoop, while its pitch belongs to the stable part.
- P-centre theory places the perceived beat slightly after the acoustic onset for slow-attack sounds [UNVERIFIED - not sourced]. With a consistent offset this is harmless for notation.

### Gaps
- No source fetched on P-centres for sung or whistled notes.
- No whistle-specific accuracy figure exists in the literature found.

## 5. Commercial tools: technique and accuracy

### Takeaway
Little is published about commercial techniques. The evidence from Dubler 2 docs and reviews is that commercial real-time voice-to-MIDI relies on user-facing controls rather than better decoding: pitch "stickiness" (hysteresis), note and key restriction, octave shift, and pitch bend. Reviewers still find that the output usually needs editing.

### Cited Findings
- **Dubler 2 pitch settings** — [Vochlea pitch and control settings](https://vochlea.com/learn/pitch-and-control-settings); [Vochlea tips](https://vochlea.com/learn/tips-for-pitch-to-midi):
  - Pitch Stickiness: how close the voice must get to another note before the output changes. Higher means easier to hold, harder to leave, i.e. hysteresis.
  - Input level: sensitivity to quiet humming vs. noise.
  - Octave shift: for whistling, shift down 1-2 octaves and whistle near the mic, not into it.
  - Note restriction: click keys to disable notes.
  - Vochlea recommends restricting notes for the best pitch-to-MIDI results.
- **Dubler 2 key handling:** detects the key "you're in (or aiming for)" and locks output notes to it — [MusicRadar review](https://www.musicradar.com/reviews/vochlea-dubler-2)
- **Dubler 2 accuracy in practice:**
  - Pitch results depend on the Stickiness trade-off between timing accuracy and pitch stability, and it is better for beats than pitch — [MusicTech review](https://musictech.net/reviews/software-instruments/vochlea-dubler-2-review/)
  - "Virtually all MIDI that Dubler 2 spits out requires editing"; it works best with a skilled, accurate vocalist — [Sound On Sound review](https://www.soundonsound.com/reviews/vochlea-dubler-2)
- **Tony** (research tool) puts interactive correction at the centre: automatic pYIN notes followed by fast human correction, with editing time measured — [Tony](https://sonicvisualiser.org/tony)

### Inferences
- Strategies worth copying:
  - (1) **Key/scale lock**, either user-chosen or auto-detected after a first pass, used as a prior in the DP rather than as a hard snap.
  - (2) **Range/octave calibration:** a short "whistle your lowest and highest note" or "whistle a reference note" step to set the tuning reference and pitch range.
  - (3) **A stickiness-like hysteresis parameter**, which in a DP is simply the per-note penalty λ.
  - (4) **Fast interactive correction** (Tony model) that also produces labelled data.
- Melodyne, Logic Flex Pitch, Ableton "Convert Melody to MIDI", ScoreCloud, imitone, Klangio, AnthemScore and Google Hum-to-Search: background knowledge [UNVERIFIED, not fetched in this session]:
  - Melodyne / Flex Pitch: offline note "blobs" with user-adjustable separation and correction tools.
  - Ableton's Convert Melody to MIDI: an offline monophonic converter.
  - Google Hum to Search: matches a learned melody embedding against recordings rather than transcribing notes. It shows that retrieval tolerates transcription errors that notation cannot.

### Gaps
- No primary documentation fetched for imitone, ScoreCloud, Klangio Sing2Notes / Melody Scanner, HumBeatz, Melodyne, Ableton, Logic Flex Pitch, AnthemScore, Humtap or Google Hum to Search.
- No published accuracy numbers found for any commercial hum/whistle-to-MIDI product.

## 6. Evaluation: metrics and cheap ground truth

### Takeaway
Use the Molina/COnPOff framework, or mir_eval's `transcription` module, which implements the same onset/pitch/offset criteria. The segmentation-error categories (split, merged, spurious, non-detected, only-bad-onset / pitch / offset) are the right diagnostics for tuning DP priors. Build ground truth by bootstrapping from automatic output corrected by a human (the Molina and Tony approach).

### Cited Findings
- **Molina framework measures** — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf):
  - Precision, recall and F for COnPOff, COnP and COn, with one-to-one note matching.
  - Error categories: OBOn, OBP and OBOff (only-bad onset, pitch, offset), Split (one GT note covered by several transcribed notes, each overlapping ≥40%), Merged (the complement), Spurious and Non-detected.
  - Matlab toolbox with a piano-roll GUI and `listnotes.m` to list problem notes.
- **Molina ground-truth method:** run a baseline transcriber first, then have experts correct it (cross-annotated) — [Molina et al. 2014](https://archives.ismir.net/ismir2014/paper/000298.pdf)
- **mir_eval usage:** `transcription.precision_recall_f1_overlap` (with offsets) is used for HumTrans; Dynamic HumTrans uses a 50 ms onset tolerance and ignores offsets, with an octave-invariant variant — [HumTrans](https://arxiv.org/abs/2309.09623v2); [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)
- **Self-labelled ground truth is unreliable:** "hum along" labels without correction had misaligned onsets and offsets, and about 45-48% of HumTrans clips had note-count mismatches — [Dynamic HumTrans](https://arxiv.org/html/2410.05455v1)
- **Report against several annotators:** use Amax (best match over annotators) when transcription style is ambiguous — [vocadito](https://ar5iv.labs.arxiv.org/html/2110.05580)

### Inferences
- **Cheap labelled set:**
  - Record about 30-50 real whistle and hum clips covering the hard cases (repeated notes, legato leaps, scoops, vibrato, untuned whistlers, a reverberant room).
  - Auto-transcribe them, correct them in-app, and store the corrected notes as JSON.
  - Evaluate in CI with a TS port of the COnPOff / mir_eval matching rules, reporting split, merge, spurious and missed counts separately.
  - User corrections in production (opt-in) grow the set further.
- **Synthetic-to-real gap:** the app's thresholds were tuned only on synthetic whistle. The literature shows tuning on real data matters: noise and articulation dominate errors (Tony noisy 28.4 vs. clean 43.9). Keep the synthetic generator only for regression tests of specific phenomena.
- **Known-melody clips:** have users whistle known tunes (e.g. public-domain melodies) so the reference score is known and only alignment is needed.

### Gaps
- No exact mir_eval documentation page was fetched (default parameters: onset tolerance 0.05 s, pitch tolerance 50 cents, offset ratio 0.2, offset min tolerance 0.05 s [UNVERIFIED - prior knowledge, consistent with the Molina definitions above]).

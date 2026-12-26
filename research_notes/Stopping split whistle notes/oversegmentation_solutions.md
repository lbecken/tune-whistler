# Over-segmentation: how to stop one whistled note becoming two (December 2026)

Adds to `research_notes/Whistle transcription accuracy upgrade/`; earlier findings are not repeated. Labels:
- **[chart]**: read off a published chart by pixel measurement, about ±0.5 points.
- **[own check]**: measured for this note on unlabelled real whistles. It shows behaviour, not accuracy.
- **[hand calculation]**: worked out from source code, not run.

## Ranked summary: what most credibly fixes splits?

### Takeaway
No published method has been tested for splits on whistling. The best-supported fixes target **two different faults**: a small pitch drift cut into two neighbouring semitones, and a wobble in level taken for a repeat. Every fix trades splits for merges.

| Rank | Fix | Evidence that it cuts splits | Cost | Plain JS on a phone |
|---|---|---|---|---|
| 1 | **Pitch hysteresis.** Let each note have its own free pitch, and start a new note only after a large or lasting change | Measured on singing: same-pitch splits 5.6% → 1.0% (SiPTH vs round-and-cut baseline) | Merged notes 4.0% → 12.3% | Yes, trivial |
| 2 | **Require a two-sided level dip for a same-pitch repeat**, on top of the onset cue | Indirect: SwiftF0 0.3, CANTE and Essentia use a level dip as a repeat cue. None found requires dip **and** onset, and no before/after test was found | Merges legato repeats that have no dip | Yes; an MIT-licensed TypeScript version exists |
| 3 | **Minimum note length around 100 ms, by merging rather than deleting** | Measured on singing: needed for onset splitting to pay off (Tony) | Loses genuine very short notes | Yes |
| 4 | **Rhythm prior**: prefer splits that land on the beat grid | Measured on singing: extra notes 18.0% → 13.7% | Missing notes 12.1% → 13.5%; needs a beat estimate | Yes, but the largest change |
| 5 | **One-tap "join notes" and a "fewer / more notes" slider** | Common in commercial tools; joining is quicker than splitting | User effort | Yes |

### Cited Findings
- Sources for each row are in the sections below. The TypeScript version for rank 2 is the note stage of the SwiftF0 web demo, MIT licence — [repository](https://github.com/swift-f0/swift-f0.github.io)

### Inferences
- Do 1 and 2 first. They fit the existing Viterbi search as changed costs plus a small joining step, so no new engine is needed.
- Fix 1 matters at least as much as fix 2. In the own check below, touching neighbours one semitone apart were three times as common as touching same-pitch pairs.

### Gaps
- No split rate for whistling was found for any system, research or commercial.

## How do specific systems handle splits, and what rates are published?

### Takeaway
Published split rates run from about 1% to 21%, but the **definitions differ**. The lower figures count only splits that keep the same semitone.

### Cited Findings
**Error rates on the same 38 sung melodies (1,154 s)**

| Study and definition | System | Split | Merged |
|---|---|---|---|
| Molina 2014: pitch ignored | Round-and-cut baseline | 21% | 14% |
| | Gómez & Bonada | 16% | 16.5% |
| | Ryynänen HMM | 11.5% | 24.5% |
| | Melotranscript | 8% | 7% |
| SiPTH 2015: all pieces must round to the true semitone | Round-and-cut baseline | 5.6% | 4.0% |
| | Gómez & Bonada | 1.4% | 6.6% |
| | HMM (Ryynänen-inspired) | 1.2% | 12.5% |
| | SiPTH hysteresis | 1.0% | 12.3% |

All values **[chart]** — [Molina 2014, Fig. 2](https://archives.ismir.net/ismir2014/paper/000298.pdf); [SiPTH, Fig. 12](https://emilio-molina.github.io/publications/Molina-et-al.-2015-SiPTH-Singing-transcription-based-on-hysteresis-defined-on-the-pitch-time-curve.pdf)

**SiPTH** — [paper](https://emilio-molina.github.io/publications/Molina-et-al.-2015-SiPTH-Singing-transcription-based-on-hysteresis-defined-on-the-pitch-time-curve.pdf)
- Compares pitch with the note's running average and ignores deviations under 0.5 semitone. It accumulates the rest and starts a new note at 0.1 semitone × seconds. A one-semitone step must therefore last about 100 ms.
- Its sweep shows the trade-off. From an area threshold of 0.02 to 0.1, splits fall from about 4% to 2%, merges rise from about 8% to 12%, and correct notes rise from about 46% to 55%. At 0.3, correct notes drop to about 35% **[chart]**.
- The authors call it robust to vibrato but say "lalala" repeats are often merged.

**pYIN / Tony** (corrects unverified items in the earlier note)
- Each note must pass attack → stable → silent. The next note must have the same pitch or be **at least 2/3 semitone away** — [Tony paper](https://www.tenor-conference.org/proceedings/2015/04-Mauch-Tony.pdf)
- A level rise over two 5.8 ms hops cuts a note. The default sensitivity of 0.7 equals a rise of about 3.1 dB. Notes under 0.1 s are **discarded**, not merged — [source code](https://raw.githubusercontent.com/c4dm/pyin/master/PYinVamp.cpp)
- The grid search has the clearest evidence that an onset cue needs a length rule — [Tony paper, Table 3](https://www.tenor-conference.org/proceedings/2015/04-Mauch-Tony.pdf):

| Setting | COnPOff F | COnP F |
|---|---|---|
| Neither rule | 0.38 | 0.56 |
| Pruning at 0.10 s only | 0.41 | 0.60 |
| Onset rule only (s = 0.8) | 0.39 | 0.52 |
| Both | 0.49 | 0.68 |

**SwiftF0 0.3.0** (September 2026) is the closest published relative of this app's segmenter: one exact global search, with a browser version.
- Each note costs 5 units, or an 80 ms "pitch hold". The note's pitch is **any measured value, not a semitone**. Misfit is linear and capped at 2 semitones — [source](https://github.com/lars76/swift-f0/blob/main/swift_f0/music.py)
- A same-pitch repeat needs a level dip measured against **both** sides within 64 ms, counted from 3 dB down. A fade, quiet on one side only, costs nothing — [method article](https://swift-f0.github.io/how/#how-notes)
- Its worked example keeps one note despite a 9 dB dip on a violin repeat that the ground truth marks as two notes. That is an admitted merge — [method article](https://swift-f0.github.io/how/#how-notes)
- The author claims 4–7% more accurate notes than the previous version. No split rate is given — [changelog](https://github.com/lars76/swift-f0/blob/main/CHANGELOG.md)

**Others**
- **CREPE Notes:** joins neighbouring segments unless their median pitches differ by more than 1 semitone. It adds repeats only at very confident onsets (0.7) and drops notes under 30 ms — [paper](https://arxiv.org/html/2311.08884)
- **CANTE:** cuts on a level more than 10 dB below the ±150 ms average. Minimum note 50 ms — [paper](https://ar5iv.arxiv.org/html/1510.04039)
- **Essentia:** 60 cents from the running mean, level z-score below −2, minimum 0.1 s — [source](https://github.com/MTG/essentia/blob/master/src/algorithms/tonal/pitchcontoursegmentation.h)
- **Basic Pitch:** onset 0.5, frame 0.3, minimum 127.7 ms — [source](https://github.com/spotify/basic-pitch/blob/main/basic_pitch/inference.py).
- **Faghih & Timoney:** onset F of 0.47 at ±50 ms and 0.83 at ±150 ms on the better of two datasets. Sung note transitions averaged 57 ms (SD 41) — [thesis](https://mural.maynoothuniversity.ie/17992/1/Behnam%20Faghih%20-%2018250013%20-%20PhD%20Thesis%20-%20Final%20Editon.pdf)

### Inferences
- Gómez & Bonada scores 16% splits when pitch is ignored and 1.4% when the pieces must share the true semitone. This suggests **most classic splits change pitch**. The two definitions also differ in overlap and onset rules, so it is not proof.
- The app's `minNoteSec` is 0.06 s, shorter than most defaults above (0.1–0.128 s).

### Gaps
- Yang et al. (ICASSP 2017) is closed access. Only the abstract was seen: a hierarchical HMM over pitch and its slope, with "encouraging" results — [record](https://unpaywall.org/10.1109%2FICASSP.2017.7952166)
- Ryynänen & Klapuri's 2004 error rates could not be retrieved.

## Two cues for a same-pitch repeat: how deep and long is a real whistle dip?

### Takeaway
No published measurement for musical whistling was found. In the own check, **wobbles are shallow and short (about 30 ms), while clear breaks are 20 dB or deeper and last about 70–80 ms**. The two overlap at 8–18 dB.

### Cited Findings
**Whistled speech, the nearest published data**
- Silbo Gomero whistlers separate "interrupted" consonants (silence) from "continuous" ones (a dip only). Mean silence was about 0.17 s for voiceless stops, 0.12 s for nasals and 0.03 s for voiced spirants **[chart]**, with 13–16 tokens each — [Rialland 2005](http://annierialland.free.fr/wlanguages.pdf)

**Whistle stability**
- 28 people whistled simple melodies more precisely than they sang them. Pitch was read only from the middle 250 ms of each note — [Belyk 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5936900/)
- An IST Lisbon thesis on whistle-to-MIDI describes the split faults directly. Untrained whistlers need time to settle at the start, sag at the end, and slide early into the next note. Wobbles over a semitone add false short notes, and amplitude detectors give false onsets. It gives no error rate — [MSc thesis](https://fenix.tecnico.ulisboa.pt/downloadFile/395137874249/dissertacao.pdf)

**[own check] Dips inside held pitches.** One random whistle per performer from [MLEnd](https://github.com/MLEndDatasets/HumsAndWhistles); 126 clips had usable pitch. It covers 1,105 s of stretches that stay within about ±60 cents, bridging gaps up to 250 ms. Level uses 10 ms windows; depth is measured against the quieter side within 100 ms.

| Dip depth | Count per dB | Median width | Tone lost nearby |
|---|---|---|---|
| 1–3 dB | about 640 | 30 ms | 23% |
| 4–6 dB | about 350 | 30 ms | 32% |
| 8–12 dB | about 150 | 30 ms | 58% |
| 15–18 dB | 60 | 50 ms | 71% |
| 18–21 dB (minimum) | 44 | 60 ms | 73% |
| 21–30 dB (second peak) | about 52 | 70 ms | 84% |
| 30–40 dB | about 36 | 80 ms | 97% |

**[own check] The app's v3 engine on the same sample.** 123 clips were routed as whistle, giving 4,329 notes. Default settings, no ground truth.
- **Touching same-pitch pairs: 205.** Only 15% had a dip under 10 dB, and 32% under 15 dB.
- **Touching pairs one semitone apart: 606.** 59% had a dip under 6 dB, and 59% included a note under 150 ms.
- One-semitone steps outnumbered two-semitone steps 2.85 to 1 when touching, but only 1.53 to 1 after a rest.

### Inferences
- **Suggested starting rule, to be tuned on labelled clips:** allow a repeat when the two-sided dip is at least 15 dB; or when it is 8–15 dB, lasts 40 ms or more, and the onset cue agrees. Below 8 dB, never split on the onset cue alone.
- On this sample a dip rule would affect only a minority of touching same-pitch pairs. If the owner's splits contain a real 20 dB break, the cause may be breath or lip instability, which no level rule can separate from intent.
- **A second route to same-pitch splits, from reading `src/dsp/segment.ts`:** a note that restarts after a REST needs no onset evidence. Unvoiced frames earn up to 2 units each and a note costs 8, so a dropout of roughly 40–50 ms can pay for a second note **[hand calculation]**. Fix 2 must also cover this route, or it will miss short dropouts.
- The excess of touching semitone steps hints at false pitch cuts. It is not proof: the songs' true intervals were not checked, and "Panther" and "StarWars" may contain many semitones.
- The code comment in `src/dsp/onset.ts` says the level dip "adds nothing". That was judged on synthetic takes, whose repeats always have a silence of 40 ms or more or a dip of at least 10 dB (`DECISIONS.md` D16). That test cannot show the dip's value against real wobble.

### Gaps
- No source separates tongued from glottal or breath-pulsed whistle repeats by dip depth.
- No whistle vibrato rate, amplitude jitter or breath-tremolo figures were found.
- The dip table is unlabelled: some deep dips may be accidents, and some shallow ones real repeats. It is the second version of the analysis; the first also counted dips beside very quiet sound, and had its minimum at the same depth.
- The real test needs the owner's own recordings that show the fault, each marked "one note" or "two notes".

## Vibrato, scoops and drift: what stops one note being cut into two semitones?

### Takeaway
The effective methods judge a change **against the note's own pitch, not a fixed semitone grid**. The app fits notes to a grid, which leaves notes sitting near a grid edge exposed.

### Cited Findings
- **Free note pitch:** SwiftF0 states that a new pitch one semitone away needs more than 80 ms, a two-semitone jump 40 ms, and a pitch that returns to the old note 160 ms — [method article](https://swift-f0.github.io/how/#how-notes)
- **Minimum interval:** pYIN requires 2/3 semitone between different notes — [Tony paper](https://www.tenor-conference.org/proceedings/2015/04-Mauch-Tony.pdf). CREPE Notes joins segments whose medians are within 1 semitone — [paper](https://arxiv.org/html/2311.08884)
- **Vibrato-aware contour:** CANTE compares successive vibrato peaks and needs an 80-cent change. It adds a smoothed-slope filter spanning 300 ms, one slow vibrato cycle — [paper](https://ar5iv.arxiv.org/html/1510.04039)
- **Key prior:** adding scales to a rhythm-aware model raised fully correct notes only from 29.1% to 30.7%, within about one standard error — [Nishikimi 2017](https://archives.ismir.net/ismir2017/paper/000004.pdf)

### Inferences
- **[hand calculation]** Take a note at +40 cents that drifts to +70 cents. With the app's costs (25-cent tolerance, note cost 8, 50-cent cap in the release zone), a drifted tail of about **100 ms** already pays for a new note. Under SwiftF0's costs the same 30-cent drift needs about **270 ms**.
- Two ways to add this to the existing search:
  1. Give each note a small free offset (for example ±40 cents in 10-cent steps) and round to a semitone afterwards.
  2. Keep the grid, but after decoding re-join touching notes whose stable pitches differ by less than about 70 cents with no dip between them.
- Option 2 is the smaller change. In the own check, 29% of touching one-semitone pairs differed by under 70 cents, in 88 of 123 clips. The share was similar (27%) for pairs separated by a rest, so some are real steps whistled too narrowly and would be merged wrongly.

### Gaps
- No study isolates the effect of a free note pitch versus a semitone grid on split rate.
- A planned simulation of drifting notes through both segmenters was **blocked by the session's permission system and not run**. The 100 ms and 270 ms figures are hand calculations only.

## Does rhythm context help decide splits?

### Takeaway
Yes, with a measured gain on sung pop melodies: **about 3–4 points fewer extra notes for about 1–1.5 points more missing notes**. The model knew the beat from accompaniment, which a solo whistle lacks.

### Cited Findings
- Adding a key-and-rhythm language model to the same neural front end — [Nishikimi 2021, Table 1](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/0AE8AEECB24DC3D9B689459E11DDA03F/S2048770321000044a.pdf/audio-to-score-singing-transcription-based-on-a-crnn-hsmm-hybrid-model.pdf):

| Input | Extra notes | Missing notes | Overall error |
|---|---|---|---|
| Mixture | 18.00% → 13.70% | 12.07% → 13.50% | 19.06% → 16.61% |
| Separated voice | 17.57% → 14.45% | 8.60% → 9.63% | 18.61% → 15.21% (paper's text says 1.62 points, not 3.40) |

- In an earlier pitch-only model, the rhythm prior raised fully correct notes from 12.9% to 29.1%. It could not see repeats and merged some notes — [Nishikimi 2017](https://archives.ismir.net/ismir2017/paper/000004.pdf)

### Inferences
- Use rhythm as a tie-breaker only. After tempo is found, reconsider weak boundaries where joining gives a simpler rhythm. The app already stores a per-note `confidence` and `doubt`, though `DECISIONS.md` calls their calibration weak.

### Gaps
- No test of rhythm-informed splitting on solo whistling or humming without accompaniment was found.

## What do existing tools say or do about split notes?

### Takeaway
Commercial tools expose a control and let the user repair boundaries. None found publishes a split rate.

### Cited Findings
- **Melodyne:** a two-part slider sets how sensitive it is to potential note starts and how many become active — [manual](https://helpcenter.celemony.com/M5/doc/melodyneEditor5/en/M5tour_NA_Mode_Tools?env=live). Double-clicking a separation removes it — [manual](https://helpcenter.celemony.com/M5/doc/melodyneStudio5/en/M5tour_ToolMain)
- **Ableton Live:** transient markers decide the note divisions, and users can delete markers before converting. Notes that swell in may be missed — [manual](https://www.ableton.com/en/live-manual/12/converting-audio-to-midi/)
- **Dubler 2:** higher "Pitch Stickiness" makes a note easier to hold and harder to leave — [settings](https://vochlea.com/learn/pitch-and-control-settings). Restricting the allowed notes gives fewer ghost notes — [tips](https://vochlea.com/learn/tips-for-pitch-to-midi)
- **Jeff Kaufman's whistle synth** (open source): stays on the current note while the pitch is within ±2 semitones, "to avoid spurious attacks", and bends the pitch instead — [write-up](https://www.jefftk.com/p/whistle-based-synthesis)
- **Repair cost:** in Tony, each join or delete added about 3.5 s and each split 5.7 s. The authors conclude that missed onsets cost more than extra ones — [Tony paper](https://www.tenor-conference.org/proceedings/2015/04-Mauch-Tony.pdf)

### Inferences
- A "fewer / more notes" slider can map to the note cost and the repeat threshold, and re-run the stored search without re-recording.
- Tony's timing argues against over-correcting: a wrong merge is slower to repair than a wrong split. Default to a moderate setting with an easy join gesture.

### Gaps
- No documentation on duplicate or split notes was found for imitone, HumOn, Samplab or ScoreCloud.

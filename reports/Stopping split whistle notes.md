# Stopping split whistle notes

**Bottom line:** the double notes are real, common and fixable. On recordings of 29 people whistling, the current engine (v3) adds about 45 extra notes per 100. In 83% of cases the extra note is one whistled note cut into two *neighbouring pitches*, because the whistler slides or drifts by more than half a semitone while holding it. A very small trained step that decides "one note or two?" cut the corrections needed from **46 to 8 per 100 notes** on 13 whistlers it had never seen. It runs in plain TypeScript with 14 weights and needs no AI runtime.

This was measured in an experiment. Nothing in the app has changed yet.

## What was tested

- **Recordings:** [Belyk et al. 2018, Zenodo 5001716](https://zenodo.org/records/5001716), public domain (CC0). People heard 5-note melodies and whistled them back. The authors measured each whistled pitch by hand, so the true notes are known.
- **Used:** 1,230 takes, 29 whistlers, 6,150 notes. 16 whistlers were used for tuning (683 takes), 13 were held out (547 takes).
- **Code:** `research_notes/Stopping split whistle notes/experiment/` (`run.sh` repeats everything).

## Problems found

### 1. Slides and drift are cut at semitone lines (the main bug)

| Extra notes in v3 | Share |
|---|---|
| Neighbouring pitch (1–2 semitones), touching or after a short gap | 83% |
| Same pitch, touching or after a short gap | 12% |
| Other | 5% |

The engine places every moment of sound on a semitone. It allows only 80 ms of free pitch movement at each end of a note (`transitionMs` in `src/dsp/segment.ts`). Real whistlers slide for 100–300 ms and wander while holding a note. A new note at another pitch needs no attack and no loudness dip, so each slide becomes a chain of short notes.

### 2. It was tuned only on synthetic whistles

`benchmark/clips` is empty. On the repo's synthetic tests v3 makes 0–2 extra notes per 100; on real whistles it makes 45. The earlier report warned about exactly this. No setting chosen on synthetic sound should be trusted without a check on real sound.

### 3. After splitting, the whistler's own pitch is the limit

These people missed intervals by a median of 62 cents, more than half a semitone. Rounding even the *hand-measured* pitches to semitones leaves 40 wrong notes per 100 against the melody they were asked for. The melodies were random and heard once, so a tune you know should go better, but no detector can remove this error. It needs help from the key of the tune, and quick manual fixes.

### 4. The app hides what it is unsure about

Notes that fall between two pitches are shown in orange. But v3 also stores a confidence and a reason for doubt per note, and no screen uses them. "Join prev" exists, but you have to find the double note yourself.

### 5. Phone microphones are uncontrolled

Android Chrome may leave the phone's own automatic volume control on, whatever the app asks for ([Chromium source](https://github.com/chromium/chromium/blob/main/media/audio/android/aaudio_stream_wrapper.cc)). Audio lost during recording can also look like a new note. The size of either effect on your phone is unknown.

## Results on whistlers not used for tuning

| Method | Extra notes /100 | Fixes needed /100 | Takes with the right number of notes | Lost notes /100, synthetic smooth playing |
|---|---|---|---|---|
| Today (v3) | 45.3 | 46.1 | 9% | 5.8 |
| Only change existing settings | 15.3 | 16.3 | 46% | 13.5 |
| Hand-written join rule | 13.2 | 15.1 | 53% | 12.9 |
| **Tiny trained join step (14 weights)** | **6.0** | **7.6** | **74%** | 16.4 |
| Small neural network (16 units) | 3.7 | 5.3 | 83% | 19.8 |

"Fixes" are extra, lost and wrong-pitch notes together, against the hand-measured notes. They do not include the whistler's own wrong pitches (problem 3), and rhythm was not judged.

**The catch is the last column.** Joining more also swallows some real notes when a tune is whistled smoothly, without separating the notes. That column is synthetic, and the real recordings contain mostly separated notes, so the true cost for smooth whistling is unknown. Only recordings of real, smoothly whistled tunes can settle it.

## What others have tried

Full notes: `research_notes/Stopping split whistle notes/oversegmentation_solutions.md`.

- **The same faults are known.** A thesis on whistle-to-MIDI describes untrained whistlers settling late, sagging at the end and sliding early into the next note, which adds false short notes ([IST Lisbon](https://fenix.tecnico.ulisboa.pt/downloadFile/395137874249/dissertacao.pdf)).
- **Ignoring small or brief pitch changes works, at a price.** On singing, one method cut same-pitch splits from about 5.6% to 1.0%, while wrongly joined notes rose from about 4% to 12% ([SiPTH, 2015](https://emilio-molina.github.io/publications/Molina-et-al.-2015-SiPTH-Singing-transcription-based-on-hysteresis-defined-on-the-pitch-time-curve.pdf); read off a chart). The experiment above shows the same trade.
- **Tuning on real sound matters.** A trumpet note detector retrained from synthetic to real recordings went from 25% to 4% false notes ([Hu & Dannenberg, 2005](https://archives.ismir.net/ismir2005/paper/000128.pdf); a small study).
- **Splits are quicker to repair than joins.** In the Tony editor a join took about 3.5 s and a split 5.7 s ([Tony paper](https://www.tenor-conference.org/proceedings/2015/04-Mauch-Tony.pdf)). So the join step should stay moderate rather than aggressive.
- **Commercial tools also rely on the user.** Melodyne, Ableton and Dubler all offer a sensitivity control plus manual repair.
- No published split rate for whistling was found.

## Options, with pros and cons

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| Change existing settings | One-line change | Half the gain, loses fast smooth notes | No |
| Hand-written rule | Easy to explain | Weaker than the trained step | No |
| **Tiny trained join step** | Best gain for its size, instant on a phone, works offline, can learn from your corrections | Needs real recordings; may join smooth notes | **Yes, first** |
| Small neural network | Fewest extra notes | Joins the most smooth notes; harder to inspect | Later, with more data |
| Ready-made audio model (Basic Pitch, SwiftF0) | Already trained | Not made for whistles. Basic Pitch also made split-like pairs in a small check; SwiftF0 agreed with the app's pitch, which is not the problem | No |
| Language model (SLM) | – | Works on text, not sound. Could at most guess likely notes, and would "correct" your own melodies | No |
| Snap doubtful notes to the key | Targets problem 3 | Can flatten intentional off-key notes, so it must be a visible suggestion | Yes, third |
| Ask for a "tu" on each note | Free, makes note starts clear | Changes how you whistle | Keep as a tip |
| Better correction screen | Helps whatever the detector does | Does not improve the first result | **Yes, second** |

## Plan

1. **Fix the splits.** Add the trained join step as a new engine version, keep v3 selectable, and let old tunes be re-analysed. Add the real-whistle test to the benchmark. *Done when:* at most 10 fixes per 100 notes on the held-out whistlers, with the smooth-playing loss reported next to it.
2. **Make fixing fast.** Highlight unsure notes. Offer one-tap "Join" on suspected doubles. Add a "fewer / more notes" slider that redoes the split without recording again. On the pitch view, tap a note to hear it on the piano and drag it up or down. Keep undo.
3. **Learn from your whistling.** Record about 15 tunes on your phone, some smooth and some with repeated notes, correct them and export them (the export exists). Use them to set the join strength. Each join or split you make is a free training example, stored only on the device unless you export it.
4. **Help with pitch.** Suggest the in-key note when a pitch falls between two semitones.
5. **Only if still needed:** try the small neural network with the larger set of recordings.

The rest of your wish list is already in place: static site on GitHub Pages, recognition after recording, piano playback, MIDI export, and tunes stored only on the device.

## Limits of this evidence

- Short 5-note answers in a quiet booth, not whole tunes on a phone.
- The training labels were made automatically from the hand-measured pitches. The final scores were not.
- Rhythm was not tested.
- `ml_and_real_data.md` advises a classifier for same-pitch splits only. The measurements above came later and show that neighbouring-pitch splits matter far more.

## Update: what was built

Steps 1 and 2 are in the app. The shipped join step uses small decision trees instead of the logistic regression tested
above: the same quality on real whistles (7.0 instead of 7.6 fixes per 100 notes on the held-out whistlers) while losing
about half as many real notes in smooth, fast playing. Numbers and reasons: DECISIONS.md, D22.

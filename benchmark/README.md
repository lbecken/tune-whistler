# Accuracy benchmark

The benchmark measures how well the app turns real whistling and humming into sheet music. It
runs the transcription on recordings whose correct score you have fixed by hand, and counts
every wrong pitch, missing or extra note and rhythm mistake. Every change to the algorithms is
measured against it, so improvements are real and nothing gets quietly worse.

## How to record and export a clip (iPhone)

1. Record the tune in the app as usual.
2. In the editor, fix **every** wrong note and rhythm until the sheet music is exactly what you
   performed: pitches, note lengths, rests, where the barlines fall (pickup), and the time
   signature (Tune → Time signature). Leave the key and tempo as they are unless they are clearly
   wrong; they are not used as answers.
3. Export → **Benchmark clip**: choose Whistle / Hum / Sing, tick **"The score is correct"**, and
   in Notes write the tune name and the conditions (e.g. "Ode to Joy, quiet room, 30 cm").
4. Share or save the `.bench.zip` file.

Or, after labelling several tunes this way: Settings → **Export all benchmark clips**. It makes
one or more `benchmark-clips-N.bench.zip` files of at most 20 MB each, because GitHub's web upload
takes at most 25 MB per file.

Then upload the zip(s) **unchanged** to [`benchmark/clips/`](clips/) (on GitHub: open the folder →
Add file → Upload files → Commit). Do not unzip and re-zip them: the benchmark only reads the files
exactly as the app wrote them and will report a re-compressed file as an error.

Unticked ("unverified") clips are listed as skipped and not scored. To correct a clip later,
fix the tune in the app, export it again and replace the old file (the clip is identified by the
tune, so an old and a new copy of the same tune count once, with a warning).

**Privacy:** this repository is public. A clip contains your whistling/humming audio, the
browser's user-agent string (iPhone model class and iOS version) and the microphone's name; a
Bluetooth headset's name can include its owner's name ("Anna's AirPods"). Device IDs are removed.

## What to record

20 clips: the 10 tunes below, each once **whistled** and once **hummed**. Free tempo (metronome
off), 15–30 seconds each, public-domain tunes only.

| # | Tune | Time signature | Why it is in the set |
|---|------|----------------|----------------------|
| 1 | Ode to Joy | 4/4 | stepwise, repeated notes |
| 2 | Twinkle Twinkle Little Star | 4/4 | repeated-note pairs, leap of a fifth |
| 3 | Happy Birthday | 3/4 | pickup, dotted rhythm, octave leap |
| 4 | Frère Jacques | 4/4 | eighth notes, repeats |
| 5 | Jingle Bells (chorus) | 4/4 (or 2/4) | many repeated notes: the hardest case for note splitting |
| 6 | Amazing Grace | 3/4 | pickup, long notes, slurs |
| 7 | Für Elise (opening) | 3/8 | semitone alternation |
| 8 | Yankee Doodle | 2/4 or 4/4 | fast, mostly stepwise |
| 9 | Auld Lang Syne | 4/4 | pickup, dotted rhythms, leaps |
| 10 | C-major scale up and down, twice | 4/4 | first time slurred (legato), second time each note tongued/separated |

- **Where:** most in a quiet room, about 20–30 cm from the phone. Make 2 of the 20 in a
  reverberant room (bathroom, stairwell) and 2 with moderate background noise (fan, distant TV),
  and say so in the Notes field.
- **How:** perform naturally; do not over-articulate for the app.
- **Time signature:** set it in the tune (Tune → Time signature) before checking the rhythm. The
  app supports 2/4, 3/4, 4/4, 3/8, 6/8, 9/8 and 12/8. Write what the tune is usually written in;
  the benchmark gives the app your time signature and judges everything else.
- **No triplets yet:** the app cannot write triplets in 2/4, 3/4 or 4/4, so avoid tunes (or
  passages) that need them.

## Running it

```sh
npm run bench                          # current algorithm; prints tables, writes benchmark/results/latest.{json,md}
BENCH_PIPELINE=current,new npm run bench   # compare pipelines (registered in bench/pipelines.ts)
npm run bench:update                   # also rewrite benchmark/baseline.json from the first pipeline
```

Other settings: `BENCH_HARD_FIRST_SEED=<n>` (e.g. 1001) makes the hard synthetic groups from fresh
melodies, to confirm a change on takes it was not tuned on (the baseline comparison only means
something with the default, 1). `BENCH_CLIPS=<folder>` reads clips from another folder, `BENCH_SYNTHETIC=<n>` sets
the number of melodies in the `synthetic` group (default 24, 0 = none), `BENCH_SYNTH_HARD=<n>` the
number in each of the two hard synthetic groups (default 24, 0 = none). CI runs `npm run bench` on every push
and shows `latest.md` on the run's summary page; it fails only when a clip cannot be read, never
because of the numbers.

**Files:** `baseline.json` is committed: it holds the headline numbers of the reference pipeline,
and every run prints the change against it (↑/↓ in percentage points, "better"/"worse"). Update
it (`npm run bench:update`) in the same commit as an algorithm change that is accepted, so the
history of accuracy is in git. `results/latest.*` is gitignored: it is regenerated by every run
(and in CI), contains the date and commit, and would conflict on every branch.

## Reading the table

One row per group: three synthetic groups made by `scripts/whistle-synth.mjs` (known answer),
then the real clips by split (`dev`, `test`) and by sound (`whistle`, `hum+sing`), and `all` per
split.

- `synthetic` – 24 random clean whistled melodies (no metre). Nearly perfect today; it mostly
  checks that the harness works and that nothing broke.
- `synth-whistle-hard` – 24 whistled tunes in 4/4 or 3/4 (some with a pickup) with repeated
  notes, semitones, leaps up to an octave, sixteenths to whole notes and rests, played with human
  timing (onset jitter, tempo drift of 5–8 %) and rendered with the synthesiser's realism
  features: irregular vibrato and pitch wander, scoops, overshoots, falls at note ends, repeated
  notes re-articulated by a level dip instead of silence, breaths, loudness changes, room
  reverberation, background noise, rumble, mains hum, phone gain control and clipping, drawn per
  tune from easy to nasty.
- `synth-hum-hard` – the same kind of tunes hummed (110–440 Hz, a buzzy voice through
  "mm"/"doo"/"da" formants, sometimes with a weak fundamental).

**Synthetic numbers are a development aid, not the verdict.** They let a change to the pitch
tracker be measured before real recordings exist, but a synthesiser never sounds quite like a
person, and trackers tuned on synthetic whistles are known to do worse on real ones. Only the
real clips decide whether a change is accepted.

- **notes** – notes in your corrected scores.
- **noteErr** – note errors divided by the number of notes. The note errors are:
  - **wrongP** (wrong pitch) – a note at the right place with the wrong pitch.
  - **merged** – two or more equal notes in a row heard as one (a repeated note not re-articulated
    clearly enough).
  - **missed** – any other note that is in the score but was not heard.
  - **split** – one note heard as two or more equal notes (a wobble or a breath in a long note).
  - **extra** – any other note that was heard but is not in the score (often a glide between two
    notes).
- **F1** – one number for "found the right notes": 100% when every note is found and nothing
  extra.
- **exact** – clips with no note error at all.
- **IOI err** – how often the distance between the starts of two consecutive notes ("inter-onset
  interval") is written wrong, e.g. a quarter written as a dotted quarter. Only counted between
  notes that were both found, so one mistake counts once rather than shifting everything after it.
- **dur err** – how often a note's written length is wrong.
- **bar err** – how often a note sits in the wrong place in the bar (e.g. the pickup was missed,
  so every note is a beat off). Not shown for the `synthetic` group (random rhythms have no real
  barlines) or when the tune was read at half/double speed.
- **rhythm exact** – clips with no interval or length error and no missing/extra/merged/split note.

Pipeline `v4` is the app's default engine: `v3` plus the join step (D22), whose training used the
hard groups' default seeds. Real whistles against hand-measured notes: `WHISTLE_DATA=… npm run
bench:whistles` (see bench/whistles.bench.ts). Pipeline `v3`: the `v2` analysis plus onset strength, the notes found
by one global search (`segmentNotes`, DECISIONS.md D18) instead of `detectNotes`, and the metrical
rhythm stage (D19). `v3n` is the same notes with the greedy rhythm stage (D5).

Pipelines that send each take to a whistle or a voice analysis path (`v2`, `v3`, …) add a **routing**
line: how many whistled clips went to the whistle path and hummed/sung ones to the voice path,
with the reason for each wrong one; `latest.json` has the path and its evidence per clip.

`v2m` is `v2` with the metrical rhythm stage instead of the greedy one. The
**oracle** pipelines `greedy-oracle` and `metrical-oracle` skip the audio: they give a rhythm stage
the notes exactly as the synthesiser played them (synthetic groups only; real clips are skipped),
so their rhythm columns measure the rhythm stage alone, without note-detection errors.

Under the table: a line per real clip (`P/Mg/Ms/S/X` are the five note errors; **shift** is how
many semitones the app's notes were moved to line up with yours, normally 0; **scale** ×½ or ×2
means the app wrote it at double or half speed, which is accepted; **tempo** is the app's tempo
over yours after that scale, 1.00 = same), then for each clip with errors the stretches of notes
where they are:

```
  truth  B4 B4 C♯5   D5 D5 C5 B4 A4 G4 G4 A4 A4    B4
  pred   B4 B4 C5    D5 D5 C5 B4 A4 G4 G4 A4 --    B4
  notes  .  .  PITCH .  .  .  .  .  .  .  .  MERGE .
  rhythm .  .  .     .  .  D  .  .  .  .  .  .     .
```

## Dev and test

Each real clip is assigned to **dev** or **test** at random but permanently (from its id), about
half each. Algorithm work looks only at **dev**: tune thresholds, read alignments and debug there.
**test** is held out: look at its numbers only to confirm a finished change, never to choose
between variants; otherwise the test numbers stop meaning anything. To move a clip (e.g. to keep
the whistled and hummed versions of a tune together), add it to `benchmark/splits.json`:
`{ "<clip id>": "dev" }` (the clip id is printed in `latest.json`).

**How much is noise:** 20 clips are roughly 480 notes. One note is 0.2 percentage points, and a
difference under about 2 points between two pipelines can be chance (which clips happened to be
hard), not a real improvement. Look at the error categories and the alignments, not only at the
headline number.

## Known limits

- **Sequence-based:** the score has no times in seconds, so the benchmark compares the order of
  notes and their positions in the written rhythm. It does not measure how many milliseconds an
  onset is off.
- **Key-invariant:** the whole melody may be shifted by any constant number of semitones (your key
  is arbitrary and the app moves melodies by octaves). A tune detected a semitone off everywhere is
  reported as shift ±1, not as wrong notes.
- **Rhythm up to half/double speed:** a tune written in eighths instead of quarters counts as
  right.
- **Alignment guesses:** when several notes in a row are wrong, which note is "wrong pitch" and
  which is "missed" + "extra" is a guess (the cheapest alignment); the total number of errors is
  still right.
- **Key and tempo** are shown but not part of the headline numbers.

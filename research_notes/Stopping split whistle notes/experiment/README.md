# Experiment: why real whistles split, and a trained join step

Throwaway research code behind `reports/Stopping split whistle notes.md`. The app uses only the result of the last step
(`src/dsp/joinModel.ts`).

- Data: Belyk et al. 2018, [Zenodo 5001716](https://zenodo.org/records/5001716), CC0. People whistle back 5-note
  melodies; the authors measured the five pitches by hand. Downloaded by `run.sh`, not stored here.
- Split by whistler: odd ids tune, even ids are held out. Left out: s02, s20, s24, s27, s36 (the authors' own notes say
  they cannot whistle, are monotone, or have a mixed-up log), takes with a missing note, takes already sounding at the cut (4.5 s).
- `post.mjs` hand-written join rule; `ml.mjs` features and join step; `train.py` fits it; `lr.json` the fitted 14 weights.
- `trees_synth.mjs`, `trees_dump.mjs`, `trees_train.py` the version the app ships (DECISIONS.md D22): decision trees on the
  same 14 inputs, also trained on hummed and clean synthetic takes. To refit, after `run.sh`: make `$WHISTLE_DATA/sy2`, run
  `node trees_synth.mjs "$WHISTLE_DATA/sy2" 0` (then 1, 2, 3), `node trees_dump.mjs`, `python3 trees_train.py ../../../src/dsp/joinModel.ts`.
  Check with `npm run bench:whistles`.
- `heldout.mjs` errors against the hand-measured notes; `intended_tune.mjs` against the melody they were asked for.

```bash
WHISTLE_DATA=/some/folder/outside/the/repo ./run.sh
```

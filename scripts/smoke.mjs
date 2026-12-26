// Browser smoke test: builds nothing itself; run `npm run fixture && npm run build` first.
//
// Serves dist/ with `vite preview`, opens it in headless Chromium at iPhone 11 size, feeds
// fixtures/whistle.wav in as the microphone, records, and checks the transcription (with the
// default engine, v4, in the analysis worker), editing, the correction flow (notes to check, dragging
// a note, fewer/more notes, updating an older tune), playback, export and offline support
// (including an import analysed offline). Screenshots go to test-results/.
//
//   node scripts/smoke.mjs [--shots] [--dark]
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { SLIDING_TAKE, encodeWav, synthCurves } from './whistle-synth.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'test-results');
mkdirSync(out, { recursive: true });
const shots = process.argv.includes('--shots');
const dark = process.argv.includes('--dark');
const port = 4179;
const base = `http://localhost:${port}/`;

function check(cond, msg) {
  if (!cond) throw new Error(`FAILED: ${msg}`);
  console.log(`ok - ${msg}`);
}

const server = spawn(process.execPath, [resolve(root, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
});
process.on('exit', () => server.kill());
for (let i = 0; ; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {
    // not up yet
  }
  if (i > 100) throw new Error('preview server did not start');
  await new Promise((r) => setTimeout(r, 200));
}

const browser = await chromium.launch({
  args: [
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${resolve(root, 'fixtures/whistle.wav')}%noloop`,
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const errors = [];
try {
  const context = await browser.newContext({
    viewport: { width: 414, height: 896 },
    deviceScaleFactor: shots ? 2 : 1,
    isMobile: true,
    hasTouch: true,
    permissions: ['microphone'],
    acceptDownloads: true,
    colorScheme: dark ? 'dark' : 'light',
  });
  const page = await context.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  // Analysis workers started by the app (Tone.js starts blob: workers of its own).
  const analysisWorkers = [];
  page.on('worker', (w) => /analysis\.worker/.test(w.url()) && analysisWorkers.push(w.url()));
  const shot = (name) => page.screenshot({ path: resolve(out, `${name}${dark ? '-dark' : ''}.png`), fullPage: false });

  await page.goto(base);
  await page.waitForSelector('text=Whistle it. See it. Play it.');
  if (shots) await shot('01-library-empty');
  check(true, 'library loads');

  await page.click('button[aria-label="Record a new tune"]');
  await page.waitForSelector('text=Tips for a clean transcription');
  if (shots) await shot('02-record-idle');

  await page.click('button[aria-label="Start recording"]');
  await page.waitForSelector('button[aria-label="Stop recording"]', { timeout: 10000 });
  check(true, 'recording starts with the (fake) microphone');
  await page.waitForTimeout(9000);
  if (shots) await shot('03-recording');
  await page.waitForTimeout(10500);
  await page.click('button[aria-label="Stop recording"]');
  await page.waitForURL(/#\/tune\//, { timeout: 20000 });
  await page.waitForSelector('.score-host svg', { timeout: 10000 });
  await page.waitForTimeout(500);
  check(true, 'stopping opens the editor with a rendered staff');
  check(analysisWorkers.length === 1, `the take was analysed in a worker (${analysisWorkers.join(', ')})`);

  const chips = await page.$$eval('.info-row .chip', (els) => els.map((e) => e.textContent.trim()));
  console.log('   info:', chips.join(' | '));
  check(chips[0] === 'G major', `key detected as G major (${chips[0]})`);
  // Chromium's fake microphone now and then delivers a 10 ms block of zeros (a capture underrun)
  // in the middle of a note. The analysis bridges such dropouts (DECISIONS.md D21), so the take
  // gives exactly the 30 notes of the file; the capture info records what was found.
  const notesChip = chips.find((c) => c.endsWith('notes'));
  check(notesChip === '30 notes', `30 notes detected (${notesChip})`);
  const capture = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('tune-whistler');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const all = req.result.transaction('tunes').objectStore('tunes').getAll();
          all.onerror = () => reject(all.error);
          all.onsuccess = () => resolve(all.result.find((t) => t.source === 'mic')?.capture ?? null);
        };
      }),
  );
  console.log('   capture dropouts:', JSON.stringify(capture?.dropouts));
  check(!!capture?.dropouts?.zeroRuns && !!capture.dropouts.lost && !!capture.dropouts.overlaps, 'the capture info records the dropouts');
  const tempo = Number(chips.find((c) => c.includes('='))?.split('=')[1]);
  check(Math.abs(tempo - 120) <= 4, `tempo about 120 (${tempo})`);
  const tuning = chips.find((c) => c.includes('tuning'));
  check(/\+2\d¢/.test(tuning ?? ''), `tuning offset about +25 cents (${tuning})`);
  if (shots) await shot('04-editor');

  const noteCount = await page.$$eval('.score-host .abcjs-note', (els) => els.length);
  check(noteCount >= 30, `staff shows the notes (${noteCount} note heads)`);

  // Select a note and edit it.
  await page.locator('.score-host .abcjs-note').nth(2).click({ force: true });
  await page.waitForSelector('.note-tools');
  const before = await page.$eval('.note-tools .label b', (e) => e.textContent);
  await page.click('button[aria-label="Higher"]');
  const after = await page.$eval('.note-tools .label b', (e) => e.textContent);
  check(before !== after, `editing a note changes it (${before} → ${after})`);
  if (shots) await shot('05-note-selected');
  await page.click('button[aria-label="Undo"]');
  const undone = await page.$eval('.note-tools .label b', (e) => e.textContent);
  check(undone === before, 'undo restores the note');
  await page.click('button[aria-label="Done editing"]');

  // Piano playback highlights notes.
  await page.click('button[aria-label="Play"]');
  await page.waitForSelector('.score-host .tw-playing', { timeout: 15000 });
  check(true, 'piano playback runs and highlights the playing note');
  await page.waitForTimeout(800);
  if (shots) await shot('06-playing');
  await page.click('button[aria-label="Stop"]');

  // Export MIDI.
  await page.click('button[aria-label="Export"]');
  await page.waitForSelector('text=MIDI file');
  await page.waitForTimeout(400);
  if (shots) await shot('07-export');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('text=MIDI file')]);
  const path = await download.path();
  const bytes = readFileSync(path);
  check(bytes.subarray(0, 4).toString() === 'MThd', `MIDI export (${download.suggestedFilename()}, ${bytes.length} bytes)`);
  const [xml] = await Promise.all([page.waitForEvent('download'), page.click('text=MusicXML')]);
  check(readFileSync(await xml.path(), 'utf8').includes('<score-partwise'), 'MusicXML export');
  await page.click('.sheet button[aria-label="Close"]');

  // Tune settings sheet: recorded with the default (new) engine.
  await page.click('.info-row .chip >> nth=0');
  await page.waitForSelector('text=Key and pitch');
  await page.waitForTimeout(400);
  if (shots) await shot('08-tune-sheet');
  const engineLine = () => page.$eval('[data-testid="engine-line"]', (e) => e.textContent.trim());
  const line1 = await engineLine();
  check(line1 === 'Engine: New · detected as whistle', `recorded with the new engine (${line1})`);

  // Re-analyse with the classic engine (pre-selected: the other one), then undo it.
  check(
    (await page.getAttribute('.sheet [role="radiogroup"][aria-label="Re-analyse with"] [aria-checked="true"]', 'role')) === 'radio' &&
      (await page.textContent('.sheet [role="radiogroup"][aria-label="Re-analyse with"] [aria-checked="true"]')).trim() === 'Classic',
    'the classic engine is pre-selected for re-analysis',
  );
  await page.click('.sheet .field:has-text("Re-analyse recording") button');
  await page.waitForFunction(() => document.querySelector('[data-testid="engine-line"]')?.textContent.includes('Classic'), null, { timeout: 20000 });
  await page.waitForSelector('.toast:has-text("Re-analysed")', { timeout: 5000 });
  const toastText = await page.textContent('.toast');
  // The classic engine does not bridge capture dropouts (D21): a fake-microphone glitch can split a note.
  check(/^Re-analysed with the classic engine: 3[01] notes$/.test(toastText.trim()), `re-analysis with the classic engine (${toastText.trim()})`);
  await page.click('.sheet button[aria-label="Close"]');
  const classicChips = await page.$$eval('.info-row .chip', (els) => els.map((e) => e.textContent.trim()));
  console.log('   classic:', classicChips.join(' | '));
  check(classicChips[0] === 'G major' && (classicChips.includes('30 notes') || classicChips.includes('31 notes')), 'classic engine: G major, 30 notes (31 after a capture dropout)');
  await page.click('button[aria-label="Undo"]');
  await page.click('.info-row .chip >> nth=0');
  await page.waitForSelector('text=Key and pitch');
  await page.waitForFunction(() => document.querySelector('[data-testid="engine-line"]')?.textContent.includes('New'), null, { timeout: 5000 });
  check(true, 'undo brings back the new engine’s transcription');
  await page.click('.sheet button[aria-label="Close"]');

  // Pitch view.
  await page.click('role=tab[name="Pitch"]');
  await page.waitForSelector('.pitch-view canvas');
  await page.waitForTimeout(300);
  if (shots) await shot('09-pitch');

  // Library lists the tune; reload keeps it (IndexedDB).
  await page.click('button[aria-label="Back to library"]');
  await page.waitForSelector('.tune-item');
  await page.reload();
  await page.waitForSelector('.tune-item');
  check(true, 'the tune is saved and listed after a reload');
  if (shots) await shot('10-library');

  // Rename, back to the list, open again, play; with the audio clock stopped although the context
  // says "running", as iOS does at times (it moves again once the context was off and on).
  const freezeClock = (forGood) =>
    page.evaluate((forGood) => {
      const clock = (window.__clock ??= Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime').get);
      const suspend = (window.__suspend ??= AudioContext.prototype.suspend);
      const frozen = new Map();
      const thawed = new WeakSet();
      const until = performance.now() + 100; // contexts made later than this work
      Object.defineProperty(BaseAudioContext.prototype, 'currentTime', {
        configurable: true,
        get() {
          const t = clock.call(this);
          if (!frozen.has(this) && !thawed.has(this)) {
            if (performance.now() < until) frozen.set(this, t);
            else thawed.add(this);
          }
          return frozen.get(this) ?? t;
        },
      });
      AudioContext.prototype.suspend = function () {
        if (!forGood) {
          frozen.delete(this);
          thawed.add(this);
        }
        return suspend.call(this);
      };
    }, forGood);
  await page.click('.tune-item');
  await page.waitForSelector('.score-host svg');
  await page.fill('.title-input', 'My song');
  await page.click('button[aria-label="Back to library"]');
  await page.click('.tune-item:has-text("My song")');
  await page.waitForSelector('.score-host svg');
  await page.click('button[aria-label="Play"]');
  await page.waitForSelector('.score-host .tw-playing', { timeout: 15000 });
  await page.click('button[aria-label="Stop"]');
  check(true, 'a renamed tune plays after opening it again');
  await freezeClock(false);
  await page.click('button[aria-label="Play"]');
  await page.waitForSelector('.score-host .tw-playing', { timeout: 5000 });
  await page.click('button[aria-label="Stop"]');
  check(true, 'a stopped audio clock is started again');
  await freezeClock(true);
  await page.click('button[aria-label="Play"]');
  await page.waitForSelector('.toast:has-text("Tap play again")', { timeout: 5000 });
  await page.click('button[aria-label="Play"]');
  await page.waitForSelector('.score-host .tw-playing', { timeout: 15000 });
  await page.click('button[aria-label="Stop"]');
  check(true, 'if that does not help, the next tap plays with a new audio context');
  await page.click('button[aria-label="Back to library"]');
  await page.waitForSelector('.tune-item');

  await page.click('button[aria-label="Settings"]');
  await page.waitForSelector('text=Sheet music');
  if (shots) await shot('11-settings');

  // The correction flow, on a take with sliding notes (six whistled notes).
  const sliding = resolve(out, 'sliding.wav');
  writeFileSync(sliding, encodeWav(synthCurves(SLIDING_TAKE, 48000), 48000));
  page.on('dialog', (d) => void d.accept());
  const noteChip = () => page.$$eval('.info-row .chip', (els) => els.map((e) => e.textContent.trim()).find((c) => c.endsWith('notes')));
  const waitNotes = (n) => page.waitForFunction((x) => [...document.querySelectorAll('.info-row .chip')].some((e) => e.textContent.trim() === x), `${n} notes`, { timeout: 5000 });
  const importTake = async () => {
    await page.goto(base);
    await page.waitForSelector('button[aria-label="Record a new tune"]');
    await page.setInputFiles('input[type=file]', sliding);
    await page.waitForURL(/#\/tune\//, { timeout: 20000 });
    await page.waitForSelector('.score-host svg', { timeout: 10000 });
  };
  await importTake();
  check((await noteChip()) === '6 notes', `sliding notes stay whole (${await noteChip()})`);
  const strip = () => page.$eval('.check-strip .text', (e) => e.textContent.trim());
  check((await strip()) === '2 notes to check', `doubtful notes are counted (${await strip()})`);
  await page.click('.check-strip button:has-text("Check")');
  check((await strip()) === 'Two notes, F5 and E5?', `the first check offers a split (${await strip()})`);
  if (shots) await page.waitForTimeout(400).then(() => shot('12-check'));
  await page.click('.check-strip button:has-text("Split")');
  await waitNotes(7);
  check(/^Between D5 and /.test(await strip()), `the fix moves on to the next note (${await strip()})`);
  await page.click('.check-strip button:has-text("Keep")');
  await page.waitForSelector('.toast:has-text("All notes checked.")');
  check((await page.locator('.check-strip').count()) === 0, 'nothing left to check');

  // Pitch view: tap a note, then drag it up two semitones with a finger.
  await page.click('role=tab[name="Pitch"]');
  const first = page.locator('.roll-note').first();
  check(/^C5, note 1 of 7/.test(await first.getAttribute('aria-label')), 'the pitch view shows the score’s notes');
  await first.tap();
  await page.waitForSelector('.roll-note.selected');
  const cdp = await context.newCDPSession(page);
  const drag = async (dx, dy) => {
    const b = await first.boundingBox();
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(100);
  };
  const semitone = await page.$eval('.pitch-view canvas', (c) => c.getBoundingClientRect().height / (77 - 72 + 6));
  await drag(0, -2 * semitone);
  check(/^D5, /.test(await first.getAttribute('aria-label')), `dragging a note changes its pitch (${await first.getAttribute('aria-label')})`);
  if (shots) await shot('13-pitch-edit');
  await drag(-60, 0);
  check(/^D5, /.test(await first.getAttribute('aria-label')), 'a sideways swipe on it does not');
  await page.click('button[aria-label="Undo"]');
  check(/^C5, /.test(await first.getAttribute('aria-label')), 'undo puts it back');
  await page.click('button[aria-label="Done editing"]');

  // Fewer / more notes: all the way to the right is the note search alone. One undo step.
  const slider = page.locator('input[aria-label="Fewer or more notes"]');
  await slider.focus();
  await page.keyboard.press('End');
  await waitNotes(8);
  check(true, 'the slider finds more notes without recording again');
  await page.click('button[aria-label="Undo"]');
  await waitNotes(7);
  check(true, 'undo brings the edited notes back');

  // A tune made by the previous engine is updated from its stored pitch track.
  const pickEngine = async (label) => {
    await page.goto(`${base}#/settings`);
    await page.click(`[role="radiogroup"][aria-label="Recognition engine"] button:has-text("${label}")`);
  };
  await pickEngine('Previous');
  await importTake();
  check((await noteChip()) === '8 notes', `the previous engine is still there (${await noteChip()})`);
  check((await page.locator('.banner button:has-text("Update")').count()) === 0, 'no update offer while it is the chosen engine');
  const oldTune = page.url();
  await pickEngine('New');
  await page.goto(oldTune);
  await page.click('.banner button:has-text("Update")');
  await waitNotes(6);
  check((await page.locator('.banner button:has-text("Update")').count()) === 0, 'an older tune is updated in one tap');

  // An interruption (app sent to the background, screen locked) stops and keeps the recording.
  await page.goto(`${base}#/record`);
  await page.click('button[aria-label="Start recording"]');
  await page.waitForSelector('button[aria-label="Stop recording"]', { timeout: 10000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('button[aria-label="Stop recording"]', { state: 'detached', timeout: 8000 });
  check(true, 'going to the background stops the recording instead of freezing');

  // Offline: the service worker serves the app.
  await page.goto(base);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('.tune-item', { timeout: 10000 });
  check(true, 'works offline after the first visit');
  check((await (await fetch(`${base}sw.js`)).text()).includes('analysis.worker-'), 'the analysis worker is in the precache list');
  // Offline, a recording (here: the same take, imported) is still analysed in the worker.
  const workersBefore = analysisWorkers.length;
  await page.setInputFiles('input[type=file]', resolve(root, 'fixtures/whistle.wav'));
  await page.waitForURL(/#\/tune\//, { timeout: 20000 });
  await page.waitForSelector('.score-host svg', { timeout: 10000 });
  const offlineChips = await page.$$eval('.info-row .chip', (els) => els.map((e) => e.textContent.trim()));
  console.log('   offline import:', offlineChips.join(' | '));
  check(analysisWorkers.length === workersBefore + 1, 'offline: the analysis worker loads from the cache');
  check(offlineChips[0] === 'G major' && offlineChips.includes('30 notes'), 'offline: the import is analysed (G major, 30 notes)');
  await context.setOffline(false);

  const relevant = errors.filter((e) => !/favicon/i.test(e));
  check(relevant.length === 0, `no console errors${relevant.length ? ':\n' + relevant.join('\n') : ''}`);
  console.log('\nAll smoke checks passed.');
} finally {
  await browser.close();
  server.kill();
}

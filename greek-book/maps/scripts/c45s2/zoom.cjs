// Zoomed crops of the spread from dist/book.html.
// Rerun: node zoom.cjs  (from /home/user/tune-whistler/greek-book, right after the build)
const { chromium } = require('playwright');
const path = require('path');
const ROOT = '/home/user/tune-whistler/greek-book';
const OUT = '/tmp/claude-0/s/569447175945/scratchpad/w45s2';
const crops = { // x, y, w, h in mm on the 432 x 280 spread
  left_top: [0, 0, 216, 140], left_bot: [0, 140, 216, 140],
  right_top: [216, 0, 216, 140], right_bot: [216, 140, 216, 140],
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1700, height: 1100 }, deviceScaleFactor: 2.6 });
  const fs = require('fs'); let h = fs.readFileSync(OUT + '/book.html', 'utf8').replace(/"\.\.\//g, '"file://' + ROOT + '/'); fs.writeFileSync(OUT + '/book2.html', h); await p.goto('file://' + OUT + '/book2.html');
  await p.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 120000 });
  const el = p.locator('section.spread.p8c45s2');
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  const mm = box.width / 432;
  for (const [k, [x, y, w, h]] of Object.entries(crops)) {
    await p.screenshot({ path: `${OUT}/z-${k}.png`, clip: { x: box.x + x * mm, y: box.y + y * mm, width: w * mm, height: h * mm } });
  }
  await b.close();
})();

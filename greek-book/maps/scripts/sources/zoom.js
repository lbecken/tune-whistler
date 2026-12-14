// Render the spread at 3x and save crops. Run: node zoom.js (from the greek-book dir)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1700, height: 1200 } });
  await p.goto('file:///home/user/tune-whistler/greek-book/dist/book.html'); await p.waitForTimeout(1500);
  const el = await p.$('section.p9c06s1'); const bb = await el.boundingBox();
  const out = '/tmp/claude-0/s/569447175945/scratchpad/sources/';
  const crops = { tl: [0, 0, .5, .4], bl: [0, .38, .5, .64], tr: [.5, 0, 1, .55], br: [.5, .5, 1, 1], bl2: [0, .75, .5, 1] };
  for (const [k, [x0, y0, x1, y1]] of Object.entries(crops))
    await p.screenshot({ path: out + 'z-' + k + '.png', clip: { x: bb.x + bb.width * x0, y: bb.y + bb.height * y0, width: bb.width * (x1 - x0), height: bb.height * (y1 - y0) } });
  await b.close();
})();

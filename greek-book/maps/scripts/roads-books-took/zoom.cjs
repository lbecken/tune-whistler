// usage: node zoom.cjs <outprefix>  -- renders the p8c43s2 spread from dist/_p8c43s2.html at 3x and writes crops
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1700, height: 1200 } });
  await p.goto('file://' + path.resolve('/home/user/tune-whistler/greek-book/dist/_p8c43s2.html'));
  await p.waitForTimeout(1500);
  const el = await p.$('section.p8c43s2');
  if (!el) { console.log('spread not in book.html'); process.exit(1); }
  const bb = await el.boundingBox();
  const crops = { tl: [0, 0, .5, .5], bl: [0, .5, .5, .5], tr: [.5, 0, .5, .5], br: [.5, .5, .5, .5], diag: [0, .55, .5, .4], map: [.52, 0, .48, .5] };
  for (const [k, [x, y, w, h]] of Object.entries(crops)) {
    await p.screenshot({ path: `${out}-${k}.png`, clip: { x: bb.x + bb.width * x, y: bb.y + bb.height * y, width: bb.width * w, height: bb.height * h } });
  }
  await b.close();
})();

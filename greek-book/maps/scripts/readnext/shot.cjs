const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1700, height: 1200 } });
  await p.goto('file:///home/user/tune-whistler/greek-book/dist/book.html');
  await p.waitForTimeout(2500);
  const el = await p.$('section.spread[data-file*="p9-c05"]');
  const bb = await el.boundingBox();
  const parts = [['tl',0,0],['tr',.5,0],['bl',0,.5],['br',.5,.5]];
  for (const [n,x,y] of parts) await p.screenshot({ path: `/tmp/claude-0/s/569447175945/scratchpad/readnext/z-${n}.png`, clip: { x: bb.x + bb.width*x, y: bb.y + bb.height*y, width: bb.width/2, height: bb.height/2 } });
  await b.close();
})();

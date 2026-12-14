// node zoom.cjs : renders dist/book.html (built with --only p8-c45-s3) at 3x and saves crops (mm boxes)
const { chromium } = require('playwright');
const boxes = { a_head: [0, 0, 100, 160], b_west: [70, 0, 216, 160], c_greece: [216, 0, 330, 160], d_east: [320, 0, 432, 160],
  e_gaz1: [0, 155, 145, 268], f_gaz2: [130, 155, 216, 268], g_last: [216, 155, 432, 268] };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1700, height: 1200 } });
  await p.goto('file:///tmp/claude-0/s/569447175945/scratchpad/w45s3/book.html'); await p.waitForTimeout(2500);
  const sec = await p.$('section.p8c45s3'); await sec.scrollIntoViewIfNeeded(); const bb = await sec.boundingBox(); const k = bb.width / 432;
  for (const [n, [x0, y0, x1, y1]] of Object.entries(boxes))
    await p.screenshot({ path: `${__dirname}/z_${n}.png`, clip: { x: bb.x + x0 * k, y: bb.y + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k } });
  await b.close();
})();

// node zoom.cjs : renders dist/book.html (built with --only p0-c02) at 3x and saves crops (mm boxes) of the spread
const { chromium } = require('playwright');
const boxes = { a_left: [0, 0, 145, 95], b_mid: [70, 60, 216, 180], c_greece: [216, 0, 330, 120], d_east: [320, 0, 432, 120],
  e_south: [216, 110, 432, 180], f_tl1: [0, 178, 216, 265], g_tl2: [216, 178, 432, 265] };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1700, height: 1200 } });
  await p.goto('file://'+__dirname+'/book.html'); await p.waitForTimeout(1500);
  const sec = await p.$('section.p0c02s1'); const bb = await sec.boundingBox(); const k = bb.width / 432;
  for (const [n, [x0, y0, x1, y1]] of Object.entries(boxes))
    await p.screenshot({ path: `${__dirname}/z_${n}.png`, clip: { x: bb.x + x0 * k, y: bb.y + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k } });
  await b.close();
})();

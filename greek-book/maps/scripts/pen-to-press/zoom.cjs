// Zoomed crops of the built spread. Usage: node zoom.cjs x y w h out.png [scale]
// x,y,w,h in mm on the 432 x 280 mm spread (from top-left trim). Reads dist/book.html.
const { chromium } = require('playwright');
(async () => {
  const [x, y, w, h] = process.argv.slice(2, 6).map(Number);
  const out = process.argv[6]; const scale = Number(process.argv[7] || 3);
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: scale, viewport: { width: 1700, height: 1200 } });
  await p.goto('file:///home/user/tune-whistler/greek-book/dist/book.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const el = await p.$('section.spread.p8c43s3');
  const bb = await el.boundingBox();
  const mm = bb.width / 432;
  await p.screenshot({ path: out, clip: { x: bb.x + x * mm, y: bb.y + y * mm, width: w * mm, height: h * mm } });
  await b.close();
})();

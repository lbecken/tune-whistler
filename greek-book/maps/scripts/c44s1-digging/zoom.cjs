// node zoom.cjs x y w h out.png   (mm, relative to the spread's top-left)
const { chromium } = require('playwright');
(async () => {
  const [x, y, w, h, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 1800, height: 1200 } });
  await p.goto('file:///home/user/tune-whistler/greek-book/dist/_w44s1.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const e = document.querySelector('section.p8c44s1'); e.scrollIntoView(); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; });
  const k = r.w / 432;
  await p.screenshot({ path: out, clip: { x: r.x + x * k, y: r.y + y * k, width: w * k, height: h * k } });
  await b.close();
})();

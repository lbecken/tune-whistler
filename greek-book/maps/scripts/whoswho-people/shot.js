const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3, viewport: {width: 1700, height: 1200} });
  await p.goto('file:///home/user/tune-whistler/greek-book/dist/_p9c02-snap.html'); await p.waitForTimeout(1500);
  const el = await p.$('section.p9c02s1'); const bb = await el.boundingBox();
  const W = bb.width, H = bb.height;
  const crops = [[0,0,.5,.5],[.5,0,1,.5],[0,.5,.5,1],[.5,.5,1,1]];
  for (let i=0;i<crops.length;i++){ const [x0,y0,x1,y1]=crops[i];
    await p.screenshot({ path: `${process.argv[2]}/crop${i}.png`, clip: { x: bb.x+W*x0, y: bb.y+H*y0, width: W*(x1-x0), height: H*(y1-y0) } }); }
  await b.close();
})();

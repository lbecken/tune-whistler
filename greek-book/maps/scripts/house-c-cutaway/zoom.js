const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1700,height:1200}, deviceScaleFactor: 3});
  await p.goto('file:///home/user/tune-whistler/greek-book/dist/book.html'); await p.waitForTimeout(1500);
  const el = await p.$('section.p5c29s1'); const bb = await el.boundingBox();
  const out='/tmp/claude-0/s/569447175945/scratchpad/w29s1/';
  const W=bb.width, H=bb.height;
  const parts=[['z1',0,0.18,0.25,0.5],['z2',0.22,0.18,0.25,0.5],['z3',0,0.6,0.25,0.4],['z4',0.22,0.6,0.27,0.4],['z5',0.5,0,0.5,0.5],['z6',0.5,0.5,0.5,0.5]];
  for (const [n,x,y,w,h] of parts) await p.screenshot({path: out+n+'.png', clip:{x:bb.x+x*W,y:bb.y+y*H,width:w*W,height:h*H}});
  await b.close();
})();

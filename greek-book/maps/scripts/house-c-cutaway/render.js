const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const frag = fs.readFileSync(process.argv[2], 'utf8');
  const html = `<html><body style="margin:0;background:#F5EFE2"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 187" width="760" height="748">${frag}</svg></body></html>`;
  const b = await chromium.launch(); const p = await b.newPage({deviceScaleFactor: 2});
  await p.setContent(html); await p.screenshot({path: process.argv[3], fullPage: true}); await b.close();
})();

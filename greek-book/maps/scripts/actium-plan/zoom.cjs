// Render p8-c42-s2 at 3x from a private copy of dist/book.html, then crop regions.
// Usage: node zoom.cjs   (run right after the build)
const fs = require('fs'), path = require('path');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const ROOT = '/home/user/tune-whistler/greek-book', S = '/tmp/claude-0/s/569447175945/scratchpad/w42s2';
(async () => {
  let html = fs.readFileSync(path.join(ROOT, 'dist/book.html'), 'utf8');
  if (!html.includes('p8c42s2')) { console.log('book.html does not contain my spread; rebuild'); process.exit(1); }
  html = html.replace('<head>', `<head><base href="file://${ROOT}/dist/">`);
  fs.writeFileSync(path.join(S, 'book-copy.html'), html);
  const b = await chromium.launch();
  const scale = 3 * 1700 / (432 * 96 / 25.4);
  const p = await b.newPage({ viewport: { width: 1700, height: 1100 }, deviceScaleFactor: scale });
  await p.goto('file://' + path.join(S, 'book-copy.html'), { waitUntil: 'load' });
  await p.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 120000 });
  const el = p.locator('section.spread.p8c42s2');
  await el.screenshot({ path: path.join(S, 'zoom/full3x.png') });
  await b.close();
})();

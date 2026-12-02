// Renders the SVG app icon to the PNG sizes that iOS and the web manifest need.
// Usage: node scripts/make-icons.mjs   (needs Playwright's Chromium)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Playwright is not a project dependency: use the copy installed on the machine (NODE_PATH).
const { chromium } = createRequire(import.meta.url)('playwright');

const root = resolve(import.meta.dirname, '..');
const full = readFileSync(resolve(root, 'public/icons/icon-full.svg'), 'utf8');
const outputs = [
  { file: 'apple-touch-icon.png', size: 180, pad: 0 },
  { file: 'icon-192.png', size: 192, pad: 0 },
  { file: 'icon-512.png', size: 512, pad: 0 },
  // Maskable: keep the artwork inside the 80% safe zone.
  { file: 'icon-maskable-512.png', size: 512, pad: 0.1 },
];
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const o of outputs) {
  const inner = Math.round(o.size * (1 - 2 * o.pad));
  await page.setViewportSize({ width: o.size, height: o.size });
  await page.setContent(
    `<html><body style="margin:0;background:#5a4ad0;display:flex;align-items:center;justify-content:center;width:${o.size}px;height:${o.size}px">` +
      `<div style="width:${inner}px;height:${inner}px">${full.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`,
  );
  await page.screenshot({ path: resolve(root, 'public/icons', o.file), omitBackground: false });
  console.log('wrote', o.file);
}
await browser.close();

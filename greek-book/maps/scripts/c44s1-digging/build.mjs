// Injects the timeline and diagram SVGs (and their scoped CSS) into the spread.
// Run: node /tmp/claude-0/s/569447175945/scratchpad/w44s1/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { timelineSVG, TIMELINE_CSS } from './timeline.mjs';
import { diagramSVG, DIAGRAM_CSS } from './diagram.mjs';
const F = '/home/user/tune-whistler/greek-book/spreads/p8-c44-s1-treasure-hunt-to-science.html';
let h = readFileSync(F, 'utf8');
const put = (a, b, body) => { const re = new RegExp(`(${a})[\\s\\S]*?(${b})`); if (!re.test(h)) throw new Error('marker ' + a); h = h.replace(re, (m, p, q) => `${p}\n${body}\n${q}`); };
const tl = timelineSVG();
if (tl.issues.length) console.error('timeline issues:', tl.issues);
put('<!--TL-START-->', '<!--TL-END-->', tl.svg);
put('<!--DG-START-->', '<!--DG-END-->', diagramSVG());
put('/\\*GEN-CSS-START\\*/', '/\\*GEN-CSS-END\\*/', TIMELINE_CSS + DIAGRAM_CSS);
writeFileSync(F, h);
console.log('injected');

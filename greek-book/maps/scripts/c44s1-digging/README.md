p8-c44-s1 generators (Chapter 44 spread 1)
- timeline.mjs : "Two and a half centuries of digging" strip. Inline SVG, 1 unit = 1 mm, drawn for c1/c24e (408 mm).
  Left page 1730-1865 on x 0-190, right page 1865-2000 on x 218-408 (same scale, 1.407 mm/year).
  Tiers: A (above far), B (above near), band, C (below near), D (below far); a backtracking solver
  picks tier, anchor (start/end) and wrap width so no labels or leaders collide. ENTRIES holds the rows.
  TIMELINE_CSS holds the scoped styles (prefix .p8c44s1; change PREFIX for spread 2).
- diagram.mjs  : "Reading the layers" (190 x 92.5 mm), DIAGRAM_CSS.
- build.mjs    : injects both SVGs between <!--TL-START/END-->, <!--DG-START/END--> and the CSS between
  /*GEN-CSS-START*/ /*GEN-CSS-END*/ in spreads/p8-c44-s1-treasure-hunt-to-science.html.
Rerun: node /tmp/claude-0/s/569447175945/scratchpad/w44s1/build.mjs && cd /home/user/tune-whistler/greek-book && node tools/build.mjs --only p8-c44-s1 --png --no-pdf && node tools/lint.mjs --only p8-c44-s1
- zoom.cjs     : NODE_PATH=$(npm root -g) node zoom.cjs x y w h out.png (mm on the spread; reads a copy of dist/book.html).
Spread 2 continuation: same band (accent fill, 4.6 mm tall, paper-colored 10-year ticks, 50-year labels in the band),
dots on the band edge, 7.4 pt labels with bold accent year, "→ Chapter N" pointer lines; strip 1 ends at 1984–94 with a
dashed tail + arrow and "Continues on the next pages ▶" at top right.

p8-c44-s2 generators (Chapter 44 spread 2)
- diagram.mjs : "How to read a scroll without opening it" (190 x 92.4 mm), five stages, DIAGRAM_CSS.
- timeline.mjs: strip continued from w44s1/timeline.mjs (same look); left page 1940-2014, right page magnified 2014-2028, open end.
- build.mjs   : injects both SVGs + CSS between the markers in spreads/p8-c44-s2-new-tools-new-answers.html.
- zoom.cjs    : NODE_PATH=$(npm root -g) node zoom.cjs x y w h out.png (reads a copy at dist/_w44s2.html: cp dist/book.html first).
Rerun: node /tmp/claude-0/s/569447175945/scratchpad/w44s2/build.mjs && cd /home/user/tune-whistler/greek-book && node tools/build.mjs --only p8-c44-s2 --png --no-pdf && node tools/lint.mjs --only p8-c44-s2

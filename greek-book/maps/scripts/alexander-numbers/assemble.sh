#!/bin/sh
cd /tmp/claude-0/s/569447175945/scratchpad/w37s1 && python3 gen_chart.py > chart.svg && python3 -c "
t=open('spread.tpl.html').read(); c=open('chart.svg').read()
open('/home/user/tune-whistler/greek-book/spreads/p7-c37-s1-young-king.html','w').write(t.replace('{{CHART}}',c))"

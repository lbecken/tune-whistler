#!/usr/bin/env python3
"""Inline plan.svg and tomb.svg into spread.tpl.html -> spreads/p6-c36-s2-chaeronea.html"""
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(D, 'plan.py')], check=True)
subprocess.run(['python3', os.path.join(D, 'tomb.py')], check=True)
tpl = open(os.path.join(D, 'spread.tpl.html')).read()
tpl = tpl.replace('{{PLAN}}', open(os.path.join(D, 'plan.svg')).read())
tpl = tpl.replace('{{TOMB}}', open(os.path.join(D, 'tomb.svg')).read())
out = '/home/user/tune-whistler/greek-book/spreads/p6-c36-s2-chaeronea.html'
open(out, 'w').write(tpl)
# rough word count of HTML text (lint is authoritative)
txt = re.sub(r'<svg.*?</svg>', ' ', tpl, flags=re.S)
txt = re.sub(r'<style.*?</style>', ' ', txt, flags=re.S)
txt = re.sub(r'<[^>]+>', ' ', txt)
print('approx words', len(re.findall(r"[\w][\w’'\-]*", txt)))

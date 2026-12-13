#!/usr/bin/env python3
"""Inline plan.svg into spread.tpl.html -> spreads/p7-c37-s3-far-end.html"""
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(D, 'plan.py')], check=True)
tpl = open(os.path.join(D, 'spread.tpl.html')).read()
tpl = tpl.replace('{{PLAN}}', open(os.path.join(D, 'plan.svg')).read())
out = '/home/user/tune-whistler/greek-book/spreads/p7-c37-s3-far-end.html'
open(out, 'w').write(tpl)
txt = re.sub(r'<svg.*?</svg>', ' ', tpl, flags=re.S)
txt = re.sub(r'<style.*?</style>', ' ', txt, flags=re.S)
txt = re.sub(r'<[^>]+>', ' ', txt)
print('approx words', len(re.findall(r"[\w][\w’'\-]*", txt)))

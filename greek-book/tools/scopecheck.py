#!/usr/bin/env python3
"""Find per-spread <style> rules that could also match elements in other spreads.

All spreads are combined into one document for the book PDF, so a rule in one
spread's <style> block applies to every spread. A selector is safe only if it
starts with a class that no other spread uses in its markup.
Usage: python3 tools/scopecheck.py   (exit code 1 if any leak is found)
"""
import re, glob, sys, collections

files = sorted(glob.glob('spreads/p*.html'))
markup, lead = {}, {}
for f in files:
    s = open(f, encoding='utf8').read()
    styles = re.findall(r'<style[^>]*>(.*?)</style>', s, flags=re.S)
    body = re.sub(r'<style[^>]*>.*?</style>', '', s, flags=re.S)
    classes = set()
    for m in re.finditer(r'class="([^"]*)"', body):
        classes.update(m.group(1).split())
    markup[f] = classes
    found = collections.Counter()
    for st in styles:
        st = re.sub(r'/\*.*?\*/', '', st, flags=re.S)
        st = re.sub(r'@font-face\s*\{.*?\}', '', st, flags=re.S)
        for block in re.findall(r'([^{}]+)\{', st):
            for sel in block.split(','):
                sel = sel.strip()
                if not sel or sel.startswith('@') or sel[0].isdigit() or sel in ('from', 'to'):
                    continue
                first = re.split(r'[\s>+~]', sel)[0]
                found[(tuple(re.findall(r'\.([\w-]+)', first)), first)] += 1
    lead[f] = found

bad = 0
for f in files:
    for (cl, first), n in lead[f].items():
        name = f.split('/')[-1]
        if not cl:
            print(f'UNSCOPED  {name}: "{first}" ({n} rules) has no class scope')
            bad += 1
            continue
        others = [g.split('/')[-1] for g in files if g != f and all(c in markup[g] for c in cl)]
        if others:
            print(f'SHARED    {name}: "{first}" ({n} rules) also matches {", ".join(others[:5])}')
            bad += 1
print(f'scopecheck: {len(files)} spread(s), {bad} leak(s)')
sys.exit(1 if bad else 0)

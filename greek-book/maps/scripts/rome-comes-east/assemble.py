#!/usr/bin/env python3
"""Assemble spreads/p8-c42-s1-rome-arrives.html from spread.tpl.html + diagram.svg (both in this folder).
usage: python3 gen_diagram.py && python3 assemble.py"""
import os
D = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(D, "spread.tpl.html")).read()
svg = open(os.path.join(D, "diagram.svg")).read()
out = tpl.replace("<!--DIAGRAM-->", svg)
open("/home/user/tune-whistler/greek-book/spreads/p8-c42-s1-rome-arrives.html", "w").write(out)
print("wrote spreads/p8-c42-s1-rome-arrives.html")

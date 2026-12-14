#!/usr/bin/env python3
"""Diagram 1 "Legion against phalanx" for p8-c42-s1 (schematic only).
Every figure from the Ch42 verification log, "Safe for the diagram (Diagram 1)":
 - 16 deep; 3 ft per phalangite; sarissa 16 cubits in design, 14 in practice; 4 behind the hands, 10 projecting;
   5 points per front man at 2-cubit steps; ranks after the fifth slant their pikes (Polybius 18.29-30) = Ch36's figures;
 - a Roman needs 3 ft plus 3 ft clear, so he faces 2 phalangites and 10 points (18.30); no "square feet";
 - the phalanx needs level, clear ground; 20 stades of such country rare (18.31);
 - Roman units drawn only as "units in lines with gaps" (maniple layout reconstructed; Polybius 6 not opened).
Writes the inline <svg> to diagram.svg next to this script. Units: mm (viewBox). 7 pt = 2.47 mm.
usage: python3 gen_diagram.py
"""
import os

P = "p8c42s1"
W, H = 190.0, 49.0
PUR, PURL = "#5B3A7A", "#9C86B8"
ROME = "#8F3A1F"
INK, SOFT = "#1E1A17", "#5A5048"
PAPER = "#F5EFE2"
o = []
a = o.append

def t(x, y, s, cls="lb", anchor="start", extra=""):
    a(f'<text class="{P}-{cls}" x="{x:.2f}" y="{y:.2f}" text-anchor="{anchor}"{extra}>{s}</text>')

a(f'<svg class="{P}-dg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{P}-dg-t {P}-dg-d">')
a(f'<title id="{P}-dg-t">Legion against phalanx: why the legion won (schematic)</title>')
a(f'<desc id="{P}-dg-d">Schematic only, after Polybius, about 50 years after Cynoscephalae. Left: seen from above, '
  'the front of a Macedonian phalanx facing one Roman soldier. Each pikeman takes 3 feet of front; the phalanx is 16 deep. '
  'The pike is 16 cubits in the original design and 14 in practice, held with 4 cubits behind the hands, so 10 project; '
  'the pikes of the first five ranks reach 10, 8, 6, 4 and 2 cubits ahead, five points in front of each front-rank man, '
  'and the ranks behind slant their pikes. A Roman needs 3 feet plus 3 feet clear, so he faces two pikemen and ten points. '
  'Right: the phalanx needs level, clear ground, and Polybius says twenty stades of such country are exceedingly rare; on '
  'broken ground gaps open in the line, and Roman units, drawn in lines with gaps, get into them.</desc>')
a(f'<style>.{P} svg.{P}-dg text {{ font-family: "Source Sans 3", "Helvetica Neue", Arial, sans-serif; fill: {INK}; }}'
  f' .{P} svg.{P}-dg .{P}-ttl {{ font-family: "Cormorant Garamond", Georgia, serif; font-size: 6.4px; font-weight: 600; }}'
  f' .{P} svg.{P}-dg .{P}-tag {{ font-size: 2.5px; font-weight: 700; letter-spacing: .16em; fill: {PAPER}; }}'
  f' .{P} svg.{P}-dg .{P}-ph {{ font-size: 2.75px; font-weight: 700; letter-spacing: .1em; }}'
  f' .{P} svg.{P}-dg .{P}-lb {{ font-size: 2.6px; }}'
  f' .{P} svg.{P}-dg .{P}-lbb {{ font-size: 2.6px; font-weight: 700; }}'
  f' .{P} svg.{P}-dg .{P}-sm {{ font-size: 2.5px; fill: {SOFT}; }}'
  f' .{P} svg.{P}-dg .{P}-it {{ font-size: 2.6px; font-style: italic; fill: {SOFT}; }}</style>')
a(f'<defs><marker id="{P}-ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto">'
  f'<path d="M0 0L6 3L0 6Z" fill="{ROME}"/></marker></defs>')

# title row
t(0, 6.2, "Legion against phalanx", "ttl")
a(f'<rect x="{W-58:.1f}" y="1.2" width="58" height="5.0" fill="{PUR}"/>')
t(W - 29, 4.6, "SCHEMATIC · AFTER POLYBIUS", "tag", "middle")

# ---------- panel A: face to face, plan view, to scale ----------
c = 2.45          # mm per cubit (1 cubit taken as 1.5 ft: 3 ft = 2 cubits)
ax0, ay0 = 0, 11.5
t(ax0, ay0, "1  LEVEL GROUND: THE PIKE WALL", "ph")
fx = 44.0          # x of the front-rank men (centres)
ymid = 27.2        # centre line between the two files facing the Roman
files = [ymid - 1.0 * c, ymid + 1.0 * c]          # two files, 2 cubits (3 ft) apart
ghost = [ymid - 3.0 * c, ymid + 3.0 * c]          # neighbouring files, faded
ranks = 7          # ranks drawn (of 16)
# men
for fy, op in [(y, 1) for y in files] + [(y, .35) for y in ghost]:
    for r in range(ranks):
        x = fx - r * 2 * c
        if x < 2.2: continue
        a(f'<circle cx="{x:.2f}" cy="{fy:.2f}" r="{0.62*c:.2f}" fill="{PUR}" fill-opacity="{op*(1 if r < 5 else .55):.2f}"/>')
    # pikes of ranks 1-5: tips 10, 8, 6, 4, 2 cubits ahead of the front man; drawn slightly apart so all five show
    for r in range(5):
        hx = fx - r * 2 * c + 0.4 * c                  # hands
        tip = fx + (10 - 2 * r) * c
        dy = (r - 2) * 0.33
        a(f'<line x1="{hx - 4*c + 0.6:.2f}" y1="{fy+dy:.2f}" x2="{tip:.2f}" y2="{fy+dy:.2f}" stroke="{PUR}" stroke-opacity="{op:.2f}" stroke-width=".32"/>')
        a(f'<path d="M{tip:.2f} {fy+dy-0.32:.2f}L{tip+0.9:.2f} {fy+dy:.2f}L{tip:.2f} {fy+dy+0.32:.2f}Z" fill="{PUR}" fill-opacity="{op:.2f}"/>')
# the Roman: 3 ft for himself plus 3 ft clear = 4 cubits of front, facing the two files
rx = fx + 11.4 * c
a(f'<rect x="{rx-0.9:.2f}" y="{ymid-2*c:.2f}" width="1.8" height="{4*c:.2f}" fill="{ROME}" fill-opacity=".14"/>')
a(f'<circle cx="{rx+0.5:.2f}" cy="{ymid-1.0*c:.2f}" r="{0.62*c:.2f}" fill="{ROME}"/>')
a(f'<path d="M{rx-0.9:.2f} {ymid-1.95*c:.2f}v{1.9*c:.2f}" stroke="{ROME}" stroke-width=".9" stroke-linecap="round"/>')
# brackets and dimension labels
bx = rx + 3.0
a(f'<path d="M{bx:.2f} {ymid-2*c:.2f}h.8v{4*c:.2f}h-.8" fill="none" stroke="{ROME}" stroke-width=".3"/>')
t(bx + 1.6, ymid - 1.0, "Roman: 3 ft, plus", "lbb", extra=f' style="fill:{ROME}"')
t(bx + 1.6, ymid + 2.0, "3 ft clear", "lb")
t(bx + 1.6, ymid + 5.0, "He faces 2 men", "lb")
t(bx + 1.6, ymid + 8.0, "and 10 pike points", "lb")
# under: pike-point scale
sy = ymid + 4.0 * c + 1.6
a(f'<line x1="{fx:.2f}" y1="{sy:.2f}" x2="{fx+10*c:.2f}" y2="{sy:.2f}" stroke="{SOFT}" stroke-width=".25"/>')
for k in range(0, 11, 2):
    a(f'<line x1="{fx+k*c:.2f}" y1="{sy-.7:.2f}" x2="{fx+k*c:.2f}" y2="{sy:.2f}" stroke="{SOFT}" stroke-width=".25"/>')
    t(fx + k * c, sy + 2.8, str(k), "sm", "middle")
t(fx + 5 * c, sy + 5.7, "cubits ahead of the front man", "sm", "middle")
# left notes
t(0, 16.6, "Seen from above.", "it")
t(0, ymid + 4.0 * c + 4.4, "3 ft a man;", "lb")
t(0, ymid + 4.0 * c + 7.4, "16 ranks deep (7 shown)", "lb")
t(fx - 4 * c, 14.2, "Pike: 14 cubits (16 in design);", "lb")
t(fx - 4 * c, 17.0, "4 behind the hands, 10 in front", "lb")

# divider
a(f'<line x1="99" y1="9" x2="99" y2="{H-1:.1f}" stroke="{SOFT}" stroke-opacity=".45" stroke-width=".25"/>')

# ---------- panel B: broken ground ----------
bx0 = 103
t(bx0, ay0, "2  BROKEN GROUND: GAPS OPEN", "ph")
# terrain: a hill (hatched) and a stream
a(f'<path d="M108 15.3 Q116 13.4 124 15.6 Q127.5 18.4 123 20.3 Q115 21.4 109 19.6 Q105.6 17.6 108 15.3Z" fill="#B49A72" fill-opacity=".28" stroke="#8A6A4A" stroke-width=".25"/>')
t(116.2, 18.3, "rough ground", "it", "middle")
a(f'<path d="M163 20.0 C 161.5 22, 165.5 24.5, 162.8 27.5 S 165 30, 163.5 32" fill="none" stroke="#7FA6BB" stroke-width=".9"/>')
t(165.6, 31.2, "stream", "it")
# phalanx: three blocks with gaps (16 deep shown as a solid band), pike fringe facing down
blocks = [(106, 126.5), (130.5, 160.0), (166.2, 186)]
py, ph = 21.8, 5.2
for x0, x1 in blocks:
    a(f'<rect x="{x0}" y="{py}" width="{x1-x0:.2f}" height="{ph}" fill="{PUR}" fill-opacity=".85"/>')
    x = x0 + 0.6
    while x < x1 - 0.3:
        a(f'<line x1="{x:.2f}" y1="{py+ph:.2f}" x2="{x:.2f}" y2="{py+ph+2.2:.2f}" stroke="{PUR}" stroke-width=".28"/>')
        x += 1.2
t((106 + 186) / 2, py + 3.6, "PHALANX", "tag", "middle", extra=' style="letter-spacing:.3em"')
# Roman units in lines with gaps
uw, uh = 7.2, 2.6
for row, (yy, xs) in enumerate([(37.2, [108, 120, 132, 144, 156, 168, 180]), (41.4, [114, 126, 138, 150, 162, 174]), (45.6, [108, 120, 132, 144, 156, 168, 180])]):
    for x in xs:
        if x + uw > 189.5: continue
        a(f'<rect x="{x}" y="{yy}" width="{uw}" height="{uh}" fill="{ROME}" fill-opacity="{.9 if row == 0 else .55}"/>')
# arrows into the gaps
for (x1, y1, x2, y2) in [(129.6, 41.0, 128.5, 25.6), (165.6, 41.0, 163.2, 25.6)]:
    a(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{ROME}" stroke-width=".8" marker-end="url(#{P}-ah)" fill="none"/>')
t(bx0, 32.4, "Roman units,", "lbb", extra=f' style="fill:{ROME}"')
t(bx0, 35.2, "in lines with gaps", "lbb", extra=f' style="fill:{ROME}"')
t(189.5, 15.4, "Polybius: the phalanx needs level, clear ground,", "lb", "end")
t(189.5, 18.3, "and 20 stades of it are “exceedingly rare”", "lb", "end")
# second line of the right note placed above units, kept short
o.append('</svg>')
svg = "".join(o)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "diagram.svg"), "w").write(svg)
print("diagram.svg", len(svg), "bytes")

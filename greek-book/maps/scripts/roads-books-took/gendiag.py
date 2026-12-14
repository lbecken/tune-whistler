#!/usr/bin/env python3
"""Diagram "How thin was the thread?" for p8-c43-s2 (Chapter 43 spread 2).
Rows ONLY from the Ch43 Verification log table 'Safe for the diagram "How thin was the thread?"',
worded as printed in Chapters 18, 28, 39 and 40. Schematic: no manuscript family tree, no invented copies.
Writes an inline SVG between <!--DIAG-START--> and <!--DIAG-END--> in the spread file.
usage: python3 gendiag.py spreads/p8-c43-s2-the-thread.html
"""
import sys, re

W, H = 190.0, 88.0
GREEK = "#66752F"   # survives in Greek (Part VIII olive; same as the map)
GREEKL = "#C9CFA9"  # known only from a summary
ARABIC = "#B0731A"  # survives only in Arabic (same amber as the map)
LOST = "#B8AE9F"    # outline: lost
INK = "#2E2620"
SOFT = "#5A5048"
X = "p8c43s2"
FS = 2.52   # 7.15 pt body
FN = 2.82   # 8 pt names

out = []
def t(x, y, s, cls="b", anchor=None):
    a = f' text-anchor="{anchor}"' if anchor else ""
    out.append(f'<text class="{X}-{cls}" x="{x:.2f}" y="{y:.2f}"{a}>{s}</text>')

def name(x, y, s, ch=None):
    if ch:
        out.append(f'<text class="{X}-n" x="{x:.2f}" y="{y:.2f}">{s}<tspan class="{X}-x" dx="1.6">→ Chapter {ch}</tspan></text>')
    else:
        out.append(f'<text class="{X}-n" x="{x:.2f}" y="{y:.2f}">{s}</text>')

def sq(x, y, s, kind):
    if kind == "g":
        out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{s}" height="{s}" fill="{GREEK}"/>')
    elif kind == "d":   # doubted: hatched
        out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{s}" height="{s}" fill="url(#{X}-hatch)" stroke="{GREEK}" stroke-width=".22"/>')
    elif kind == "s":   # summary only
        out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{s}" height="{s}" fill="{GREEKL}"/>')
    elif kind == "u":   # uncertain count: dotted outline
        out.append(f'<rect x="{x + .12:.2f}" y="{y + .12:.2f}" width="{s - .24:.2f}" height="{s - .24:.2f}" fill="none" stroke="{LOST}" stroke-width=".22" stroke-dasharray=".35 .3"/>')
    else:               # lost: outline
        out.append(f'<rect x="{x + .12:.2f}" y="{y + .12:.2f}" width="{s - .24:.2f}" height="{s - .24:.2f}" fill="none" stroke="{LOST}" stroke-width=".24"/>')

def grid(x0, y0, kinds, cols=23, s=1.12, g=.3):
    for i, k in enumerate(kinds):
        sq(x0 + (i % cols) * (s + g), y0 + (i // cols) * (s + g), s, k)

GX = 0.0     # glyph column offset within a column
TX = 36.0    # text offset within a column

# ---------------- top band: Aeschylus, a single traced line ----------------
y = 3.0
name(0, y, "Aeschylus", 28)
grid(0, 5.2, ["g"] * 6 + ["d"] + ["l"] * 83)
t(0, 13.6, "about 90 plays → 7 survive (one doubted)", "s")
# the thread: parchment book -> 9th-century copy -> oldest full manuscript -> today
nodes = [(70.0, "a parchment book,", "4th century or later"),
         (106.0, "a copy in small letters,", "9th century"),
         (142.0, "the oldest full manuscript,", "about 1000"),
         (178.0, "the 7 plays", "we read")]
out.append(f'<path d="M48 9.2 H{nodes[-1][0]:.1f}" stroke="{GREEK}" stroke-width=".55" fill="none"/>')
out.append(f'<path d="M40 9.2 H48" stroke="{GREEK}" stroke-width=".55" stroke-dasharray=".6 .6" fill="none"/>')
for i, (nx, a, b) in enumerate(nodes):
    if i < len(nodes) - 1:
        # small codex icon
        out.append(f'<rect x="{nx - 2.2:.2f}" y="7.0" width="4.4" height="4.4" rx=".4" fill="#F7F2E5" stroke="{GREEK}" stroke-width=".45"/>')
        out.append(f'<path d="M{nx:.2f} 7.3 V11.1" stroke="{GREEK}" stroke-width=".3"/>')
        mx = (nx + nodes[i + 1][0]) / 2
        out.append(f'<path d="M{mx - .9:.2f} 8.2 L{mx + .9:.2f} 9.2 L{mx - .9:.2f} 10.2 Z" fill="{GREEK}"/>')
    else:
        out.append(f'<circle cx="{nx:.2f}" cy="9.2" r="1.5" fill="{GREEK}"/>')
    t(nx, 4.9, a, "s", "middle")
    t(nx, 15.0, b, "s", "middle")
t(142.0, 18.3, "large parts of <tspan font-style=\"normal\">Agamemnon</tspan> missing", "i", "middle")
out.append(f'<path d="M0 21.2 H{W}" stroke="#CFC4B2" stroke-width=".25"/>')

# ---------------- two columns of rows ----------------
ROW = 15.0
Y0 = 28.0
COL = [0.0, 98.0]

def row(ci, ri, nm, ch, lines):
    x = COL[ci]; yy = Y0 + ri * ROW
    name(x + TX, yy, nm, ch)
    for k, ln in enumerate(lines):
        t(x + TX, yy + 3.3 * (k + 1), ln)
    return x, yy

# left column: literature
x, yy = row(0, 0, "Euripides", 28, ["wrote 75 or 92; 18 survive, a 19th doubted;", "nine come from one alphabetical volume"])
grid(x, yy - 1.9, ["g"] * 9 + ["g"] * 9 + ["d"] + ["l"] * 56 + ["u"] * 17)
out.append(f'<path d="M{x:.2f} {yy + 4.3:.2f} v.8 h{9 * 1.42 - .3:.2f} v-.8" stroke="{INK}" stroke-width=".25" fill="none"/>')
t(x, yy + 7.4, "one volume", "s")

x, yy = row(0, 1, "Sappho", 18, ["about 650 of about 10,000 lines"])
bw = 33.6
out.append(f'<rect x="{x + .1:.2f}" y="{yy - 1.6:.2f}" width="{bw:.2f}" height="2.6" fill="none" stroke="{LOST}" stroke-width=".24"/>')
out.append(f'<rect x="{x:.2f}" y="{yy - 1.7:.2f}" width="{bw * .065:.2f}" height="2.8" fill="{GREEK}"/>')

x, yy = row(0, 2, "Photius’s notes", None, ["about 60 non-church works are known only", "from his summaries"])
grid(x, yy - 1.9, ["s"] * 60, cols=23)

x, yy = row(0, 3, "All that survives", 39, ["of Greek literature before about 200 BCE", "would fill about 250 to 380 scrolls"])
sc = bw / 400
out.append(f'<rect x="{x:.2f}" y="{yy - 1.7:.2f}" width="{250 * sc:.2f}" height="2.8" fill="{GREEK}"/>')
out.append(f'<rect x="{x + 250 * sc + .12:.2f}" y="{yy - 1.58:.2f}" width="{130 * sc - .24:.2f}" height="2.56" fill="none" stroke="{LOST}" stroke-width=".24" stroke-dasharray=".35 .3"/>')
for v in (0, 250, 380):
    t(x + v * sc, yy + 3.8, f"{v}", "s", "middle" if v else "start")

# right column: science
x, yy = row(1, 0, "Archimedes, <tspan font-style=\"italic\">Method</tspan>", 40, ["and <tspan font-style=\"italic\">Stomachion</tspan> survive in one 10th-century copy,", "which became a prayer book dated 13 April 1229"])
out.append(f'<path d="M{x:.2f} {yy:.2f} H{x + 31:.2f}" stroke="{GREEK}" stroke-width=".55"/>')
out.append(f'<rect x="{x + 9:.2f}" y="{yy - 2.2:.2f}" width="4.4" height="4.4" rx=".4" fill="#F7F2E5" stroke="{GREEK}" stroke-width=".45"/>')
out.append(f'<path d="M{x + 11.2:.2f} {yy - 1.9:.2f} V{yy + 1.9:.2f}" stroke="{GREEK}" stroke-width=".3"/>')
out.append(f'<circle cx="{x + 31:.2f}" cy="{yy:.2f}" r="1.2" fill="{GREEK}"/>')
t(x + 11.2, yy + 5.2, "1 copy", "s", "middle")

x, yy = row(1, 1, "Apollonius, <tspan font-style=\"italic\">Conics</tspan>", None, ["4 books in Greek; 3 more only in Arabic;", "the 8th lost"])
for i in range(8):
    k = GREEK if i < 4 else (ARABIC if i < 7 else None)
    bx = x + i * 4.2
    if k:
        out.append(f'<rect x="{bx:.2f}" y="{yy - 2.2:.2f}" width="3.4" height="4.4" rx=".3" fill="{k}"/>')
    else:
        out.append(f'<rect x="{bx + .12:.2f}" y="{yy - 2.08:.2f}" width="3.16" height="4.16" rx=".3" fill="none" stroke="{LOST}" stroke-width=".24"/>')

x, yy = row(1, 2, "Heron, <tspan font-style=\"italic\">Mechanics</tspan>", 40, ["only in an Arabic translation"])
out.append(f'<rect x="{x:.2f}" y="{yy - 2.2:.2f}" width="3.4" height="4.4" rx=".3" fill="{ARABIC}"/>')
out.append(f'<path d="M{x + 3.4:.2f} {yy:.2f} H{x + 31:.2f}" stroke="{ARABIC}" stroke-width=".55"/>')
out.append(f'<circle cx="{x + 31:.2f}" cy="{yy:.2f}" r="1.2" fill="{ARABIC}"/>')

x, yy = row(1, 3, "Diocles, <tspan font-style=\"italic\">On Burning Mirrors</tspan>", None, ["only in Arabic, found at Mashhad"])
out.append(f'<rect x="{x:.2f}" y="{yy - 2.2:.2f}" width="3.4" height="4.4" rx=".3" fill="{ARABIC}"/>')
out.append(f'<path d="M{x + 3.4:.2f} {yy:.2f} H{x + 31:.2f}" stroke="{ARABIC}" stroke-width=".55"/>')
out.append(f'<circle cx="{x + 31:.2f}" cy="{yy:.2f}" r="1.2" fill="{ARABIC}"/>')

# key
ky = H - 1.4
items = [("g", "survives in Greek"), ("a", "survives only in Arabic"), ("s", "known only from a summary"),
         ("d", "survives, doubted"), ("u", "the count is a range"), ("l", "lost")]
kx = 0.0
for k, lab in items:
    if k == "a":
        out.append(f'<rect x="{kx:.2f}" y="{ky - 2.0:.2f}" width="2.2" height="2.2" fill="{ARABIC}"/>')
    else:
        sq(kx, ky - 2.0, 2.2, k)
    t(kx + 3.2, ky, lab, "s")
    kx += 3.2 + len(lab) * 1.18 + 6.5

defs = (f'<defs><pattern id="{X}-hatch" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        f'<rect width="1" height="1" fill="#F7F2E5"/><path d="M0 0V1" stroke="{GREEK}" stroke-width=".45"/></pattern></defs>')
svg = (f'<svg class="{X}-diag" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
       f'aria-labelledby="{X}-dt {X}-dd"><title id="{X}-dt">How thin was the thread?</title>'
       f'<desc id="{X}-dd">Schematic. Aeschylus: about 90 plays, 7 survive (one doubted); the oldest full manuscript, about 1000, '
       f'comes from a 9th-century copy in small letters, which came from a parchment book of the 4th century or later; large parts '
       f'of Agamemnon are missing in it. Euripides wrote 75 or 92 plays; 18 survive, a 19th doubted; nine come from one alphabetical '
       f'volume. Sappho: about 650 of about 10,000 lines. Photius: about 60 non-church works known only from his summaries. All Greek '
       f'literature that survives from before about 200 BCE would fill about 250 to 380 scrolls. Archimedes, Method and Stomachion: '
       f'one 10th-century copy, reused as a prayer book in 1229. Apollonius, Conics: 4 books in Greek, 3 more only in Arabic, the 8th '
       f'lost. Heron, Mechanics: only in an Arabic translation. Diocles, On Burning Mirrors: only in Arabic, found at Mashhad.</desc>'
       + defs + "".join(out) + "</svg>")

f = sys.argv[1]
s = open(f).read()
s2 = re.sub(r"<!--DIAG-START-->.*?<!--DIAG-END-->", lambda m: "<!--DIAG-START-->" + svg + "<!--DIAG-END-->", s, flags=re.S)
open(f, "w").write(s2)
print("diagram written into", f, len(svg), "bytes")

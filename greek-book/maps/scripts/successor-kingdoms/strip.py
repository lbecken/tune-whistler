#!/usr/bin/env python3
"""'Who got what' strip for Chapter 38 spread 1 (p7-c38-s1): the Successors, 323 -> 306 -> 301 -> 281 -> about 275 BCE.
Facts only from the Ch38 verification log: "Safe for the strip diagram" (lanes purple/teal/ochre, Lysimachus's lane ends
in 281, a Pergamon twig after 281 without a year, 323 "two kings, one regent (Perdiccas)", regents not drawn as kingdoms)
and Safe-to-print points 2-4, 7, 9-10, 12-15, 17-18, 23.
Writes the SVG between <!-- STRIP:BEGIN --> and <!-- STRIP:END --> in the spread file.
usage: python3 strip.py spreads/p7-c38-s1-successors.html
"""
import re, sys

W, H = 190, 59.5
P = "p7c38s1"
INK, SOFT, RULE = "#1E1A17", "#5A5048", "#CDBFAE"
FAM, PUR, LYS, TEAL, OCH, OLIVE = "#7E8790", "#5B3A7A", "#93805F", "#1F7A6E", "#A8701A", "#6B7A2A"

X0 = 27.0                        # first column
COLW = (W - X0) / 5              # 5 columns
cols = [X0 + i * COLW for i in range(5)]
HEAD = [("323", "Alexander dies"), ("306", "Generals become kings"),
        ("301", "Battle of Ipsus"), ("281", "Battle of Corupedium"), ("about 275", "")]
LANE_Y0, LANE_H = 12.6, 8.9
LANE_HS = [11.2, 8.9, 8.9, 8.9, 8.9]
LANE_YS = [LANE_Y0 + sum(LANE_HS[:i]) for i in range(5)]

# each lane: name, sub, colour, line end (column index + fraction), deaths [(col, frac)], cells {col: text}
lanes = [
    dict(name="Alexander’s family", sub="", c=FAM, end=(1, 0.0), dash=False,
         cells={0: "Two kings, one regent (Perdiccas). Antipater holds Macedonia",
                1: "✕ c. 310: Cassander has Roxane and the boy murdered"}),
    dict(name="Antigonus", sub="and his son Demetrius", c=PUR, end=(5, 0), x=[(2, 0.02)],
         cells={0: "Antigonus the One-Eyed: much of Asia Minor",
                1: "Demetrius wins off Salamis; both hailed kings",
                2: "Antigonus, over 80, killed; Demetrius cut off",
                4: ("ANTIGONIDS", "Antigonus Gonatas")}),
    dict(name="Lysimachus", sub="", c=LYS, end=(3, 0.0), x=[],
         cells={0: "Lysimachus: Thrace", 1: "king",
                3: "✕ killed in battle by Seleucus"}),
    dict(name="Ptolemy", sub="", c=TEAL, end=(5, 0), x=[],
         cells={0: "Ptolemy: Egypt. Perdiccas invades and fails, 321/320",
                1: "loses his fleet off Salamis; king soon after",
                3: "his son Ptolemy Keraunos murders Seleucus",
                4: ("PTOLEMIES", "Ptolemy II, Alexandria")}),
    dict(name="Seleucus", sub="", c=OCH, end=(5, 0), x=[(3, 0.02)],
         cells={0: "Seleucus: commands the Companion cavalry", 1: "king",
                2: "500 elephants from India, says Strabo",
                3: "wins; murdered months later",
                4: ("SELEUCIDS", "Antiochus I")}),
]

def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;")

def wrap(text, width, cw=1.16):
    # rough wrap for Source Sans 3 at 2.55 mm: average glyph about 1.13 mm
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if len(t) * cw > width and cur:
            lines.append(cur); cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    return lines

o = []
o.append(f'<svg class="{P}-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{P}-st-t {P}-st-d">')
o.append(f'<title id="{P}-st-t">Who got what: the Successors, 323 to about 275 BCE</title>')
o.append(f'<desc id="{P}-st-d">Five lanes across five moments: 323, Alexander dies at Babylon; 306, the generals call themselves kings; '
         '301, the battle of Ipsus; 281, the battle of Corupedium; about 275, three dynasties. Alexander\'s family (grey): two kings and '
         'one regent, Perdiccas, with Antipater holding Macedonia; about 310 Cassander has Roxane and the boy king murdered, and the lane ends. '
         'Antigonus the One-Eyed (purple) holds much of Asia Minor; in 306 his son Demetrius wins off Salamis and both are hailed kings; at Ipsus '
         'in 301 Antigonus, over 80, is killed and elephants cut off Demetrius; about 275 Demetrius\'s son Antigonus Gonatas rules Macedonia: '
         'the Antigonids. Lysimachus holds Thrace, becomes king, and is killed by Seleucus in 281; his lane '
         'ends, and a twig leads to Pergamon, where Philetaerus kept Lysimachus\'s fortress and treasure. Ptolemy (teal) holds Egypt, where '
         'Perdiccas invades in 321/320 and fails; he loses his fleet off Salamis and becomes king; in 281 his son Ptolemy Keraunos murders '
         'Seleucus; about 275 Ptolemy II rules from Alexandria: the Ptolemies. Seleucus (ochre) commands the Companion cavalry, becomes king, '
         'gets 500 elephants from India, says Strabo, wins at Corupedium in 281 and is murdered months later; about 275 Antiochus I rules from Syria '
         'to Iran: the Seleucids. The columns are not to scale in time.</desc>')
o.append(f'<text class="{P}-st-h" x="0" y="4.9">Who got what</text>')
o.append(f'<text class="{P}-st-hs" x="{W}" y="4.9" text-anchor="end">323 to about 275 BCE, after Diodorus 18–19 (paraphrase), Plutarch’s <tspan font-style="italic">Demetrius</tspan> and Strabo. Not to scale in time.</text>')
o.append(f'<line x1="0" y1="6.6" x2="{W}" y2="6.6" stroke="{INK}" stroke-width=".3"/>')

# column headers and guides
for i, (yr, lab) in enumerate(HEAD):
    x = cols[i] + 0.8
    o.append(f'<line x1="{cols[i]:.2f}" y1="7.6" x2="{cols[i]:.2f}" y2="{LANE_YS[4] + LANE_HS[4] - 0.4:.2f}" stroke="{RULE}" stroke-width=".25"/>')
    o.append(f'<text class="{P}-st-yr" x="{x:.2f}" y="10.5">{esc(yr)} <tspan class="{P}-st-sm">{esc(lab)}</tspan></text>')

# key, in the label column of the header row
o.append(f'<circle cx="1.35" cy="8.35" r="1.1" fill="#F5EFE2" stroke="{INK}" stroke-width=".4"/><path d="M.83 7.83l1.04 1.04M.83 8.87l1.04 -1.04" stroke="{INK}" stroke-width=".4"/>')
o.append(f'<text class="{P}-st-sm" x="3.2" y="9.2">a ruler dies</text>')
o.append(f'<path d="M.35 10.15l2 2M.35 12.15l2 -2" stroke="{INK}" stroke-width=".5"/>')
o.append(f'<text class="{P}-st-sm" x="3.2" y="12.0">a line ends</text>')

def cx(col, frac=0.0):
    return cols[col] + frac * COLW if col < 5 else W

for li, L in enumerate(lanes):
    y = LANE_YS[li]
    ly = y + 1.25
    # lane name
    o.append(f'<text class="{P}-st-ln" x="0" y="{y + 2.9:.2f}" fill="{L["c"]}">{esc(L["name"])}</text>')
    if L["sub"]:
        o.append(f'<text class="{P}-st-sm" x="0" y="{y + 5.8:.2f}">{esc(L["sub"])}</text>')
    xe = cx(*L["end"])
    dash = ' stroke-dasharray="1.6 .9"' if L.get("dash") else ""
    o.append(f'<line x1="{X0:.2f}" y1="{ly:.2f}" x2="{xe - (2.4 if L["end"][0] < 5 else 0):.2f}" y2="{ly:.2f}" stroke="{L["c"]}" stroke-width="1.3"{dash}/>')
    if L["end"][0] < 5:  # the line ends with a cross
        o.append(f'<path d="M{xe - 2.2:.2f} {ly - 1.1:.2f}l2.2 2.2M{xe - 2.2:.2f} {ly + 1.1:.2f}l2.2 -2.2" stroke="{L["c"]}" stroke-width=".6"/>')
    else:
        o.append(f'<path d="M{W - 2.4:.2f} {ly - 1.5:.2f}L{W:.2f} {ly:.2f}L{W - 2.4:.2f} {ly + 1.5:.2f}Z" fill="{L["c"]}"/>')
    for (c, f) in L.get("x", []):  # a man dies, his line goes on
        xx = cx(c, f)
        o.append(f'<circle cx="{xx + 1.1:.2f}" cy="{ly:.2f}" r="1.35" fill="#F5EFE2" stroke="{L["c"]}" stroke-width=".45"/>'
                 f'<path d="M{xx + .45:.2f} {ly - .65:.2f}l1.3 1.3M{xx + .45:.2f} {ly + .65:.2f}l1.3 -1.3" stroke="{L["c"]}" stroke-width=".45"/>')
    for c, t in L["cells"].items():
        x = cols[c] + 0.8
        if isinstance(t, tuple):
            o.append(f'<text class="{P}-st-dyn" x="{x:.2f}" y="{ly + 3.4:.2f}" fill="{L["c"]}">{esc(t[0])}</text>')
            assert len(wrap(t[1], COLW - 1.4, 1.1)) == 1, t
            for k, line in enumerate(wrap(t[1], COLW - 1.4, 1.1)[:1]):
                o.append(f'<text class="{P}-st-sm" x="{x:.2f}" y="{ly + 5.9:.2f}">{esc(line)}</text>')
            continue
        if t.startswith("✕ "):
            t = t[2:]
        lines = wrap(t, COLW - 1.6)
        assert len(lines) <= (3 if li == 0 else 2), (t, lines)
        for k, line in enumerate(lines):
            o.append(f'<text class="{P}-st-c" x="{x:.2f}" y="{ly + 3.55 + k * 2.8:.2f}">{esc(line)}</text>')

# Pergamon twig: leaves Lysimachus's lane after 281, no year
li = 2
y = LANE_YS[li] + 1.25
x1 = cols[3] + COLW * 0.55
o.append(f'<path d="M{cols[3] + 0.6:.2f} {y:.2f}H{cols[4] - 1:.2f}" fill="none" stroke="{OLIVE}" stroke-width=".7" stroke-dasharray="1.3 .7"/>')
o.append(f'<text class="{P}-st-dyn" x="{cols[4] + 0.8:.2f}" y="{y + 1.3:.2f}" fill="{OLIVE}">PERGAMON</text>')
o.append(f'<text class="{P}-st-sm" x="{cols[4] + 0.8:.2f}" y="{y + 3.75:.2f}">Philetaerus keeps</text>')
o.append(f'<text class="{P}-st-sm" x="{cols[4] + 0.8:.2f}" y="{y + 6.45:.2f}">Lysimachus’s treasure</text>')

o.append('</svg>')
svg = "\n".join(o)

path = sys.argv[1]
html = open(path, encoding="utf-8").read()
html = re.sub(r"<!-- STRIP:BEGIN -->.*?<!-- STRIP:END -->", lambda m: "<!-- STRIP:BEGIN -->\n" + svg + "\n<!-- STRIP:END -->", html, flags=re.S)
open(path, "w", encoding="utf-8").write(html)
print("strip written into", path)

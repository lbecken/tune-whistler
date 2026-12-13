#!/usr/bin/env python3
"""Generate the "How we know" timeline for spread p7-c37-s4 (Chapter 37, spread 4).

Writes inline SVG between <!-- TL:BEGIN --> and <!-- TL:END --> in
spreads/p7-c37-s4-great.html. Units are mm (viewBox 0 0 W H, drawn at W mm wide).

Every date and attribution comes from the Verification log of research/37-alexander.md:
  - Alexander born 356 (pt 1); king 336, aged 20 (pt 2); Gaugamela 1 Oct 331 recorded
    in a Babylonian diary (pt 27); dies Babylon 10/11 June 323, diary "The king died." (pt 58);
    aged 32 (pt 59).
  - Writers: Diodorus about 290 years later, Curtius about 360, Plutarch about 420,
    Arrian about 450; Justin's date uncertain: "a later Roman summary" (summary preamble;
    residual risk 8). Positions on the axis = 323 BCE + those round figures (schematic).
  - Eyewitnesses named as sources: Aristobulus (Arrian 2.3.7, 3.11.3, 4.8.9; Plutarch 16, 75),
    Nearchus (Arrian 6.24.3; Indica), the royal "Journals" (Arrian 7.25-26; Plutarch 76),
    Alexander's own letters (Plutarch 27, 37.3). When they wrote is not given: no dates.
  - Plautus died 184 BCE: oldest surviving text calling him "Alexander the Great" (pt 69).
"""
import re, sys, pathlib

W, H = 190.0, 116.0
P = "p7c37s4-"
PURPLE = "#5B3A7A"
INK = "#1E1A17"
SOFT = "#5A5048"
RULE = "#BFAF99"
TEAL = "#0F6B6B"
CLAY = "#C9A574"
CLAY_D = "#8C6A3C"
TC = "#B9502B"

out = []
def a(s): out.append(s)
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
def text(x, y, s, cls, anchor="start", extra=""):
    a(f'<text class="{P}t-{cls}" x="{x:.2f}" y="{y:.2f}" text-anchor="{anchor}"{extra}>{s}</text>')

# ---------------- heading ----------------
text(0, 3.2, "HOW WE KNOW", "lbl")
text(0, 10.4, "Written that month, or centuries later", "h")
text(W, 10.4, "When the surviving accounts of Alexander were written", "hs", "end")
a(f'<line x1="0" y1="12.6" x2="{W}" y2="12.6" stroke="{INK}" stroke-width=".3"/>')

# ---------------- main axis ----------------
AY = 70.0                      # axis y
X0, X1 = 3.0, 187.0
Y0, Y1 = -360, 165             # years (negative = BCE)
def X(yr): return X0 + (yr - Y0) * (X1 - X0) / (Y1 - Y0)

a(f'<line x1="{X0}" y1="{AY}" x2="{X1}" y2="{AY}" stroke="{INK}" stroke-width=".45"/>')
a(f'<path d="M{X1-.2:.2f} {AY-1.2:.2f}L{X1+2:.2f} {AY}L{X1-.2:.2f} {AY+1.2:.2f}Z" fill="{INK}"/>')
for yr, lab in [(-300, "300 BCE"), (-200, "200 BCE"), (-100, "100 BCE"), (0, "BCE | CE"), (100, "")]:
    x = X(yr)
    a(f'<line x1="{x:.2f}" y1="{AY-1.3}" x2="{x:.2f}" y2="{AY+1.3}" stroke="{INK}" stroke-width=".3"/>')
    text(x, AY + 4.6, lab, "ax", "middle")

# Alexander's life on the axis
xa, xb = X(-356), X(-323)
a(f'<rect x="{xa:.2f}" y="{AY-1.6}" width="{xb-xa:.2f}" height="3.2" fill="{PURPLE}"/>')

# ---------------- zoom panel: his life ----------------
ZY = 34.0                      # bar y
ZX0, ZX1 = 4.0, 74.0
# 356 -> ZX0, 323 -> ZX1
def Z(yr_bce): return ZX0 + (356 - yr_bce) * (ZX1 - ZX0) / 33.0

# panel background
a(f'<rect x="0" y="16" width="{ZX1+5:.2f}" height="31.5" fill="#EFE6D3"/>')
text(2.2, 20.6, "His life, 356–323 BCE", "zt")
text(2.2, 24.0, "enlarged from the axis below", "zs")
# zoom wedge
a(f'<path d="M0 47.5L{xa:.2f} {AY-1.6:.2f}M{ZX1+5:.2f} 47.5L{xb:.2f} {AY-1.6:.2f}" stroke="{RULE}" stroke-width=".3" fill="none"/>')
a(f'<path d="M0 47.5L{ZX1+5:.2f} 47.5L{xb:.2f} {AY-1.6:.2f}L{xa:.2f} {AY-1.6:.2f}Z" fill="#EFE6D3" opacity=".55"/>')
# bar
a(f'<rect x="{ZX0}" y="{ZY-1.7}" width="{ZX1-ZX0}" height="3.4" fill="{PURPLE}"/>')
ticks = [(356, "born", "below"), (336, "king, aged 20", "below"), (331, "Gaugamela", "above"), (323, "dies at Babylon,|aged 32", "below")]
for yr, lab, side in ticks:
    x = Z(yr)
    if side == "below":
        a(f'<line x1="{x:.2f}" y1="{ZY+1.7}" x2="{x:.2f}" y2="{ZY+4.0}" stroke="{INK}" stroke-width=".3"/>')
        anchor = "start" if yr == 356 else ("end" if yr == 323 else "middle")
        text(x, ZY + 7.0, f'<tspan class="{P}t-yr">{yr}</tspan>', "zl", anchor)
        for k, part in enumerate(lab.split("|")):
            text(x, ZY + 10.2 + 3.2 * k, part, "zl", anchor)
    else:
        up = 4.4 if side == "above" else 8.6
        a(f'<line x1="{x:.2f}" y1="{ZY-1.7}" x2="{x:.2f}" y2="{ZY-up:.2f}" stroke="{INK}" stroke-width=".3"/>')
        text(x - 1.2, ZY - up - 1.0, f'<tspan class="{P}t-yr">{yr}</tspan> {lab}', "zl", "end")

def tablet(cx, cy, w, h, rot=0):
    """A small clay tablet: rounded slab with wedge-mark rows."""
    g = [f'<g transform="translate({cx:.2f} {cy:.2f}) rotate({rot})">']
    g.append(f'<rect x="{-w/2:.2f}" y="{-h/2:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{w*.16:.2f}" fill="{CLAY}" stroke="{CLAY_D}" stroke-width=".3"/>')
    rows = max(3, int(h / 1.25))
    for i in range(rows):
        y = -h/2 + h * (i + .75) / (rows + .5)
        x = -w/2 + w*.14
        j = 0
        while x < w/2 - w*.16:
            ln = .55 + ((i * 7 + j * 3) % 4) * .22
            g.append(f'<path d="M{x:.2f} {y-.35:.2f}l{ln*.5:.2f} .35l{-ln*.5:.2f} .35" fill="none" stroke="{CLAY_D}" stroke-width=".22"/>')
            x += ln + .45
            j += 1
    g.append('</g>')
    a("".join(g))

# small tablet over 331, big one at 323
tablet(Z(331) + 1.6, ZY - 6.3, 2.6, 3.2)
DX = 84.0
# diary marker at 323
a(f'<line x1="{Z(323):.2f}" y1="{ZY-1.7}" x2="{Z(323):.2f}" y2="{ZY-6.0}" stroke="{CLAY_D}" stroke-width=".35"/>')
a(f'<circle cx="{Z(323):.2f}" cy="{ZY-1.7}" r=".75" fill="{CLAY_D}"/>')
a(f'<path d="M{Z(323):.2f} {ZY-6.0:.2f}L{Z(323):.2f} 26.0L{DX+1.6:.2f} 26.0" stroke="{CLAY_D}" stroke-width=".35" fill="none"/>')

# ---------------- the diary callout ----------------
DX = 84.0
tablet(DX + 7.0, 31.0, 11.5, 15.5, -4)
text(DX + 15.0, 20.4, "WRITTEN THAT MONTH", "cl")
text(DX + 15.0, 24.6, "Babylonian", "cb")
text(DX + 15.0, 28.2, "astronomical diary,", "cb")
text(DX + 15.0, 31.8, "June 323:", "cb")
text(DX + 15.0, 36.6, "“The king died.”", "cq")
text(DX + 15.0, 40.4, "Clay tablet, British Museum;", "cs")
text(DX + 15.0, 43.6, "ed. A. Sachs and H. Hunger, 1988", "cs")

# ---------------- eyewitnesses ----------------
EX0 = 134.0
text(EX0, 20.4, "MEN AROUND ALEXANDER", "cl")
text(EX0, 24.0, "Their writings reach us only as the later", "cs")
text(EX0, 27.2, "writers quote them. When they wrote is unknown.", "cs")
chips = [("Aristobulus", 0), ("Nearchus", 1), ("royal “Journals”", 2), ("Alexander’s letters", 3)]
# 2 x 2 grid of chips
cw, ch = 26.0, 5.6
pos = {0: (EX0, 30.4), 1: (EX0 + cw + 2.0, 30.4), 2: (EX0, 37.6), 3: (EX0 + cw + 2.0, 37.6)}
for lab, i in chips:
    x, y = pos[i]
    a(f'<rect x="{x:.2f}" y="{y:.2f}" width="{cw}" height="{ch}" rx="1" fill="#F5EFE2" stroke="{SOFT}" stroke-width=".3" stroke-dasharray="1 .6"/>')
    text(x + cw/2, y + 3.85, lab, "chip", "middle")

# writers on the axis
writers = [
    ("Diodorus", 290, -33),
    ("Curtius", 360, 37),
    ("Plutarch", 420, 97),
    ("Arrian", 450, 127),
]
wx = {n: X(yr) for n, _, yr in writers}
# one funnel: from the eyewitness group down to the two writers who name them
gx, gy = EX0 + cw + 1.0, 43.2
a(f'<path d="M{EX0:.2f} {gy+1.0:.2f}H{EX0+2*cw+2:.2f}" stroke="{SOFT}" stroke-width=".3"/>')
for n in ("Plutarch", "Arrian"):
    ex = wx[n]
    a(f'<path d="M{gx:.2f} {gy+1.0:.2f}C{gx:.2f} {gy+8:.2f} {ex:.2f} {AY-12:.2f} {ex:.2f} {AY-2.2:.2f}" fill="none" stroke="{SOFT}" stroke-width=".35" stroke-dasharray="1 .6"/>')
text(EX0 + 2*cw + 2, 48.6, "quoted by", "cs", "end")
text(EX0 + 2*cw + 2, 51.8, "Arrian and Plutarch", "cs", "end")

# Plautus marker
xp = X(-184)
a(f'<line x1="{xp:.2f}" y1="{AY-1.5}" x2="{xp:.2f}" y2="{AY-9.0}" stroke="{TC}" stroke-width=".35"/>')
a(f'<circle cx="{xp:.2f}" cy="{AY}" r="1.1" fill="#F5EFE2" stroke="{TC}" stroke-width=".45"/>')
text(xp + 1.4, AY - 7.4, "Plautus, Roman comic poet, died 184 BCE:", "pl")
text(xp + 1.4, AY - 4.0, "oldest surviving text to say “Alexander the Great”", "pl2")

# writer dots, leaders and staircase labels (right-aligned, left of their leaders)
rows = [80.0, 89.0, 98.0, 107.0]
QUOTES = {"Plutarch": "; quotes Aristobulus, the “Journals”, letters", "Arrian": "; quotes Aristobulus, Nearchus, the “Journals”"}
for (n, yrs, yr), ry in zip(writers, rows):
    x = wx[n]
    a(f'<line x1="{x:.2f}" y1="{AY}" x2="{x:.2f}" y2="{ry+1.0:.2f}" stroke="{INK}" stroke-width=".3"/>')
    a(f'<circle cx="{x:.2f}" cy="{AY}" r="1.35" fill="{INK}"/>')
    text(x - 1.4, ry - 2.4, n, "wn", "end")
    text(x - 1.4, ry + 1.0, f"about {yrs} years after his death" + QUOTES.get(n, ""), "ws", "end")

# brackets: the gaps, from his death to the first and the last
def bracket(x1, x2, y, lab):
    a(f'<path d="M{x1:.2f} {y+1.2:.2f}V{y:.2f}H{x2:.2f}V{y+1.2:.2f}" fill="none" stroke="{TEAL}" stroke-width=".35"/>')
    text((x1 + x2) / 2, y - 1.0, lab, "br", "middle")
# (kept off: the staircase labels already state the gaps)

# Justin: no position on the axis
jx = 186.0
a(f'<circle cx="{jx:.2f}" cy="{rows[3]+5.2:.2f}" r="1.9" fill="#F5EFE2" stroke="{INK}" stroke-width=".35" stroke-dasharray=".8 .5"/>')
text(jx, rows[3] + 6.2, "?", "q", "middle")
text(jx - 3.0, rows[3] + 5.4, "Justin", "wn", "end")
text(jx - 3.0, rows[3] + 8.8, "a later Roman summary; date unknown", "ws", "end")

# key, bottom left
KY = 86.0
a(f'<rect x="{X0:.2f}" y="{KY-2.4:.2f}" width="7" height="3" fill="{PURPLE}"/>')
text(X0 + 9, KY, "Alexander’s life", "k")
a(f'<circle cx="{X0+3.5:.2f}" cy="{KY+4.6:.2f}" r="1.35" fill="{INK}"/>')
text(X0 + 9, KY + 5.6, "a surviving account of his life", "k")
a(f'<rect x="{X0+1.2:.2f}" y="{KY+8.6:.2f}" width="4.6" height="4" rx=".7" fill="{CLAY}" stroke="{CLAY_D}" stroke-width=".3"/>')
text(X0 + 9, KY + 11.4, "a record made at the time", "k")
text(X0, KY + 17.2, "Writers placed by the gap in years; not exact dates.", "kn")

svg = (f'<svg class="{P}tl" viewBox="0 0 {W:g} {H:g}" width="{W:g}mm" height="{H:g}mm" role="img" '
       f'aria-labelledby="{P}tl-t {P}tl-d" xmlns="http://www.w3.org/2000/svg">\n'
       f'<title id="{P}tl-t">How we know: when the surviving accounts of Alexander were written</title>\n'
       f'<desc id="{P}tl-d">A time axis from 360 BCE to about 165 CE. Alexander\'s life, 356 to 323 BCE, is a short purple band at the left, '
       f'enlarged above: born 356, king at 20 in 336, Gaugamela 331, dies at Babylon aged 32 in 323. A Babylonian astronomical diary written in June 323 '
       f'records "The king died." The surviving accounts sit far to the right: Diodorus about 290 years after his death, Curtius about 360, '
       f'Plutarch about 420, Arrian about 450; Justin, a later Roman summary, cannot be dated. Dotted lines show which men around Alexander '
       f'(Aristobulus, Nearchus, the royal Journals, Alexander\'s letters) Arrian and Plutarch quote. Plautus, who died in 184 BCE, is the oldest '
       f'surviving text to call him Alexander the Great.</desc>\n'
       + "\n".join(out) + "\n</svg>")

f = pathlib.Path(sys.argv[1])
html = f.read_text()
new = re.sub(r"<!-- TL:BEGIN -->.*?<!-- TL:END -->", lambda m: "<!-- TL:BEGIN -->\n" + svg + "\n<!-- TL:END -->", html, flags=re.S)
f.write_text(new)
print("ok", len(svg))

#!/usr/bin/env python3
"""Generate spreads/p5-c28-s2-playwrights.html (writer's helper; private)."""
import sys
OUT = "/home/user/tune-whistler/greek-book/spreads/p5-c28-s2-playwrights.html"
S = "p5c28s2"

# ---------------- survival dot graphic ----------------
W, H = 125.4, 100.0
PITCH = 3.0
R = 1.1
PER_ROW = 22
X0 = 27.0  # dots start
def dots(y0, total, survive, half=(), outline_from=None, alpha=()):
    out = []
    for i in range(total):
        r, c = divmod(i, PER_ROW)
        cx = X0 + c * PITCH + R
        cy = y0 + r * PITCH + R
        n = i + 1
        if n in half:
            out.append(f'<circle class="{S}-dh" cx="{cx:.2f}" cy="{cy:.2f}" r="{R-0.12:.2f}"/>'
                       f'<path class="{S}-dhf" d="M{cx:.2f} {cy-R+0.12:.2f} A{R-0.12:.2f} {R-0.12:.2f} 0 0 0 {cx:.2f} {cy+R-0.12:.2f} Z"/>')
        elif n <= survive:
            cls = f"{S}-ds" + (f" {S}-da" if n in alpha else "")
            out.append(f'<circle class="{cls}" cx="{cx:.2f}" cy="{cy:.2f}" r="{R:.2f}"/>')
        elif outline_from and n >= outline_from:
            out.append(f'<circle class="{S}-do" cx="{cx:.2f}" cy="{cy:.2f}" r="{R-0.12:.2f}"/>')
        else:
            out.append(f'<circle class="{S}-dl" cx="{cx:.2f}" cy="{cy:.2f}" r="{R:.2f}"/>')
    return "".join(out)

rows = [
    # name, sub, total, survive, half, outline_from, alpha, right big, right small
    ("AESCHYLUS", "tragedy", 90, 7, (7,), None, (), "7", "of about 90"),
    ("SOPHOCLES", "tragedy", 123, 7, (), None, (), "7", "of 123"),
    ("EURIPIDES", "tragedy", 92, 19, (19,), 76, tuple(range(10, 19)), "18", "of 75 or 92"),
    ("ARISTOPHANES", "comedy", 44, 11, (), None, (), "11", "of 44"),
]
svg = []
y = 8.0
for name, sub, total, surv, half, of, alpha, big, small in rows:
    nrows = (total + PER_ROW - 1) // PER_ROW
    hgt = nrows * PITCH
    mid = y + hgt / 2
    svg.append(f'<text class="{S}-nm" x="0" y="{mid-0.2:.2f}">{name}</text>')
    svg.append(f'<text class="{S}-sub" x="0" y="{mid+3.1:.2f}">{sub}</text>')
    svg.append(dots(y, total, surv, half, of, alpha))
    svg.append(f'<text class="{S}-big" x="{W-21.6:.2f}" y="{mid+2.6:.2f}" text-anchor="end">{big}</text>')
    l1 = "survive, +1?" if name == "EURIPIDES" else "survive"
    svg.append(f'<text class="{S}-sm" x="{W-20.2:.2f}" y="{mid-0.2:.2f}">{l1}</text>')
    svg.append(f'<text class="{S}-sm" x="{W-20.2:.2f}" y="{mid+2.9:.2f}">{small}</text>')
    y += hgt + 7.0
y_after = y
# key
ky = y_after + 0.4
def kdot(x, cls, label, extra=""):
    return (f'<circle class="{cls}" cx="{x+R:.2f}" cy="{ky:.2f}" r="{R if cls!=S+"-do" else R-0.12:.2f}"/>{extra}'
            f'<text class="{S}-key" x="{x+3.2:.2f}" y="{ky+0.95:.2f}">{label}</text>')
key = [
    kdot(0, f"{S}-ds", "survives"),
    kdot(17, f"{S}-ds {S}-da", "survives in the “alphabet” volume (below)"),
    f'<circle class="{S}-dh" cx="{70+R:.2f}" cy="{ky:.2f}" r="{R-0.12:.2f}"/><path class="{S}-dhf" d="M{70+R:.2f} {ky-R+0.12:.2f} A{R-0.12:.2f} {R-0.12:.2f} 0 0 0 {70+R:.2f} {ky+R-0.12:.2f} Z"/>'
    f'<text class="{S}-key" x="{73.2:.2f}" y="{ky+0.95:.2f}">authorship doubted</text>',
    kdot(98, f"{S}-dl", "lost"),
    kdot(108.5, f"{S}-do", "75 or 92?"),
]
svg.append("".join(key))
survival_svg = f'''<svg class="{S}-surv" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {y_after+3:.1f}" role="img" aria-labelledby="{S}-st {S}-sd">
<title id="{S}-st">What survives: plays written and plays we can still read</title>
<desc id="{S}-sd">One dot per play. Aeschylus wrote about 90 plays and 7 survive, one of them doubted. Sophocles wrote 123 and 7 tragedies survive. Euripides wrote 75 or 92 and 18 survive, with a 19th, Rhesus, doubted; nine come from one alphabetical volume. Aristophanes wrote 44 comedies and 11 survive.</desc>
<text class="{S}-colh" x="{X0}" y="3">PLAYS WRITTEN, SAY ANCIENT SOURCES</text>
<text class="{S}-colh" x="{W}" y="3" text-anchor="end">WE CAN READ</text>
{"".join(svg)}
</svg>'''

# ---------------- scorecard ----------------
SW, SH = 89.0, 92.0
items = [
    ("472 BCE", "1", "Persians", "Aeschylus", ""),
    ("458 BCE", "1", "Oresteia", "Aeschylus", ""),
    ("423 BCE", "3", "Clouds", "Aristophanes", "third and last"),
    ("415 BCE", "2", "Trojan Women", "Euripides", "beaten by Xenocles"),
    ("414 BCE", "2", "Birds", "Aristophanes", ""),
    ("409 BCE", "1", "Philoctetes", "Sophocles", "aged 87, by tradition"),
    ("405 BCE", "1", "Frogs", "Aristophanes", ""),
    ("after 406", "1?", "Bacchae", "Euripides", "probably his win after death"),
    ("date?", "–", "Oedipus the King", "Sophocles", "lost, says an ancient note"),
]
sc = []
yy = 3.6
STEP = 9.0
for yr, place, play, poet, note in items:
    cls = {"1": "g1", "2": "g2", "3": "g3", "1?": "g1q", "–": "gx"}[place]
    lab = {"1": "1st", "2": "2nd", "3": "3rd", "1?": "1st", "–": "lost"}[place]
    sc.append(f'<text class="{S}-yr" x="0" y="{yy+1.2:.2f}">{yr}</text>')
    sc.append(f'<circle class="{S}-{cls}" cx="22.5" cy="{yy:.2f}" r="3.1"/>')
    sc.append(f'<text class="{S}-pl {S}-pl-{cls}" x="22.5" y="{yy+0.95:.2f}" text-anchor="middle">{lab}</text>')
    sc.append(f'<text class="{S}-play" x="28" y="{yy-0.15:.2f}">{play}</text>')
    sc.append(f'<text class="{S}-poet" x="28" y="{yy+3.05:.2f}">{poet}{(" · " + note) if note else ""}</text>')
    sc.append(f'<line class="{S}-rlt" x1="0" y1="{yy+4.6:.2f}" x2="{SW}" y2="{yy+4.6:.2f}"/>')
    yy += STEP
score_svg = f'''<svg class="{S}-score" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SW} {yy-2.6:.1f}" role="img" aria-labelledby="{S}-ct">
<title id="{S}-ct">Prize results of famous plays, 472 to after 406 BCE</title>
{"".join(sc)}
</svg>'''

html = open("/tmp/claude-0/s/569447175945/scratchpad/w28s2/template.html").read()
html = html.replace("<!--SURVIVAL-->", survival_svg).replace("<!--SCORE-->", score_svg)
open(OUT, "w").write(html)
print("ok", y_after, yy)

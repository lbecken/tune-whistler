#!/usr/bin/env python3
"""Generator for the 'Who says how many?' chart on p7-c37-s1 (Chapter 37, spread 1).
Figures only from research/37-alexander.md, Verification log, Safe-to-print points 6, 9, 15, 16.
Output: SVG fragment (units = mm), printed to stdout."""

W, H = 190, 48
MAC = "#5E3F7A"      # Macedon purple (as printed in Ch36)
MAC_L = "#B9A6CC"
PER = "#8A4F68"      # Persia plum
PER_L = "#D3B3C1"
INK = "#1E1A17"
SOFT = "#5A5048"
RULE = "#CDBFA6"

out = []
def t(x, y, s, cls="lb", anchor="start"):
    out.append(f'<text class="p7c37s1-{cls}" x="{x:.2f}" y="{y:.2f}" text-anchor="{anchor}">{s}</text>')
def r(x, y, w, h, fill, extra=""):
    out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{max(w,0):.2f}" height="{h:.2f}" fill="{fill}" {extra}/>')

PWS = [62, 66, 52]; GAP = 5
PW = 62
BAR_H = 2.6
ROW = 8.6
TOP = 10.6   # first row baseline (label line)

def axis(x0, y, maxv, ticks, fmt):
    L = PW - 1 if False else CUR[0]
    out.append(f'<line x1="{x0:.2f}" y1="{y:.2f}" x2="{x0+L:.2f}" y2="{y:.2f}" stroke="{SOFT}" stroke-width=".2"/>')
    for v in ticks:
        x = x0 + L * v / maxv
        out.append(f'<line x1="{x:.2f}" y1="{y:.2f}" x2="{x:.2f}" y2="{y+.9:.2f}" stroke="{SOFT}" stroke-width=".2"/>')
        t(x, y + 3.4, fmt(v), "ax", "middle" if 0 < v < maxv else ("start" if v == 0 else "end"))
    return L

def grid(x0, y0, y1, maxv, ticks):
    L = CUR[0]
    for v in ticks:
        if v == 0: continue
        x = x0 + L * v / maxv
        out.append(f'<line x1="{x:.2f}" y1="{y0:.2f}" x2="{x:.2f}" y2="{y1:.2f}" stroke="{RULE}" stroke-width=".2"/>')

def k(v):
    return "0" if v == 0 else f"{v//1000:,}k" if v < 1_000_000 else "1m"

# ---------- panel A: Alexander's army crossing to Asia, 334 ----------
CUR = [PWS[0] - 1]
x0 = 0
t(x0, 3.4, "Alexander’s army crossing to Asia, 334", "pt")
t(x0, 6.9, "Foot soldiers; cavalry in the label", "ps")
maxv = 45000; ticks = [0, 10000, 20000, 30000, 40000]
L = CUR[0]
rows_y = [TOP, TOP + ROW, TOP + 2 * ROW]
grid(x0, rows_y[0] + 1.2, rows_y[-1] + 1.4 + BAR_H, maxv, ticks)
# Arrian
y = rows_y[0]
t(x0, y, '<tspan class="p7c37s1-wr">Arrian</tspan>  “not much above” 30,000; over 5,000 horse')
r(x0, y + 1.3, L * 30000 / maxv, BAR_H, MAC)
xe = x0 + L * 30000 / maxv
out.append(f'<path d="M{xe+.8:.2f},{y+1.3:.2f} l2.2,{BAR_H/2:.2f} l-2.2,{BAR_H/2:.2f} z" fill="{MAC}"/>')
# Diodorus, Justin
y = rows_y[1]
t(x0, y, '<tspan class="p7c37s1-wr">Diodorus, Justin</tspan>  32,000; 4,500 horse')
r(x0, y + 1.3, L * 32000 / maxv, BAR_H, MAC)
# Plutarch range
y = rows_y[2]
t(x0, y, '<tspan class="p7c37s1-wr">Plutarch</tspan>  between 30,000 and 43,000')
r(x0, y + 1.3, L * 30000 / maxv, BAR_H, MAC)
r(x0 + L * 30000 / maxv, y + 1.3, L * 13000 / maxv, BAR_H, MAC_L)
ay = rows_y[-1] + 1.3 + BAR_H + 1.6
axis(x0, ay, maxv, ticks, k)

# ---------- panel B: Persians at the Granicus, 334 ----------
CUR[0] = PWS[1] - 1; L = CUR[0]
x0 = PWS[0] + GAP
t(x0, 3.4, "Persians at the Granicus, 334", "pt")
out.append(f'<rect x="{x0:.2f}" y="4.9" width="3" height="2.2" fill="{PER}"/>')
t(x0 + 3.8, 6.9, "horse", "ps")
out.append(f'<rect x="{x0+12:.2f}" y="4.9" width="3" height="2.2" fill="{PER_L}"/>')
t(x0 + 15.8, 6.9, "foot", "ps")
maxv = 120000; ticks = [0, 40000, 80000, 120000]
grid(x0, rows_y[0] + 1.2, rows_y[1] + 1.4 + BAR_H, maxv, ticks)
y = rows_y[0]
t(x0, y, '<tspan class="p7c37s1-wr">Arrian</tspan>  about 20,000 horse; nearly 20,000 mercenary foot')
r(x0, y + 1.3, L * 20000 / maxv, BAR_H, PER)
r(x0 + L * 20000 / maxv + .3, y + 1.3, L * 20000 / maxv - .3, BAR_H, PER_L)
y = rows_y[1]
t(x0, y, '<tspan class="p7c37s1-wr">Diodorus</tspan>  over 10,000 horse; 100,000 foot')
r(x0, y + 1.3, L * 10000 / maxv, BAR_H, PER)
r(x0 + L * 10000 / maxv + .3, y + 1.3, L * 100000 / maxv - .3, BAR_H, PER_L)
ayB = rows_y[1] + 1.3 + BAR_H + 1.6
axis(x0, ayB, maxv, ticks, k)
t(x0, ayB + 8.0, "Macedonian dead: about 25 Companions in the", "nt")
t(x0, ayB + 11.1, "first charge (Arrian); 34 in all (Aristobulus,", "nt")
t(x0, ayB + 14.2, "in Plutarch)", "nt")

# ---------- panel C: Darius's army at Issus, 333 ----------
CUR[0] = PWS[2] - 1; L = CUR[0]
x0 = PWS[0] + PWS[1] + 2 * GAP
t(x0, 3.4, "Darius’s army at Issus, 333", "pt")
t(x0, 6.9, "Whole army", "ps")
maxv = 600000; ticks = [0, 200000, 400000, 600000]
grid(x0, rows_y[0] + 1.2, rows_y[2] + 1.4 + BAR_H, maxv, ticks)
y = rows_y[0]
t(x0, y, '<tspan class="p7c37s1-wr">Arrian, Plutarch</tspan>  about 600,000')
r(x0, y + 1.3, L, BAR_H, PER)
y = rows_y[1]
t(x0, y, '<tspan class="p7c37s1-wr">Diodorus, Justin</tspan>  about 500,000')
r(x0, y + 1.3, L * 500000 / maxv, BAR_H, PER)
y = rows_y[2]
t(x0, y, '<tspan class="p7c37s1-wr">Curtius</tspan>  his list adds up to about 312,000')
r(x0, y + 1.3, L * 312000 / maxv, BAR_H, PER)
axis(x0, ay, maxv, ticks, k)
t(x0, ay + 8.0, "Dead: about 100,000 Persians (Arrian,", "nt")
t(x0, ay + 11.1, "Diodorus); about 450 Macedonians", "nt")
t(x0, ay + 14.2, "(Diodorus) or 280 (Justin)", "nt")

body = "\n".join(out)
desc = ("Three bar charts of ancient figures, each on its own scale. Alexander's army crossing to Asia in 334: "
        "Arrian, not much above 30,000 foot and over 5,000 horse; Diodorus and Justin, 32,000 foot and 4,500 horse; "
        "Plutarch, between 30,000 and 43,000 foot. Persians at the Granicus: Arrian, about 20,000 horse and nearly 20,000 "
        "mercenary foot; Diodorus, over 10,000 horse and 100,000 foot. Macedonian dead: about 25 Companions in the first charge "
        "(Arrian), 34 in all (Aristobulus, in Plutarch). Darius's army at Issus in 333: Arrian and Plutarch about 600,000; "
        "Diodorus and Justin about 500,000; Curtius's list adds up to about 312,000. Dead: about 100,000 Persians (Arrian, "
        "Diodorus); about 450 Macedonians (Diodorus) or 280 (Justin).")
print(f'<svg class="p7c37s1-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="p7c37s1-ch-t p7c37s1-ch-d">'
      f'<title id="p7c37s1-ch-t">Who says how many? Army sizes in the ancient writers</title>'
      f'<desc id="p7c37s1-ch-d">{desc}</desc>\n{body}\n</svg>')

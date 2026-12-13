# Fleet-in-numbers graphic for p6-c33-s3 (Thucydides 6.43 figures). Units: pt.
W = 172.0
o = []
y = 9
o.append(f'<text x="0" y="{y}" class="c33s3-fh">134 TRIREMES</text>')
o.append(f'<text x="{W}" y="{y}" class="c33s3-fs" text-anchor="end">one mark = one ship</text>')
y += 5
cols = 20; dx = W / cols
for i in range(134):
    cx = dx * (i % cols) + dx / 2; cy = y + 5 + (i // cols) * 8.4
    o.append(f'<path d="M{cx-3.9:.2f} {cy-1.2:.2f} Q{cx-3.3:.2f} {cy-2.6:.2f} {cx-2.4:.2f} {cy-2.4:.2f} L{cx-2.6:.2f} {cy-1.2:.2f} H{cx+3.0:.2f} L{cx+4.1:.2f} {cy+0.2:.2f} L{cx+2.8:.2f} {cy+0.6:.2f} L{cx+2.6:.2f} {cy+1.3:.2f} H{cx-2.9:.2f} Z" class="c33s3-ship"/>'
             f'<path d="M{cx-2:.2f} {cy+1.4:.2f} l-0.8 1.6 M{cx-0.5:.2f} {cy+1.4:.2f} l-0.8 1.6 M{cx+1:.2f} {cy+1.4:.2f} l-0.8 1.6" class="c33s3-oar"/>')
y = y + 7 * 8.4 + 9
o.append(f'<text x="0" y="{y}" class="c33s3-fh">MEN</text>')
o.append(f'<text x="{W}" y="{y}" class="c33s3-fs" text-anchor="end">bar length to scale</text>')
y += 4
scale = (W - 0) / 5100
for n, lbl in [(5100, '5,100 hoplites'), (700, '700 slingers'), (480, '480 archers')]:
    w = n * scale
    o.append(f'<rect x="0" y="{y:.1f}" width="{w:.1f}" height="8.4" class="c33s3-bar"/>')
    if n > 2000:
        o.append(f'<text x="3" y="{y+6.1:.1f}" class="c33s3-fw">{lbl}</text>')
    else:
        o.append(f'<text x="{w+3:.1f}" y="{y+6.1:.1f}" class="c33s3-fl">{lbl}</text>')
    y += 11.4
y += 7
o.append(f'<text x="0" y="{y}" class="c33s3-fh">JUST 30 HORSES</text>')
y += 3
for i in range(30):
    cx = i * (W / 30) + 2.6
    o.append(f'<rect x="{cx-1:.2f}" y="{y:.1f}" width="2.2" height="9" rx="1.1" class="c33s3-horse"/>')
y += 9 + 2
H = y
svg = (f'<svg class="c33s3-fleet" viewBox="0 0 {W} {H:.1f}" role="img" aria-label="Graphic: Thucydides lists 134 triremes, 5,100 hoplites, 700 slingers, 480 archers and 30 horses for the fleet of 415 BCE.">'
       + ''.join(o) + '</svg>')
open('fleet.svg', 'w').write(svg)
print(H)

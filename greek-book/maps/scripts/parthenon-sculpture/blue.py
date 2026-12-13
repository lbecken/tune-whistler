#!/usr/bin/env python3
P = "p5c27s3-"
W = 44.5
PH = 20.0
o = []
a = o.append
a(f'<svg class="{P}blue" viewBox="0 0 {W} 81" width="{W}mm" height="81mm" role="img" '
  f'aria-label="Three small drawings of the sun god Helios rising from carved waves: in daylight no paint shows; under imaging the waves glow; a reconstruction shows them blue.">')
a(f'<defs><clipPath id="{P}pc"><rect x="0" y="0" width="{W}" height="{PH}" rx=".8"/></clipPath></defs>')

def waves(fill, stroke, sw, extra=""):
    s = []
    for r, y in enumerate((15.0, 17.4, 19.8)):
        off = 0 if r % 2 == 0 else 2.2
        x = -2 - off
        d = f"M{x} {y+3.2} L{x} {y}" if fill != "none" else f"M{x} {y}"
        while x < W + 4:
            d += f" Q{x+1.1:.2f} {y-1.8:.2f} {x+2.2:.2f} {y:.2f} Q{x+3.3:.2f} {y-1.8:.2f} {x+4.4:.2f} {y:.2f}"
            x += 4.4
        if fill != "none":
            d += f" L{x} {y+3.2} Z"
        s.append(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')
    return "".join(s)

def helios(fill, stroke, sw):
    arm1 = "M25.6 10.2 L32.6 8.4 L36.6 4.6"
    arm2 = "M19.4 11.6 L30.6 10.6 L35.6 7.2"
    def arm(d):
        return (f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{2.1+sw*2:.2f}" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>')
    return (arm(arm1) +
            f'<path d="M14 21 C14.4 14 15.6 10.4 18.6 9.2 C20 8.6 21 8.4 22 8.4 C23.4 8.4 25 8.8 26.2 9.6 C28.6 11.2 29.4 15 29.6 21 Z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
            f'<rect x="20.9" y="5.8" width="2.2" height="3" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
            f'<circle cx="22" cy="4.4" r="2.4" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>' + arm(arm2))

panels = [
    ("1", "In daylight: no paint shows", "#E6DCC8", helios("#F4EEE2", "#9C8C70", .25), waves("#F1EADC", "#9C8C70", .25)),
    ("2", "Imaging: Egyptian blue glows", "#17130F", helios("#2B2621", "#4E463E", .25),
     waves("#17130F", "#3A352F", .25) + waves("none", "#9FC2F0", 1.5, 'stroke-opacity=".3"') + waves("none", "#FFFFFF", .5)),
    ("3", "Possible colors (reconstruction)", "#E6DCC8", helios("#F4EEE2", "#9C8C70", .25), waves("#2E62A8", "#1E3F70", .25)),
]
for i, (n, lab, bg, fig, wav) in enumerate(panels):
    y0 = i * 27.2
    a(f'<circle cx="1.9" cy="{y0+1.9:.2f}" r="1.9" fill="#1D5C85"/>'
      f'<text class="{P}bn" x="1.9" y="{y0+2.8:.2f}" text-anchor="middle">{n}</text>'
      f'<text class="{P}l" x="4.8" y="{y0+2.9:.2f}">{lab}</text>')
    a(f'<g transform="translate(0 {y0+5:.2f})"><g clip-path="url(#{P}pc)"><rect width="{W}" height="{PH}" fill="{bg}"/>{fig}{wav}</g></g>')
a('</svg>')
print("".join(o))

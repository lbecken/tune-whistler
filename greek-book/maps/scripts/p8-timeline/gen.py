#!/usr/bin/env python3
"""Generator for spreads/p8-c99-timeline.html (Part VIII closing timeline, scope .p8c99).

Rerun:  python3 gen.py [output path]
        (default output: /home/user/tune-whistler/greek-book/spreads/p8-c99-timeline.html)

THREE LABELED SCALES, each twice as detailed as the one before (piecewise linear, never distorted
inside a section). Years are astronomical internally (1 BCE = 0, 146 BCE = -145).
  A  left page  : 146 BCE - 1453 CE, 0.1 mm a year (1 cm = 100 years). 146 BCE at x=40.
  B  right page : 1453 - 1700,        0.2 mm a year (1 cm = 50 years).  1453 at x=231.
  C  right page : 1700 - today,       0.4 mm a year (1 cm = 25 years).  1700 at x=273.4, end of 2026 at 404.2.
The axis breaks at the spine (dashed link, 1453 printed at both ends) and again at 1700 (visible
double-slash break with a "scale changes" label). Every dot, range bar, tick and card pole below is
computed from these three functions.
Lanes: above the axis, Rome and the Greek world (red) and the echo (olive, the Part VIII color);
below, keeping the books (blue) and digging it up (ochre). Solid dot = date known; hollow = approximate.
"""
import html, os, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/tune-whistler/greek-book/spreads/p8-c99-timeline.html'

# ---------------------------------------------------------------- scales
A0, B0, C0 = 40.0, 231.0, None
def ast(y):            # BCE given as negative "historical" year -> astronomical
    return y + 1 if y < 0 else y
def XB(y, f=0.5):
    return round(B0 + (y + f - 1453.5) * 0.2, 2)
def X(y, f=0.5):
    """x (mm) of year y (negative = BCE), f = fraction of the year gone (0.5 if only the year is known)."""
    a = ast(y) + f
    if a <= 1453.5 and y <= 1453:
        return round(A0 + (a - (-145)) * 0.1, 2)
    if a <= 1700:
        return round(B0 + (a - 1453.5) * 0.2, 2)
    return round(XC0 + (a - 1700) * 0.4, 2)
XA_END = round(A0 + (1453.5 + 145) * 0.1, 2)      # 195.85: the left axis ends in the middle of 1453
XC0 = round(B0 + (1700 - 1453.5) * 0.2, 2)          # 273.3
XC_END = round(XC0 + (2027 - 1700) * 0.4, 2)        # end of 2026

C = dict(rome='#9A3B2E', echo='#66752F', book='#2D5C86', dig='#A8701A')

AX_T, AX_H = 148.0, 5.0
UP_DOT = 146.0
LO_DOT = 162.5

def it(t, txt, x, c, ok=True, rng=None):
    return dict(t=t, txt=txt, x=x, c=c, ok=ok, rng=rng)
def XR(n): return f' <span class="xref" data-chapter="{n}">{n}</span>'

cards = []
# ================= LEFT PAGE, scale A =================
# upper: Rome and the Greek world, the echo
cards += [
 dict(lane='up', x=X(-146), w=30, top=60, items=[
   it('146 BCE', '<b>Mummius burns Corinth;</b> Rome rules Greece.' + XR(42), X(-146), 'rome'),
   it('87–86 BCE', '<b>Sulla besieges Athens</b> and lets his men plunder it.' + XR(42), X(-87, 1), 'rome', rng=(X(-87, 0), X(-86, 1)))]),
 dict(lane='up', x=X(-31, .67), w=34, top=93, items=[
   it('2 September 31 BCE', '<b>Actium,</b> by Dio’s date: Antony and Cleopatra are beaten.' + XR(42), X(-31, .67), 'rome'),
   it('30 BCE', '<b>Cleopatra’s Egypt</b> becomes a Roman province.' + XR(42), X(-30), 'rome'),
   it('29–19 BCE', '<b>Virgil’s <i>Aeneid</i></b> makes Rome the heir of Troy.' + XR(42), X(-29, 0), 'echo', rng=(X(-29, 0), X(-19, 1)))]),
 dict(lane='up', x=X(330), w=39, top=60, items=[
   it('330 CE', '<b>Constantine</b> makes Byzantium his capital, Constantinople.' + XR(43), X(330), 'rome'),
   it('Early 400s CE', '<b>The ancient Olympics end,</b> probably.' + XR(43), X(405), 'rome', ok=False),
   it('415 CE', '<b>Hypatia,</b> a teacher, is killed in Alexandria.' + XR(43), X(415), 'rome')]),
 dict(lane='up', x=X(875), w=31, top=64, items=[
   it('Late 800s CE', '<b>Cyrillic:</b> Slavic letters built from Greek capitals.' + XR(45), X(875), 'echo', ok=False)]),
 dict(lane='up', x=X(1204), w=24.5, top=64, items=[
   it('1204', '<b>The Fourth Crusade</b> sacks Constantinople.' + XR(43), X(1204), 'rome')]),
]
# lower: keeping the books, digging it up
cards += [
 dict(lane='lo', x=X(79, .65), w=33, top=165, items=[
   it('79 CE', '<b>Vesuvius</b> chars the papyrus rolls of a villa at Herculaneum.' + XR(44), X(79, .65), 'dig')]),
 dict(lane='lo', x=X(775), w=37, top=165, items=[
   it('Late 700s CE', '<b>Baghdad:</b> Greek science, medicine and philosophy translated into Arabic.' + XR(43), X(775), 'book', ok=False),
   it('800s', '<b>Scribes switch</b> from capitals to a faster small script.' + XR(43), X(850), 'book', ok=False),
   it('Late 10th century', '<b>Venetus A,</b> the key <i>Iliad</i> manuscript, is copied.' + XR(7), X(975), 'book', ok=False)]),
 dict(lane='lo', x=X(1175), w=28, top=165, items=[
   it('1175', '<b>Toledo:</b> a Latin <i>Almagest,</i> from Arabic.' + XR(43), X(1175), 'book'),
   it('1397', '<b>Manuel Chrysoloras</b> begins teaching Greek in Florence.' + XR(43), X(1397), 'book')]),
]
# ================= RIGHT PAGE, scales B and C =================
cards += [
 # upper
 dict(lane='up', x=XB(1453, .6), w=28, top=20, items=[
   it('1453', '<b>Constantinople falls</b> to the Ottomans.' + XR(43), XB(1453, .6), 'rome')]),
 dict(lane='up', x=X(1600, 0), w=40, top=40, items=[
   it('Around 1600', '<b>Opera</b> begins in Florence, from a belief that the Greeks sang their tragedies.' + XR(45), X(1600, 0), 'echo', ok=False)]),
 dict(lane='up', x=X(1821), w=34, top=20, items=[
   it('1821', '<b>Greeks rise</b> against Ottoman rule.' + XR(45), X(1821), 'rome'),
   it('December 1834', '<b>Athens,</b> a town of about 12,000, becomes the capital.' + XR(45), X(1834, .96), 'rome')]),
 dict(lane='up', x=X(1850, .8), w=33, top=96, items=[
   it('October 1850', '<b>Olympian Games</b> at Much Wenlock, England.' + XR(45), X(1850, .8), 'echo'),
   it('June 1894', '<b>The Sorbonne Congress</b> founds the IOC and chooses Athens.' + XR(45), X(1894, .47), 'echo'),
   it('6 April 1896', '<b>The first modern Olympics</b> open in Athens.' + XR(45), X(1896, .26), 'echo')]),
 dict(lane='up', x=X(1938), w=27, top=62, items=[
   it('1938', '<b>Greek plays</b> return to Epidauros.' + XR(45), X(1938), 'echo')]),
 dict(lane='up', x=X(2024, 1), w=26, top=104, side='r', items=[
   it('2022–24', '<b><i>EPIC: The Musical</i>:</b> nine sagas, 40 songs.' + XR(45), X(2022, 0), 'echo', rng=(X(2022, 0), X(2024, 1)))]),
 # lower
 dict(lane='lo', x=X(1468), w=38, top=165, items=[
   it('1468', '<b>Cardinal Bessarion</b> gives his library to Venice.' + XR(43), X(1468), 'book'),
   it('1488/89', '<b>The first printed Homer,</b> Florence.' + XR(43), X(1488, 1), 'book'),
   it('1495–98', '<b>Aldus</b> prints Aristotle in Venice.' + XR(43), X(1495, 0), 'book', rng=(X(1495, 0), X(1498, 1))),
   it('1543', '<b>Vesalius:</b> much of Galen’s “human” anatomy described apes.' + XR(43), X(1543), 'book')]),
 dict(lane='lo', x=X(1738), w=25, top=165, items=[
   it('1738', '<b>Tunneling</b> begins at Herculaneum.' + XR(44), X(1738), 'dig'),
   it('1752–54', '<b>Villa of the Papyri:</b> more than a thousand charred rolls.' + XR(44), X(1752, 0), 'dig', rng=(X(1752, 0), X(1754, 1)))]),
 dict(lane='lo', x=X(1801), w=26, top=165, items=[
   it('1801', '<b>Elgin’s men</b> begin removing Parthenon sculptures.' + XR(44), X(1801), 'dig')]),
 dict(lane='lo', x=X(1900), w=32, top=197, side='r', items=[
   it('1870', '<b>Schliemann</b> starts digging at Hisarlik (Troy).' + XR(44), X(1870), 'dig'),
   it('1892', '<b>Delphi:</b> a village is pulled down for the “Great Excavation”.' + XR(44), X(1892), 'dig'),
   it('1900', '<b>Evans</b> begins at Knossos; the Antikythera wreck is found.' + XR(44), X(1900), 'dig')]),
 dict(lane='lo', x=X(1931, .4), w=25, top=165, items=[
   it('25 May 1931', '<b>The Agora dig</b> begins in Athens.' + XR(44), X(1931, .4), 'dig'),
   it('1952', '<b>Michael Ventris</b> shows that Linear B is Greek.' + XR(3), X(1952), 'dig'),
   it('1960', '<b>Cape Gelidonya:</b> a wreck excavated on the seabed.' + XR(44), X(1960), 'dig')]),
 dict(lane='lo', x=X(2024, .12), w=30, top=219, side='r', items=[
   it('October 2023', '<b>First word</b> read inside a closed Herculaneum roll: “purple”.' + XR(44), X(2023, .8), 'dig'),
   it('February 2024', '<b>More than 2,000 letters</b> read from the same roll.' + XR(44), X(2024, .12), 'dig')]),
]

# ---------------------------------------------------------------- SVG
SV_X0, SV_Y0, SV_W, SV_H = 12, 120, 408, 60
svg = []
def T(x, y, s, cls='p8c99-tk', anchor=None, fill=None):
    a = f' text-anchor="{anchor}"' if anchor else ''
    f = f' fill="{fill}"' if fill else ''
    svg.append(f'<text class="{cls}" x="{x:.2f}" y="{y:.2f}"{a}{f}>{html.escape(s)}</text>')
def L(x1, y1, x2, y2, col='#F5EFE2', w=.25, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    svg.append(f'<line x1="{x1:.2f}" x2="{x2:.2f}" y1="{y1:.2f}" y2="{y2:.2f}" stroke="{col}" stroke-width="{w}"{d}/>')

INK = '#1B1714'
TY = AX_T + 3.45
# ---- section A (left page)
svg.append(f'<rect x="{A0}" y="{AX_T}" width="{XA_END - A0:.2f}" height="{AX_H}" fill="{INK}"/>')
for c in range(-100, 1453, 100):
    x = X(c if c != 0 else 1, 0) if c > 0 else X(c, 1) if c < 0 else X(1, 0)
    if c == 0: continue
    L(x, AX_T + AX_H - (1.3 if c % 200 == 0 else .9), x, AX_H + AX_T)
x1ce = X(1, 0)
L(x1ce, AX_T + AX_H - 1.3, x1ce, AX_T + AX_H)
T(A0 + 1.4, TY, '146 BCE')
for c in (200, 400, 600, 800, 1000, 1200):
    T(X(c, 0), TY, '200 CE' if c == 200 else str(c), anchor='middle')
T(XA_END - 1.2, TY, '1453', anchor='end')
# dashed link across the spine
L(XA_END, AX_T + 2.5, B0, AX_T + 2.5, col='#5A5048', w=.35, dash='1.2 .9')
# ---- section B
svg.append(f'<rect x="{B0}" y="{AX_T}" width="{XC0 - B0 - .9:.2f}" height="{AX_H}" fill="{INK}"/>')
for c in (1500, 1550, 1600, 1650):
    L(X(c, 0), AX_T + AX_H - 1.3, X(c, 0), AX_T + AX_H)
T(B0 + 1.4, TY, '1453')
T(X(1550, 0), TY, '1550', anchor='middle')
T(X(1650, 0), TY, '1650', anchor='middle')
# ---- break at 1700: a visible gap with two slashes
gx = XC0
svg.append(f'<path d="M{gx-1.6:.2f} {AX_T+AX_H+.8:.2f} L{gx-.2:.2f} {AX_T-.8:.2f} M{gx+.2:.2f} {AX_T+AX_H+.8:.2f} L{gx+1.6:.2f} {AX_T-.8:.2f}" stroke="{INK}" stroke-width=".35" fill="none"/>')
# ---- section C
svg.append(f'<rect x="{XC0 + .9:.2f}" y="{AX_T}" width="{XC_END - XC0 - .9:.2f}" height="{AX_H}" fill="{INK}"/>')
for y in range(1710, 2027, 10):
    L(X(y, 0), AX_T + AX_H - (1.3 if y % 50 == 0 else .8), X(y, 0), AX_T + AX_H)
T(XC0 + 2.3, TY, '1700')
for y in (1750, 1800, 1850, 1900, 1950):
    T(X(y, 0), TY, str(y), anchor='middle')
T(X(2000, 0), TY, '2000', anchor='middle')
# today: accent arrow
svg.append(f'<path d="M{XC_END:.2f} {AX_T-1.5} L{XC_END+5.5:.2f} {AX_T+2.5} L{XC_END:.2f} {AX_T+6.5} Z" fill="var(--accent)"/>')

T(XC_END + 5.5, AX_T + AX_H + 4.9, 'December 2026', cls='p8c99-sc p8c99-today', anchor='end')
# ---- scale strip under the axis: a bracket per section, labeled with its scale
SY = AX_T + AX_H + 1.0          # bracket top
def section(x0, x1, label, sub=None):
    svg.append(f'<path d="M{x0:.2f} {SY:.2f} V{SY+1.3:.2f} H{x1:.2f} V{SY:.2f}" stroke="#5A5048" stroke-width=".25" fill="none"/>')
    T((x0 + x1) / 2, SY + 3.9, label, cls='p8c99-sc', anchor='middle')
section(A0, XA_END, 'Scale: 1 cm = 100 years')
section(B0, XC0 - .9, 'Scale changes: 1 cm = 50 years')
section(XC0 + .9, XC_END, 'Scale changes again: 1 cm = 25 years')
# ---- dots and ranges
def dot(x, y, col, ok):
    if ok:
        svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.4" fill="#F5EFE2"/><circle cx="{x:.2f}" cy="{y:.2f}" r=".95" fill="{col}"/>')
    else:
        svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.4" fill="#F5EFE2"/><circle cx="{x:.2f}" cy="{y:.2f}" r=".72" fill="#F5EFE2" stroke="{col}" stroke-width=".46"/>')
def rngbar(x0, x1, y, col):
    svg.append(f'<rect x="{x0:.2f}" y="{y-.55:.2f}" width="{max(x1-x0, 1.1):.2f}" height="1.1" rx=".55" fill="{col}" fill-opacity=".38"/>')

for cd in cards:
    y = UP_DOT if cd['lane'] == 'up' else LO_DOT
    for i in cd['items']:
        if i['rng']: rngbar(i['rng'][0], i['rng'][1], y, C[i['c']])
for cd in cards:
    y = UP_DOT if cd['lane'] == 'up' else LO_DOT
    for i in cd['items']:
        dot(i['x'], y, C[i['c']], i['ok'])

# ---------------------------------------------------------------- HTML cards
def card_html(cd):
    side = cd.get('side', 'l')
    col = cd['items'][0]['c']
    cls = ['ev', cd['lane'], col] + (['r'] if side == 'r' else []) + (['grp'] if len(cd['items']) > 1 else [])
    left = cd['x'] if side == 'l' else cd['x'] - cd['w']
    st = f'left: {left:.2f}mm; width: {cd["w"]}mm; '
    if cd['lane'] == 'up':
        st += f'top: {cd["top"]}mm; height: {UP_DOT - cd["top"]:.2f}mm'
    else:
        st += f'top: {LO_DOT}mm; padding-top: {cd["top"] - LO_DOT:.1f}mm'
    inner = []
    for i in cd['items']:
        body = f'<time>{i["t"]}</time><p>{i["txt"]}</p>'
        inner.append(f'    <div class="it {i["c"]}">{body}</div>' if len(cd['items']) > 1 else f'    {body}')
    return f'  <div class="{" ".join(cls)}" style="{st}">\n' + '\n'.join(inner) + '\n  </div>'

cards_html = '\n'.join(card_html(c) for c in cards)

DESC = ("A time axis from 146 BCE to today in three sections, each drawn at its own scale and labeled: "
        "146 BCE to 1453 CE on the left page at one centimeter to 100 years; 1453 to 1700 at one centimeter to 50 years; "
        "1700 to December 2026 at one centimeter to 25 years. The axis breaks at the spine and again at 1700, where the scale changes. "
        "Dots above the axis mark events in Rome and the Greek world (red) and in the echo of Greek words, Games and stories (olive); "
        "dots below mark the copying, translating and printing of books (blue) and digging (ochre). "
        "Solid dots are known dates, hollow dots approximate ones; pale bars are date ranges.")
svg_el = (f'<svg class="p8c99-ax" style="left: {SV_X0}mm; top: {SV_Y0}mm; width: {SV_W}mm; height: {SV_H}mm" '
          f'viewBox="{SV_X0} {SV_Y0} {SV_W} {SV_H}" role="img" aria-labelledby="p8c99-t p8c99-d">'
          f'<title id="p8c99-t">Time axis of Part VIII at three scales</title><desc id="p8c99-d">{DESC}</desc>'
          f'<style>.p8c99 svg.p8c99-ax text {{ font-family: \'Source Sans 3\', \'Helvetica Neue\', Arial, sans-serif; font-weight: 700; font-size: 2.55px; letter-spacing: .05px; }} '
          f'.p8c99 svg.p8c99-ax .p8c99-tk {{ fill: #F5EFE2; }} .p8c99 svg.p8c99-ax .p8c99-sc {{ fill: #5A5048; font-weight: 600; }} .p8c99 svg.p8c99-ax .p8c99-today {{ fill: var(--accent); font-weight: 700; }}</style>'
          + ''.join(svg) + '</svg>')

TPL = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tpl.html')).read()
out = (TPL.replace('<!--SVG-->', svg_el).replace('<!--CARDS-->', cards_html)
          .replace('{XA_END}', f'{XA_END:.2f}').replace('{B0}', f'{B0:.2f}').replace('{XC0}', f'{XC0:.2f}')
          .replace('{XC_END}', f'{XC_END:.2f}'))
open(OUT, 'w').write(out)
print('wrote', OUT, 'XA_END', XA_END, 'XC0', XC0, 'XC_END', XC_END)
for cd in cards:
    for i in cd['items']:
        print(f"{cd['lane']:3} {i['c']:5} {i['t']:20} x={i['x']}")

#!/usr/bin/env python3
"""Generator for the Plato's Cave cutaway (spread p6-c34-s3).
Writes the inline SVG to cave.svg next to this script. Units: mm on the right page,
x = 0 at the spine, y = 0 at the top trim. Panel 216 x 199.5 mm."""
import math, os

P = 'p6c34s3-'
W, H = 216.0, 199.5
VP = (150.0, 124.0)
K = 0.3889  # s(t) = 1/(1+K t): s(1) = 0.72

def s(t): return 1.0 / (1.0 + K * t)
def pr(x, y, t):
    k = s(t); return (VP[0] + (x - VP[0]) * k, VP[1] + (y - VP[1]) * k)
def f(v): return ('%.2f' % v).rstrip('0').rstrip('.')
def pts(lst): return ' '.join(f(x) + ',' + f(y) for x, y in lst)
def poly(lst, cls='', extra=''):
    c = f' class="{P}{cls}"' if cls else ''
    return f'<polygon{c} points="{pts(lst)}"{extra}/>'

# ---------- front profile of the den (world coords on the cut plane) ----------
ceiling = [(22, 82), (31, 79.2), (40, 80), (51, 76.8), (62, 77.6), (74, 74.4), (85, 75.2), (97, 72.2), (108, 73.4), (119, 70.6), (128, 71.4), (138, 67.6), (146, 67.8), (152, 64), (157, 63), (163, 58.6)]
floor = [(204, 61.2), (200.5, 66), (197.5, 72.5), (193, 77), (191, 85.5), (186, 90.5), (184.5, 99), (179, 104),
         (177.5, 112.5), (172, 117), (170, 120.5), (166.5, 122.4), (164, 124), (140, 124), (136, 134), (131, 141), (128, 152),
         (124, 163), (96, 163), (96, 172), (22, 172)]
cavity = ceiling + floor  # closed via mouth (163,58.6)-(204,61.2) and back wall (22,172)-(22,82)

surface_l = [(0, 60.2), (20, 59.4), (45, 60.4), (70, 59.2), (95, 59.9), (116, 59.0), (138, 59.6), (163, 58.6)]
surface_r = [(204, 61.2), (216, 61.6)]

out = []
A = out.append

A(f'<svg class="{P}cave" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}mm" height="{f(H)}mm" role="img" aria-labelledby="{P}tt {P}dd">')
A(f'<title id="{P}tt">Plato\'s Cave: a cutaway reconstruction from Republic, Book 7</title>')
A(f'<desc id="{P}dd">A cutaway of an underground den. On the left, three prisoners sit chained by the legs and neck, '
  'facing the back wall, where shadows of a jar, a statue and a horse figure fall. Behind them a low wall runs along a raised way; '
  'three carriers walk behind it holding the objects up above the wall. Further back and higher a fire burns, and dashed lines show '
  'its light passing the objects to the wall. On the right a steep, rough slope climbs to the wide mouth of the den, where a freed '
  'prisoner climbs toward the sunlight. Above ground are the sun and a tree.</desc>')

A('<defs>')
A(f'<clipPath id="{P}cv"><polygon points="{pts(cavity)}"/></clipPath>')
A(f'<radialGradient id="{P}glow" gradientUnits="userSpaceOnUse" cx="150" cy="116" r="118">'
  '<stop offset="0" stop-color="#F7B866" stop-opacity=".9"/><stop offset=".14" stop-color="#E08A3C" stop-opacity=".45"/>'
  '<stop offset=".6" stop-color="#A8582A" stop-opacity=".12"/><stop offset="1" stop-color="#5A2E18" stop-opacity="0"/></radialGradient>')
A(f'<linearGradient id="{P}sunl" gradientUnits="userSpaceOnUse" x1="196" y1="58" x2="150" y2="128">'
  '<stop offset="0" stop-color="#FBF0CF" stop-opacity=".95"/><stop offset=".45" stop-color="#F1DDA4" stop-opacity=".45"/>'
  '<stop offset="1" stop-color="#F1DDA4" stop-opacity="0"/></linearGradient>')
A(f'<linearGradient id="{P}bw" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="58" y2="0">'
  '<stop offset="0" stop-color="#9C7A55"/><stop offset="1" stop-color="#B98F5E"/></linearGradient>')
A(f'<radialGradient id="{P}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F6D46A" stop-opacity=".75"/>'
  '<stop offset=".45" stop-color="#F6D46A" stop-opacity=".22"/><stop offset="1" stop-color="#F6D46A" stop-opacity="0"/></radialGradient>')
A(f'<radialGradient id="{P}flame" cx=".5" cy=".85" r=".7"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".45" stop-color="#F6B347"/>'
  '<stop offset="1" stop-color="#D2622A"/></radialGradient>')
A(f'<filter id="{P}soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".28"/></filter>')
A(f'<linearGradient id="{P}ceil" gradientUnits="userSpaceOnUse" x1="22" y1="0" x2="165" y2="0">'
  '<stop offset="0" stop-color="#2E2119"/><stop offset=".55" stop-color="#4A3424"/><stop offset=".8" stop-color="#6A5236"/><stop offset="1" stop-color="#9C8460"/></linearGradient>')
A('</defs>')

# ---------- sky (paper) : sun ----------
sx, sy = 186, 27
A(f'<circle cx="{sx}" cy="{sy}" r="22" fill="url(#{P}sun)"/>')
for i in range(16):
    a = i * math.pi / 8 + .1
    r1, r2 = 8.4, 12.5 if i % 2 == 0 else 10.6
    A(f'<line x1="{f(sx + r1*math.cos(a))}" y1="{f(sy + r1*math.sin(a))}" x2="{f(sx + r2*math.cos(a))}" y2="{f(sy + r2*math.sin(a))}" stroke="#D9A83A" stroke-width=".45" stroke-linecap="round"/>')
A(f'<circle cx="{sx}" cy="{sy}" r="6.6" fill="#EDBE45" stroke="#D29A2C" stroke-width=".35"/>')
# sunbeam into the mouth
A(f'<polygon points="166,58.6 204,61.2 186,33" fill="#F6E2A0" opacity=".28"/>')

# ---------- inside the den (clipped) ----------
A(f'<g clip-path="url(#{P}cv)">')
A(f'<rect x="0" y="40" width="216" height="140" fill="#3B2B20"/>')
far = [pr(x, y, 1) for x, y in cavity]
A(poly(far, extra=' fill="#4A3527"'))
# surfaces
def quad(a, b, fill, op=1):
    q = [pr(*a, 0), pr(*b, 0), pr(*b, 1), pr(*a, 1)]
    A(poly(q, extra=f' fill="{fill}"' + (f' opacity="{op}"' if op != 1 else '')))
# ceiling underside
cb = [pr(x, y, 0) for x, y in ceiling] + [pr(x, y, 1) for x, y in ceiling[::-1]]
A(poly(cb, extra=f' fill="url(#{P}ceil)"'))
for i in range(0):
    n = len(ceiling) - 1
    shade = ['#33251B', '#3A2A1F', '#2F2219', '#3D2C20', '#33251B', '#402E21', '#36271C', '#453223', '#3A2A1F', '#4B3625', '#45321F', '#56412C', '#5E4931', '#6A5538', '#7C6644'][i]
    quad(ceiling[i], ceiling[i + 1], shade)
# floor pieces (draw only faces turned to the eye)
def visible(a, b):
    q = [pr(*a, 0), pr(*b, 0), pr(*b, 1), pr(*a, 1)]
    ar = 0
    for i in range(4):
        x1, y1 = q[i]; x2, y2 = q[(i + 1) % 4]; ar += x1 * y2 - x2 * y1
    return ar
for i in range(len(floor) - 1):
    a, b = floor[i], floor[i + 1]
    if visible(a, b) <= 0: continue
    if a[1] < 123 or b[1] < 123: col = '#8E7656'   # ascent: sunlit rock
    elif a[0] >= 96 and b[0] >= 96 and a[1] == 163 and b[1] == 163: col = '#6E5440'  # raised way
    elif a[1] == 124 and b[1] == 124: col = '#7A5A3E'
    else: col = '#5E4634'
    quad(a, b, col)
# back wall (the one the prisoners face), lit by the fire
bw = [pr(22, 82, 0), pr(22, 82, 1), pr(22, 172, 1), pr(22, 172, 0)]
A(poly(bw, extra=f' fill="url(#{P}bw)"'))
# opening to the sky
A(poly([pr(163, 58.6, 0), pr(204, 61.2, 0), pr(204, 61.2, 1), pr(163, 58.6, 1)], extra=' fill="#F4E6C0"'))
# sunlight down the ascent
A(f'<polygon points="163,58.6 216,58 216,130 168,124 156,100" fill="url(#{P}sunl)"/>')
# firelight
A(f'<rect x="0" y="40" width="216" height="140" fill="url(#{P}glow)"/>')

# ---------- objects (screen-space shapes, local origin at base, y up negative) ----------
AMPH = ('M-1.2 0C-3.7-2.8-3.7-7-1.5-8.6L-1-9.9L-1.9-10.6L1.9-10.6L1-9.9L1.5-8.6C3.7-7 3.7-2.8 1.2 0Z'
        'M-1.2-9.7C-3.2-9.7-3.4-8-2.5-6.9L-2.2-7.3C-2.8-8.1-2.5-9.1-1.2-9.1Z'
        'M1.2-9.7C3.2-9.7 3.4-8 2.5-6.9L2.2-7.3C2.8-8.1 2.5-9.1 1.2-9.1Z')
STAT = ('M-2.1 0L2.1 0L2.1-1.1L-2.1-1.1Z'
        'M-1.15-1.1L-0.35-1.1L-0.25-5L0.25-5L0.35-1.1L1.15-1.1L0.9-5.6L1.35-8.6L1.1-9.2L-1.1-9.2L-1.35-8.6L-0.9-5.6Z'
        'M-1.35-8.7L-2.1-6.2L-1.7-6.1L-1-8.2Z M1.35-8.7L2.1-6.2L1.7-6.1L1-8.2Z'
        'M0-9.1A1.15 1.15 0 1 1 0-11.4A1.15 1.15 0 1 1 0-9.1Z')
HORSE = ('M-4.6 0L-4.6-.5L4.6-.5L4.6 0Z'
         'M-3.4-.5L-3.1-4.1L-2.4-4.1L-2.6-.5Z M-2.1-.5L-1.9-4.1L-1.3-4.1L-1.4-.5Z'
         'M1.5-.5L1.7-4.1L2.3-4.1L2.2-.5Z M2.8-.5L3.1-4.1L3.7-4.1L3.5-.5Z'
         'M-3.9-4.8C-3.9-6.4-1.8-6.9 0-6.8C1.4-6.8 2.4-7 3.1-7.6L4.1-9.6C4.4-10.1 5.2-10.2 5.6-9.8L7.2-8.3'
         'C7.5-8 7.3-7.5 6.9-7.6L5.6-8C5.1-7.4 4.6-6.2 4.2-4.9C3.9-4 3.1-3.6 2.2-3.6L-2.9-3.6C-3.5-3.6-3.9-4.1-3.9-4.8Z'
         'M-3.8-5.6C-4.8-5.4-5.4-4.4-5.5-3L-5-3C-4.9-4.1-4.5-4.7-3.7-4.9Z')

def shape(d, x, y, k, fill, extra='', sxk=None):
    sx_ = k if sxk is None else sxk
    return f'<path d="{d}" transform="translate({f(x)} {f(y)}) scale({f(sx_)} {f(k)})" fill="{fill}"{extra}/>'

# carriers and their objects
FIRE = (150.0, 115.5)
SC = 1.2
carriers = [(.85, HORSE, 8.6 / 10.2, 50, 117), (.5, STAT, 11 / 11.4, 42, 110.5), (.15, AMPH, 12.4 / 10.6, 33, 104)]
obj_screen = []
for t, d, ok, xw, cx0 in carriers:
    k = s(t)
    fx, fy = pr(cx0, 163, t)
    hand_y = fy - 37 * k * SC
    oscale = ok * (1 if d is not HORSE else 1.0)
    obj_screen.append((t, d, oscale, fx, hand_y, xw, cx0))

# shadows on the back wall: central projection from the fire onto the wall
shadow_g = []
rays = []
for t, d, oscale, ox, oy, xw, cx0 in obj_screen:
    # object center height
    hgt = {AMPH: 10.6, STAT: 11.4, HORSE: 10.2}[d] * oscale
    cy = oy - hgt / 2
    m = (FIRE[0] - xw) / (FIRE[0] - ox)
    bx = FIRE[0] + (ox - FIRE[0]) * m
    by = FIRE[1] + (oy - FIRE[1]) * m
    sxk = oscale * m * .6
    shadow_g.append(shape(d, bx, by, oscale * m, '#24170F', f' opacity=".82" filter="url(#{P}soft)"', sxk=sxk))
    top = (ox, oy - hgt)
    rays.append((top, (FIRE[0] + (top[0] - FIRE[0]) * m, FIRE[1] + (top[1] - FIRE[1]) * m)))
    bot = (ox, oy)
    rays.append((bot, (bx, by)))
A(f'<clipPath id="{P}bwc">' + poly(bw) + '</clipPath><g clip-path="url(#{P}bwc)">')
A(''.join(shadow_g))
A('</g>')

# ---------- prisoners (seated, facing left) ----------
PRIS = ('M1.6 0L2.5-3L2.6-8L2.2-13L1.4-15.8L0.6-16.8L-1.6-16.9L-2.6-15.6L-3-12L-3.2-8.4L-10-9.4L-11.2-8.6'
        'L-13.4-1.6L-15.8-1L-16 0L-11.6 0L-11.4-1.4L-9.8-6.8L-4-3.6L-2-.6Z'
        'M-0.8-17.3A2.3 2.3 0 1 1-0.8-21.9A2.3 2.3 0 1 1-0.8-17.3Z M-2.8-20.4L-3.7-19.1L-2.7-18.8Z')
pris_svg = []
for t in (.72, .42, .12):
    k = s(t)
    x, y = pr(68, 172, t)
    tone = {.72: '#2C211A', .42: '#261C16', .12: '#1F1712'}[t]
    g = [f'<g transform="translate({f(x)} {f(y)}) scale({f(k*SC)})">']
    # stake behind, neck chain, leg chain
    g.append(f'<rect x="5.6" y="-12" width="1.3" height="12" fill="#5B4A3B"/>')
    g.append(f'<path d="M.8-16.6Q4.2-15.6 6.2-11.6" class="{P}ch"/>')
    g.append(f'<path d="M-12.4-1.2Q-10-.2-8.4 0" class="{P}ch"/>')
    g.append(f'<circle cx="-8.2" cy="0" r=".6" fill="#5B4A3B"/>')
    g.append(f'<path d="{PRIS}" fill="{tone}"/>')
    g.append(f'<path d="M-.6-14.8L-5-10.6L-9.6-9.9" fill="none" stroke="{tone}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>')
    g.append(f'<path d="M-1.9-17L.9-16.8" stroke="#B8AE9C" stroke-width=".8" stroke-linecap="round"/>')
    g.append(f'<path d="M-13.5-1.9L-11.3-1.6" stroke="#B8AE9C" stroke-width=".75" stroke-linecap="round"/>')
    # firelight rim on the back
    g.append(f'<path d="M2.6-1L2.7-8L2.3-13L1.5-15.8" fill="none" stroke="#E7A25B" stroke-width=".35" opacity=".8"/>')
    g.append(f'<path d="M1.3-18.6A2.3 2.3 0 0 0 .2-21.6" fill="none" stroke="#E7A25B" stroke-width=".3" opacity=".7"/>')
    g.append('</g>')
    pris_svg.append(''.join(g))
A(''.join(pris_svg))

# ---------- the low wall on the raised way ----------
WX0, WX1, WTOP = 97.0, 100.5, 123.0
right_face = [pr(WX1, WTOP, 0), pr(WX1, WTOP, 1), pr(WX1, 163, 1), pr(WX1, 163, 0)]
top_face = [pr(WX0, WTOP, 0), pr(WX0, WTOP, 1), pr(WX1, WTOP, 1), pr(WX1, WTOP, 0)]
A(poly(right_face, extra=' fill="#8A6E50"'))
# masonry courses on the right face
for yy in range(127, 163, 5):
    a, b = pr(WX1, yy, 0), pr(WX1, yy, 1)
    A(f'<line x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}" stroke="#6F563E" stroke-width=".25"/>')
A(poly(top_face, extra=' fill="#B08C62"'))

# ---------- carriers (frontal, walking along the way) ----------
CARR_BODY = ('M-3.4-25.6C-3.8-21-3.2-18-3.6-16L-4.4-9L4.4-9L3.6-16C3.2-18 3.8-21 3.4-25.6Z'
             'M-0.9-27.7L0.9-27.7L0.9-25.2L-0.9-25.2Z'
             'M-2.9-9.2L-2.6 0L-0.8 0L-0.5-9Z M2.9-9.2L2.6 0L0.8 0L0.5-9Z'
             'M0-27.2A2.4 2.4 0 1 1 0-32A2.4 2.4 0 1 1 0-27.2Z')
for (t, d, oscale, ox, oy, xw, cx0) in obj_screen:
    k = s(t)
    x, y = pr(cx0, 163, t)
    tone = {.85: '#3A2C22', .5: '#30241C', .15: '#271D16'}[t]
    A(f'<g transform="translate({f(x)} {f(y)}) scale({f(k*SC)})">'
      f'<path d="M-3.1-25L-4.7-31.2L-2.3-37" fill="none" stroke="{tone}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="M3.1-25L4.7-31.2L2.3-37" fill="none" stroke="{tone}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="{CARR_BODY}" fill="{tone}"/>'
      f'<path d="M3.5-25.4C3.8-21 3.3-18 3.7-16L4.4-9.2" fill="none" stroke="#F0A35A" stroke-width=".4" opacity=".85"/>'
      '</g>')
    objfill = {AMPH: '#A4683E', STAT: '#C9BBA2', HORSE: '#8C6A45'}[d]
    A(shape(d, ox, oy, oscale, objfill, ' stroke="#2A1D14" stroke-width=".12"'))

# ---------- the fire on its ledge ----------
fx, fy = pr(150, 124, .5)
A(f'<g transform="translate({f(fx)} {f(fy)})">'
  '<ellipse cx="0" cy="-.2" rx="7.5" ry="1.3" fill="#2B1D14"/>'
  '<path d="M-5.6-.4L4.8-2.4L5.4-1.2L-5-.0Z" fill="#4A3324"/><path d="M-5-2.2L5.6-.4L5-.0L-5.4-1.1Z" fill="#3D2A1E"/>'
  f'<path d="M-5.2-1C-6.2-6-2.8-8.4-3.4-13.2C-1.2-10.6-.6-8.4-.2-6.6C.4-10 2-12.8 1.4-17.4C4.6-13.2 6.4-8 4.6-4.6C5.8-5.4 6.4-6.6 6.4-7.8C8-4.6 6.6-1.6 5-1Z" fill="url(#{P}flame)"/>'
  '<path d="M-2.4-1.2C-3.2-4-1.4-5.4-1.4-8C0-6.4 .4-5 .6-3.8C1.4-5.6 2.4-7 2.2-9.4C4-7 4.4-3.4 3-1.2Z" fill="#FFF3C2" opacity=".85"/>'
  '</g>')

# light rays (editorial)
for (a, b) in rays[::2]:
    A(f'<line x1="{f(FIRE[0])}" y1="{f(FIRE[1])}" x2="{f(b[0])}" y2="{f(b[1])}" class="{P}ray"/>')

# ---------- the freed prisoner on the ascent ----------
cx_, cy_ = pr(182, 101, .5)
k = s(.5)
CLIMB = ('M-4.6 0L-3.6-.2L-2.4-7.4L-1.2-12.2L.6-13.6L2.4-10.4L4.6-9.6L5.6-4.6L6.8-4.4L6.6-3.4L4.6-3.6L3.6-8.2L1.6-8.8L-1-8.4L-2.6-.4L-2.2.4L-4.8.6Z'
         'M-1.6-11.6C-1.8-15.4.4-19.4 3.6-20.8L5.4-19C4.6-16.2 2.6-13.4 1.4-11.6Z'
         'M3.4-19.6L7.4-15.6L8.6-15.8L8.4-15L7.2-14.6L3.2-17.6Z'
         'M4.2-20.6A2.15 2.15 0 1 1 7.6-23.2A2.15 2.15 0 1 1 4.2-20.6Z')
A(f'<path d="{CLIMB}" transform="translate({f(cx_)} {f(cy_)}) scale({f(k*SC)})" fill="#2E2219"/>')
A('</g>')  # end clip

# ---------- the rock, cut away ----------
outer = surface_l + surface_r + [(216, H), (0, H)]
d = 'M' + ' L'.join(f(x) + ' ' + f(y) for x, y in outer) + 'Z M' + ' L'.join(f(x) + ' ' + f(y) for x, y in cavity) + 'Z'
A(f'<path d="{d}" fill="#DCCFB3" fill-rule="evenodd"/>')
# strata and pebbles in the cut face
import random
random.seed(34)
strata = [(150, 199, 216), (118, 194, 216), (165, 186, 216), (63.2, 0, 22), (63.2, 104, 140)]
for yy, x0, x1 in strata:
    path = []
    x = x0
    while x <= x1:
        path.append((x, yy + 0.7 * math.sin(x / 9.0 + yy)))
        x += 4
    A(f'<polyline points="{pts(path)}" fill="none" stroke="#C9BA9A" stroke-width=".35"/>')
A(f'<path d="{d}" fill="none" stroke="#7D6A52" stroke-width=".22" fill-rule="evenodd"/>')
# cut edge of the den, stronger
A(f'<polygon points="{pts(cavity)}" fill="none" stroke="#5A4836" stroke-width=".45" stroke-linejoin="round"/>')
# front end of the low wall: cut masonry
A(poly([pr(WX0, WTOP, 0), pr(WX1, WTOP, 0), pr(WX1, 163, 0), pr(WX0, 163, 0)], extra=' fill="#BFA37C" stroke="#5A4836" stroke-width=".3"'))
for yy in range(128, 163, 5):
    A(f'<line x1="{WX0}" y1="{yy}" x2="{WX1}" y2="{yy}" stroke="#7D6A52" stroke-width=".2"/>')
# surface: grass tufts, a tree and a small pool (outside world)
A(f'<polyline points="{pts(surface_l)}" fill="none" stroke="#6E7A45" stroke-width=".8" stroke-linecap="round"/>')
A(f'<polyline points="{pts(surface_r)}" fill="none" stroke="#6E7A45" stroke-width=".8" stroke-linecap="round"/>')
for gx in (8, 30, 52, 79, 104, 131, 158, 209):
    gy = 59.8
    A(f'<path d="M{gx} {gy}l-.8-1.6M{gx} {gy}l0-2M{gx} {gy}l.8-1.5" stroke="#6E7A45" stroke-width=".3" fill="none"/>')
# tree
A('<g transform="translate(147 59.3)">'
  '<path d="M-.6 0L-.9-6.2L-2.6-8.6L-2-8.9L-.4-7.3L-.2-10L.4-10L.5-7L2.4-8.8L2.9-8.4L.8-5.9L.6 0Z" fill="#5B4636"/>'
  '<path d="M-7.6-10.4C-8.6-13-6.4-15.8-3.6-15.4C-2.8-18.4 1.6-19.2 3.4-16.6C6.2-17.2 8.4-14.4 7.2-11.8C8.6-10 6.8-7.6 4.6-8.2C3-6.6.2-6.8-.8-8.2C-2.6-6.8-6.4-7.2-7.6-10.4Z" fill="#7C8550"/>'
  '<path d="M-5.6-11.4C-5-13.2-3.6-13.8-2.2-13.4M1.2-15.6C2.6-16 4.2-15.2 4.6-13.8" stroke="#99A06A" stroke-width=".45" fill="none"/>'
  '</g>')
# pool: water lying in a dip
A('<path d="M118 59.1C121 61.6 129 61.8 132.5 59.3Z" fill="#8FB3C2" stroke="#6E8F9D" stroke-width=".2"/>')

# ---------- labels ----------
def text(x, y, s_, cls, anchor=None):
    a = f' text-anchor="{anchor}"' if anchor else ''
    return f'<text x="{f(x)}" y="{f(y)}" class="{P}{cls}"{a}>{s_}</text>'
def block(x, y, head, num, lines, lh=3.2):
    g = []
    if num:
        g.append(f'<circle cx="{f(x + 2.1)}" cy="{f(y - .95)}" r="2.1" class="{P}bdg"/>')
        g.append(text(x + 2.1, y - .02, str(num), 'bn', 'middle'))
        g.append(text(x + 5.4, y, head, 'hd'))
    else:
        g.append(text(x, y, head, 'hd'))
    for i, ln in enumerate(lines):
        g.append(text(x, y + 3.6 + i * lh, ln, 'tx'))
    return ''.join(g)
def leader(pts_, end):
    path = 'M' + ' L'.join(f(x) + ' ' + f(y) for x, y in pts_)
    return (f'<path d="{path}" class="{P}ld"/>'
            f'<circle cx="{f(end[0])}" cy="{f(end[1])}" r=".75" class="{P}dot"/>')

# title block in the sky
A(text(16, 17.5, 'THE CAVE <tspan class="' + P + 'lbs">· PLATO, <tspan font-style="italic">REPUBLIC</tspan>, BOOK 7</tspan>', 'lb'))
A(text(16, 27.6, 'Prisoners of the shadows', 'ti'))
A(f'<text class="{P}qt"><tspan x="16" y="35.4">“Behold! human beings living in an underground den… here they have</tspan>'
  f'<tspan x="16" y="39.7">been from their childhood, and have their legs and necks chained so</tspan>'
  f'<tspan x="16" y="44">that they cannot move”</tspan></text>')
A(f'<text class="{P}src" x="16" y="48.6"><tspan font-style="italic">Republic</tspan> 514a, tr. B. Jowett, 1892</text>')
A(f'<text class="{P}nt" x="16" y="54.4">Layout reconstructed from Plato’s words; figures, objects and proportions are the book’s.</text>')

# mouth label
A(text(167, 47.4, 'THE DEN’S LONG MOUTH', 'hd'))
A(text(167, 51, '“open towards the light”', 'tx'))
A(leader([(176, 52.4), (180, 57.6)], (180, 59.8)))

# 2 shadows (in the rock above the den)
A(block(26, 65.4, 'SHADOWS', 2, ['All the prisoners ever see. The carriers’ voices', 'echo off the wall.']))
A(leader([(30, 72.2), (30, 84)], (36.6, 108)) if False else leader([(31, 72.4), (33, 104)], (33, 104)))

# 1 prisoners
A(block(18, 179.2, 'PRISONERS', 1, ['Chained here from childhood,', 'facing the back wall,', '“prevented by the chains from', 'turning round their heads”']))
p_front = pr(70, 172, .12)
A(leader([(30, 176.2), (p_front[0] - 1, p_front[1] - 9)], (p_front[0] - 1, p_front[1] - 9)))

# 3 the low wall
A(block(61, 179.2, 'RAISED WAY, LOW WALL', 3, ['A raised way runs behind the', 'prisoners, with “a low wall built', 'along the way, like the screen', 'which marionette players have”']))
A(leader([(72, 176.2), (98.5, 146)], (98.5, 146)))

# 4 carriers
A(block(108, 170.6, 'CARRIERS', 4, ['They carry “all sorts of', 'vessels, and statues and', 'figures of animals made of', 'wood and stone”, which', '“appear over the wall”. Some', 'talk; some are silent.']))
cf = pr(104, 163, .15)
A(leader([(118.5, 167.4), (cf[0] + 1.2, cf[1] - 14)], (cf[0] + 1.2, cf[1] - 14)))

# 5 fire
A(block(146, 132, 'FIRE', 5, ['Burning “above and', 'behind them… at a', 'distance”']))
A(leader([(151, 138.4), (fx, fy + 1.2)], (fx, fy + 1.2)) if False else leader([(148.1, 129.3), (148.1, 125.4)], (148.1, 125.4)))

# 6 the way out
A(block(146, 150.5, 'THE WAY OUT', 6, ['A freed prisoner climbs “a steep and', 'rugged ascent”. Outside he sees', 'shadows first, then reflections in', 'water, then the things themselves,', 'then the moon and stars by night,', 'and at last the sun.']))
A(leader([(177.5, 148.4), (cx_ + 1, cy_ - 9)], (cx_ + 1, cy_ - 9)))

# key to the dashed lines
A(f'<line x1="146" y1="{f(178.9)}" x2="152" y2="{f(178.9)}" class="{P}ray2"/>')
A(text(153.6, 179.8, 'light from the fire (editorial)', 'nt'))

A('</svg>')
svg = '\n'.join(out)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cave.svg'), 'w').write(svg)
print(len(svg), 'bytes; rays:', [(round(a[0], 1), round(a[1], 1), round(b[0], 1), round(b[1], 1)) for a, b in rays])

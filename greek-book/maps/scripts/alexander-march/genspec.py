#!/usr/bin/env python3
"""Generates maps/p7-c37-s2-march.json (Chapter 37 spread 2: Alexander's march, 334-323 BCE).
Coordinates: research/37-alexander.md, Verification log, "Verified coordinates" and "Safe for the map (s2)"
only (plus the verifier's notes on the itinerary table, section 3). Modelled on maps/scripts/ten-thousand/.
Usage: python3 genspec.py <out.json>
"""
import json, math, sys

OUT = '#B9502B'      # outward march 334-326 (terracotta, as the Ten Thousand outward march)
RET = '#2E2620'      # the return 326-323 (ink)
NEAR = '#2B6A8E'     # Nearchus's fleet (sea blue)
CRAT = '#7A6148'     # Craterus's column (brown-grey)
BADGE = '#0F6B6B'    # Part VII accent (teal)
PERSIA = '#7A5A70'   # Persia: the outer plum tone of the Ten Thousand map
MACEDON = '#5B3A7A'  # Macedon purple
BATTLE = '#9E2A22'
SAND = '#A47A3C'
S = 7                # minimum sub size (pt)

L = []
def lab(**o):
    L.append(o); return o

def ellipse(lon, lat, rx, ry, n=28, rot=0):
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = rx * math.cos(a), ry * math.sin(a)
        pts.append([round(lon + x * c - y * s, 3), round(lat + x * s + y * c, 3)])
    return pts

# ---- seas and regions ------------------------------------------------------
lab(text='BLACK SEA', kind='sea', lon=34.6, lat=43.1)
lab(text='AEGEAN\nSEA', kind='sea', lon=25.0, lat=38.0)
lab(text='MEDITERRANEAN SEA', kind='sea', lon=27.6, lat=33.55)
lab(text='CASPIAN\nSEA', kind='sea', lon=51.0, lat=41.6)
lab(text='PERSIAN\nGULF', kind='sea', lon=52.7, lat=25.55, size=8)
lab(text='ARABIAN SEA', kind='sea', lon=60.6, lat=24.35, size=8)
lab(text='PERSIAN EMPIRE', kind='region', lon=57.8, lat=33.6, color=PERSIA, size=11, spacing=0.34)
lab(text='MACEDON', kind='region', lon=21.55, lat=40.0, color=MACEDON, size=8.4, weight=600)
lab(text='EGYPT', kind='region', lon=30.4, lat=27.0, size=8.4)
lab(text='SOGDIANA', kind='region', lon=64.6, lat=39.4, size=8)
lab(text='BACTRIA', kind='region', lon=68.6, lat=37.4, size=8)
lab(text='ARACHOSIA', kind='region', lon=66.2, lat=30.15, size=7.4, spacing=0.2)
lab(text='DRANGIANA', kind='region', lon=61.0, lat=31.15, size=7.4, spacing=0.2)
lab(text='CARMANIA', kind='region', lon=56.9, lat=29.6, size=7.4, spacing=0.2)
lab(text='GEDROSIA', kind='region', lon=63.4, lat=27.15, size=8, color='#7A5C3E')
lab(text='MALLI', kind='region', lon=71.6, lat=29.75, size=7.4, spacing=0.2)

# ---- rivers (Natural Earth geometry; names only) ----------------------------
lab(text='Nile', kind='river', lon=31.0, lat=27.9, path=[[30.85, 28.6], [31.05, 27.6]], size=7.4)
lab(text='Euphrates', kind='river', lon=41.4, lat=34.5, path=[[40.5, 34.95], [42.4, 34.1]], size=7.4)
lab(text='Tigris', kind='river', lon=43.4, lat=35.35, path=[[43.25, 35.75], [43.55, 34.95]], size=7.4)
lab(text='Indus', kind='river', lon=70.9, lat=28.4, path=[[71.0, 29.1], [70.3, 28.1]], size=7.4)
lab(text='Jaxartes', kind='river', lon=67.6, lat=41.6, path=[[66.95, 41.95], [68.3, 41.15]], size=7.4)

# ---- places: located = filled dot; probable = open ring; unlocated = shaded area + "?" label
city = dict(kind='city', size=7.4)
town = dict(kind='town', size=7, color='#5A4A3C')
prob = dict(kind='town', symbol='ring', color='#2E2620', size=7)
stop = dict(kind='major', size=8.2)
lab(text='Pella', lon=22.52, lat=40.75, pos='NE', sub='start, spring 334 BCE', subSize=S, **stop)
lab(text='Troy', lon=26.24, lat=39.96, pos='SW', **town)
lab(text='Granicus', lon=27.24, lat=40.29, pos='NE', sub='battle, 334', subSize=S, weight=600, **{**prob, 'size': 7.4})
lab(text='Sardis', lon=28.04, lat=38.49, pos='E', **town)
lab(text='Miletus', lon=27.28, lat=37.53, pos='E', **town)
lab(text='Halicarnassus', lon=27.42, lat=37.04, pos='SE', **town)
lab(text='Gordium', lon=31.98, lat=39.65, pos='N', sub='333', subSize=S, **stop)
lab(text='Tarsus', lon=34.90, lat=36.91, pos='W', **town)
lab(text='Issus', lon=36.16, lat=36.85, pos='NE', sub='battle, November 333', subSize=S, **stop)
lab(text='Tyre', lon=35.20, lat=33.27, pos='W', sub='fell summer 332', subSize=S, **stop)
lab(text='Gaza', lon=34.45, lat=31.52, pos='E', **town)
lab(text='Pelusium', lon=32.55, lat=31.04, pos='SE', **town)
lab(text='Memphis', lon=31.26, lat=29.85, pos='E', sub='332–331', subSize=S, **stop)
lab(text='Alexandria', lon=29.91, lat=31.20, pos='N', sub='founded early 331', subSize=S, **stop)
lab(text='Paraetonium', lon=27.24, lat=31.35, pos='N', **town)
lab(text='Siwa', lon=25.54, lat=29.21, pos='E', sub='oracle of Ammon, 331', subSize=S, **stop)
lab(text='Thapsacus?', kind='city', symbol='none', lon=38.45, lat=35.95, pos='W', dx=-2.5, italic=True, sub='Euphrates crossing', subSize=S)
lab(text='Gaugamela', kind='major', symbol='none', lon=43.49, lat=36.57, pos='N', dy=-4.2, size=8.2, color=BATTLE, sub='site debated; 1 Oct 331', subSize=S)
lab(text='Arbela', lon=44.01, lat=36.19, pos='S', **town)
lab(text='Babylon', lon=44.42, lat=32.54, pos='W', sub='October 331;\ndied June 323', subSize=S, **stop)
lab(text='Susa', lon=48.25, lat=32.19, pos='NE', sub='331 and 324', subSize=S, **stop)
lab(text='Persian Gates?', kind='city', symbol='none', lon=51.91, lat=30.09, pos='W', dx=-2.5, italic=True, size=7.2)
lab(text='Persepolis', lon=52.89, lat=29.94, pos='E', dy=1.2, sub='330', subSize=S, **stop)
lab(text='Pasargadae', lon=53.17, lat=30.20, pos='NE', **town)
lab(text='Ecbatana', lon=48.52, lat=34.81, pos='N', sub='330', subSize=S, **stop)
lab(text='Rhagae', lon=51.45, lat=35.59, pos='S', **town)
lab(text='Hecatompylos?', lon=54.04, lat=35.96, pos='N', **prob)
lab(text='Alexandria in Aria', lon=62.19, lat=34.35, pos='N', **town)
lab(text='Phrada', lon=62.11, lat=32.38, pos='W', **prob)
lab(text='Alexandria in Arachosia', lon=65.66, lat=31.60, pos='N', **town)
lab(text='Alexandria in the Caucasus?', lon=69.31, lat=34.99, pos='E', **prob)
lab(text='Bactra', lon=66.90, lat=36.77, pos='W', sub='329–327', subSize=S, **stop)
lab(text='Maracanda', lon=66.95, lat=39.66, pos='W', **{**city, 'weight': 600})
lab(text='Alexandria Eschate', lon=69.64, lat=40.26, pos='E', sub='founded 329', subSize=S, **stop)
lab(text='Aornos', lon=73.28, lat=34.72, pos='E', **prob)
lab(text='Taxila', lon=72.82, lat=33.75, pos='W', **city)
lab(text='Hydaspes', kind='major', symbol='none', lon=73.55, lat=32.9, pos='SW', dx=-1.5, dy=1, size=8.2, color=BATTLE, sub='battle, spring 326;\ncrossing place debated', subSize=S)
lab(text='Hyphasis', kind='major', symbol='none', lon=75.55, lat=31.73, pos='N', dx=-3, dy=-3.6, size=8.2, sub='turned back, 326', subSize=S)
lab(text='Patala', lon=68.07, lat=24.72, pos='E', sub='325', subSize=S, **{**prob, 'size': 7.4})
lab(text='Harmozeia', lon=56.22, lat=27.16, pos='N', **{**city, 'size': 7.2})
lab(text='Alexandria in Carmania?', lon=57.15, lat=27.97, pos='E', **prob)

# ---- numbered stops (badges placed beside the place, never as a pin on an unlocated site)
markers = []
def badge(n, lon, lat, dx=0, dy=0):
    markers.append({'type': 'badge', 'n': str(n), 'lon': lon, 'lat': lat, 'dx': dx, 'dy': dy, 'color': BADGE})
badge(1, 22.52, 40.75, dx=-5.5, dy=0)
badge(2, 27.24, 40.29, dx=-1, dy=-5.5)
badge(3, 31.98, 39.65, dx=-5.5, dy=0)
badge(4, 36.16, 36.85, dx=-2.6, dy=-4.6)
badge(5, 35.20, 33.27, dx=5, dy=0)
badge(6, 31.26, 29.85, dx=-5.5, dy=0)
badge(7, 25.54, 29.21, dx=-5.5, dy=0)
badge(8, 43.49, 36.57, dx=-7, dy=2)
badge(9, 44.42, 32.54, dx=-1.6, dy=-6.8)
badge(10, 52.89, 29.94, dx=1, dy=5.5)
badge(11, 52.7, 35.85, dx=0, dy=4.5)
badge(12, 66.90, 36.77, dx=4, dy=4)
badge(13, 69.64, 40.26, dx=-4.5, dy=-3.5)
badge(14, 73.55, 32.9, dx=1, dy=-5.2)
badge(15, 75.55, 31.73, dx=0, dy=5)
badge(16, 71.3, 29.0, dx=0, dy=0)
badge(17, 63.4, 26.2, dx=0, dy=0)
badge(18, 44.42, 32.54, dx=-2.2, dy=6.8)

# ---- areas -----------------------------------------------------------------
# Persian Empire: outline as on the Chapter 20 map (lands of Darius I), shown as "extent approximate"
persia = [[26.15, 40.0], [26.7, 40.4], [27.5, 40.33], [28.8, 40.38], [29.0, 41.05], [29.4, 41.3], [31, 41.5], [33, 42.15], [35, 42.15], [36.5, 41.6], [38.5, 41.25], [40, 41.2], [41.5, 41.5], [42.6, 41.25], [44.5, 41.2], [46.5, 41.5], [48.6, 41.9], [50.5, 41.2], [53.0, 41.0], [55.2, 41.6], [56.6, 42.4], [58.4, 43.6], [60.3, 43.7], [61.6, 43.1], [63, 41.9], [65.5, 41.0], [67.5, 40.75], [69.0, 41.0], [70.4, 40.7], [70.4, 39.6], [71.3, 38.8], [71.7, 37.7], [72.6, 36.6], [72.9, 35.5], [73.6, 34.4], [73.4, 33.1], [72.6, 32.0], [71.9, 30.5], [71.1, 29.0], [70.6, 27.5], [69.9, 26.0], [69.3, 24.8], [68.4, 23.6], [67.0, 24.2], [64.0, 24.9], [61.0, 24.8], [58.6, 25.2], [57.0, 26.2], [56.0, 26.7], [54.0, 26.3], [52.0, 27.3], [50.5, 28.6], [49.1, 29.5], [48.0, 29.4], [47.0, 29.7], [46.0, 30.4], [44.6, 31.3], [43.2, 32.1], [42.1, 33.2], [40.6, 34.4], [39.0, 34.6], [38.0, 33.8], [37.2, 32.4], [36.4, 31.0], [35.4, 29.5], [34.9, 29.4], [33.7, 27.9], [32.6, 29.6], [31.9, 27.6], [33.2, 26.0], [33.3, 23.9], [32.5, 23.9], [32.1, 25.4], [30.8, 27.4], [30.6, 29.2], [29.6, 30.6], [29.3, 31.1], [31.0, 31.8], [34.0, 31.8], [34.6, 33.0], [35.0, 34.2], [34.6, 34.35], [33.4, 34.35], [32.0, 34.55], [32.0, 35.4], [31.4, 36.6], [30.0, 36.1], [28.6, 36.5], [27.9, 36.6], [27.35, 36.65], [27.22, 37.0], [27.28, 37.4], [27.15, 37.8], [26.6, 38.05], [26.25, 38.3], [26.6, 38.6], [26.62, 39.2], [26.05, 39.5], [26.1, 39.8]]
unknown = dict(smooth=0.5, opacity=0.16, edge='line', dash='1.6 1.2', strokeWidth=0.7, clipToLand=False)
areas = [
    {'coords': persia, 'color': PERSIA, 'opacity': 0.17, 'edge': 'band', 'band': 4, 'stroke': False, 'clipToLand': True},
    # Gedrosian desert: region shading only (no casualty figure)
    {'coords': [[60.6, 25.6], [62.5, 25.45], [64.6, 25.5], [66.4, 25.6], [66.9, 26.3], [66.6, 27.4], [65.2, 27.95], [63.2, 28.05],
                [61.3, 27.8], [60.4, 27.1], [60.3, 26.2]], 'smooth': 0.5, 'color': SAND, 'hatch': -40, 'opacity': 0.75,
     'hatchWidth': 0.55, 'edge': 'line', 'stroke': SAND, 'dash': '1.4 1.4', 'strokeWidth': 0.5, 'clipToLand': True},
    # debated or unlocated sites: shaded areas, never dots
    {'coords': ellipse(43.49, 36.57, 0.42, 0.3), 'color': BATTLE, 'stroke': BATTLE, **unknown},      # Gaugamela (site debated)
    {'coords': ellipse(38.4, 35.98, 0.42, 0.3), 'color': OUT, 'stroke': OUT, **unknown},             # Thapsacus? (middle Euphrates)
    {'coords': ellipse(51.91, 30.09, 0.36, 0.26), 'color': OUT, 'stroke': OUT, **unknown},           # Persian Gates?
    {'coords': ellipse(73.55, 32.9, 0.32, 0.3), 'color': BATTLE, 'stroke': BATTLE, **unknown},       # Hydaspes crossing (debated)
]

# ---- routes ------------------------------------------------------------------
W = 1.8
DASH = '4 2.4'
def route(color, pts, dashed=False, **kw):
    r = {'color': color, 'width': W, 'tension': 0.45, 'arrows': 'legs', 'points': pts}
    if dashed:
        r.update(style='dashed', dash=DASH)
    r.update(kw)
    return r

V = lambda lon, lat: {'via': [lon, lat]}
routes = [
    # 0 outward, attested legs (Arrian names both ends, in order): Pella to Siwa, rows 0-13
    route(OUT, [[22.52, 40.75], V(23.6, 40.85), V(25.0, 40.95), V(26.1, 40.62), [26.39, 40.21], [26.41, 40.19], [26.24, 39.96],
                [27.24, 40.29], [28.04, 38.49], [27.28, 37.53], [27.42, 37.04], V(29.4, 37.6), V(30.8, 38.6), [31.98, 39.65],
                V(33.6, 38.4), V(34.7, 37.4), [34.90, 36.91], V(35.6, 36.95), [36.16, 36.85], V(35.95, 35.4), V(35.6, 34.4),
                [35.20, 33.27], V(34.85, 32.3), [34.45, 31.52], V(33.5, 31.2), [32.55, 31.04], V(31.9, 30.5), [31.26, 29.85],
                V(30.6, 30.6), [29.91, 31.20], V(28.6, 31.2), [27.24, 31.35], V(26.4, 30.4), [25.54, 29.21]]),
    # 1 outward, reconstructed: back from Siwa and on to the Euphrates (Thapsacus?), across northern Mesopotamia to Gaugamela
    route(OUT, [[25.54, 29.21], V(26.6, 28.55), V(29.2, 28.5), V(31.6, 28.85), V(33.3, 29.95), V(35.3, 31.4), V(35.9, 33.0), V(36.6, 34.5), V(37.5, 35.5),
                [38.4, 35.98], V(40.4, 36.65), V(42.3, 36.85), [43.49, 36.57]], dashed=True),
    # 2 outward, attested: Gaugamela, Arbela, Babylon, Susa (rows 15-18)
    route(OUT, [[43.49, 36.57], [44.01, 36.19], V(44.6, 34.9), V(44.75, 33.6), [44.42, 32.54], V(46.4, 32.25), [48.25, 32.19]]),
    # 3 outward, reconstructed: the Persian Gates (place uncertain) to Persepolis (row 19)
    route(OUT, [[48.25, 32.19], V(50.1, 30.85), [51.91, 30.09], [52.89, 29.94]], dashed=True),
    # 4 outward, attested: Persepolis to Ecbatana (rows 20-21)
    route(OUT, [[52.89, 29.94], V(51.6, 31.6), V(50.0, 33.4), [48.52, 34.81]]),
    # 5 outward, reconstructed: the pursuit of Darius and the eastern years (rows 22-30)
    route(OUT, [[48.52, 34.81], [51.45, 35.59], [54.04, 35.96], V(58.0, 35.8), [62.19, 34.35], [62.11, 32.38], V(63.9, 31.6),
                [65.66, 31.60], V(67.7, 33.4), [69.31, 34.99], V(68.3, 36.3), [66.90, 36.77], V(66.6, 38.3), [66.95, 39.66],
                V(68.4, 40.15), [69.64, 40.26], V(68.9, 38.6), V(68.4, 37.2), V(69.9, 35.6), V(71.6, 34.9), [73.28, 34.72],
                [72.82, 33.75]], dashed=True),
    # 6 outward, attested: Taxila, the Hydaspes, the Hyphasis (rows 31-33)
    route(OUT, [[72.82, 33.75], V(73.25, 33.3), [73.55, 32.9], V(74.6, 32.3), [75.55, 31.73]]),
    # 7 return, reconstructed: back to the Hydaspes, down the rivers past the Malli to Patala, through Gedrosia to Carmania
    route(RET, [[75.55, 31.73], V(74.5, 31.95), V(73.55, 32.45), V(72.6, 31.6), V(71.9, 30.6), V(71.2, 29.3), V(70.0, 28.3),
                V(68.8, 27.6), V(68.2, 26.4), [68.07, 24.72], V(66.6, 25.2), V(64.6, 25.85), V(62.4, 26.35), V(60.2, 27.1),
                [57.15, 27.97], [53.17, 30.20]], dashed=True),
    # 8 return, attested: Pasargadae, Persepolis, Susa, Opis, Ecbatana, Babylon (rows 38-42)
    route(RET, [[53.17, 30.20], [52.89, 29.94], V(51.4, 31.0), V(49.8, 31.95), [48.25, 32.19], V(48.0, 33.5), [48.52, 34.81], V(46.7, 34.0), V(45.3, 33.0), [44.42, 32.54]]),
    # 9 Craterus: from the lower Indus via Arachosia and Drangiana to Carmania (route reconstructed)
    {'color': CRAT, 'width': 1.1, 'style': 'dashed', 'dash': '2.6 1.8', 'tension': 0.45, 'arrows': 'legs', 'casing': False,
     'points': [[68.75, 27.75], V(67.4, 29.6), V(65.66, 31.15), V(63.4, 31.25), V(61.9, 31.7), V(60.7, 30.7), V(59.0, 29.3), [57.4, 28.15]],
     'label': {'text': 'Craterus (route reconstructed)', 'at': 0.8, 'side': 'below', 'offset': 3}},
    # 10 Nearchus's fleet: Indus delta, along the coast to Harmozeia, to the head of the Gulf and up the Pasitigris toward Susa
    {'color': NEAR, 'width': 1.3, 'style': 'dotted', 'tension': 0.45, 'arrows': 'end', 'casing': False,
     'points': [[67.59, 24.07], V(66.4, 24.55), V(64.6, 25.0), V(62.2, 24.95), V(59.6, 25.25), V(57.6, 25.6), V(56.75, 26.35), [56.22, 27.16],
                V(55.4, 26.45), V(54.0, 26.3), V(52.6, 26.6), V(51.3, 27.4), V(50.3, 28.55), V(49.4, 29.5), V(48.4, 30.4), [48.55, 31.55]],
     'label': {'text': 'Nearchus’s fleet, autumn 325', 'at': 0.22, 'side': 'below', 'offset': 3.4}},
]

spec = {
    'title': 'The march of Alexander, 334–323 BCE',
    'description': ('Alexander\'s route from Pella in 334 BCE through Asia Minor, the Levant and Egypt (Siwa), to Gaugamela '
                    '(site debated), Babylon, Susa, Persepolis and Ecbatana; east through Bactria and Sogdiana to Alexandria '
                    'Eschate on the Jaxartes; to the Hydaspes and the turn-back at the Hyphasis in 326; down the Indus to Patala, '
                    'through the Gedrosian desert, and back to Susa and Babylon, where he died in June 323. Craterus\'s column and '
                    'Nearchus\'s fleet are shown separately. Coordinates: Pleiades, as verified in the Chapter 37 dossier.'),
    'size': [432, 199.5],
    'bbox': [19.6, 22.6, 77.6, 44.2],
    'fit': 'cover',
    'projection': {'type': 'conicConformal', 'parallels': [27, 39], 'rotate': [-47, 0], 'zoom': 1.01, 'offset': [16.7, 2]},
    'accent': BADGE,
    'layers': {'relief': True, 'rivers': {'detail': '10m', 'names': [
        'Nile', 'Rosetta Branch', 'Damietta Branch', 'Al Furat', 'Firat', 'Euphrates', 'Dicle', 'Tigris', 'Shatt al Arab',
        'Karkheh', 'Indus', 'Jhelum', 'Chenab', 'Ravi', 'Beas', 'Sutlej', 'Amu  Darya', 'Panj', 'Syr  Darya', 'Naryn',
        'Helmand', 'Harirud', 'Zarafshon', 'Kiz?lirmak', 'Byk Menderes', 'Sakarya', 'Haliacmon', 'Strymnas', 'Evros',
        'Ceyhan', 'Murat', 'Aras', 'Kura', 'Jordan', 'Atrek']}},
    'gutter': {'at': 'center', 'width_mm': 24},
    'legend': False,
    'scalebar': {'position': [386, 184], 'km': 400, 'miles': True, 'box': False},
    'labels': L,
    'markers': markers,
    'areas': areas,
    'routes': routes,
}
json.dump(spec, open(sys.argv[1], 'w'), indent=1, ensure_ascii=False)
print('wrote', sys.argv[1], len(L), 'labels', len(markers), 'badges')

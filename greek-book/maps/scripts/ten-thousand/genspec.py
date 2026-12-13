#!/usr/bin/env python3
"""Generates maps/ten-thousand.json (Chapter 35 spread 1: the march of the Ten Thousand).
Coordinates: research/35-fourth-century-shuffle.md, Verification log section 4 and 5a only.
Usage: python3 genspec.py <out.json>
"""
import json, math, sys

OUT = '#B9502B'      # outward march with Cyrus the Younger (terracotta)
RET = '#2E2620'      # the retreat (ink)
BADGE = '#6E3B3B'    # part VI accent
PERSIA = '#7A5A70'   # Persia: the outer tone used for Persia on the Part V map
BATTLE = '#9E2A22'
SNOW = '#5F8FA8'
S = 7                # minimum sub size (pt)

L = []
def lab(**o):
    L.append(o); return o

def ellipse(lon, lat, rx, ry, n=28):
    return [[round(lon + rx * math.cos(2 * math.pi * i / n), 3), round(lat + ry * math.sin(2 * math.pi * i / n), 3)] for i in range(n)]

# ---- seas and regions ------------------------------------------------------
lab(text='BLACK SEA', kind='sea', lon=39.6, lat=42.45)
lab(text='AEGEAN\nSEA', kind='sea', lon=25.1, lat=38.6)
lab(text='MEDITERRANEAN SEA', kind='sea', lon=30.2, lat=35.8)
lab(text='PERSIAN EMPIRE', kind='region', lon=32.6, lat=39.05, color=PERSIA, size=11, spacing=0.34)
lab(text='ARMENIA', kind='region', lon=44.3, lat=39.55, size=8.6, spacing=0.3)
lab(text='CARDUCHIANS', kind='region', lon=42.95, lat=37.55, size=7.6, italic=True, spacing=0.16, color='#7A5C3E')

# ---- rivers (Natural Earth geometry; names only) ----------------------------
lab(text='Euphrates', kind='river', lon=40.4, lat=35.2, path=[[39.75, 35.62], [40.45, 35.05]], size=7.4)
lab(text='Tigris', kind='river', lon=43.6, lat=34.7, path=[[43.38, 35.25], [43.62, 34.62]], size=7.4)

# ---- places: certain = filled dot; probable/approximate = open ring; unlocated = "?" (no symbol)
cert = dict(kind='city')
town = dict(kind='town', symbol='smalldot')
prob = dict(kind='town', symbol='ring', color='#2E2620', size=7)
lab(text='Ephesus', lon=27.34, lat=37.94, pos='W', **town)
lab(text='Sardis', lon=28.04, lat=38.49, sub='start, spring 401 BCE', subSize=S, weight=600, size=8.2, pos='N', **{k: v for k, v in cert.items()})
lab(text='Colossae', lon=29.26, lat=37.79, pos='S', **town)
lab(text='Celaenae', lon=30.17, lat=38.07, pos='E', **cert)
lab(text='Iconium', lon=32.49, lat=37.87, pos='N', **town)
lab(text='Tyana', lon=34.57, lat=37.82, pos='N', **prob)
lab(text='Cilician Gates', lon=34.79, lat=37.29, pos='E', **town)
lab(text='Tarsus', lon=34.90, lat=36.91, pos='SW', **town)
lab(text='Issus', lon=36.16, lat=36.85, pos='N', **town)
lab(text='Myriandus', lon=36.11, lat=36.57, pos='SW', **prob)
lab(text='Thapsacus?', kind='city', symbol='none', lon=38.55, lat=36.05, pos='E', italic=True, sub='crossing of the Euphrates', subSize=S)
lab(text='Cunaxa?', kind='battle', symbol='none', lon=43.55, lat=33.35, pos='W', dx=-1.5, sub='battle, 401 BCE;\nsite unknown', subSize=S)
lab(text='Wall of Media', lon=44.27, lat=33.12, pos='SW', **prob)
lab(text='Babylon', lon=44.42, lat=32.54, pos='W', sub='not reached', subSize=S, **cert)
lab(text='Opis', lon=44.70, lat=33.18, pos='E', **prob)
lab(text='Larisa', lon=43.33, lat=36.10, pos='E', sub='probably Nimrud', subSize=S, **prob)
lab(text='Mespila', lon=43.16, lat=36.36, pos='W', sub='probably Nineveh', subSize=S, **prob)
lab(text='Centrites R.', lon=42.34, lat=37.92, pos='E', sub='crossing', subSize=S, **prob)
lab(text='Gymnias', lon=41.67, lat=39.98, pos='E', **prob)
lab(text='Mt Theches', kind='city', symbol='none', lon=39.55, lat=40.6, pos='W', italic=True, weight=600, sub='site unknown', subSize=S)
lab(text='Trapezus', lon=39.72, lat=41.00, pos='NE', sub='early 400 BCE', subSize=S, weight=600, **cert)
lab(text='Cerasus', lon=39.32, lat=41.06, pos='NW', **prob)
lab(text='Sinope', lon=35.14, lat=42.03, pos='N', **cert)
lab(text='Heraclea', lon=31.42, lat=41.28, pos='N', **cert)
lab(text='Calpe Harbour', lon=30.20, lat=41.14, pos='N', **prob)
lab(text='Byzantium', lon=28.97, lat=41.01, pos='NW', sub='400 BCE', subSize=S, weight=600, **cert)

# ---- numbered stops (badges are placed beside the place, never as a pin on an unlocated site)
markers = []
def badge(n, lon, lat, dx=0, dy=0):
    markers.append({'type': 'badge', 'n': str(n), 'lon': lon, 'lat': lat, 'dx': dx, 'dy': dy, 'color': BADGE})
badge(1, 30.17, 38.07, dx=0, dy=-5)          # Celaenae: review
badge(2, 44.05, 33.30, dx=-1, dy=-6.5)       # Cunaxa (beside the uncertainty area)
badge(3, 43.62, 34.75, dx=4.5, dy=0)         # generals seized: rough position, on the march north
badge(4, 42.18, 37.56, dx=-5.5, dy=0)        # Carduchians (area)
badge(5, 41.45, 38.95, dx=-5, dy=0)          # snow (rough position)
badge(6, 41.38, 39.5, dx=-5, dy=0)           # barley-wine villages (rough position)
badge(7, 39.85, 40.65, dx=1.5, dy=5.4)         # Theches (beside the area)
badge(8, 39.72, 41.00, dx=6.5, dy=2.6)       # mad honey, inland of Trapezus
badge(9, 39.32, 41.06, dx=-1.0, dy=-5.2)      # count at Cerasus
badge(10, 28.97, 41.01, dx=4.6, dy=3.6)      # Byzantium

# ---- areas -----------------------------------------------------------------
persia = [[26.0, 40.15], [25.95, 39.45], [26.15, 38.9], [26.28, 38.66], [26.2, 38.2], [26.9, 37.9], [27.15, 37.45],
          [27.0, 36.95], [27.6, 36.5], [28.3, 36.3], [29.4, 35.95], [30.6, 35.9], [32.8, 35.8], [34.4, 35.95], [34.75, 35.6],
          [34.75, 33.5], [34.6, 31.0], [56.0, 31.0], [56.0, 41.4], [46.0, 41.4], [43.5, 41.2], [41.75, 41.55], [38.5, 41.3],
          [36.0, 42.25], [33.5, 42.25], [31.0, 41.55], [29.3, 41.35], [29.07, 41.15], [28.85, 40.85], [28.0, 40.62],
          [27.2, 40.6], [26.75, 40.45]]
areas = [
    {'coords': persia, 'color': PERSIA, 'opacity': 0.17, 'edge': 'band', 'band': 4, 'stroke': False, 'clipToLand': True},
    # deep snow in the Armenian highlands: general area only (5a: shading only)
    {'coords': [[40.6, 38.75], [41.3, 38.45], [42.6, 38.55], [43.6, 39.0], [43.7, 39.75], [43.0, 40.25], [41.9, 40.35],
                [40.8, 40.2], [40.35, 39.6]], 'smooth': 0.5, 'color': SNOW, 'hatch': -40, 'opacity': 0.75, 'hatchWidth': 0.55,
     'edge': 'line', 'stroke': SNOW, 'dash': '1.4 1.4', 'strokeWidth': 0.5, 'clipToLand': True},
    # Mount Theches: B&T area 40.6-40.7 N, 39.6-40.1 E (padded slightly to stay visible)
    {'coords': ellipse(39.85, 40.65, 0.3, 0.12), 'smooth': 0.5, 'color': BADGE, 'opacity': 0.22, 'edge': 'line',
     'stroke': BADGE, 'dash': '1.6 1.2', 'strokeWidth': 0.7, 'clipToLand': False},
    # Cunaxa: somewhere north of Babylon near the Wall of Media
    {'coords': ellipse(43.98, 33.32, 0.38, 0.27), 'smooth': 0.5, 'color': BATTLE, 'opacity': 0.14, 'edge': 'line',
     'stroke': BATTLE, 'dash': '1.6 1.2', 'strokeWidth': 0.7, 'clipToLand': False},
]

# ---- routes ------------------------------------------------------------------
W = 1.7
routes = [
    # 0 outward with Cyrus, located points named in order (line between them reconstructed along roads)
    {'color': OUT, 'width': W, 'tension': 0.45, 'arrows': 'legs', 'points': [
        [28.04, 38.49], [29.26, 37.79], [30.17, 38.07], {'via': [31.3, 38.25]}, [32.49, 37.87], [34.57, 37.82],
        [34.79, 37.29], [34.90, 36.91], {'via': [35.6, 36.95]}, [36.16, 36.85], [36.11, 36.57]]},
    # 1 outward, reconstructed: to the Euphrates and down it to Cunaxa
    {'color': OUT, 'width': W, 'style': 'dashed', 'dash': '4 2.4', 'tension': 0.45, 'arrows': 'legs', 'points': [
        [36.11, 36.57], {'via': [37.2, 36.2]}, [38.5, 35.9], {'via': [39.37, 35.84]}, {'via': [40.13, 35.36]},
        {'via': [40.93, 34.55]}, {'via': [41.86, 34.47]}, {'via': [42.6, 33.9]}, {'via': [43.3, 33.48]}, [43.92, 33.3]]},
    # 2 retreat, reconstructed start: from the battlefield to Opis
    {'color': RET, 'width': W, 'style': 'dashed', 'dash': '4 2.4', 'tension': 0.45, 'arrows': 'legs', 'points': [
        [43.92, 33.3], {'via': [44.3, 33.2]}, [44.70, 33.18]]},
    # 3 retreat, named in order: Opis, Larisa, Mespila (up the Tigris)
    {'color': RET, 'width': W, 'tension': 0.45, 'arrows': 'legs', 'points': [
        [44.70, 33.18], {'via': [44.5, 33.75]}, {'via': [43.95, 34.3]}, {'via': [43.7, 34.85]}, {'via': [43.42, 35.45]},
        [43.33, 36.10], [43.16, 36.36]]},
    # 4 retreat, reconstructed: Carduchian mountains, Armenia, Theches, Trapezus
    {'color': RET, 'width': W, 'style': 'dashed', 'dash': '4 2.4', 'tension': 0.45, 'arrows': 'legs', 'points': [
        [43.16, 36.36], {'via': [43.35, 36.95]}, {'via': [42.75, 37.45]}, [42.34, 37.92], {'via': [41.7, 38.5]},
        {'via': [41.42, 39.2]}, [41.67, 39.98], {'via': [40.75, 40.45]}, [39.85, 40.65], [39.72, 41.00]]},
    # 5 retreat along the coast, partly by ship
    {'color': RET, 'width': W, 'tension': 0.45, 'arrows': 'legs', 'atSea': True, 'points': [
        [39.72, 41.00], [39.32, 41.06], {'via': [37.9, 41.18]}, {'via': [36.4, 41.85]}, [35.14, 42.03],
        {'via': [33.6, 42.12]}, {'via': [32.3, 41.82]}, [31.42, 41.28], {'via': [30.8, 41.22]}, [30.20, 41.14],
        {'via': [29.4, 41.25]}, [28.97, 41.01]]},
]

spec = {
    'title': 'The march of the Ten Thousand, 401–400 BCE',
    'description': 'The route of the Greek army hired by Cyrus the Younger: inland from Sardis to the Euphrates and Cunaxa in 401 BCE, then the retreat up the Tigris, through the Carduchian mountains and Armenia to Mount Theches (site unknown), Trapezus on the Black Sea and along the coast to Byzantium. Coordinates: Pleiades, as verified in the Chapter 35 dossier.',
    'size': [432, 199.5],
    'bbox': [21.0, 32.15, 53.4, 42.95],
    'fit': 'cover',
    'projection': {'type': 'conicConformal', 'parallels': [34.5, 40.5], 'rotate': [-37.2, 0]},
    'accent': BADGE,
    'layers': {'relief': True, 'rivers': {'detail': '10m', 'names': ['Euphrates', 'Al Furat', 'Firat', 'Tigris', 'Dicle', 'Murat', 'Aras', 'Kelkit', 'Kiz?lirmak', 'Byk Menderes', 'Ceyhan', 'Sakarya']}},
    'gutter': {'at': 'center', 'width_mm': 24},
    'legend': False,
    'scalebar': {'position': [236, 184], 'km': 200, 'miles': True, 'box': False},
    'labels': L,
    'markers': markers,
    'areas': areas,
    'routes': routes,
}
json.dump(spec, open(sys.argv[1], 'w'), indent=1, ensure_ascii=False)
print('wrote', sys.argv[1], len(L), 'labels', len(markers), 'badges')

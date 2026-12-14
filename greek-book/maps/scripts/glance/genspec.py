#!/usr/bin/env python3
"""Generates the two map specs for "The Greek World at a Glance" (spreads/p0-c02-s1-greek-world-at-a-glance.html).

  maps/glance-master.json      the master map (432 x 178.4 mm, bleeds, crosses the spine)
  <scratch>/glance-reach.json  the "full reach" locator strip (Massalia to the Indus); its SVG is
                               nested into assets/maps/glance-master.svg by finish.mjs, so only one
                               SVG lands in assets/maps/.

Every coordinate below is copied from an existing spec in maps/ (source named per place), which
earlier chapters verified against Pleiades. Badge = chapter number; badge colour = part colour.
"""
import json, os, sys

ROOT = '/home/user/tune-whistler/greek-book'
SCR = os.path.dirname(os.path.abspath(__file__))

P = {1: '#A9772A', 2: '#5E2B63', 3: '#B9502B', 4: '#A3232E', 5: '#1D5C85', 6: '#6E3B3B', 7: '#0F6B6B', 8: '#66752F'}

# (text, lon, lat, part, chapter, source spec, extra label options)
PLACES = [
    # Part I
    ('Knossos',      25.163, 35.298, 1, 2,  'greek-world.json', dict(pos='S', weight=600)),
    ('Thera',        25.43,  36.40,  1, 2,  'greek-world.json', dict(pos='E')),
    ('Mycenae',      22.756, 37.731, 1, 3,  'greek-world.json', dict(pos='E', weight=600)),
    ('Pylos',        21.696, 37.027, 1, 3,  'greek-world.json', dict(pos='W')),
    ('Troy',         26.239, 39.957, 1, 4,  'greek-world.json', dict(pos='W', weight=600)),
    # Part II
    ('Ithaca',       20.66,  38.42,  2, 8,  'greek-world.json', dict(pos='E')),
    ('Mount Olympus',22.358, 40.086, 2, 9,  'greek-world.json', dict(pos='W')),
    ('Delphi',       22.501, 38.482, 2, 12, 'greek-world.json', dict(pos='W')),
    # Part III
    ('Olympia',      21.63,  37.638, 3, 17, 'greek-world.json', dict(pos='W')),
    ('Sparta',       22.4305,37.0815,3, 16, 'greek-world.json', dict(pos='S', weight=600)),
    ('Corinth',      22.88,  37.906, 3, 15, 'greek-world.json', dict(pos='NW')),
    ('Syracuse',     15.28,  37.07,  3, 14, 'colonies-sicily.json', dict(pos='E', weight=600)),
    ('Miletus',      27.278, 37.53,  3, 19, 'greek-world.json', dict(pos='E')),
    ('Lesbos',       26.2,   39.2,   3, 18, 'greek-world.json', dict(pos='W')),
    ('Samos',        26.94,  37.69,  3, 19, 'athenian-empire.json', dict(pos='N')),
    ('Byzantium',    28.977, 41.008, 3, 14, 'greek-world.json', dict(pos='E')),
    ('Ephesus',      27.341, 37.941, 3, 14, 'greek-world.json', dict(pos='E')),
    # Part IV
    ('Marathon',     23.98,  38.12,  4, 21, 'greek-world.json', dict(pos='E')),
    ('Thermopylae',  22.536, 38.797, 4, 22, 'greek-world.json', dict(pos='E')),
    ('Salamis',      23.55,  37.95,  4, 23, 'greek-world.json', dict(pos='SE')),
    ('Plataea',      23.27,  38.22,  4, 23, 'athenian-empire.json', dict(pos='W')),
    ('Sardis',       28.04,  38.49,  4, 20, 'greek-world.json', dict(pos='E')),
    ('Halicarnassus',27.424, 37.038, 4, 24, 'greek-world.json', dict(pos='E')),
    # Part V
    ('Athens',       23.7265,37.9715,5, 25, 'greek-world.json', dict(pos='E', weight=700, size=8.6)),
    ('Delos',        25.268, 37.397, 5, 25, 'greek-world.json', dict(pos='E')),
    # Part VI
    ('Thebes',       23.319, 38.32,  6, 35, 'greek-world.json', dict(pos='N')),
    ('Chaeronea',    22.84,  38.49,  6, 36, 'p6-c36-s1-macedon.json', dict(pos='N')),
    ('Pella',        22.524, 40.76,  6, 36, 'greek-world.json', dict(pos='E')),
    ('Aigai',        22.32,  40.48,  6, 36, 'p6-c36-s1-heartland.json', dict(pos='W')),
    # Part VII
    ('Pergamon',     27.18,  39.13,  7, 38, 'p7-c38-s1-kingdoms.json', dict(pos='E')),
    ('Rhodes',       28.23,  36.44,  7, 41, 'p7-c41-s3-wonders.json', dict(pos='E')),
]

# places outside the main frame, shown on the reach strip
REACH = [
    ('Massalia',     5.38,  43.30, 3, 14, 'colonies.json', dict(pos='N')),
    ('Cyrene',       21.86, 32.82, 3, 14, 'colonies.json', dict(pos='S')),
    ('Naucratis',    30.59, 30.90, 3, 14, 'colonies.json', dict(pos='E')),
    ('Alexandria',   29.91, 31.20, 7, 39, 'p7-c37-s2-march.json', dict(pos='N')),
    ('Persepolis',   52.89, 29.94, 4, 20, 'persian-empire.json', dict(pos='S')),
    ('Babylon',      44.42, 32.54, 7, 37, 'p7-c37-s2-march.json', dict(pos='N')),
    ('Ai Khanoum',   69.41, 37.17, 7, 38, 'p7-c38-s2-far-east.json', dict(pos='N')),
]


KX, KY = 21.3, 23.5   # mm per degree of lon / lat near Athens on the master map
OFFSET = {'Plataea': (-4.4, 0.6), 'Salamis': (-1.9, 2.7)}


def badge_label(t, lon, lat, part, ch, src, o):
    L = dict(text=t, kind='city', lon=lon, lat=lat, badge=str(ch), badgeColor=P[part], size=7.9, gap=1.6)
    L.update(o)
    return L


def master():
    labels = []
    # seas (italic, as the house maps); regions as soft labels
    labels += [
        dict(text='AEGEAN\nSEA', kind='sea', lon=25.15, lat=38.68, size=9.5),
        dict(text='IONIAN SEA', kind='sea', lon=18.45, lat=39.0, rotate=-58, size=9.5),
        dict(text='MEDITERRANEAN SEA', kind='sea', lon=22.55, lat=34.92, size=8.6),
        dict(text='SEA OF CRETE', kind='sea', lon=24.6, lat=36.05, size=7.6),
        dict(text='TYRRHENIAN\nSEA', kind='sea', lon=14.05, lat=39.45, size=8.4),
        dict(text='PROPONTIS', kind='sea', lon=28.0, lat=40.68, size=7, spacing=0.2),
        dict(text='ADRIATIC SEA', kind='sea', lon=18.35, lat=41.0, size=7.4, rotate=-38),
        dict(text='MACEDON', kind='region', lon=22.15, lat=41.0, size=8.4),
        dict(text='THRACE', kind='region', lon=25.6, lat=41.2, size=8.4),
        dict(text='THESSALY', kind='region', lon=22.2, lat=39.45, size=8),
        dict(text='ATTICA', kind='region', lon=23.93, lat=38.3, size=7, spacing=0.14),
        dict(text='PELOPONNESE', kind='region', lon=22.15, lat=37.42, size=7.6),
        dict(text='IONIA', kind='region', lon=27.95, lat=38.15, size=8.4),
        dict(text='ASIA MINOR', kind='region', lon=29.0, lat=39.55, size=8.6),
        dict(text='CRETE', kind='region', lon=24.05, lat=35.22, size=8),
        dict(text='SICILY', kind='region', lon=14.15, lat=37.55, size=8),
        dict(text='MAGNA GRAECIA', kind='region', lon=16.45, lat=40.3, size=8.4, sub='“Great Greece”'),
        dict(text='CYCLADES', kind='island', lon=25.0, lat=37.0, size=7.2),
    ]
    markers, routes = [], []
    for p in PLACES:
        L = badge_label(*p)
        if p[0] in OFFSET:
            dx, dy = OFFSET[p[0]]
            L['symbolDx'], L['symbolDy'] = dx, dy
            lon2, lat2 = p[1] + dx / KX, p[2] - dy / KY
            markers.append(dict(type='smalldot', lon=p[1], lat=p[2], color='#2E2620'))
            routes.append(dict(points=[[p[1], p[2]], [lon2, lat2]], color='#5A4A3C', width=0.5, casing=False,
                               arrows='none', smooth=False, style='solid'))
        labels.append(L)
    spec = dict(
        title='The Greek World at a Glance: places where this book’s stories happen',
        description=('Shaded-relief map of the central and eastern Mediterranean from Sicily and southern Italy to '
                     'western Asia Minor, with the Aegean near the center. Each place carries a disc in its part’s '
                     'color with the number of the chapter that tells its story. A locator strip shows the full reach '
                     'from Massalia to the Indus. Modern coastline; no borders.'),
        size=[432, 178.4], bbox=[9.8, 34.75, 29.8, 41.3], fit='cover',
        projection=dict(type='conicConformal', parallels=[35.8, 40.3], rotate=[-19.8, 0]),
        accent='#B9502B',
        layers=dict(relief=True, rivers=False),
        gutter=dict(at='center', width_mm=24),
        legend=False,
        scalebar=dict(position=[92, 80], km=100, miles=True, box=False),
        labels=labels, markers=markers, routes=routes,
    )
    return spec


def reach():
    labels = [
        dict(text='BLACK SEA', kind='sea', lon=34.5, lat=43.4, size=7),
        dict(text='EGYPT', kind='region', lon=29.0, lat=27.6, size=7.2),
        dict(text='PERSIA', kind='region', lon=55.5, lat=32.4, size=7.2),
        dict(text='Indus', kind='river', lon=69.6, lat=28.6, rotate=-62),
        dict(text='Athens', kind='city', lon=23.72, lat=37.97, pos='N', size=7, color='#5A4A3C', symbolColor='#5A4A3C'),
    ]
    markers, routes = [], []
    for p in REACH:
        L = badge_label(*p)
        L['size'] = 7.4
        if p[0] == 'Naucratis':
            dx, dy = 2.2, 2.6           # mm; about 2.45 mm per degree here
            L['symbolDx'], L['symbolDy'] = dx, dy
            markers.append(dict(type='smalldot', lon=p[1], lat=p[2], color='#2E2620'))
            routes.append(dict(points=[[p[1], p[2]], [p[1] + dx / 1.75, p[2] - dy / 2.1]], color='#5A4A3C', width=0.5,
                               casing=False, arrows='none', smooth=False, style='solid'))
        labels.append(L)
    spec = dict(
        title='The full reach: Massalia to the Indus',
        size=[118, 44], bbox=[2.0, 24.0, 75.0, 46.0], fit='contain',
        projection=dict(type='conicEqualArea', parallels=[28, 42], rotate=[-39, 0]),
        accent='#B9502B',
        layers=dict(relief=True, rivers=dict(names=['Nile', 'Euphrates', 'Tigris', 'Indus'], maxRank=99)),
        legend=False, scalebar=False,
        areas=[dict(coords=[[9.8,34.75],[19.8,34.75],[29.8,34.75],[29.8,38],[29.8,41.3],[19.8,41.3],[9.8,41.3],[9.8,38]], color='#B9502B', opacity=0.07, clip='none', edge='line', stroke='#B9502B', strokeWidth=0.8, dash='none')],
        labels=labels, markers=markers, routes=routes,
    )
    return spec


if __name__ == '__main__':
    json.dump(master(), open(f'{ROOT}/maps/glance-master.json', 'w'), indent=1, ensure_ascii=False)
    json.dump(reach(), open(f'{SCR}/glance-reach.json', 'w'), indent=1, ensure_ascii=False)
    print('wrote maps/glance-master.json and', f'{SCR}/glance-reach.json')

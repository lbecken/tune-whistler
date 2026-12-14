#!/usr/bin/env python3
"""Generates maps/where-to-stand.json for spreads/p8-c45-s3-where-to-stand.html (Chapter 45, spread 3).

Every coordinate is copied from the Chapter 45 Verification log, table "Coordinates (Pleiades JSON,
re-fetched 13 Dec 2026; 2 decimals)" (research/45-greece-is-everywhere.md). Nothing else is plotted.
Athens (Acropolis, Agora, the two museums, the Panathenaic Stadium) is NOT plotted on the main map:
it gets the schematic HTML inset on the spread; the main map shows only an Athens box.
Badge numbers follow the order in which the book first tells each place (the gazetteer's order).
"""
import json

ROOT = '/home/user/tune-whistler/greek-book'
OLIVE = '#66752F'   # Part VIII accent
KX, KY = 21.8, 27.3  # approx. mm per degree of lon / lat near 38N on this map

# n, label, lon, lat (log table), label options
SITES = [
    (1,  'Tiryns',      22.80, 37.60, dict(pos='W', symbolDx=-2.6, symbolDy=2.4)),
    (2,  'Knossos',     25.16, 35.30, dict(pos='E')),
    (3,  'Akrotiri',    25.40, 36.35, dict(pos='E')),
    (5,  'Mycenae',     22.75, 37.73, dict(pos='W', symbolDx=-3.2, symbolDy=-1.4)),
    (6,  'Troy',        26.24, 39.96, dict(pos='W')),
    (7,  'Delos',       25.27, 37.40, dict(pos='E')),
    (8,  'Delphi',      22.50, 38.48, dict(pos='W')),
    (9,  'Paestum',     15.01, 40.42, dict(pos='E')),
    (10, 'Akragas',     13.59, 37.29, dict(pos='E')),
    (11, 'Syracuse',    15.28, 37.07, dict(pos='NW')),
    (12, 'Olympia',     21.63, 37.64, dict(pos='W')),
    (14, 'Sounion',     24.02, 37.65, dict(pos='E')),
    (15, 'Marathon',    23.98, 38.12, dict(pos='E')),
    (16, 'Thermopylae', 22.54, 38.80, dict(pos='W')),
    (20, 'Epidauros',   23.07, 37.60, dict(pos='E', symbolDx=1.8, symbolDy=1.8)),
    (21, 'Aigai',       22.32, 40.48, dict(pos='W')),
    (22, 'Pergamon',    27.18, 39.13, dict(pos='E')),
    (23, 'Ephesus',     27.34, 37.94, dict(pos='E')),
]


def spec():
    labels = [
        dict(text='AEGEAN\nSEA', kind='sea', lon=25.0, lat=38.75, size=9.5),
        dict(text='IONIAN SEA', kind='sea', lon=17.95, lat=39.35, rotate=-58, size=9.5),
        dict(text='MEDITERRANEAN SEA', kind='sea', lon=21.45, lat=35.17, size=9),
        dict(text='SEA OF CRETE', kind='sea', lon=24.3, lat=36.1, size=7.6),
        dict(text='ASIA MINOR', kind='region', lon=28.55, lat=38.55, size=8.4),
        dict(text='CRETE', kind='island', lon=24.1, lat=35.1, size=8, symbol='none'),
        dict(text='SICILY', kind='island', lon=14.3, lat=37.6, size=8, symbol='none'),
    ]
    markers, routes = [], []
    for n, t, lon, lat, o in SITES:
        L = dict(text=t, kind='city', lon=lon, lat=lat, badge=str(n), badgeColor=OLIVE, size=8.2, weight=600, gap=1.6)
        L.update(o)
        if 'symbolDx' in L:
            dx, dy = L['symbolDx'], L['symbolDy']
            markers.append(dict(type='smalldot', lon=lon, lat=lat, color='#2E2620'))
            routes.append(dict(points=[[lon, lat], [lon + dx / KX, lat - dy / KY]], color='#5A4A3C', width=0.5,
                               casing=False, arrows='none', smooth=False, style='solid'))
        labels.append(L)
    # Athens: a plain city label; the five Athens sites are on the schematic inset
    labels.append(dict(text='Athens', kind='city', lon=23.72, lat=37.97, pos='W', size=8.2, weight=700,
                       sub='see the inset', subSize=7))
    return dict(
        title='Where to stand: places from this book you can visit',
        description=('Shaded-relief map from Sicily and southern Italy to western Asia Minor. Numbered olive discs '
                     'mark places you can visit, keyed to the gazetteer, numbered in the order the book first tells '
                     'them. Athens has its own schematic inset. Points from Pleiades, two decimals. Modern '
                     'coastline; no borders.'),
        size=[432, 157.2], bbox=[9.3, 34.95, 29.3, 40.8], fit='cover',
        projection=dict(type='conicConformal', parallels=[35.8, 40.3], rotate=[-19.3, 0]),
        accent=OLIVE,
        layers=dict(relief=True, rivers=False),
        gutter=dict(at='center', width_mm=24),
        legend=False, scalebar=dict(position=[386, 146], km=100, miles=True, box=False),
        labels=labels, markers=markers, routes=routes,
    )


if __name__ == '__main__':
    json.dump(spec(), open(f'{ROOT}/maps/where-to-stand.json', 'w'), indent=1, ensure_ascii=False)
    print('wrote maps/where-to-stand.json')

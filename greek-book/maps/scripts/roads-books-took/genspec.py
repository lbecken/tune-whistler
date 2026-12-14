#!/usr/bin/env python3
"""Spec for the Chapter 43 spread 2 map "The roads the books took" (p8-c43-s2).
Coordinates: research/43-survival-of-greek-learning.md, Verification log, "Verified coordinates"
(Pleiades reprPoints; Baghdad, Viterbo from Wikidata P625). What is drawn: the log's table
'Safe for the map "The roads the books took"', rows up to 1269 only (spread 3 owns 1397 onward;
a single faint dotted hint Constantinople -> Florence 1397 points to it).
Arrows are schematic curves between the two named ends of a sourced journey, never roads.
Arrow colour = the leg of the relay: amber = Greek into Arabic, slate = into Latin.
usage: python3 genspec.py maps/roads-books-took.json
"""
import json, re, sys

GREEK = "#66752F"   # Part VIII olive: Greek-reading cities
ARABIC = "#B0731A"  # amber: the Arabic leg
LATIN = "#4D6278"   # slate: the Latin leg
ONWARD = "#9A9088"  # faint grey: onward hint (spread 3)
INK = "#2E2620"
GREY = "#6A625B"

P = {  # [lon, lat] from the log's Verified coordinates
    "Constantinople": [28.97, 41.01], "Athens": [23.72, 37.97], "Alexandria": [29.91, 31.20],
    "Damascus": [36.31, 33.51], "Harran": [39.03, 36.86], "Baghdad": [44.37, 33.32],
    "Toledo": [-4.02, 39.86], "Palermo": [13.35, 38.11], "Viterbo": [12.10, 42.42],
    "Florence": [11.26, 43.77],
}

def city(name, kind="city", color=INK, sub=None, **kw):
    lon, lat = P[name]
    d = {"text": name, "lon": lon, "lat": lat, "kind": kind, "color": color, "symbolColor": color}
    if sub:
        d["sub"] = sub
        d["subSize"] = 7.2
    d.update(kw)
    return d

labels = [
    {"text": "MEDITERRANEAN SEA", "kind": "sea", "lon": 18.2, "lat": 34.3, "size": 8.4},
    {"text": "BLACK SEA", "kind": "sea", "lon": 34.6, "lat": 43.3, "size": 8.4},
    {"text": "Sicily", "kind": "island", "lon": 14.2, "lat": 37.55, "pos": "S"},

    city("Constantinople", kind="capital", color=GREEK, sub="capital from 330 CE", pos="N", weight=700, size=8.8),
    city("Athens", color=GREEK, sub="philosophy taught\nuntil 529", pos="W"),
    city("Alexandria", color=GREEK, sub="Ptolemy, Hypatia", pos="W"),
    city("Damascus", color=INK, pos="W"),
    city("Harran", color=INK, pos="N"),
    city("Baghdad", kind="major", color=ARABIC, sub="founded 762: Greek\nbooks translated\ninto Arabic", pos="SE", weight=700, size=8.6),
    city("Palermo", color=LATIN, pos="NW"),
    city("Toledo", kind="major", color=LATIN, sub="Latin Almagest\nfrom Arabic, 1175", pos="SW", weight=700),
    city("Viterbo", color=LATIN, sub="Archimedes in Latin, 1269", pos="W"),
    city("Florence", kind="town", color=ONWARD, pos="NW"),
]

def route(a, b, color, vias=(), style="solid", width=1.7, opacity=None, arrows="end"):
    pts = [P[a]] + [{"via": v} for v in vias] + [P[b]]
    r = {"points": pts, "color": color, "width": width, "arrows": arrows, "arrowSize": 1.5, "tension": 0.5, "endGap": 5}
    if style != "solid":
        r["style"] = style
    if style == "dashed":
        r["dash"] = "4 2.6"
    if opacity is not None:
        r["opacity"] = opacity
        r["casing"] = False
    return r

routes = [
    route("Damascus", "Baghdad", ARABIC, vias=[[40.2, 34.55]]),                       # 0 table row: Hunayn
    route("Harran", "Baghdad", ARABIC, vias=[[42.4, 35.9]]),                           # 1 table row: Thabit
    route("Constantinople", "Palermo", LATIN, vias=[[22.2, 40.3]]),                   # 2 table row: Manuel's Almagest
    route("Baghdad", "Toledo", LATIN, vias=[[38.0, 30.6], [28.0, 29.2], [16.0, 30.4], [8.5, 34.6], [3.0, 37.9]], style="dashed", width=1.3),  # 3 optional, reconstructed
    route("Constantinople", "Florence", ONWARD, vias=[[20.0, 43.2]], style="dotted", width=1.3, opacity=0.8),  # 4 onward hint (spread 3)
]

markers = [  # numbered badges on the arrows (keyed in the legend)
    {"type": "badge", "n": "1", "lon": 40.0, "lat": 34.0, "color": ARABIC},
    {"type": "badge", "n": "2", "lon": 41.9, "lat": 36.75, "color": ARABIC},
    {"type": "badge", "n": "3", "lon": 20.4, "lat": 40.9, "color": LATIN},
    {"type": "badge", "n": "4", "lon": 1.6, "lat": 39.2, "color": LATIN},
]

spec = {
    "title": "The roads the books took",
    "description": ("Schematic map of how Greek books travelled, from Constantinople (capital from 330 CE) to Baghdad "
                    "and on to Sicily, Toledo and Viterbo, up to 1269. Olive: cities where the books were read in Greek "
                    "(Constantinople, Athens, Alexandria). Amber arrows, the Arabic leg: 1, Damascus to Baghdad, 9th "
                    "century, Hunayn finds half of a lost Galen book; 2, Harran to Baghdad, 9th century, Thabit ibn Qurra. "
                    "Baghdad, founded 762: Greek books translated into Arabic. Slate arrows, the Latin leg: 3, Constantinople "
                    "to Palermo, about 1160, a Greek Almagest from Emperor Manuel's library; 4, dashed, Baghdad to Toledo, "
                    "Arabic books reach Spain, route not recorded. Toledo: Latin Almagest from Arabic, 1175. Viterbo: "
                    "Archimedes in Latin, 1269. A faint dotted line from Constantinople to Florence points to 1397 and the "
                    "next pages. Arrows are schematic, not roads or sea lanes. Modern coastline; no modern borders."),
    "size": [190, 121],
    "bbox": [-8.2, 27.0, 51.0, 46.6],
    "fit": "contain",
    "projection": {"offset": [0, -13]},
    "accent": GREEK,
    "layers": {"relief": True, "rivers": {"names": ["Nile", "Euphrates", "Tigris"], "maxRank": 99}},
    "labels": labels,
    "routes": routes,
    "markers": markers,
    "cartouche": {"title": "The roads the books took", "subtitle": "330\u20131269 CE \u00b7 arrows schematic", "position": [4, 4], "size": 13},
    "legend": {
        "title": None,
        "position": [4, 80],
        "width": 92,
        "size": 7.2,
        "noteSize": 7,
        "items": [
            {"badge": "1", "color": ARABIC, "text": "9th c. Damascus to Baghdad: Hunayn finds half of a lost Galen book"},
            {"badge": "2", "color": ARABIC, "text": "9th c. Harran to Baghdad: Thabit ibn Qurra"},
            {"badge": "3", "color": LATIN, "text": "About 1160, to Sicily: a Greek Almagest from Emperor Manuel\u2019s library"},
            {"badge": "4", "color": LATIN, "text": "Arabic books reach Spain (dashed: route not recorded)"},
            {"line": {"color": ONWARD, "dash": "1.2 1.5", "width": 1.3}, "text": "Onward to Italy, 1397: the next pages"},
        ],
        "note": ("Olive names: cities where the books were read in Greek. Amber: Greek into Arabic. Slate: into Latin. Arrows are schematic: they join the two ends of a journey "
                 "the sources name, not roads or sea lanes. Modern coastline."),
    },
    "scalebar": {"position": [140, 104], "km": 500, "miles": True, "box": False},
}

def fix(s):
    s = s.replace("'", "\u2019")
    return re.sub(r"(\d)-(\d)", "\\1\u2013\\2", s)

def walk(o):
    if isinstance(o, dict):
        return {k: (walk(v) if k not in ("color", "dash", "stroke", "symbolColor") else v) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    if isinstance(o, str):
        return fix(o)
    return o

with open(sys.argv[1], "w") as f:
    json.dump(walk(spec), f, ensure_ascii=False, indent=1)
print("wrote", sys.argv[1])

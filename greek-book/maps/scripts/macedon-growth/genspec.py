#!/usr/bin/env python3
"""Specs for the Chapter 36 spread 1 maps: Macedon's growth, 359-336 BCE (main map) and the heartland inset.
Coordinates: Pleiades reprPoints as re-fetched in the Ch36 verification log (research/36-philip-of-macedon.md).
Stages: the log's "Safe for the map" table. Area outlines are approximate (no frontier line is known).
usage: python3 genspec.py maps/p6-c36-s1-macedon.json maps/p6-c36-s1-heartland.json
"""
import json, re, sys

PURPLE = "#5B3A7A"      # Macedon (labels, arrows)
P0 = "#B9A6CC"          # stage 0: kingdom in 359 (lightest)
P1 = "#9479B2"          # stages 1-2: 357-356
P5 = "#6E4C93"          # stage 5: 349-348 (darkest)
BLUE = "#1D5C85"        # Athens
OCHRE = "#B8892B"       # Thebes
INK = "#2E2620"
SOFT = "#5A5048"

def city(text, lon, lat, sub=None, color=INK, kind="city", **kw):
    d = {"text": text, "lon": lon, "lat": lat, "kind": kind, "color": color}
    if sub:
        d["sub"] = sub
        d["subSize"] = 7
    d.update(kw)
    return d

# ---- shared areas -------------------------------------------------------------------------------
CORE = {"coords": [[22.66, 40.00], [22.62, 40.27], [22.50, 40.32], [22.48, 40.52], [22.66, 40.57], [22.86, 40.64], [22.96, 40.80],
                   [22.88, 41.12], [22.50, 41.30], [21.95, 41.25], [21.45, 41.02], [21.05, 40.72],
                   [20.98, 40.38], [21.25, 40.10], [21.75, 39.97], [22.30, 39.98]],
        "color": P0, "opacity": 0.55, "edge": "band", "band": 4, "smooth": 0.5}
EAST = {"coords": [[23.62, 40.76], [23.70, 41.02], [23.98, 41.20], [24.40, 41.17], [24.58, 40.98],
                   [24.42, 40.84], [24.12, 40.76], [23.88, 40.70]],
        "color": P1, "opacity": 0.6, "edge": "band", "band": 3, "smooth": 0.5}
CHALC = {"coords": [[22.92, 40.56], [23.30, 40.62], [23.52, 40.50], [23.50, 40.25], [23.47, 40.12],
                    [23.85, 39.97], [23.72, 39.86], [23.36, 40.03], [23.22, 40.18], [22.95, 40.34]],
         "color": P5, "opacity": 0.55, "edge": "band", "band": 3, "smooth": 0.4}
THESS = {"coords": [[21.30, 39.88], [21.90, 39.93], [22.55, 39.93], [22.90, 39.60], [23.20, 39.20],
                    [22.95, 38.98], [22.30, 38.95], [21.65, 39.10], [21.20, 39.50]],
         "color": PURPLE, "hatch": 45, "opacity": 0.6, "hatchWidth": 0.7, "edge": "none", "smooth": 0.4}
LEAGUE = {"coords": [[20.75, 38.35], [21.40, 38.95], [22.30, 38.95], [22.95, 38.98], [23.30, 38.75],
                     [24.15, 38.25], [24.15, 37.50], [21.00, 37.50], [20.70, 37.90]],
          "color": "#7A6894", "hatch": -45, "opacity": 0.45, "hatchWidth": 0.6, "edge": "none"}
# frame of the inset, drawn on the main map
IB = [21.85, 40.07, 23.62, 40.84]   # inset bbox (fit: cover, 78 x 43 mm)
IF = IB
FRAME = {"coords": [[IF[0], IF[1]], [IF[2], IF[1]], [IF[2], IF[3]], [IF[0], IF[3]]],
         "color": PURPLE, "opacity": 0, "clip": "none", "edge": "line", "stroke": INK,
         "dash": "2 1.2", "strokeWidth": 0.6}

# ---- main map -----------------------------------------------------------------------------------
labels = [
    {"text": "AEGEAN SEA", "kind": "sea", "lon": 24.95, "lat": 38.75},
    {"text": "MACEDON", "kind": "region", "lon": 21.40, "lat": 40.50, "color": PURPLE, "size": 8.6, "weight": 600},
    {"text": "ILLYRIANS", "kind": "region", "lon": 20.50, "lat": 40.55, "size": 7.2, "rotate": -90},
    {"text": "EPIRUS", "kind": "region", "lon": 20.78, "lat": 39.55, "size": 7.2},
    {"text": "THESSALY", "kind": "region", "lon": 22.0, "lat": 39.45, "size": 7.4, "color": PURPLE,
     "sub": "under Philip's control, 352", "subSize": 7},
    {"text": "THRACE", "kind": "region", "lon": 26.1, "lat": 41.5, "size": 7.4},
    {"text": "PHOCIS", "kind": "region", "lon": 22.08, "lat": 38.72, "size": 7},
    {"text": "Heartland:\nsee inset", "kind": "note", "lon": 22.32, "lat": 40.68, "size": 7, "color": INK, "pos": "C"},

    city("Pella", 22.52, 40.75, kind="capital", color=PURPLE, symbol="none", allowOverlap=True, pos="C",
         size=0.1, text_hidden=True) if False else None,
    city("Amphipolis", 23.84, 40.83, "taken 357", pos="NW"),
    city("Philippi", 24.28, 41.01, "Crenides, refounded 356", pos="N"),
    {"text": "Mt Pangaion", "kind": "mountain", "lon": 24.08, "lat": 40.92, "pos": "S",
     "sub": "gold mines", "subSize": 7},
    city("Delphi", 22.50, 38.48, "346: Philip takes the\nPhocians' two votes", kind="site", pos="SW"),
    city("Perinthus", 27.95, 40.97, "siege fails, 340", pos="S"),
    city("Byzantium", 28.97, 41.01, "siege fails, 340", pos="NW"),
    city("Elateia", 22.78, 38.65, "seized 339", pos="NE"),
    {"text": "Chaeronea", "kind": "battle", "lon": 22.84, "lat": 38.49, "pos": "E", "sub": "battle, 338", "subSize": 7},
    city("Thebes", 23.32, 38.32, kind="major", color=OCHRE, pos="SE"),
    city("Athens", 23.72, 37.97, kind="major", color=BLUE, pos="E"),
    city("Corinth", 22.88, 37.91, "League of Corinth,\n338/7", pos="W"),
]
labels = [l for l in labels if l]

main = {
    "title": "Macedon grows, 359-336 BCE",
    "description": ("Map of northern and central Greece. A light purple tint shows the kingdom of Macedon "
                    "when Philip II took over in 359 BCE (outline approximate); a dashed frame marks the heartland "
                    "shown in the inset. Darker purple: Amphipolis taken 357; Crenides refounded as Philippi and "
                    "the gold mines of Mount Pangaion, 356; the Chalcidian towns forced to submit, 349-348. Hatched: "
                    "Thessaly under Philip's control from 352, and the League of Corinth of 338/7, with Sparta outside "
                    "it. Delphi, 346: Philip takes the Phocians' two votes. Dashed purple lines ending in bars: the "
                    "failed sieges of Perinthus and Byzantium, 340. Elateia seized 339; battle of Chaeronea 338. "
                    "Thebes, Athens and Corinth for orientation. Modern coastline. Coordinates from Pleiades."),
    "size": [190, 123],
    "bbox": [20.25, 37.55, 29.25, 41.95],
    "fit": "cover",
    "accent": "#6E3B3B",
    "layers": {"relief": True, "rivers": False},
    "labels": labels,
    "areas": [CORE, EAST, CHALC, THESS, LEAGUE, FRAME],
    "routes": [
        {"points": [[24.75, 40.90], {"via": [25.9, 40.72]}, {"via": [27.0, 40.72]}, [27.80, 40.92]],
         "color": PURPLE, "width": 1.1, "style": "dashed", "arrows": "none", "casing": False},
        {"points": [[27.80, 40.84], [27.80, 41.03]], "color": PURPLE, "width": 1.6, "style": "solid",
         "arrows": "none", "casing": False, "smooth": False},
        {"points": [[28.12, 41.03], [28.80, 41.05]], "color": PURPLE, "width": 1.1, "style": "dashed",
         "arrows": "none", "casing": False, "smooth": False},
        {"points": [[28.83, 40.96], [28.83, 41.14]], "color": PURPLE, "width": 1.6, "style": "solid",
         "arrows": "none", "casing": False, "smooth": False},
    ],
    "cartouche": {"title": "Macedon grows", "subtitle": "359-336 BCE", "position": [4, 4], "size": 15},
    "legend": {
        "title": None,
        "position": [120, 85],
        "width": 66,
        "size": 7,
        "noteSize": 7,
        "items": [
            {"area": 0, "text": "Macedon in 359 (outline approximate)"},
            {"area": 1, "text": "Taken 357-356"},
            {"area": 2, "text": "Chalcidian towns submit, 349-348"},
            {"area": 3, "text": "Under Philip's control, not annexed"},
            {"area": 4, "text": "League of Corinth, 338/7: alliance"},
            {"line": {"color": PURPLE, "dash": "3 1.6", "width": 1.1}, "text": "Failed siege, 340"},
        ],
        "note": "Sparta stayed out of the League. Modern coastline.",
    },
    "scalebar": {"position": [84, 110], "km": 100, "miles": True, "box": False},
}

# ---- inset: the heartland ----------------------------------------------------------------------
inset = {
    "title": "The heartland of Macedon",
    "description": ("Inset map of the Thermaic Gulf. Pella, the later capital, and Aigai, the old royal seat; "
                    "Beroia, Mieza and Dion; Mount Olympus. Pydna, taken 357, and Methone, taken 354, where Philip "
                    "lost an eye. Potidaea, taken 356 and handed to Olynthus; Olynthus, destroyed 348. Modern coastline."),
    "size": [78, 43],
    "bbox": IB,
    "fit": "cover",
    "accent": "#6E3B3B",
    "layers": {"relief": True, "rivers": False},
    "areas": [dict(CORE), dict(CHALC), dict(EAST)],
    "labels": [
        {"text": "Thermaic Gulf", "kind": "sea", "lon": 22.83, "lat": 40.275, "size": 7, "spacing": 0.12},
        {"text": "THE HEARTLAND", "kind": "region", "lon": 22.20, "lat": 40.80, "size": 7.2, "color": "#2E2620", "weight": 600},
        city("Pella", 22.52, 40.75, "later capital", kind="capital", color=PURPLE, pos="E"),
        city("Aigai", 22.32, 40.48, "old royal seat", color=PURPLE, pos="SW", weight=600),
        city("Beroia", 22.20, 40.52, pos="W"),
        city("Mieza", 22.12, 40.64, pos="N"),
        city("Dion", 22.49, 40.18, pos="W"),
        city("Methone", 22.58, 40.47, "taken 354:\nPhilip loses an eye", pos="NE", weight=600),
        city("Pydna", 22.61, 40.40, "taken 357", pos="E"),
        city("Olynthus", 23.35, 40.30, "destroyed 348", pos="NW", weight=600),
        city("Potidaea", 23.33, 40.19, "taken 356, given to Olynthus", pos="W"),
    ],
    "cartouche": False,
    "legend": False,
    "scalebar": {"position": "top-right", "km": 20, "miles": False, "box": False},
}

def fix(s):
    s = s.replace("'", "\u2019")
    return re.sub(r"(\d)-(\d)", "\\1\u2013\\2", s)

def walk(o):
    if isinstance(o, dict):
        return {k: (walk(v) if k not in ("color", "dash", "stroke") else v) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    if isinstance(o, str):
        return fix(o)
    return o

for path, spec in zip(sys.argv[1:3], (main, inset)):
    with open(path, "w") as f:
        json.dump(walk(spec), f, ensure_ascii=False, indent=1)
    print("wrote", path)
